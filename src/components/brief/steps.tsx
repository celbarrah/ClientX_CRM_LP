"use client";

import {
  CycleCheckboxes,
  Field,
  LogoUpload,
  NicheCards,
  OuiNon,
  PhoneInput,
  PhotosUpload,
  TextArea,
  TextInput,
} from "./fields";
import {
  STEP5_CONFIG,
  normalizePhone,
  type BriefData,
  type BriefErrors,
  type BriefInitial,
  type SetField,
} from "./constants";

export function Step1({
  data,
  setField,
  errors,
}: {
  data: BriefData;
  setField: SetField;
  errors: BriefErrors;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
          Étape 1 · Votre entreprise
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[1.65rem]">
          Identité & localisation
        </h2>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          Les informations de base indispensables pour créer votre site et votre base CRM.
        </p>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Prénom" required error={errors.firstName}>
            <TextInput
              value={data.firstName}
              onChange={(v) => setField("firstName", v)}
              placeholder="Ex : Yasmine"
              error={errors.firstName}
            />
          </Field>
          <Field label="Nom" required error={errors.lastName}>
            <TextInput
              value={data.lastName}
              onChange={(v) => setField("lastName", v)}
              placeholder="Ex : Bennani"
              error={errors.lastName}
            />
          </Field>
        </div>
        <Field label="E-mail" required error={errors.email}>
          <TextInput
            type="email"
            value={data.email}
            onChange={(v) => setField("email", v)}
            placeholder="vous@entreprise.com"
            error={errors.email}
          />
        </Field>
        <Field
          label="Téléphone (WhatsApp)"
          required
          error={errors.phone}
          hint="Indicatif par défaut : Maroc (+212). Cliquez sur l'indicatif pour choisir un autre pays."
        >
          <PhoneInput
            countryCode={data.phoneCountry || "+212"}
            nationalNumber={data.phoneNational}
            onCountryChange={(dial) => {
              setField("phoneCountry", dial);
              const full = normalizePhone(data.phoneNational, dial);
              setField("phone", full);
            }}
            onChange={(national, fullE164) => {
              setField("phoneNational", national);
              setField("phone", fullE164);
            }}
            error={errors.phone}
          />
        </Field>
        <Field label="Nom de l'entreprise" required error={errors.company}>
          <TextInput
            value={data.company}
            onChange={(v) => setField("company", v)}
            placeholder="Ex : École Les Palmiers, Atlas Auto..."
            error={errors.company}
          />
        </Field>
        <Field label="Ville" required error={errors.city}>
          <TextInput
            value={data.city}
            onChange={(v) => setField("city", v)}
            placeholder="Ex : Casablanca, Rabat, Marrakech, Paris..."
            error={errors.city}
          />
        </Field>
        <Field label="Votre activité principale" required>
          <NicheCards
            value={data.niche}
            onSelect={(id) => setField("niche", id)}
            error={errors.niche}
          />
        </Field>
      </div>
    </div>
  );
}

export function Step2({
  data,
  setField,
  errors,
}: {
  data: BriefData;
  setField: SetField;
  errors: BriefErrors;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
          Étape 2 · Ce que vous faites
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[1.65rem]">
          Votre offre & vos atouts
        </h2>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          Notre IA utilise ces réponses pour rédiger l'ensemble des sections et propositions de
          valeur de votre site.
        </p>
      </div>

      <div className="space-y-4">
        <Field label="Décrivez votre activité en 2 ou 3 phrases" required error={errors.activite}>
          <TextArea
            value={data.activite}
            onChange={(v) => setField("activite", v)}
            placeholder="Ex : École privée bilingue de la maternelle au collège, à Casablanca, 300 élèves..."
            rows={3}
            error={errors.activite}
          />
        </Field>
        <Field
          label="Vos services principaux (avec un prix « à partir de » si vous le souhaitez)"
          required
          error={errors.services}
        >
          <TextArea
            value={data.services}
            onChange={(v) => setField("services", v)}
            placeholder="Ex : Inscription à partir de 1 200 DH/mois, transport scolaire, cantine bio..."
            rows={3}
            error={errors.services}
          />
        </Field>
        <Field label="Pourquoi vos clients vous choisissent" required error={errors.arguments}>
          <TextArea
            value={data.arguments}
            onChange={(v) => setField("arguments", v)}
            placeholder="Ex : Classes limitées à 15 élèves, enseignants certifiés, 98% de réussite au brevet..."
            rows={3}
            error={errors.arguments}
          />
        </Field>
      </div>
    </div>
  );
}

