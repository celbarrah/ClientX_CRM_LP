import { ENV } from "./env";

// Alertes Google Chat pour les leads du brief LP.
// - « Nouveau lead » : envoyée dès la fin de l'étape 1, une seule fois par lead
// - « Brief complété » : envoyée à l'envoi final (étape 6)
// Le webhook est lu à l'appel (process.env), jamais au chargement du module,
// et son URL n'est jamais journalisée (elle contient la clé et le jeton).

// Règle d'unicité : on n'alerte que si la fiche n'a pas encore de score de complétion,
// c'est-à-dire si c'est la première fois que ce lead valide l'étape 1.
// Aucun tag n'est posé sur la fiche : les tags déclenchent les automatisations du CRM.
export function shouldAlertStepOne(previousScore: string | null | undefined): boolean {
  return !String(previousScore ?? "").trim();
}

function line(label: string, value?: string): string {
  const clean = (value ?? "").trim();
  return `• *${label}* : ${clean || "—"}`;
}

function contactName(p: Record<string, string>): string {
  const full = [p["first_name"], p["last_name"]]
    .map((part) => (part ?? "").trim())
    .filter(Boolean)
    .join(" ");
  return full || (p["name"] ?? "").trim();
}

function sourceLabel(p: Record<string, string>): string {
  const parts = [p["utm_source"], p["utm_campaign"], p["utm_medium"]]
    .map((part) => (part ?? "").trim())
    .filter(Boolean);
  return parts.length > 0 ? parts.join(" / ") : "direct";
}

export function buildLeadStartedMessage(
  p: Record<string, string>,
  contactId: string,
  score: number,
): string {
  return [
    "🔔 *Nouveau lead — Brief LP (étape 1)*",
    line("Entreprise", p["company_name"]),
    line("Ville", p["city"]),
    line("Activité", p["niche"]),
    line("Contact", contactName(p)),
    line("Téléphone", p["phone"]),
    line("E-mail", p["email"]),
    line("Complétion", `${score} %`),
    line("Source", sourceLabel(p)),
    line("Fiche contact", contactId),
  ].join("\n");
}

export function buildBriefCompletedMessage(p: Record<string, string>, contactId: string): string {
  return [
    "✅ *Brief LP complété* — 100 %",
    line("Entreprise", p["company_name"]),
    line("Ville", p["city"]),
    line("Activité", p["niche"]),
    line("Contact", contactName(p)),
    line("Téléphone", p["phone"]),
    line("E-mail", p["email"]),
    line("Reçoit les demandes", p["brief_contact_crm"]),
    line("Horaires", p["brief_horaires"]),
    line("Source", sourceLabel(p)),
    line("Fiche contact", contactId),
  ].join("\n");
}

export async function sendChatAlert(text: string): Promise<boolean> {
  // The Morocco room, unless a room is dedicated to the brief.
  const webhook = ENV["GOOGLE_CHAT_WEBHOOK_URL_BRIEF"] || ENV["GOOGLE_CHAT_WEBHOOK_URL_MA"] || ENV["GOOGLE_CHAT_WEBHOOK_URL"];
  if (!webhook) {
    console.warn("GOOGLE_CHAT_WEBHOOK_URL absent : alerte Google Chat non envoyée");
    return false;
  }
  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) {
      console.warn(`Alerte Google Chat refusée (HTTP ${res.status})`);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Alerte Google Chat impossible :", err instanceof Error ? err.message : err);
    return false;
  }
}
