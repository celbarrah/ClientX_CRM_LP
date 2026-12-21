// Shared client logic of the two landing funnels (appointment "Reserver" and payment "Plan 2027").
// Port of the former static `app.js` files. The CRM workflow "Brief" depends on the payload keys below:
// do not rename anything (event, source, at, page, referrer, cid, contact_id, oid, utm, utm_first, lead...).

export type FunnelId = "rdv" | "pay";

const CRM_WEBHOOK_DEFAULT =
  "https://services.leadconnectorhq.com/hooks/sMBdtpAowNv22pz2kxma/webhook-trigger/21c06e74-bc23-42a3-b857-1e48d8ecd9ea";

export const FUNNELS = {
  rdv: {
    id: "rdv" as const,
    source: "clientx-plan-rdv",
    booking: "https://link.clientx.ai/widget/booking/pK7FJ79TukZFw5XHbGYT",
    base: "/reserver",
  },
  pay: {
    id: "pay" as const,
    source: "clientx-plan-2027",
    booking: "https://link.clientx.ai/widget/booking/7RrLp1LUYbmUYBpxZ2dw",
    base: "/plan-2027",
  },
};
export type FunnelConfig = (typeof FUNNELS)[FunnelId];

export const CONFIG = {
  webhook: (process.env.NEXT_PUBLIC_CRM_WEBHOOK_URL || CRM_WEBHOOK_DEFAULT).trim(),
  notify: "/api/notify",
  // Optional Google Sheet copy of every finished brief (Apps Script web app URL, see /sheet/apps-script.gs).
  sheet: (process.env.NEXT_PUBLIC_BRIEF_SHEET_URL || "").trim(),
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP || "").replace(/\D/g, ""),
  paymentLink: "https://link.clientx.ai/payment-link/6b0990b221a48a3872d29ce7", // 990 DH TTC
  paymentParams: { first_name: "firstName", last_name: "lastName", email: "email", phone: "phone" } as Record<string, string>,
};

export const OFFERS = {
  plan: {
    id: "plan",
    name: "Plan de croissance 2027",
    price: 990,
    listPrice: 2490,
    call: "Séance de 90 min",
    delay: "après 5 jours ouvrés d’analyse",
  },
} as const;
const TVA = 0.2;
export const ht = (ttc: number) => ttc / (1 + TVA);
export const dh = (n: number) => Math.round(n).toLocaleString("fr-FR").replace(/[  ]/g, " ") + " DH";

export type Contact = { name?: string; first?: string; last?: string; email?: string; whatsapp?: string; company?: string };
export type Order = { id: string; offer: string; name: string; ht?: number; ttc: number; method?: string; status: string; at?: string };

/* ----------------------------- storage ----------------------------- */
// Shared by both funnels: attribution + contact. Everything else is namespaced per funnel (the two funnels share one origin now).
const SHARED = new Set(["contact", "utm", "utm_first", "referrer"]);
const mem: Record<string, unknown> = {};
const key = (f: FunnelId | null, k: string) => "cx_" + (SHARED.has(k) || !f ? "" : f + "_") + k;

export const store = {
  get<T = any>(k: string, f: FunnelId | null = null): T | null {
    const kk = key(f, k);
    try {
      const v = localStorage.getItem(kk);
      return v ? (JSON.parse(v) as T) : ((mem[kk] as T) ?? null);
    } catch {
      return (mem[kk] as T) ?? null;
    }
  },
  set(k: string, v: unknown, f: FunnelId | null = null) {
    const kk = key(f, k);
    mem[kk] = v;
    try {
      localStorage.setItem(kk, JSON.stringify(v));
    } catch {}
  },
};

/* ----------------------------- URL parameters ----------------------------- */
// Read at call time, never once at module load: the site navigates client-side between pages.
const params = () => {
  try {
    return new URLSearchParams(location.search);
  } catch {
    return new URLSearchParams();
  }
};
/** First usable value among the given names. Unreplaced CRM merge fields such as {{contact.email}} are ignored. */
export function qget(...names: string[]): string {
  const p = params();
  for (const k of names) {
    const v = (p.get(k) || "").trim();
    if (v && v.indexOf("{{") < 0 && v.indexOf("%7B") < 0) return v.slice(0, 160);
  }
  return "";
}

