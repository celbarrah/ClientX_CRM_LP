// Orchestration CRM : création/mise à jour résiliente, suivi d'étape, envoi final et Google Sheet.
import {
  findContactIdByEmail,
  findContactIdByPhone,
  sanitizeE164Phone,
  triggerWorkflow,
  uploadMedia,
  crmFetch,
  type CrmApiError,
} from "./crm-client";
import { resolveFieldIds, type FieldName } from "./crm-fields";
import { recordSyncError } from "./log";
import {
  buildBriefCompletedMessage,
  buildLeadStartedMessage,
  sendChatAlert,
  shouldAlertStepOne,
} from "./lead-alert";
import { pushBriefToSheet, type SheetWriteResult } from "./sheet";
import { LOCATION_ID } from "./ids";

const FINAL_WORKFLOW_ID = "9a6a3206-0c16-47a3-be85-0568dd098ade";
const STEP_WORKFLOW_ID = "ad6c5011-a919-42cd-b892-d857ffc8f184";

export type BriefSubmitResult =
  | { ok: true; contactId: string; sheet?: SheetWriteResult; alertSent?: boolean }
  | { ok: false; error: string };

const STEP_ONE_FIELDS: FieldName[] = [
  "niche",
  "cid",
  "utm_id",
  "utm_adset",
  "utm_content",
  "utm_campaign",
  "utm_medium",
  "utm_term",
  "utm_source",
  "click_id",
];

const BRIEF_FIELDS: FieldName[] = [
  "niche",
  "brief_activite",
  "brief_services",
  "brief_arguments",
  "brief_couleurs",
  "brief_lien",
  "brief_domaine_oui",
  "brief_domaine",
  "brief_niche_1",
  "brief_contact_crm",
  "brief_horaires",
  "cid",
  "utm_id",
  "utm_adset",
  "utm_content",
  "utm_campaign",
  "utm_medium",
  "utm_term",
  "utm_source",
  "click_id",
];

type CustomField = { id: string; value: unknown; fieldValue: unknown };

function textCustomFields(
  ids: Record<FieldName, string>,
  payload: Record<string, string>,
  names: FieldName[],
): CustomField[] {
  const out: CustomField[] = [];
  payload = { ...payload, click_id: payload["gclid"] || payload["fbclid"] || "" };
  for (const name of names) {
    const id = ids[name];
    const value = payload[name];
    if (!id || value === undefined || value === null) continue;
    const trimmed = String(value).trim();
    if (!trimmed) continue;
    out.push({ id, value: trimmed, fieldValue: trimmed });
  }
  return out;
}

export function computeBriefScore(
  p: Record<string, string>,
  assets?: { logo?: boolean; photos?: boolean },
  stepNumber?: number,
): number {
  // Si le numéro d'étape est fourni (1 à 6), le score est exactement proportionnel
  // aux 6 étapes du formulaire : Étape 1 = 17 %, 2 = 33 %, 3 = 50 %, 4 = 67 %, 5 = 83 %, 6 = 100 %
  if (typeof stepNumber === "number" && stepNumber >= 1 && stepNumber <= 6) {
    return Math.round((stepNumber / 6) * 100);
  }

  const has = (key: string) => Boolean((p[key] ?? "").trim());
  const stepWeight = 100 / 6; // 16.6667 % par étape (6 étapes au total)

  const groups = [
    // Étape 1 : Coordonnées et entreprise (1/6 = 16.67 %)
    {
      done: ["first_name", "last_name", "email", "phone", "company_name", "city", "niche"].map(has),
    },
    // Étape 2 : Ce que vous faites (1/6 = 16.67 %)
    { done: ["brief_activite", "brief_services", "brief_arguments"].map(has) },
    // Étape 3 : Votre image (1/6 = 16.67 %)
    {
      done: [
        Boolean(assets?.logo || p["logo_url"] || p["brief_logo"]),
        Boolean(assets?.photos || p["photos_urls"] || p["brief_photos"]),
        has("brief_couleurs"),
      ],
    },
    // Étape 4 : Présence en ligne (1/6 = 16.67 %)
    { done: ["brief_lien", "brief_domaine_oui", "brief_domaine"].map(has) },
    // Étape 5 : Spécificités métier (1/6 = 16.67 %)
    { done: [has("brief_niche_1")] },
    // Étape 6 : Contact & réception (1/6 = 16.67 %)
    { done: ["brief_contact_crm", "brief_horaires"].map(has) },
  ];

  let score = 0;
  for (const group of groups) {
    const filled = group.done.filter(Boolean).length;
    score += (stepWeight * filled) / group.done.length;
  }
  return Math.max(0, Math.min(100, Math.round(score)));
}

