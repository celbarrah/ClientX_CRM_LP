// Résolution dynamique des identifiants de champs personnalisés du CRM.
import { crmFetch } from "./crm-client";
import { CF, LOCATION_ID } from "./ids";

const LEGACY_API_VERSION = "2021-07-28";

export const FIELD_KEYS = {
  niche: "secteur_dactivit",
  brief_activite: "brief_activite",
  brief_services: "brief_services",
  brief_arguments: "brief_arguments",
  brief_logo: "brief_logo",
  brief_photos: "brief_photos",
  brief_couleurs: "brief_couleurs",
  brief_lien: "brief_lien",
  brief_domaine_oui: "brief_domaine_oui",
  brief_domaine: "brief_domaine",
  brief_niche_1: "brief_niche_1",
  brief_contact_crm: "brief_contact_crm",
  brief_horaires: "brief_horaires",
  brief_lp_score: "brief_lp_score",
  cid: "cid",
  utm_id: "utm_id",
  utm_adset: "utm_adset",
  utm_content: "utm_content",
  utm_campaign: "utm_campaign",
  utm_medium: "contactutm_medium",
  utm_term: "utm_term",
  utm_source: "utm_source",
  click_id: "fb_gclid",
} as const;

export type FieldName = keyof typeof FIELD_KEYS;

let fieldIdCache: { ids: Record<FieldName, string>; at: number } | null = null;
const FIELD_CACHE_TTL = 10 * 60 * 1000;

export async function resolveFieldIds(): Promise<Record<FieldName, string>> {
  if (fieldIdCache && Date.now() - fieldIdCache.at < FIELD_CACHE_TTL) return fieldIdCache.ids;

  let byKey: Map<string, string> | null = null;
  for (let attempt = 1; attempt <= 2 && !byKey; attempt++) {
    try {
      const res = await crmFetch<{
        customFields?: { id: string; fieldKey?: string; name?: string }[];
      }>(`/locations/${LOCATION_ID}/customFields`, {}, LEGACY_API_VERSION);

      const map = new Map<string, string>();
      const sanitizeKey = (k: string) =>
        k
          .replaceAll("{", "")
          .replaceAll("}", "")
          .replace(/^contact\./, "")
          .toLowerCase()
          .trim();

      for (const f of res.customFields ?? []) {
        const id = f.id;
        if (!id) continue;
        if (f.fieldKey) {
          const sk = sanitizeKey(f.fieldKey);
          map.set(sk, id);
          map.set(sk.replace(/_/g, ""), id);
        }
        if (f.name) {
          const cn = f.name.toLowerCase().trim();
          map.set(cn, id);
          map.set(cn.replace(/\s+/g, "_"), id);
          map.set(cn.replace(/[\s_]+/g, ""), id);
        }
      }
      byKey = map;
    } catch (err) {
      console.warn(`Lecture des champs CRM (essai ${attempt}/2) impossible :`, err);
    }
  }

  const ids = {} as Record<FieldName, string>;
  for (const name of Object.keys(FIELD_KEYS) as FieldName[]) {
    const targetKey = FIELD_KEYS[name].toLowerCase();
    const id =
      byKey?.get(targetKey) ||
      byKey?.get(targetKey.replace(/_/g, " ")) ||
      byKey?.get(targetKey.replace(/_/g, "")) ||
      byKey?.get(name.toLowerCase()) ||
      byKey?.get(name.toLowerCase().replace(/_/g, " ")) ||
      byKey?.get(name.toLowerCase().replace(/_/g, ""));
    ids[name] = id || CF[name] || "";
  }

  // Seuls les vrais identifiants CRM (chaînes opaques) sont envoyés
  for (const name of Object.keys(ids) as FieldName[]) {
    if (!/^[A-Za-z0-9]{15,}$/.test(ids[name] ?? "")) {
      ids[name] = "";
    }
  }

  if (byKey) fieldIdCache = { ids, at: Date.now() };
  return ids;
}
