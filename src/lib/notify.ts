// Server side of the brief event of both landing funnels (ported from the two Cloudflare Pages Functions `functions/api/notify.js`).
// Posts a plain-text message to the team's Google Chat space. The CRM gets the brief directly from the page through its inbound
// webhook (workflow "Brief"): no CRM token is used here.
//
// Environment: GOOGLE_CHAT_WEBHOOK_URL (secret, server side only). Without it the message is simply not sent.
// Web-standard APIs only: shared by the Next.js route (Node/Netlify) and the Cloudflare Pages Function.
import type { Env } from "./market";
import { toSheet } from "./sheet";

type Brief = {
  event?: string; source?: string; cid?: string; contact_id?: string; oid?: string;
  utm?: Record<string, string>; lead?: Record<string, any>;
};

// Plain text only: no control characters, bounded length, nothing that could open a Chat card.
const t = (v: unknown, max = 120) => String(v ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/[*_~`<>]/g, "").trim().slice(0, max) || "—";
const json = (obj: unknown, status = 200) => new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

const OFFER = { name: "Plan de croissance 2027", price: 990 };
const dh = (n: number) => n.toLocaleString("fr-FR").replace(/[  ]/g, " ") + " DH TTC";

/** Appointment funnel (source clientx-plan-rdv). */
function rdvMessage(b: Brief) {
  const l = b.lead || {}, c = l.contact || {}, u = b.utm || {};
  const tags = Array.isArray(l.tags) ? l.tags.map((x: unknown) => t(x, 30)).join(", ") : "—";
  return [
    "*Brief Plan 2027 rempli (page de réservation) : le client choisit son créneau*", "",
    `*Nom :* ${t(c.name || (l.first_name || "") + " " + (l.last_name || ""))}`,
    `*Entreprise :* ${t(c.company)}`,
    `*Téléphone :* ${t(c.whatsapp || l.phone, 30)}`,
    `*E-mail :* ${t(c.email || l.email, 100)}`,
    `*Source :* ${t(u.utm_source || (u.gclid && "google-ads") || (u.fbclid && "meta") || "direct", 40)} / ${t(u.utm_medium, 30)} · campagne ${t(u.utm_campaign, 60)}`, "",
    `*Score :* ${Number.isFinite(l.leadScore) ? l.leadScore : "—"} / 100 · ${tags}`, "",
    `*Secteur :* ${t(l.sector, 60)}`,
    `*Chiffre d’affaires :* ${t(l.revenue, 40)}`,
    `*Équipe commerciale :* ${t(l.team, 30)}`,
    `*Budget pub mensuel :* ${t(l.adbudget, 40)}`,
    `*Leads par mois :* ${t(l.leads, 30)}`,
    `*Objectif 2027 :* ${t(l.goal, 60)}`,
    `*Quand investir :* ${t(l.horizon, 30)}`,
    `*CAC connu :* ${t(l.cacknown, 20)}${l.cacvalue ? " · CAC : " + t(l.cacvalue, 40) : ""}`,
    `*Déjà essayé :* ${t(l.tried, 220)}`,
    `*Meilleurs clients :* ${t(l.bestclients, 220)}`,
    `*Blocage :* ${t(l.blocker, 220)}`, "",
    `*ID contact CRM :* ${b.contact_id || b.cid ? t(b.contact_id || b.cid, 60) : "aucun (client trouvé par e-mail / téléphone)"}`, "",
  ].join("\n");
}

/** Payment funnel (source clientx-plan-2027). */
function payMessage(b: Brief) {
  const l = b.lead || {}, c = l.contact || {};
  const tags = Array.isArray(l.tags) ? l.tags.map((x: unknown) => t(x, 30)).join(", ") : "—";
  return [
    "*Brief Plan 2027 rempli : le client choisit son créneau*", "",
    `*Formule :* ${l.offer === "plan" || l.offer === "diag" ? `${OFFER.name} (${dh(OFFER.price)})` : "non précisée"}`,
    `*Nom :* ${t(c.name)}`,
    `*Entreprise :* ${t(c.company)}`,
    `*WhatsApp :* ${t(c.whatsapp, 30)}`,
    `*E-mail :* ${t(c.email, 100)}`,
    `*ID opportunité :* ${t(l.oid || b.oid, 60)}`,
    `*ID contact CRM :* ${l.ref || b.cid ? t(l.ref || b.cid, 60) : "⚠️ inconnu (brief ouvert sans le lien WhatsApp : rapprocher par e-mail ou téléphone)"}`, "",
    `*Score :* ${Number.isFinite(l.leadScore) ? l.leadScore : "—"} / 100 · ${tags}`, "",
    `*Secteur :* ${t(l.sector, 60)}`,
    `*Chiffre d’affaires :* ${t(l.revenue, 40)}`,
    `*Équipe commerciale :* ${t(l.team, 30)}`,
    `*Budget pub mensuel :* ${t(l.adbudget, 40)}`,
    `*Leads par mois :* ${t(l.leads, 30)}`,
    `*Objectif 2027 :* ${t(l.goal, 60)}`,
    `*Quand investir :* ${t(l.horizon, 30)}`,
    `*Blocage :* ${t(l.blocker, 220)}`, "",
    "_CRM : mis à jour par le webhook (workflow « Brief »)_",
  ].join("\n");
}

export async function handleNotify(req: Request, env: Env, waitUntil?: (p: Promise<unknown>) => void): Promise<Response> {
  // Only our own pages may call this.
  const origin = req.headers.get("Origin");
  if (origin) {
    try {
      const host = new URL(origin).host;
      const own = [new URL(req.url).host, req.headers.get("x-forwarded-host"), req.headers.get("host")];
      if (!own.includes(host)) return json({ ok: false }, 403);
    } catch {
      return json({ ok: false }, 403);
    }
  }
  const raw = await req.text();
  if (raw.length > 40000) return json({ ok: false }, 413);
  let b: Brief;
  try { b = JSON.parse(raw); } catch { return json({ ok: false }, 400); }
  if (!b || b.event !== "brief_complete") return json({ ok: false }, 400);

  // Same brief goes to the team chat and to the Google Sheet ("Briefs" tab, one row per contact).
  // Both landing funnels run on the Morocco account (CRM location sMBdtpAowNv22pz2kxma): their briefs go to the ClientX MA chat space.
  const e = env as Record<string, string | undefined>;
  const chatUrl = String(e.GOOGLE_CHAT_WEBHOOK_URL_MA || e.GOOGLE_CHAT_WEBHOOK_URL || "").trim();
  const text = b.source === "clientx-plan-rdv" ? rdvMessage(b) : payMessage(b);
  const chat = chatUrl
    ? fetch(chatUrl, { method: "POST", headers: { "Content-Type": "application/json; charset=UTF-8" }, body: JSON.stringify({ text }) }).then((r) => r.ok, () => false)
    : Promise.resolve(null);
  const sheet = toSheet(env, b as Record<string, unknown>).then((r) => r.ok);
  const work = Promise.all([chat, sheet]);
  if (typeof waitUntil === "function") waitUntil(work.catch(() => {})); // finishes even if the visitor has already left the page
  const [chatOk, sheetOk] = await work;
  return json({ ok: chatOk !== false, chat: chatOk, sheet: sheetOk }, chatOk === false ? 502 : 200);
}
