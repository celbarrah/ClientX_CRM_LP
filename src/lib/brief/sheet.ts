// Envoi et mise à jour des leads dans le Google Sheet (Google Apps Script multi-onglets v5).
// - Onglet cible passé par le paramètre d'URL `tab` → « Brief LP » (jamais « Briefs »)
// - Payload PLAT : le script écrit chaque clé du corps dans sa propre colonne
//   (et crée la colonne automatiquement si elle n'existe pas encore)
// - Upsert géré par le script : contact_id, puis email, puis téléphone
// - Ne masque JAMAIS un échec : le résultat est renvoyé à l'appelant et journalisé

import { ENV } from "./env";
import { recordSyncError } from "./log";

const SHEET_NAME = "Brief LP";
const SITE = "site.clientx.ai";

export interface SheetWriteResult {
  ok: boolean;
  action?: "inserted" | "updated";
  row?: number;
  error?: string;
}

// Script URL and shared key: BRIEF_SHEET_URL (…/exec?key=…), the same Apps Script as the other forms. Server only.
function sheetTarget(): { base: string; secret: string } {
  const raw = (ENV["BRIEF_SHEET_URL"] || "").trim();
  const [base = "", query = ""] = raw.split("?");
  return { base, secret: (ENV["SHEET_SECRET_KEY"] || new URLSearchParams(query).get("key") || "").trim() };
}

export interface SheetLeadInput {
  payload: Record<string, string>;
  contactId: string;
  score: number;
  stage: string;
  logoUrl?: string | undefined;
  photoUrls?: string[] | undefined;
}

interface ScriptReply {
  ok?: boolean;
  error?: string;
  action?: string;
  row?: number;
  tab?: string;
  version?: string;
}

function normalizeTab(value: string | undefined): string {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

// Le script conserve le téléphone s'il est en chiffres ; un « + » initial est perdu
// lors d'une mise à jour de ligne. On envoie donc les chiffres (indicatif inclus).
function digitsOnlyPhone(value: string | undefined): string {
  return String(value ?? "").replace(/[^\d]/g, "");
}

export async function pushBriefToSheet(input: SheetLeadInput): Promise<SheetWriteResult> {
  const { payload, contactId, score, stage, logoUrl, photoUrls } = input;
  const p = payload ?? {};

  const cleanPhotos = (
    photoUrls && photoUrls.length > 0 ? photoUrls : (p["photos_urls"] || "").split("\n")
  )
    .map((s) => s.trim())
    .filter(Boolean);

  // Payload PLAT attendu par le script multi-onglets v5.
  const bodyData: Record<string, string> = {
    site: SITE,
    contact_id: contactId || p["contact_id"] || "",
    first_name: p["first_name"] ?? "",
    last_name: p["last_name"] ?? "",
    name: p["name"] ?? [p["first_name"], p["last_name"]].filter(Boolean).join(" "),
    email: p["email"] ?? "",
    phone: digitsOnlyPhone(p["phone"]),
    company_name: p["company_name"] ?? "",
    city: p["city"] ?? "",
    niche: p["niche"] ?? "",
    brief_activite: p["brief_activite"] ?? "",
    brief_services: p["brief_services"] ?? "",
    brief_arguments: p["brief_arguments"] ?? "",
    brief_couleurs: p["brief_couleurs"] ?? "",
    brief_lien: p["brief_lien"] ?? "",
    brief_domaine_oui: p["brief_domaine_oui"] ?? "",
    brief_domaine: p["brief_domaine"] ?? "",
    brief_niche_1: p["brief_niche_1"] ?? "",
    brief_contact_crm: p["brief_contact_crm"] ?? "",
    brief_horaires: p["brief_horaires"] ?? "",
    brief_logo: logoUrl || p["logo_url"] || "",
    brief_photos: cleanPhotos.join(", "),
    brief_lp_score: `${score} %`,
    step_reached: stage,
    cid: p["cid"] ?? "",
    utm_source: p["utm_source"] ?? "",
    utm_medium: p["utm_medium"] ?? "",
    utm_campaign: p["utm_campaign"] ?? "",
    utm_content: p["utm_content"] ?? "",
    utm_term: p["utm_term"] ?? "",
    utm_adset: p["utm_adset"] ?? "",
    utm_id: p["utm_id"] ?? "",
    gclid: p["gclid"] ?? "",
    fbclid: p["fbclid"] ?? "",
    page: p["page"] ?? "",
    referrer: p["referrer"] ?? "",
  };

  const { base, secret } = sheetTarget();
  if (!base || !secret) {
    const msg = "BRIEF_SHEET_URL absent ou sans clé";
    recordSyncError({
      step: stage,
      target: "SHEET",
      email: p["email"],
      phone: p["phone"],
      contactId,
      message: msg,
      payloadSummary: { email: p["email"] || "", phone: p["phone"] || "", stage },
    });
    return { ok: false, error: msg };
  }

  const requestBody = { key: secret, action: "upsert", ...bodyData };

  const attemptOnce = async () => {
    const url = `${base}?key=${encodeURIComponent(secret)}&tab=${encodeURIComponent(
      SHEET_NAME,
    )}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(requestBody),
      redirect: "follow",
    });
    const text = await res.text();
    let parsed: ScriptReply | null = null;
    try {
      parsed = JSON.parse(text) as ScriptReply;
    } catch {
      parsed = null;
    }
    return { status: res.status, text, parsed };
  };

  let lastError = "Échec inconnu";

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const reply = await attemptOnce();

      if (reply.status !== 200) {
        lastError = `HTTP ${reply.status} — ${reply.text.slice(0, 200)}`;
      } else if (!reply.parsed) {
        lastError = `Réponse non JSON du script — ${reply.text.slice(0, 200)}`;
      } else if (reply.parsed.ok === false) {
        lastError = `Script refusé : ${reply.parsed.error ?? "erreur"}${
          reply.parsed.error === "unauthorized"
            ? " (clé partagée différente de celle du script déployé)"
            : ""
        }`;
      } else if (reply.parsed.action !== "inserted" && reply.parsed.action !== "updated") {
        // Le script répond « ok » sans écrire de ligne : déploiement obsolète.
        lastError = `Le script a répondu sans écrire de ligne (version ${
          reply.parsed.version ?? "inconnue"
        }). Vérifiez que le déploiement est bien la version multi-onglets v5.`;
      } else if (
        reply.parsed.tab !== undefined &&
        normalizeTab(reply.parsed.tab) !== normalizeTab(SHEET_NAME)
      ) {
        // Garde-fou : on ne veut jamais écrire dans un autre onglet (« Briefs »).
        lastError = `Le script a écrit dans l'onglet « ${reply.parsed.tab} » au lieu de « ${SHEET_NAME} ».`;
      } else {
        return {
          ok: true,
          action: reply.parsed.action,
          ...(typeof reply.parsed.row === "number" ? { row: reply.parsed.row } : {}),
        };
      }
    } catch (err) {
      lastError = `Exception réseau : ${err instanceof Error ? err.message : String(err)}`;
    }

    if (attempt === 1) await new Promise((r) => setTimeout(r, 600));
  }

  recordSyncError({
    step: stage,
    target: "SHEET",
    email: p["email"],
    phone: p["phone"],
    contactId,
    message: `Écriture Google Sheet impossible — ${lastError}`,
    payloadSummary: { email: p["email"] || "", phone: p["phone"] || "", stage },
  });

  return { ok: false, error: lastError };
}