/** CRM contact id, from ?cid=… (link sent by the CRM). Kept for the session so it survives brief → calendar. */
export function ref(): string {
  const fromUrl = qget("cid", "contact_id", "contactid", "ref", "id");
  try {
    if (fromUrl) sessionStorage.setItem("cx_cid", fromUrl);
    return fromUrl || sessionStorage.getItem("cx_cid") || "";
  } catch {
    return fromUrl;
  }
}
/** CRM opportunity id, from ?oid=… (same principle as cid). */
export function oref(): string {
  const fromUrl = qget("oid", "opportunity_id", "opportunityid", "opp");
  try {
    if (fromUrl) sessionStorage.setItem("cx_oid", fromUrl);
    return fromUrl || sessionStorage.getItem("cx_oid") || "";
  } catch {
    return fromUrl;
  }
}

/** Contact details received in the URL (CRM link): remembered, they complete or replace what the visitor typed. */
export function captureContact(f: FunnelId) {
  try {
    const first = qget("first_name", "firstname", "prenom", "fname"),
      last = qget("last_name", "lastname", "nom", "lname");
    const name = (first + " " + last).trim() || qget("name", "full_name", "fullname");
    const found: Contact = {
      name,
      email: qget("email", "mail", "e-mail"),
      whatsapp: qget("phone", "whatsapp", "tel", "mobile"),
      company: qget("company", "company_name", "entreprise"),
    };
    const cur = store.get<Contact>("contact") || {};
    const next: Record<string, string | undefined> = { ...cur };
    (Object.keys(found) as (keyof Contact)[]).forEach((k) => {
      if (found[k]) next[k] = found[k];
    });
    if (JSON.stringify(next) !== JSON.stringify(cur)) store.set("contact", next);
    const of = qget("offer", "formule");
    if (of === "diag" || of === "plan") {
      store.set("offer", "plan", f);
      store.set("offer_url", "plan", f);
    }
  } catch {}
}

/* ----------------------------- attribution ----------------------------- */
// ALL utm_* parameters (utm_source, utm_medium, utm_campaign, utm_content, utm_term, utm_id, utm_asset, utm_source_platform, …)
// and the ad click ids. `utm` = last visit with parameters (replaced as a whole), `utm_first` = first visit.
const CLICK_IDS = ["gclid", "gbraid", "wbraid", "gad_source", "gad_campaignid", "dclid", "fbclid", "msclkid", "ttclid", "twclid", "li_fat_id", "epik", "sccid", "rdt_cid", "matchtype", "network", "campaignid", "adgroupid", "creative", "keyword", "placement", "device", "ref_source", "src", "sck"];
const cookie = (n: string) => {
  try {
    const m = document.cookie.match(new RegExp("(?:^|; )" + n + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  } catch {
    return "";
  }
};
/** Call on every page load, site-wide: a visitor who lands with UTMs on the home page or a blog post still converts with them. */
export function captureFunnelAttribution() {
  try {
    const cur: Record<string, string> = {};
    params().forEach((v, k) => {
      const kk = k.toLowerCase();
      if (!/^[a-z0-9_]{1,50}$/.test(kk) || !v) return;
      if (kk.indexOf("utm_") === 0 || CLICK_IDS.indexOf(kk) >= 0) cur[kk] = String(v).trim().slice(0, 300);
    });
    if (Object.keys(cur).length) {
      store.set("utm", cur); // a new visit with parameters replaces the whole set: no mixing of two campaigns
      if (!store.get("utm_first")) store.set("utm_first", { landing_page: location.pathname, ...cur });
    }
    if (!store.get("referrer") && document.referrer) {
      try {
        if (new URL(document.referrer).host !== location.host) store.set("referrer", document.referrer.slice(0, 300));
      } catch {}
    }
  } catch {}
}
const attribution = () => {
  const utm = store.get<Record<string, string>>("utm") || {};
  return { ...utm, fbp: cookie("_fbp"), fbc: cookie("_fbc") || (utm.fbclid ? "fb.1." + Date.now() + "." + utm.fbclid : ""), _ga: cookie("_ga") };
};

/* ----------------------------- tracking ----------------------------- */
// checkout = click on "Payer" → GA4 generate_lead + begin_checkout; purchase → purchase; booking → schedule; brief_complete → brief_complete; brief_step_N → brief_step_N.
// Meta Lead / InitiateCheckout / Purchase / Schedule are mapped from these dataLayer events inside GTM.
const GA_EVENTS: Record<string, string[]> = { checkout: ["generate_lead", "begin_checkout"], purchase: ["purchase"], booking: ["schedule"], brief_complete: ["brief_complete"], brief_step_1: ["brief_step_1"], brief_step_2: ["brief_step_2"], brief_step_3: ["brief_step_3"] };
type W = Window & { dataLayer?: unknown[] };
export function track(event: string, order?: Order | number) {
  const o = order && typeof order === "object" ? order : null;
  const value = o ? o.ttc : typeof order === "number" ? order : undefined;
  const base = value ? { value, currency: "MAD" } : {};
  (GA_EVENTS[event] || []).forEach((name) => {
    const p: Record<string, unknown> = { ...base };
    if (o) {
      p.items = [{ item_id: o.offer, item_name: o.name, price: o.ttc, quantity: 1 }];
      if (name === "purchase" && o.id) p.transaction_id = o.id;
    }
    try {
      const w = window as W;
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ event: name, ...p });
    } catch {}
  });
}

