"use client";

import { useEffect, useRef, useState } from "react";
import { buildPayload, buildStepOnePayload, type BriefData, type BriefInitial } from "./constants";

const STORAGE_KEY = "clientx_brief_contact_id";

// Synchronisation CRM garantie pour chaque étape du brief :
// - Étape 1 : retrouve ou crée la fiche contact dans le CRM, puis déclenche l'automatisation #2 (suivi d'étape)
// - Étapes 2 à 5 : déclenche systématiquement l'automatisation #2 avec l'identifiant du contact
export function useStepSync(data: BriefData, initial: BriefInitial) {
  // Récupère l'ID depuis l'URL (?cid=), la session ou l'état local
  const [contactId, setContactId] = useState<string | null>(() => {
    if (typeof window === "undefined") return initial.cid?.trim() || null;
    return initial.cid?.trim() || sessionStorage.getItem(STORAGE_KEY) || null;
  });

  // contactIdRef permet un accès synchrone immédiat dans le même tick d'exécution
  const contactIdRef = useRef<string | null>(contactId);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    contactIdRef.current = contactId;
    if (contactId && typeof window !== "undefined") {
      try {
        sessionStorage.setItem(STORAGE_KEY, contactId);
      } catch {}
    }
  }, [contactId]);

  function persistId(id: string | null) {
    if (!id) return;
    contactIdRef.current = id;
    setContactId(id);
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem(STORAGE_KEY, id);
      } catch {}
    }
  }

  // Étape 1 : crée ou retrouve le contact, puis déclenche l'automatisation #2
  async function syncStepOne(): Promise<string | null> {
    setSyncing(true);
    try {
      const payload = {
        ...buildStepOnePayload(data, initial),
        contact_id: contactIdRef.current || initial.cid?.trim() || "",
      };
      const res = await fetch("/api/brief-step", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          step: 1,
          payload,
          contactId: contactIdRef.current || undefined,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; contactId?: string };
      const id = json.contactId ?? null;
      if (id) persistId(id);
      return id;
    } catch (err) {
      console.error("Échec syncStepOne:", err);
      return contactIdRef.current;
    } finally {
      setSyncing(false);
    }
  }

  // Étapes 2 à 5 : met à jour la fiche du contact (champs + fichiers de l'étape 3),
  // puis déclenche systématiquement l'automatisation #2.
  async function notifyStepProgress(stepNumber: number): Promise<string | null> {
    setSyncing(true);
    try {
      const currentId = contactIdRef.current || initial.cid?.trim() || "";
      const form = new FormData();
      form.append("step", String(stepNumber));
      if (currentId) form.append("contactId", currentId);
      form.append("payload", JSON.stringify(buildPayload(data, initial)));

      // Étape 3 : le logo et les photos sont transmis avec la mise à jour de la fiche.
      if (stepNumber === 3) {
        if (data.logo) form.append("logo", data.logo, data.logo.name);
        for (const photo of data.photos) form.append("photos", photo, photo.name);
      }

      const res = await fetch("/api/brief-step", { method: "POST", body: form });
      const json = (await res.json()) as { ok?: boolean; contactId?: string };
      const id = json.contactId ?? currentId ?? null;
      if (id) persistId(id);
      return id;
    } catch (err) {
      console.error(`Échec notifyStepProgress (étape ${stepNumber}):`, err);
      return contactIdRef.current;
    } finally {
      setSyncing(false);
    }
  }

  return {
    contactId,
    contactIdRef,
    syncing,
    syncStepOne,
    notifyStepProgress,
  };
}