function scoreField(ids: Record<FieldName, string>, score: number): CustomField | null {
  const id = ids["brief_lp_score"];
  if (!id) return null;
  const val = `${score} %`;
  return { id, value: val, fieldValue: val };
}

function standardContactData(p: Record<string, string>): Record<string, unknown> {
  const phone = sanitizeE164Phone(p["phone"] ?? "");
  const email = (p["email"] ?? "").trim();
  return {
    ...(p["first_name"] ? { firstName: p["first_name"].trim() } : {}),
    ...(p["last_name"] ? { lastName: p["last_name"].trim() } : {}),
    ...(p["name"] ? { name: p["name"].trim() } : {}),
    ...(email ? { email } : {}),
    ...(phone ? { phone } : {}),
    ...(p["company_name"] ? { companyName: p["company_name"].trim() } : {}),
    ...(p["city"] ? { city: p["city"].trim() } : {}),
  };
}

// Écrit les champs standard et les champs personnalisés avec reprise résiliente champ par champ.
// Aucun tag n'est jamais posé sur la fiche : les tags déclenchent les automatisations du CRM.
// notFound=true signifie que l'identifiant de fiche fourni (cid) ne correspond à aucun contact.
async function writeContact(
  contactId: string,
  standard: Record<string, unknown>,
  customFields: CustomField[],
): Promise<{ ok: boolean; notFound: boolean }> {
  const put = (body: Record<string, unknown>) =>
    crmFetch(`/contacts/${contactId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

  try {
    await put({
      ...standard,
      ...(customFields.length > 0 ? { customFields } : {}),
    });
    return { ok: true, notFound: false };
  } catch (err) {
    if ((err as CrmApiError).status === 404) return { ok: false, notFound: true };
    console.warn(`Écriture groupée sur ${contactId} refusée, reprise champ par champ :`, err);
  }

  let ok = false;

  // 1. Sauvegarder d'abord les champs standard
  try {
    await put({ ...standard });
    ok = true;
  } catch (e) {
    console.warn(`Mise à jour standard échouée sur ${contactId} :`, e);
  }

  // 2. Sauvegarder chaque champ personnalisé indépendamment
  for (const f of customFields) {
    try {
      await put({ customFields: [f] });
      ok = true;
    } catch (fieldErr) {
      console.warn(`Champ personnalisé ${f.id} ignoré sur ${contactId} :`, fieldErr);
    }
  }

  return { ok, notFound: false };
}

// Détermine la fiche à mettre à jour :
// 1. un identifiant explicite (cid = contact.id du CRM) est utilisé tel quel, sans aucune recherche ;
// 2. sinon recherche par téléphone E.164 puis par e-mail ;
// 3. sinon création d'une nouvelle fiche (jamais de doublon).
async function ensureContact(
  standard: Record<string, unknown>,
  explicitContactId?: string,
): Promise<{ contactId: string; created: boolean }> {
  const explicit = (explicitContactId ?? "").trim();
  if (explicit) return { contactId: explicit, created: false };

  const phone = typeof standard["phone"] === "string" ? standard["phone"] : "";
  const email = typeof standard["email"] === "string" ? standard["email"] : "";

  let contactId = "";
  if (phone) contactId = (await findContactIdByPhone(phone)) ?? "";
  if (!contactId && email) contactId = (await findContactIdByEmail(email).catch(() => null)) ?? "";
  if (contactId) return { contactId, created: false };

  try {
    const createRes = await crmFetch<{ contact?: { id?: string }; id?: string }>("/contacts/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        locationId: LOCATION_ID,
        ...standard,
      }),
    });
    const newId = createRes.contact?.id ?? createRes.id ?? "";
    if (newId) return { contactId: newId, created: true };
  } catch (createErr) {
    const apiErr = createErr as CrmApiError;
    const meta = apiErr.data?.["meta"] as Record<string, unknown> | undefined;
    const matching =
      typeof meta?.["matchingContactId"] === "string" ? meta["matchingContactId"] : undefined;
    const fromError =
      (typeof apiErr.data?.["contactId"] === "string" ? apiErr.data["contactId"] : undefined) ??
      matching ??
      "";
    if (fromError) return { contactId: fromError, created: false };

    // Doublon refusé par le CRM : on refait une recherche immédiate
    let retryId = "";
    if (phone) retryId = (await findContactIdByPhone(phone)) ?? "";
    if (!retryId && email) retryId = (await findContactIdByEmail(email).catch(() => null)) ?? "";
    if (retryId) return { contactId: retryId, created: false };

    // Téléphone refusé : nouvelle tentative de création sans le téléphone
    if (phone && email) {
      try {
        const fallbackStandard = { ...standard };
        delete fallbackStandard["phone"];
        const fallbackRes = await crmFetch<{ contact?: { id?: string } }>("/contacts/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locationId: LOCATION_ID,
            ...fallbackStandard,
          }),
        });
        const fallbackId = fallbackRes.contact?.id ?? "";
        if (fallbackId) return { contactId: fallbackId, created: true };
      } catch {
        // Dernier recours : relancer l'erreur initiale
      }
    }

    throw createErr;
  }

  throw new Error("Création de la fiche contact impossible");
}

// Score de complétion déjà enregistré sur la fiche, AVANT la mise à jour en cours.
// Sert à ne pas renvoyer deux fois l'alerte « nouveau lead » pour la même personne,
// sans jamais poser de tag sur la fiche (les tags déclenchent les automatisations du CRM).
async function getStoredBriefScore(contactId: string, scoreFieldId: string): Promise<string> {
  if (!scoreFieldId) return "";
  try {
    const res = await crmFetch<{ contact?: { customFields?: unknown } }>(`/contacts/${contactId}`);
    const fields = res.contact?.customFields;
    if (!Array.isArray(fields)) return "";
    for (const field of fields) {
      if (!field || typeof field !== "object") continue;
      const record = field as Record<string, unknown>;
      if (record["id"] !== scoreFieldId) continue;
      const value = record["value"] ?? record["fieldValue"];
      return typeof value === "string" ? value.trim() : "";
    }
    return "";
  } catch {
    return "";
  }
}

interface UpsertResult {
  contactId: string;
  created: boolean;
  previousScore: string;
}

// Met à jour la fiche (existante ou nouvelle) sans JAMAIS créer de doublon.
// Aucun tag n'est posé sur la fiche : les tags déclenchent les automatisations du CRM.
async function upsertContact(
  standard: Record<string, unknown>,
  customFields: CustomField[],
  explicitContactId?: string,
  scoreFieldId?: string,
): Promise<UpsertResult> {
  const target = await ensureContact(standard, explicitContactId);

  // Score déjà enregistré avant l'écriture (pour ne pas doubler l'alerte « nouveau lead »)
  const previousScore = target.created
    ? ""
    : await getStoredBriefScore(target.contactId, scoreFieldId ?? "");

  const write = await writeContact(target.contactId, standard, customFields);

  // Identifiant périmé (cid d'une fiche supprimée) : on retrouve ou crée la fiche, puis on réécrit.
  if (write.notFound) {
    const fallback = await ensureContact(standard, "");
    const fallbackScore = fallback.created
      ? ""
      : await getStoredBriefScore(fallback.contactId, scoreFieldId ?? "");
    await writeContact(fallback.contactId, standard, customFields);
    return {
      contactId: fallback.contactId,
      created: fallback.created,
      previousScore: fallbackScore,
    };
  }

  return { contactId: target.contactId, created: target.created, previousScore };
}

// Upload média avec 1 retry automatique
async function safeUploadMedia(file: File): Promise<{ url: string; name: string } | null> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      return await uploadMedia(file);
    } catch (err) {
      if (attempt === 1) {
        await new Promise((r) => setTimeout(r, 400));
      } else {
        console.warn(`Échec upload pour ${file.name}:`, err);
      }
    }
  }
  return null;
}

export async function syncStepOneContact(
  payload: Record<string, string>,
  explicitContactId?: string,
): Promise<BriefSubmitResult> {
  try {
    const ids = await resolveFieldIds();
    const customFields = textCustomFields(ids, payload, STEP_ONE_FIELDS);
    const score = computeBriefScore(payload, undefined, 1);
    const scoreEntry = scoreField(ids, score);
    if (scoreEntry) customFields.push(scoreEntry);

    const standard = standardContactData(payload);
    // cid = contact.id du CRM : la fiche est mise à jour directement, sans recherche.
    const rawContactId = (explicitContactId ?? payload["contact_id"] ?? "").trim();
    const knownId = rawContactId.length >= 12 ? rawContactId : undefined;

    const { contactId, previousScore } = await upsertContact(
      standard,
      customFields,
      knownId,
      ids["brief_lp_score"],
    );

    // Déclenche l'automatisation #2 pour l'étape 1
    await triggerWorkflow(contactId, STEP_WORKFLOW_ID).catch((e) =>
      recordSyncError({
        step: "Étape 1",
        target: "WORKFLOW",
        contactId,
        email: payload["email"],
        phone: payload["phone"],
        message: `Workflow step 1 non déclenché : ${String(e)}`,
      }),
    );

    // Alerte Google Chat dès la fin de l'étape 1 (une seule fois par lead) :
    // l'équipe est prévenue sans attendre la fin du brief.
    let alertSent: boolean | undefined;
    if (shouldAlertStepOne(previousScore)) {
      alertSent = await sendChatAlert(buildLeadStartedMessage(payload, contactId, score));
      if (!alertSent) {
        recordSyncError({
          step: "Étape 1",
          target: "CHAT",
          contactId,
          email: payload["email"],
          phone: payload["phone"],
          message: "Alerte Google Chat « nouveau lead » non envoyée",
        });
      }
    }

    // Envoi synchrone vers le Google Sheet (onglet « Brief LP »)
    const sheet = await pushBriefToSheet({ payload, contactId, score, stage: "Étape 1" });

    return { ok: true, contactId, sheet, ...(alertSent === undefined ? {} : { alertSent }) };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    recordSyncError({
      step: "Étape 1",
      target: "CRM",
      email: payload["email"],
      phone: payload["phone"],
      message: `syncStepOneContact failed : ${msg}`,
      payloadSummary: { company: payload["company_name"] || "", city: payload["city"] || "" },
    });
    return { ok: false, error: msg };
  }
}

export async function triggerStepProgress(
  contactId: string | undefined,
  stepNumber: number,
  payload?: Record<string, string>,
  files?: { logo?: File | null; photos?: File[] },
): Promise<BriefSubmitResult> {
  const data = payload ?? {};
  let targetId = contactId?.trim() || "";

  // cid fourni : la fiche est utilisée telle quelle, sans aucune recherche.
  // Sinon on retrouve ou crée le contact (téléphone, e-mail, puis création).
  if (!targetId) {
    const phone = data["phone"];
    const email = data["email"];
    if (phone) targetId = (await findContactIdByPhone(phone)) ?? "";
    if (!targetId && email) targetId = (await findContactIdByEmail(email).catch(() => null)) ?? "";
    if (!targetId && Object.keys(data).length > 0) {
      const sync = await syncStepOneContact(data);
      if (sync.ok) targetId = sync.contactId;
    }
  }

  if (!targetId) {
    recordSyncError({
      step: `Étape ${stepNumber}`,
      target: "CRM",
      email: data["email"],
      phone: data["phone"],
      message: "Contact introuvable pour le suivi d'étape",
    });
    return { ok: false, error: "Contact introuvable pour le suivi d'étape" };
  }

  try {
    const ids = await resolveFieldIds();
    const customFields = textCustomFields(ids, data, BRIEF_FIELDS);

    let logoUrl: string | undefined;
    const photoUrls: string[] = [];

    // Téléversement du logo (étape 3)
    if (files?.logo && ids.brief_logo) {
      const up = await safeUploadMedia(files.logo);
      if (up) {
        customFields.push({ id: ids.brief_logo, value: [up], fieldValue: [up] });
        logoUrl = up.url;
      }
    }

    // Téléversement des photos (étape 3)
    const photos = files?.photos ?? [];
    if (photos.length > 0 && ids.brief_photos) {
      const upList: { url: string; name: string }[] = [];
      for (const p of photos) {
        const up = await safeUploadMedia(p);
        if (up) upList.push(up);
      }
      if (upList.length > 0) {
        customFields.push({ id: ids.brief_photos, value: upList, fieldValue: upList });
        photoUrls.push(...upList.map((u) => u.url));
      }
    }

    const score = computeBriefScore(
      data,
      {
        logo: Boolean(logoUrl),
        photos: photoUrls.length > 0,
      },
      stepNumber,
    );
    const scoreEntry = scoreField(ids, score);
    if (scoreEntry) customFields.push(scoreEntry);

    // Mise à jour de la fiche contact (champs + fichiers), sans aucun tag
    const standard = standardContactData(data);
    const write = await writeContact(targetId, standard, customFields);

    // Identifiant périmé : on retrouve ou crée la fiche, puis on réécrit les mêmes champs.
    if (write.notFound) {
      const fallback = await ensureContact(standard, "");
      targetId = fallback.contactId;
      await writeContact(targetId, standard, customFields);
    }

    // Déclenchement de l'automatisation #2
    await triggerWorkflow(targetId, STEP_WORKFLOW_ID).catch((e) =>
      recordSyncError({
        step: `Étape ${stepNumber}`,
        target: "WORKFLOW",
        contactId: targetId,
        email: data["email"],
        phone: data["phone"],
        message: `Workflow step ${stepNumber} non déclenché : ${String(e)}`,
      }),
    );

    // Synchronisation vers le Google Sheet (onglet « Brief LP »)
    const sheet = await pushBriefToSheet({
      payload: data,
      contactId: targetId,
      score,
      stage: `Étape ${stepNumber}`,
      ...(logoUrl ? { logoUrl } : {}),
      ...(photoUrls.length > 0 ? { photoUrls } : {}),
    });

    return { ok: true, contactId: targetId, sheet };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    recordSyncError({
      step: `Étape ${stepNumber}`,
      target: "CRM",
      contactId: targetId,
      email: data["email"],
      phone: data["phone"],
      message: `triggerStepProgress (${stepNumber}) a échoué: ${msg}`,
    });
    return { ok: false, error: msg };
  }
}

export async function submitBriefToCrm(form: FormData): Promise<BriefSubmitResult> {
  const raw = form.get("payload");
  if (typeof raw !== "string") return { ok: false, error: "Données manquantes" };
  const p = JSON.parse(raw) as Record<string, string>;

  let logoUrl: string | undefined;
  const photoUrls: string[] = [];

  try {
    const ids = await resolveFieldIds();
    const customFields = textCustomFields(ids, p, BRIEF_FIELDS);

    const logo = form.get("logo");
    if (logo instanceof File && logo.size > 0 && ids.brief_logo) {
      const up = await safeUploadMedia(logo);
      if (up) {
        customFields.push({ id: ids.brief_logo, value: [up], fieldValue: [up] });
        logoUrl = up.url;
      }
    }

    const photos = form.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (photos.length > 0 && ids.brief_photos) {
      const upList: { url: string; name: string }[] = [];
      for (const ph of photos) {
        const up = await safeUploadMedia(ph);
        if (up) upList.push(up);
      }
      if (upList.length > 0) {
        customFields.push({ id: ids.brief_photos, value: upList, fieldValue: upList });
        photoUrls.push(...upList.map((u) => u.url));
      }
    }

    const scoreEntry = scoreField(ids, 100);
    if (scoreEntry) customFields.push(scoreEntry);

    // cid = contact.id du CRM : la fiche est mise à jour directement, sans recherche.
    const rawContactId = (p["contact_id"] ?? "").trim();
    const knownContactId = rawContactId.length >= 12 ? rawContactId : undefined;

    const { contactId } = await upsertContact(
      standardContactData(p),
      customFields,
      knownContactId,
      ids["brief_lp_score"],
    );

    // Déclenche l'automatisation #1 (workflow final)
    await triggerWorkflow(contactId, FINAL_WORKFLOW_ID).catch((e) =>
      recordSyncError({
        step: "Final (Étape 6)",
        target: "WORKFLOW",
        contactId,
        email: p["email"],
        phone: p["phone"],
        message: `Workflow final non déclenché : ${String(e)}`,
      }),
    );

    // Notification Google Chat de fin de brief (l'alerte « nouveau lead » est
    // partie dès l'étape 1 ; celle-ci confirme que le dossier est complet).
    const alerted = await sendChatAlert(buildBriefCompletedMessage(p, contactId));
    if (!alerted) {
      recordSyncError({
        step: "Final (Étape 6)",
        target: "CHAT",
        contactId,
        email: p["email"],
        phone: p["phone"],
        message: "Alerte Google Chat « brief complété » non envoyée",
      });
    }

    // Mise à jour finale du Google Sheet
    const sheet = await pushBriefToSheet({
      payload: p,
      contactId,
      score: 100,
      stage: "Brief envoyé",
      ...(logoUrl ? { logoUrl } : {}),
      ...(photoUrls.length > 0 ? { photoUrls } : {}),
    });

    return { ok: true, contactId, sheet };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    recordSyncError({
      step: "Final (Étape 6)",
      target: "CRM",
      email: p["email"],
      phone: p["phone"],
      message: `submitBriefToCrm failed : ${msg}`,
    });
    return { ok: false, error: msg };
  }
}