/**
 * Sends an event to the CRM inbound webhook and, for brief_complete, to /api/notify (Google Chat, secret stays server side).
 * Resolves after at most 1.8 s so the page can move on.
 */
export function send(f: FunnelConfig, event: string, data: Record<string, unknown>) {
  track(event, (data as { order?: Order }).order);
  const body = JSON.stringify({
    event,
    source: f.source,
    at: new Date().toISOString(),
    page: location.href,
    referrer: store.get<string>("referrer") || document.referrer || "",
    utm: attribution(),
    utm_first: store.get("utm_first") || {},
    ...data,
  });
  const post = (url: string) => fetch(url, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body }).catch(() => ({ failed: true }));
  const jobs: Promise<unknown>[] = [];
  if (CONFIG.webhook) jobs.push(post(CONFIG.webhook));
  if (event === "brief_complete" && CONFIG.notify) jobs.push(post(CONFIG.notify));
  if (event === "brief_complete" && CONFIG.sheet && f.id === "pay") {
    try { fetch(CONFIG.sheet, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" }, body }).catch(() => {}); } catch {}
  }
  if (!jobs.length) return Promise.resolve({ skipped: true });
  return Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(() => r({ timeout: true }), 1800))]);
}

/* ----------------------------- payment ----------------------------- */
/** Payment link of the offer, with the customer's details already filled in. */
export function payUrl(contact: Contact = {}) {
  const base = CONFIG.paymentLink;
  const names = String(contact.name || "").trim().split(/\s+/).filter(Boolean);
  const values: Record<string, string> = { first_name: names[0] || "", last_name: names.slice(1).join(" "), email: contact.email || "", phone: contact.whatsapp || "" };
  const q = new URLSearchParams();
  Object.keys(CONFIG.paymentParams).forEach((k) => {
    if (CONFIG.paymentParams[k] && values[k]) q.set(CONFIG.paymentParams[k], values[k]);
  });
  const s = q.toString();
  return s ? base + (base.indexOf("?") >= 0 ? "&" : "?") + s : base;
}
export function newOrder(): Order {
  const o = OFFERS.plan;
  return { id: "CX" + Date.now().toString(36).toUpperCase(), offer: o.id, name: o.name, ht: Math.round(ht(o.price)), ttc: o.price, method: "card", status: "awaiting_payment", at: new Date().toISOString() };
}

/* ----------------------------- brief ----------------------------- */
export type Field = {
  id: string;
  label: string;
  type: "text" | "email" | "tel" | "radio" | "check" | "area";
  req?: boolean;
  half?: boolean;
  ac?: string;
  ph?: string;
  hint?: string;
  max?: number;
  opts?: string[];
  showIf?: (v: Record<string, any>) => boolean;
};
export type Screen = { id: string; step: string; title: string; sub: string; fields: Field[] };
const R = (id: string, label: string, opts: string[]): Field => ({ id, label, type: "radio", opts, req: true });

