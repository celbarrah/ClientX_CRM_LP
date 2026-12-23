"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Lock } from "lucide-react";
import {
  NICHES,
  buildPayload,
  normalizePhone,
  parsePhoneParts,
  type BriefData,
  type BriefErrors,
  type BriefInitial,
} from "./constants";
import { Step1, Step2, Step3, Step4, Step5, Step6 } from "./steps";
import { useObjectUrl, useObjectUrls } from "./use-file-preview";
import { useStepSync } from "./use-step-sync";
import { SuccessScreen, WelcomeScreen } from "./screens";

const STEP_METAS = [
  { num: 1, label: "Votre entreprise", short: "Identité" },
  { num: 2, label: "Ce que vous faites", short: "Offre" },
  { num: 3, label: "Votre image & univers", short: "Visuels" },
  { num: 4, label: "Présence en ligne", short: "Liens" },
  { num: 5, label: "Activité en détail", short: "Spécificités" },
  { num: 6, label: "Contact & réception", short: "Réception" },
];

function validateStep(data: BriefData, current: number): BriefErrors {
  const e: BriefErrors = {};
  if (current === 1) {
    if (!data.firstName.trim()) e.firstName = "Indiquez votre prénom";
    if (!data.lastName.trim()) e.lastName = "Indiquez votre nom";
    const email = data.email.trim();
    if (!email) e.email = "Indiquez votre e-mail";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = "E-mail invalide";
    const phone = normalizePhone(data.phoneNational || data.phone, data.phoneCountry || "+212");
    if (!phone || !data.phoneNational.trim()) e.phone = "Indiquez votre téléphone";
    else if (phone.replace(/\D/g, "").length < 8) e.phone = "Numéro trop court";
    if (!data.company.trim()) e.company = "Indiquez le nom de votre entreprise";
    if (!data.city.trim()) e.city = "Indiquez votre ville";
    if (!data.niche) e.niche = "Choisissez votre activité";
  }
  if (current === 2) {
    if (!data.activite.trim()) e.activite = "Décrivez votre activité";
    if (!data.services.trim()) e.services = "Listez vos services principaux";
    if (!data.arguments.trim()) e.arguments = "Indiquez pourquoi vos clients vous choisissent";
  }
  if (current === 4) {
    if (!data.lien.trim()) e.lien = "Ajoutez un lien (Google, Instagram ou site)";
    if (!data.domaineOui) e.domaineOui = "Choisissez Oui ou Non";
    if (data.domaineOui === "oui" && !data.domaine.trim())
      e.domaine = "Indiquez votre nom de domaine";
  }
  if (current === 5) {
    if (data.niche === "ecole") {
      if (data.cycles.length === 0) e.cycles = "Sélectionnez au moins un cycle";
    } else if (!data.nicheDetail.trim()) {
      e.nicheDetail = "Ce champ est obligatoire";
    }
  }
  if (current === 6) {
    if (!data.contactCrm.trim()) e.contactCrm = "Indiquez un nom et un téléphone";
  }
  return e;
}

function triggerStepTracking(stepNumber: number) {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  };
  const eventName = `step${stepNumber}`;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({
    event: eventName,
    step: stepNumber,
    stepName: STEP_METAS[stepNumber - 1]?.label ?? `Étape ${stepNumber}`,
  });
  if (typeof w.gtag === "function") {
    w.gtag("event", eventName, {
      step_number: stepNumber,
      step_name: STEP_METAS[stepNumber - 1]?.label ?? `Étape ${stepNumber}`,
    });
  }
}

