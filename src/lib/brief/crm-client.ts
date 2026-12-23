// Client API vers le CRM (envois authentifiés, lookup, upload média, workflows).
import { ENV } from "./env";
import { LOCATION_ID } from "./ids";

const API_BASE = "https://services.leadconnectorhq.com";
const CONTACTS_API_VERSION = "v3";
const MEDIA_API_VERSION = "v3";

export interface CrmApiError extends Error {
  status?: number | undefined;
  data?: Record<string, unknown> | undefined;
}

export function getCrmPrivateKey(): string {
  // The brief's CRM location is the Morocco sub-account.
  const key = ENV["CRM_PRIVATE_KEY"] || ENV["GHL_PRIVATE_INTEGRATION_KEY_MA"] || ENV["GHL_TOKEN"];
  if (!key) throw new Error("GHL_PRIVATE_INTEGRATION_KEY_MA manquant");
  return key;
}

export async function crmFetch<T>(
  path: string,
  init: RequestInit = {},
  version = CONTACTS_API_VERSION,
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${getCrmPrivateKey()}`);
  headers.set("Version", version);
  headers.set("Accept", "application/json");
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  const text = await res.text();
  if (!res.ok) {
    let parsed: Record<string, unknown> | null = null;
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {}
    const err: CrmApiError = new Error(`CRM ${res.status} sur ${path}: ${text.slice(0, 200)}`);
    err.status = res.status;
    err.data = parsed ?? undefined;
    throw err;
  }
  return (text ? JSON.parse(text) : {}) as T;
}

// Nettoie et formate le numéro au format E.164 (+212...)
export function sanitizeE164Phone(raw?: string | null): string {
  if (!raw) return "";
  let str = String(raw)
    .trim()
    .replace(/[^\d+]/g, "");
  if (!str) return "";
  if (str.startsWith("+0")) {
    str = `+212${str.slice(2)}`;
  } else if (str.startsWith("00")) {
    str = `+${str.slice(2)}`;
  } else if (str.startsWith("0")) {
    str = `+212${str.slice(1)}`;
  } else if (!str.startsWith("+")) {
    if (
      str.startsWith("212") ||
      str.startsWith("33") ||
      str.startsWith("34") ||
      str.startsWith("32") ||
      str.startsWith("41") ||
      str.startsWith("1")
    ) {
      str = `+${str}`;
    } else {
      str = `+212${str}`;
    }
  }
  return str;
}

// Recherche exacte du contact par téléphone : GET /contacts/lookup.
export async function findContactIdByPhone(phone: string): Promise<string | null> {
  const cleanPhone = sanitizeE164Phone(phone);
  if (!cleanPhone) return null;
  const params = new URLSearchParams({ locationId: LOCATION_ID, phone: cleanPhone });
  try {
    const res = await crmFetch<{ contacts?: { id: string }[] }>(
      `/contacts/lookup?${params.toString()}`,
    );
    return res.contacts?.[0]?.id ?? null;
  } catch (err) {
    console.warn(`Lookup CRM par téléphone (${cleanPhone}) non concluant :`, err);
    return null;
  }
}

// Recherche de repli par e-mail.
export async function findContactIdByEmail(email: string): Promise<string | null> {
  const value = email.trim();
  if (!value) return null;
  const params = new URLSearchParams({ locationId: LOCATION_ID, email: value });
  try {
    const res = await crmFetch<{ contacts?: { id: string }[] }>(
      `/contacts/lookup?${params.toString()}`,
    );
    return res.contacts?.[0]?.id ?? null;
  } catch (err) {
    console.warn(`Lookup CRM par e-mail (${value}) non concluant :`, err);
    return null;
  }
}

// Envoie un fichier dans la médiathèque et renvoie son URL publique.
export async function uploadMedia(file: File): Promise<{ url: string; name: string }> {
  const body = new FormData();
  body.append("file", file, file.name);
  const data = await crmFetch<{ url?: string; fileId?: string }>(
    "/medias/upload-file",
    { method: "POST", body },
    MEDIA_API_VERSION,
  );
  if (!data.url) throw new Error(`Envoi impossible pour ${file.name}`);
  return { url: data.url, name: file.name };
}

// Déclenche une automatisation pour un contact donné.
export async function triggerWorkflow(contactId: string, workflowId: string): Promise<boolean> {
  const eventStartTime = new Date().toISOString().replace(/\.\d{3}Z$/, "+00:00");
  const post = () =>
    crmFetch(`/contacts/${contactId}/workflow/${workflowId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventStartTime }),
    });

  try {
    await post();
    return true;
  } catch (err) {
    console.warn(`[triggerWorkflow] Réinitialisation ${workflowId} / ${contactId}...`, err);
    try {
      await crmFetch(`/contacts/${contactId}/workflow/${workflowId}`, {
        method: "DELETE",
      }).catch(() => {});
      await new Promise((resolve) => setTimeout(resolve, 250));
      await post();
      return true;
    } catch (retryErr) {
      console.error(`[triggerWorkflow] Échec définitif pour ${workflowId} :`, retryErr);
      return false;
    }
  }
}