const ENTREPRISE_FIELDS = (withBasket: boolean): Field[] => [
  R("sector", "Votre secteur", ["Immobilier", "Automobile", "Santé / esthétique", "Formation", "Retail / e-commerce", "Services B2B", "Autre"]),
  R("revenue", "Votre chiffre d’affaires annuel", ["< 1 M DH", "1 à 5 M DH", "5 à 20 M DH", "20 à 100 M DH", "> 100 M DH"]),
  R("team", "Taille de votre équipe commerciale", ["0", "1 à 2", "3 à 10", "Plus de 10"]),
  R("role", "Votre fonction", ["Dirigeant / associé", "Directeur commercial", "Directeur marketing", "Autre"]),
  ...(withBasket ? [R("basket", "Valeur moyenne d’un client", ["< 2 000 DH", "2 000 à 10 000 DH", "10 000 à 50 000 DH", "> 50 000 DH"])] : []),
];
const ACQUISITION: Screen = {
  id: "acquisition",
  step: "Acquisition",
  title: "Votre acquisition aujourd’hui",
  sub: "« Je ne sais pas » est une réponse utile : c’est souvent là que se cache le plus de potentiel.",
  fields: [
    R("adbudget", "Votre budget publicitaire mensuel", ["0", "< 10 K DH", "10 à 50 K DH", "50 à 200 K DH", "> 200 K DH"]),
    { id: "channels", label: "Vos canaux actifs", hint: "plusieurs choix possibles", type: "check", req: true, opts: ["Meta (Facebook, Instagram)", "Google", "TikTok", "LinkedIn", "SEO", "Salons", "Bouche-à-oreille", "Prospection téléphonique"] },
    R("leads", "Leads reçus par mois", ["< 50", "50 à 100", "100 à 500", "> 500", "Je ne sais pas"]),
    R("conversion", "Votre taux de transformation lead → client", ["< 5 %", "5 à 15 %", "> 15 %", "Je ne sais pas"]),
    R("speed", "En combien de temps rappelez-vous un nouveau lead ?", ["< 5 min", "< 1 h", "Dans la journée", "Plus", "Je ne sais pas"]),
    { id: "tools", label: "Vos outils", hint: "plusieurs choix possibles", type: "check", req: true, opts: ["Aucun CRM", "Excel / Sheets", "HubSpot", "Zoho", "Salesforce", "Odoo", "Autre CRM", "WhatsApp Business"] },
    R("cacknown", "Connaissez-vous votre coût d’acquisition client (CAC) ?", ["Oui", "À peu près", "Non"]),
    { id: "cacvalue", label: "Votre CAC actuel", hint: "en DH, si vous le connaissez", type: "text", req: false, ph: "ex. 1 500", showIf: (v) => v.cacknown === "Oui" || v.cacknown === "À peu près" },
  ],
};
const OBJECTIFS: Screen = {
  id: "objectifs",
  step: "Objectifs",
  title: "Vos objectifs 2027",
  sub: "C’est la base de votre plan.",
  fields: [
    R("goal", "Votre objectif principal en 2027", ["Plus de leads", "De meilleurs leads", "Mieux convertir", "Réduire le CAC", "Automatiser", "Lancer un nouveau marché"]),
    { id: "blocker", label: "Votre principal blocage aujourd’hui", type: "area", req: true, max: 300 },
    { id: "tried", label: "Ce que vous avez déjà essayé sans résultat", type: "area", req: false, max: 300 },
    { id: "bestclients", label: "Qui sont vos meilleurs clients ?", type: "area", req: true, max: 300 },
    R("horizon", "Quand comptez-vous investir ?", ["Ce mois-ci", "T1 2027", "S1 2027", "Pas défini"]),
  ],
};
/** Appointment funnel: 4 steps, the visitor identifies themselves on the first one. */
export const RDV_SCREENS: Screen[] = [
  {
    id: "vous",
    step: "Vous",
    title: "Faisons connaissance",
    sub: "Pour que votre consultant sache à qui il s’adresse, et pour pré-remplir votre réservation.",
    fields: [
      { id: "first_name", label: "Prénom", type: "text", req: true, half: true, ac: "given-name" },
      { id: "last_name", label: "Nom", type: "text", req: true, half: true, ac: "family-name" },
      { id: "email", label: "E-mail professionnel", type: "email", req: true, half: true, ac: "email", ph: "vous@entreprise.com" },
      { id: "phone", label: "Téléphone (WhatsApp)", type: "tel", req: true, half: true, ac: "tel", ph: "+212 6 00 00 00 00" },
      { id: "company", label: "Entreprise", type: "text", req: false, ac: "organization" },
    ],
  },
  { id: "entreprise", step: "Entreprise", title: "Votre entreprise", sub: "Des ordres de grandeur suffisent.", fields: [...ENTREPRISE_FIELDS(true)] },
  ACQUISITION,
  OBJECTIFS,
];
// The RDV "entreprise" screen has no separate horizon question (it sits in the goals screen): same order as the original page.
/** Payment funnel (post-payment): identity comes from the CRM link, 3 steps. */
export const PAY_SCREENS: Screen[] = [
  { id: "entreprise", step: "Entreprise", title: "Votre entreprise", sub: "Des ordres de grandeur suffisent.", fields: [...ENTREPRISE_FIELDS(true)] },
  ACQUISITION,
  OBJECTIFS,
];