export function BriefForm({ initial }: { initial: BriefInitial }) {
  const [step, setStep] = useState(0); // 0 accueil · 1-6 étapes · 7 fin
  const [errors, setErrors] = useState<BriefErrors>({});
  const [submitting, setSubmitting] = useState(false);

  // Prénom / nom : paramètres dédiés, sinon découpage du paramètre "name".
  const urlFullName = (initial.name ?? "").trim();
  const [urlFirst = "", ...urlRest] = urlFullName.split(/\s+/);
  const urlFirstName = (initial.firstname ?? "").trim() || urlFirst;
  const urlLastName = (initial.lastname ?? "").trim() || urlRest.join(" ");

  const initialPhoneParsed = parsePhoneParts(initial.phone, "+212");

  const [data, setData] = useState<BriefData>({
    firstName: urlFirstName,
    lastName: urlLastName,
    email: (initial.email ?? "").trim(),
    phoneCountry: initialPhoneParsed.countryDial,
    phoneNational: initialPhoneParsed.national,
    phone: initialPhoneParsed.fullE164,
    company: initial.company ?? "",
    city: initial.city ?? "",
    niche: "",
    activite: "",
    services: "",
    arguments: "",
    logo: null,
    photos: [],
    couleurs: "",
    lien: "",
    domaineOui: "",
    domaine: "",
    nicheDetail: "",
    cycles: [],
    contactCrm: [urlFirstName, urlLastName].filter(Boolean).join(" "),
    horaires: "",
  });

  // Fiche CRM : créée/retrouvée à l'étape 1, réutilisée jusqu'à l'envoi final.
  const { contactId, contactIdRef, syncing, syncStepOne, notifyStepProgress } = useStepSync(
    data,
    initial,
  );

  // Aperçus locaux des fichiers téléversés (logo + photos)
  const logoPreview = useObjectUrl(data.logo);
  const photoPreviews = useObjectUrls(data.photos);

  useEffect(() => {
    if (step > 0) window.scrollTo({ top: 0 });
  }, [step]);

  const setField = <K extends keyof BriefData>(key: K, value: BriefData[K]) =>
    setData((d) => ({ ...d, [key]: value }));

  const clearError = (key: keyof BriefErrors) =>
    setErrors((e) => {
      if (!(key in e)) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });

  const toggleCycle = (cycle: string) => {
    const has = data.cycles.includes(cycle);
    setField("cycles", has ? data.cycles.filter((c) => c !== cycle) : [...data.cycles, cycle]);
    clearError("cycles");
  };

  // Étape finale : enregistrement de tout le brief puis automatisation finale.
  async function handleSubmit() {
    setSubmitting(true);
    try {
      const activeContactId = contactIdRef.current || contactId || "";
      const p = { ...buildPayload(data, initial), contact_id: activeContactId };
      const crmForm = new FormData();
      crmForm.append("payload", JSON.stringify(p));
      if (data.logo) crmForm.append("logo", data.logo, data.logo.name);
      for (const photo of data.photos) crmForm.append("photos", photo, photo.name);
      const crmRes = await fetch("/api/brief-submit", { method: "POST", body: crmForm });
      const crmJson = (await crmRes.json()) as { ok: boolean; error?: string };
      if (!crmJson.ok) throw new Error(crmJson.error ?? "Erreur CRM");
      triggerStepTracking(6);
      setStep(7);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erreur d'envoi, réessayez";
      setErrors({ contactCrm: msg });
    } finally {
      setSubmitting(false);
    }
  }

  async function goNext() {
    if (step === 0) {
      setStep(1);
      return;
    }
    const e = validateStep(data, step);
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    if (step === 6) {
      await handleSubmit();
      return;
    }

    // 1. Événement GTM de l'étape (step1, step2, …)
    triggerStepTracking(step);

    // 2. CRM : déclenchement garanti de l'automatisation #2 pour chacune des étapes 1 à 5
    if (step === 1) {
      await syncStepOne();
    } else if (step >= 2 && step <= 5) {
      await notifyStepProgress(step);
    }

    setStep(step + 1);
  }

  function goBack() {
    setErrors({});
    if (step > 0) setStep(step - 1);
  }

  const selectedNicheObj = NICHES.find((n) => n.id === data.niche);

  if (step === 0) return <WelcomeScreen onStart={goNext} />;
  if (step === 7) return <SuccessScreen />;

  const currentMeta = STEP_METAS[step - 1];

  return (
    <div className="clientx-canvas min-h-screen pt-24 text-foreground flex flex-col selection:bg-primary/30">
      {/* Main Container */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* =================================================================
             Left Column: Interactive Project Cockpit (Desktop only)
             ================================================================= */}
          <aside className="hidden lg:block lg:col-span-5 space-y-5 sticky top-28">
            <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm">
              {/* Badge */}
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                  Dossier en direct
                </span>
                <span className="text-[11px] font-mono text-muted-foreground">
                  48h · Clé en main
                </span>
              </div>

              {/* Dynamic Live Preview Card */}
              <div className="mt-4 rounded-2xl border border-black/10 bg-[#fafaf8] p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                      Entreprise
                    </p>
                    <p className="text-base font-bold text-foreground truncate">
                      {data.company.trim() || "Votre entreprise"}
                    </p>
                  </div>
                  {logoPreview ? (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white">
                      <img
                        src={logoPreview}
                        alt="Aperçu du logo téléversé"
                        className="h-full w-full object-contain p-1"
                      />
                    </span>
                  ) : null}
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-black/5">
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-mono">
                      Ville
                    </span>
                    <span className="font-semibold text-foreground truncate block">
                      {data.city.trim() || "Non spécifiée"}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] uppercase font-mono">
                      Activité
                    </span>
                    <span className="font-semibold text-foreground truncate block">
                      {selectedNicheObj ? selectedNicheObj.label : "Non choisie"}
                    </span>
                  </div>
                </div>

                {photoPreviews.length > 0 ? (
                  <div className="pt-2 border-t border-black/5">
                    <div className="flex items-center gap-1.5">
                      {photoPreviews.slice(0, 4).map((src, i) => (
                        <span
                          key={`${src}-${i}`}
                          className="h-9 w-9 overflow-hidden rounded-md border border-black/10 bg-white"
                        >
                          <img
                            src={src}
                            alt={`Photo ${i + 1} téléversée`}
                            className="h-full w-full object-cover"
                          />
                        </span>
                      ))}
                      {photoPreviews.length > 4 ? (
                        <span className="flex h-9 w-9 items-center justify-center rounded-md border border-black/10 bg-white text-[10px] font-bold text-muted-foreground">
                          +{photoPreviews.length - 4}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Step Checklist */}
              <div className="mt-5 pt-5 border-t border-black/10 space-y-2.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                  Progression du brief
                </p>
                {STEP_METAS.map((m) => {
                  const isDone = m.num < step;
                  const isCurrent = m.num === step;
                  return (
                    <div
                      key={m.num}
                      className={`flex items-center gap-3 text-xs transition-all ${
                        isCurrent
                          ? "text-foreground font-bold"
                          : isDone
                            ? "text-muted-foreground line-through opacity-70"
                            : "text-muted-foreground/45"
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold transition ${
                          isDone
                            ? "bg-primary text-foreground"
                            : isCurrent
                              ? "bg-foreground text-primary"
                              : "border border-black/10 bg-white text-muted-foreground"
                        }`}
                      >
                        {isDone ? <Check size={11} strokeWidth={3.5} /> : m.num}
                      </span>
                      <span>{m.label}</span>
                      {isCurrent ? (
                        <span className="ml-auto text-[10px] uppercase tracking-wider text-emerald-700 font-bold">
                          En cours
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {/* Trust Guarantee */}
              <div className="mt-5 pt-4 border-t border-black/10 flex items-center gap-2.5 text-xs text-muted-foreground">
                <Lock size={14} className="text-emerald-700 shrink-0" />
                <span>Données chiffrées & transmises directement à votre CRM.</span>
              </div>
            </div>
          </aside>

          {/* =================================================================
             Right Column: Form Card (Mobile & Desktop)
             ================================================================= */}
          <div className="lg:col-span-7">
            {/* Double-Bezel Card Frame */}
            <div className="clientx-outer-card">
              <div className="clientx-inner-card p-5 sm:p-8">
                {/* Card Header with segmented progress bar */}
                <div className="mb-6 pb-5 border-b border-black/10 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-700 font-semibold">
                      Étape {step} sur 6
                    </span>
                    <p className="text-xs text-muted-foreground hidden sm:block">
                      {currentMeta?.label}
                    </p>
                  </div>

                  {/* 6-Segment pill progress bar */}
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <span
                        key={i}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          i === step
                            ? "w-7 sm:w-8 bg-primary"
                            : i < step
                              ? "w-3 sm:w-4 bg-foreground"
                              : "w-3 sm:w-4 bg-black/10"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Form Step Content */}
                {step === 1 ? <Step1 data={data} setField={setField} errors={errors} /> : null}
                {step === 2 ? <Step2 data={data} setField={setField} errors={errors} /> : null}
                {step === 3 ? <Step3 data={data} setField={setField} /> : null}
                {step === 4 ? <Step4 data={data} setField={setField} errors={errors} /> : null}
                {step === 5 ? (
                  <Step5
                    data={data}
                    setField={setField}
                    errors={errors}
                    onToggleCycle={toggleCycle}
                  />
                ) : null}
                {step === 6 ? (
                  <Step6 data={data} setField={setField} errors={errors} initial={initial} />
                ) : null}

                {/* Action Buttons */}
                <div className="mt-8 pt-6 border-t border-black/10 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={goBack}
                    className="flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold text-muted-foreground transition hover:bg-black/5 hover:text-foreground"
                  >
                    <ArrowLeft size={16} />
                    <span>Retour</span>
                  </button>

                  <button
                    type="button"
                    onClick={goNext}
                    disabled={submitting || syncing}
                    className="clientx-glow-button group flex h-13 w-full sm:w-auto sm:min-w-[210px] items-center justify-between rounded-full bg-foreground pl-6 pr-2 text-sm font-semibold text-white shadow-md transition disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? "Envoi en cours…"
                        : syncing
                          ? "Enregistrement…"
                          : step === 6
                            ? "Envoyer mon brief"
                            : "Continuer"}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-foreground transition-transform group-hover:translate-x-1">
                      <ArrowRight size={16} strokeWidth={2.5} />
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
