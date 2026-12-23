// Website brief (/plan-site): server side of /api/brief-step and /api/brief-submit.
// Ported from the former site.clientx.ai app; runs in the Next.js route handlers and the Cloudflare Pages Functions.
import type { Env } from "../market";
import { submitBriefToCrm, syncStepOneContact, triggerStepProgress } from "./crm";
import { setEnv } from "./env";

function toStringRecord(
  payload: Record<string, string | number | null> | undefined,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(payload ?? {})) {
    if (value === null || value === undefined) continue;
    out[key] = String(value);
  }
  return out;
}

interface StepRequest {
  step: number;
  contactId: string | undefined;
  payload: Record<string, string>;
  logo: File | null;
  photos: File[];
}

// Accepte deux formats : JSON (étapes 1, 2, 4, 5) et multipart (étape 3 avec logo + photos).
async function parseStepRequest(request: Request): Promise<StepRequest | null> {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("multipart/form-data")) {
    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return null;
    }

    const step = Number(form.get("step"));
    if (!Number.isInteger(step) || step < 1 || step > 6) return null;

    const cidRaw = form.get("contactId");
    const contactId =
      typeof cidRaw === "string" && cidRaw.trim() ? cidRaw.trim().slice(0, 64) : undefined;

    const payloadRaw = form.get("payload");
    let payload: Record<string, string> = {};
    if (typeof payloadRaw === "string" && payloadRaw.trim()) {
      try {
        payload = toStringRecord(JSON.parse(payloadRaw) as Record<string, string | number | null>);
      } catch {
        return null;
      }
    }

    const logoEntry = form.get("logo");
    const logo = logoEntry instanceof File && logoEntry.size > 0 ? logoEntry : null;
    const photos = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);

    return { step, contactId, payload, logo, photos };
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return null;
  }

  const b = (body ?? {}) as { step?: unknown; contactId?: unknown; payload?: unknown };
  const step = Number(b.step);
  if (!Number.isInteger(step) || step < 1 || step > 6) return null;
  const contactId = typeof b.contactId === "string" && b.contactId ? b.contactId.slice(0, 64) : undefined;
  const payload = b.payload && typeof b.payload === "object" ? (b.payload as Record<string, string | number | null>) : undefined;

  return {
    step,
    contactId,
    payload: toStringRecord(payload),
    logo: null,
    photos: [],
  };
}

const fail = (status: number, error: string) => Response.json({ ok: false, error }, { status });
const UNAVAILABLE = "Envoi impossible pour le moment, réessayez dans un instant.";

export async function handleBriefStep(request: Request, env: Env): Promise<Response> {
  setEnv(env);
  const parsed = await parseStepRequest(request);
  if (!parsed) return fail(400, "Requête invalide");
  const { step, contactId, payload, logo, photos } = parsed;
  // Step 6 goes through /api/brief-submit.
  if (step > 5) return fail(400, "Étape non prise en charge");
  try {
    const result = step === 1 ? await syncStepOneContact(payload, contactId) : await triggerStepProgress(contactId, step, payload, { logo, photos });
    return Response.json(result.ok ? result : { ok: false, error: UNAVAILABLE }, { status: result.ok ? 200 : 422 });
  } catch (err) {
    console.error("[brief] step failed:", err instanceof Error ? err.message : err);
    return fail(500, UNAVAILABLE);
  }
}

export async function handleBriefSubmit(request: Request, env: Env): Promise<Response> {
  setEnv(env);
  try {
    const result = await submitBriefToCrm(await request.formData());
    // CRM error details stay in the logs.
    return Response.json(result.ok ? result : { ok: false, error: UNAVAILABLE }, { status: result.ok ? 200 : 422 });
  } catch (err) {
    console.error("[brief] submit failed:", err instanceof Error ? err.message : err);
    return fail(500, UNAVAILABLE);
  }
}