export function scoreLead(d: Record<string, any>) {
  let s = 0;
  const tags: string[] = [];
  if (["10 à 50 K DH", "50 à 200 K DH", "> 200 K DH"].includes(d.adbudget)) s += 25;
  if (["5 à 20 M DH", "20 à 100 M DH", "> 100 M DH"].includes(d.revenue)) s += 20;
  if (["Ce mois-ci", "T1 2027"].includes(d.horizon)) s += 20;
  if (["3 à 10", "Plus de 10"].includes(d.team)) s += 15;
  const slow = ["Dans la journée", "Plus", "Je ne sais pas"].includes(d.speed),
    noCrm = (d.tools || []).some((t: string) => t === "Aucun CRM" || t === "Excel / Sheets"),
    many = ["100 à 500", "> 500"].includes(d.leads);
  if (slow || noCrm || many) {
    s += 10;
    tags.push("besoin co-pilotes");
  }
  if (d.role === "Dirigeant / associé") s += 10;
  if (["50 à 200 K DH", "> 200 K DH"].includes(d.adbudget) || /pub|site|contenu|créa|community|seo/i.test((d.blocker || "") + " " + (d.tried || ""))) tags.push("besoin agence");
  tags.push(s >= 60 ? "chaud" : s >= 35 ? "tiède" : "froid");
  return { score: s, tags };
}

/* ----------------------------- calendar ----------------------------- */
/** Query string passed to the booking widget AND copied to the page's own URL (the CRM embed script reads the page's query string). */
export function calendarParams(c: Contact, extraFromUrl = true): URLSearchParams {
  const q = new URLSearchParams();
  const parts = String(c.name || "").trim().split(/\s+/).filter(Boolean);
  const first = c.first || parts[0] || "",
    last = c.last || parts.slice(1).join(" ");
  if (first) q.set("first_name", first);
  if (last) q.set("last_name", last);
  if (c.email) q.set("email", c.email);
  if (c.whatsapp) q.set("phone", c.whatsapp);
  return q;
}
export function withBriefAnswers(q: URLSearchParams, f: FunnelId, c: Contact) {
  // The brief answers go too (sector, company, role, budget, goal…): the calendar form fills the matching CRM fields by their key.
  const L = store.get<Record<string, any>>("lead", f) || {};
  const utm = store.get<Record<string, string>>("utm") || {};
  const add = (k: string, v: unknown) => {
    const s = Array.isArray(v) ? v.join(", ") : v;
    if (s) q.set(k, String(s).slice(0, 200));
  };
  add("company_name", c.company || L.company);
  add("quels_est_votre_secteur", L.sector);
  add("secteur", L.sector);
  add("sector", L.sector);
  add("titre_du_poste", L.role);
  add("job_title", L.role);
  add("quel_est_votre_budget_marketing_mensuel_estim_v2_", L.adbudget);
  add("quel_rsultat_voulezvous_atteindre_en_priorit_", L.goal);
  Object.keys(utm).forEach((k) => {
    if (utm[k] && typeof utm[k] === "string" && !q.has(k)) q.set(k, utm[k]); // all utm_* and ad click ids
  });
  return q;
}