export function Step3({ data, setField }: { data: BriefData; setField: SetField }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
          Étape 3 · Votre image
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[1.65rem]">
          Logo, photos & univers visuel
        </h2>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          Habillez votre future vitrine avec vos éléments existants. Tout est facultatif.
        </p>
      </div>

      <div className="space-y-4">
        <Field label="Logo de votre marque" hint="Pas de logo ? Pas de souci, on s'en occupe.">
          <LogoUpload file={data.logo} onChange={(f) => setField("logo", f)} />
        </Field>
        <Field
          label="Photos de vos réalisations, locaux ou équipe"
          hint="Locaux, équipe, véhicules, chantiers récents (10 max)."
        >
          <PhotosUpload photos={data.photos} onChange={(files) => setField("photos", files)} />
        </Field>
        <Field
          label="Couleurs souhaitées"
          hint="Laissez vide si vous souhaitez qu'on sélectionne une palette sur-mesure."
        >
          <TextInput
            value={data.couleurs}
            onChange={(v) => setField("couleurs", v)}
            placeholder="Ex : Bleu nuit et doré, vert émeraude et blanc sobre..."
          />
        </Field>
      </div>
    </div>
  );
}

export function Step4({
  data,
  setField,
  errors,
}: {
  data: BriefData;
  setField: SetField;
  errors: BriefErrors;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
          Étape 4 · Votre présence en ligne
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[1.65rem]">
          Liens & nom de domaine
        </h2>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          Nous analyserons votre profil public pour intégrer vos avis et photos existants.
        </p>
      </div>

      <div className="space-y-4">
        <Field
          label="Lien de votre fiche Google, Instagram ou site actuel"
          required
          error={errors.lien}
        >
          <TextInput
            type="url"
            value={data.lien}
            onChange={(v) => setField("lien", v)}
            placeholder="https://instagram.com/... ou https://maps.google.com/..."
            error={errors.lien}
          />
        </Field>
        <Field label="Avez-vous déjà un nom de domaine ?" required>
          <OuiNon
            value={data.domaineOui}
            onSelect={(v) => setField("domaineOui", v)}
            error={errors.domaineOui}
          />
        </Field>
        {data.domaineOui === "oui" ? (
          <Field label="Quel est votre nom de domaine ?" error={errors.domaine}>
            <TextInput
              value={data.domaine}
              onChange={(v) => setField("domaine", v)}
              placeholder="Ex : monentreprise.ma ou monbusiness.com"
              error={errors.domaine}
            />
          </Field>
        ) : null}
      </div>
    </div>
  );
}

export function Step5({
  data,
  setField,
  errors,
  onToggleCycle,
}: {
  data: BriefData;
  setField: SetField;
  errors: BriefErrors;
  onToggleCycle: (c: string) => void;
}) {
  const cfg = data.niche ? STEP5_CONFIG[data.niche] : null;
  if (!cfg) return null;
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
          Étape 5 · Spécificités métier
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[1.65rem]">
          Votre activité en détail
        </h2>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          Affinez les paramètres spécifiques à votre secteur d'activité.
        </p>
      </div>

      <div className="space-y-4">
        {cfg.type === "checkbox" ? (
          <Field label={cfg.question} required>
            <CycleCheckboxes value={data.cycles} onToggle={onToggleCycle} error={errors.cycles} />
          </Field>
        ) : (
          <Field label={cfg.question} required error={errors.nicheDetail}>
            <TextArea
              value={data.nicheDetail}
              onChange={(v) => setField("nicheDetail", v)}
              placeholder={cfg.placeholder}
              rows={4}
              error={errors.nicheDetail}
            />
          </Field>
        )}
      </div>
    </div>
  );
}

export function Step6({
  data,
  setField,
  errors,
  initial,
}: {
  data: BriefData;
  setField: SetField;
  errors: BriefErrors;
  initial: BriefInitial;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
          Étape 6 · Contact & réception
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-[1.65rem]">
          Dernière touche
        </h2>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          Qui recevra les notifications WhatsApp et les demandes générées par le site ?
        </p>
      </div>

      <div className="space-y-4">
        <Field
          label="Qui reçoit les demandes de vos futurs clients ? (Nom et téléphone)"
          required
          error={errors.contactCrm}
        >
          <TextArea
            rows={2}
            value={data.contactCrm}
            onChange={(v) => setField("contactCrm", v)}
            placeholder="Ex : Sophie Martin, +212 6 12 34 56 78"
            error={errors.contactCrm}
          />
        </Field>
        <Field label="Horaires d'ouverture" hint="Affiché sur votre futur site web">
          <TextInput
            value={data.horaires}
            onChange={(v) => setField("horaires", v)}
            placeholder="Ex : Du Lundi au Vendredi, 9h - 18h"
          />
        </Field>
      </div>

      {/* Champs cachés pour rattacher le brief au contact */}
      <input type="hidden" name="first_name" value={data.firstName} />
      <input type="hidden" name="last_name" value={data.lastName} />
      <input type="hidden" name="email" value={data.email || (initial.email ?? "")} />
      <input type="hidden" name="phone" value={data.phone || (initial.phone ?? "")} />
    </div>
  );
}
