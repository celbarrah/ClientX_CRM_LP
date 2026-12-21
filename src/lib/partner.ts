// Partner Program application, shared by the Next.js route (Node hosts) and the Cloudflare Pages Function.
// Web-standard APIs and relative imports only. Applications are NOT sent to the CRM: they go to the partners' Google Chat space only
// (GOOGLE_CHAT_WEBHOOK_URL_PARTNERS, server side).
import { partnerSchema, type PartnerPayload } from "./schema";
import { UTM_LABELS, clean, postChat } from "./lead";
import { isCountry, marketOf, type Env, type Market } from "./market";

const SOURCE = "ClientX Partner Program";

type Application = Omit<PartnerPayload, "website" | "country">;

export async function handlePartner(req: Request, env: Env, ipCountry: string | null): Promise<Response> {
  const parsed = partnerSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ ok: false, error: "invalid" }, { status: 400 });

  const { website, country: hint, ...p } = parsed.data;
  // Honeypot filled: pretend success so bots learn nothing.
  if (website) return Response.json({ ok: true });

  const country = ipCountry ?? (isCountry(hint) ? hint.toUpperCase() : null);
  const market = marketOf(country);

  if (!env.GOOGLE_CHAT_WEBHOOK_URL_PARTNERS?.trim()) {
    console.error("[partner] GOOGLE_CHAT_WEBHOOK_URL_PARTNERS missing — application not delivered:", JSON.stringify({ ...p, market }));
    return Response.json({ ok: false, error: "not_configured" }, { status: 500 });
  }
  const sent = await notifyPartnerChat(env, p, { market, country });
  if (!sent) {
    // Logged in full so the application can still be recovered from the host's logs.
    console.error("[partner] APPLICATION NOT DELIVERED:", JSON.stringify({ ...p, market }));
    return Response.json({ ok: false, error: "upstream" }, { status: 502 });
  }
  return Response.json({ ok: true });
}

/* ---------- Google Chat notification (partners' space) ---------- */

type ChatCtx = { market: Market; country: string | null };

/** Language of the page the form was sent from: /en/... is the English version. */
const pageLang = (page?: string) => {
  try {
    return new URL(page ?? "").pathname.startsWith("/en") ? "Anglais" : "Français";
  } catch {
    return "—";
  }
};

async function notifyPartnerChat(env: Env, p: Application, ctx: ChatCtx): Promise<boolean> {
  const url = env.GOOGLE_CHAT_WEBHOOK_URL_PARTNERS?.trim();
  if (!url) return false;
  const utm = p.utm ?? {};
  const date = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: ctx.market === "MA" ? "Africa/Casablanca" : "Europe/Paris",
  }).format(new Date());
  const others = Object.entries(utm)
    .filter(([k]) => !UTM_LABELS.some(([u]) => u === k) && k !== "landing_page" && k !== "referrer")
    .map(([k, v]) => `${k} : ${clean(v)}`);

  const lines = [
    `🤝 *Nouvelle candidature — ${SOURCE}* (${ctx.market === "MA" ? "Maroc 🇲🇦" : "Global 🌍"})`,
    "",
    `*Formule :* ${clean(p.plan)}`,
    `*Nom :* ${clean(p.firstName)} ${clean(p.lastName)}`,
    `*Email :* ${clean(p.email)}`,
    `*Téléphone :* ${clean(p.phone)}`,
    `*Société :* ${clean(p.company)}`,
    `*Site / réseau social :* ${clean(p.link)}`,
    `*Audience / clients :* ${clean(p.message)}`,
    `*Pays (IP) :* ${ctx.country ?? "inconnu"}`,
    `*Langue du site :* ${pageLang(p.page)}`,
    "",
    ...UTM_LABELS.filter(([k]) => utm[k]).map(([k, label]) => `*${label} :* ${clean(utm[k])}`),
    ...(utm.landing_page ? [`*Page d'arrivée :* ${clean(utm.landing_page)}`] : []),
    ...(utm.referrer ? [`*Site d'origine :* ${clean(utm.referrer)}`] : []),
    ...others,
    `*Date :* ${date}`,
  ];
  return postChat(url, lines, "partner");
}
