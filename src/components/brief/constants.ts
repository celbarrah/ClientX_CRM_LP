import { BookOpen, Building2, Car, CarFront, GraduationCap, Hammer, Sparkles } from "lucide-react";

export type NicheId =
  "ecole" | "location" | "formation" | "artisan" | "immobilier" | "autoecole" | "autre";

export interface BriefInitial {
  name?: string | undefined;
  firstname?: string | undefined;
  lastname?: string | undefined;
  company?: string | undefined;
  city?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  cid?: string | undefined;
  utm_id?: string | undefined;
  utm_adset?: string | undefined;
  utm_content?: string | undefined;
  utm_campaign?: string | undefined;
  utm_medium?: string | undefined;
  utm_term?: string | undefined;
  utm_source?: string | undefined;
  gclid?: string | undefined;
  fbclid?: string | undefined;
}

export interface BriefData {
  firstName: string;
  lastName: string;
  email: string;
  phoneCountry: string;
  phoneNational: string;
  phone: string;
  company: string;
  city: string;
  niche: NicheId | "";
  activite: string;
  services: string;
  arguments: string;
  logo: File | null;
  photos: File[];
  couleurs: string;
  lien: string;
  domaineOui: "oui" | "non" | "";
  domaine: string;
  nicheDetail: string;
  cycles: string[];
  contactCrm: string;
  horaires: string;
}

export interface BriefErrors {
  firstName?: string | undefined;
  lastName?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  company?: string | undefined;
  city?: string | undefined;
  niche?: string | undefined;
  activite?: string | undefined;
  services?: string | undefined;
  arguments?: string | undefined;
  lien?: string | undefined;
  domaineOui?: string | undefined;
  domaine?: string | undefined;
  cycles?: string | undefined;
  nicheDetail?: string | undefined;
  contactCrm?: string | undefined;
}

export type SetField = <K extends keyof BriefData>(key: K, value: BriefData[K]) => void;

export const NICHES: {
  id: NicheId;
  label: string;
  icon: typeof GraduationCap;
}[] = [
  { id: "ecole", label: "École privée", icon: GraduationCap },
  { id: "location", label: "Location de voitures", icon: Car },
  { id: "formation", label: "Centre de formation", icon: BookOpen },
  { id: "artisan", label: "Artisan du bâtiment", icon: Hammer },
  { id: "immobilier", label: "Mandataire immobilier", icon: Building2 },
  { id: "autoecole", label: "Auto-école", icon: CarFront },
  { id: "autre", label: "Autre", icon: Sparkles },
];

export const ECOLE_CYCLES = ["Crèche", "Maternelle", "Primaire", "Collège", "Lycée"];

export const STEP5_CONFIG: Record<
  NicheId,
  { type: "checkbox" | "text"; question: string; placeholder?: string }
> = {
  ecole: { type: "checkbox", question: "Quels cycles proposez-vous ?" },
  location: {
    type: "text",
    question: "Combien de véhicules, quelles catégories ? Livraison à l'aéroport ?",
    placeholder: "Ex : 12 véhicules, citadines et SUV, livraison aéroport",
  },
  formation: {
    type: "text",
    question: "Vos principales formations et leur durée",
    placeholder: "Ex : Anglais pro (40 h), bureautique (20 h)…",
  },
  artisan: {
    type: "text",
    question: "Vos métiers et certifications (RGE, décennale…)",
    placeholder: "Ex : Plomberie et électricité, certifié RGE, décennale",
  },
  immobilier: {
    type: "text",
    question: "Votre réseau et votre secteur",
    placeholder: "Ex : 20 mandataires, secteur Casablanca – Rabat",
  },
  autoecole: {
    type: "text",
    question: "Vos forfaits et votre taux de réussite",
    placeholder: "Ex : Forfait code + permis 4 500 DH, 92 % de réussite",
  },
  autre: {
    type: "text",
    question: "Précisez votre activité",
    placeholder: "Décrivez votre activité",
  },
};

export interface CountryCode {
  code: string;
  name: string;
  dial: string;
  flag: string;
  placeholder: string;
}

export const COUNTRIES: CountryCode[] = [
  { code: "MA", name: "Maroc", dial: "+212", flag: "🇲🇦", placeholder: "6 12 34 56 78" },
  { code: "FR", name: "France", dial: "+33", flag: "🇫🇷", placeholder: "6 12 34 56 78" },
  { code: "ES", name: "Espagne", dial: "+34", flag: "🇪🇸", placeholder: "612 34 56 78" },
  { code: "BE", name: "Belgique", dial: "+32", flag: "🇧🇪", placeholder: "470 12 34 56" },
  { code: "CH", name: "Suisse", dial: "+41", flag: "🇨🇭", placeholder: "78 123 45 67" },
  { code: "CA", name: "Canada", dial: "+1", flag: "🇨🇦", placeholder: "514 123 4567" },
  { code: "US", name: "États-Unis", dial: "+1", flag: "🇺🇸", placeholder: "202 555 0123" },
  { code: "GB", name: "Royaume-Uni", dial: "+44", flag: "🇬🇧", placeholder: "7911 123456" },
  { code: "AE", name: "Émirats arabes unis", dial: "+971", flag: "🇦🇪", placeholder: "50 123 4567" },
  { code: "SA", name: "Arabie saoudite", dial: "+966", flag: "🇸🇦", placeholder: "50 123 4567" },
  { code: "QA", name: "Qatar", dial: "+974", flag: "🇶🇦", placeholder: "3312 3456" },
  { code: "SN", name: "Sénégal", dial: "+221", flag: "🇸🇳", placeholder: "77 123 45 67" },
  { code: "CI", name: "Côte d'Ivoire", dial: "+225", flag: "🇨🇮", placeholder: "07 12 34 56 78" },
  { code: "DZ", name: "Algérie", dial: "+213", flag: "🇩🇿", placeholder: "551 23 45 67" },
  { code: "TN", name: "Tunisie", dial: "+216", flag: "🇹🇳", placeholder: "20 123 456" },
  { code: "DE", name: "Allemagne", dial: "+49", flag: "🇩🇪", placeholder: "151 12345678" },
  { code: "IT", name: "Italie", dial: "+39", flag: "🇮🇹", placeholder: "312 345 6789" },
  { code: "PT", name: "Portugal", dial: "+351", flag: "🇵🇹", placeholder: "912 345 678" },
  { code: "NL", name: "Pays-Bas", dial: "+31", flag: "🇳🇱", placeholder: "6 12345678" },
  { code: "TR", name: "Turquie", dial: "+90", flag: "🇹🇷", placeholder: "512 345 6789" },
  { code: "EG", name: "Égypte", dial: "+20", flag: "🇪🇬", placeholder: "10 1234 5678" },
  { code: "MR", name: "Mauritanie", dial: "+222", flag: "🇲🇷", placeholder: "41 23 45 67" },
  { code: "CM", name: "Cameroun", dial: "+237", flag: "🇨🇲", placeholder: "6 71 23 45 67" },
  { code: "ML", name: "Mali", dial: "+223", flag: "🇲🇱", placeholder: "71 23 45 67" },
  { code: "GN", name: "Guinée", dial: "+224", flag: "🇬🇳", placeholder: "621 23 45 67" },
  { code: "LU", name: "Luxembourg", dial: "+352", flag: "🇱🇺", placeholder: "621 123 456" },
];

export function parsePhoneParts(
  raw?: string | number,
  defaultDial = "+212",
): { countryDial: string; national: string; fullE164: string } {
  if (raw === undefined || raw === null) {
    return { countryDial: defaultDial, national: "", fullE164: "" };
  }
  let str = String(raw).trim();
  if (!str) {
    return { countryDial: defaultDial, national: "", fullE164: "" };
  }

  // Corrige les formats accidentels comme "+0691..." ou "00212..."
  if (str.startsWith("+0")) {
    str = str.slice(1); // devient "0691..."
  } else if (str.startsWith("00")) {
    str = `+${str.slice(2)}`;
  }

  let matchedDial: string | null = null;
  let remainingNational = "";

  if (str.startsWith("+")) {
    const sorted = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);
    for (const c of sorted) {
      if (str.startsWith(c.dial)) {
        matchedDial = c.dial;
        remainingNational = str.slice(c.dial.length).trim();
        break;
      }
    }
  } else {
    const digitsOnly = str.replace(/\D/g, "");
    const sorted = [...COUNTRIES].sort((a, b) => b.dial.length - a.dial.length);
    for (const c of sorted) {
      const dialDigits = c.dial.replace(/\D/g, "");
      if (digitsOnly.startsWith(dialDigits) && digitsOnly.length > dialDigits.length + 5) {
        matchedDial = c.dial;
        remainingNational = digitsOnly.slice(dialDigits.length);
        break;
      }
    }
  }

  const dial = matchedDial ?? defaultDial;
  const national = (remainingNational || str).replace(/[^\d\s-]/g, "").trim();
  // Enlève le 0 initial local (ex : 0691... -> 691...) pour former un E.164 valide
  const nationalDigits = national.replace(/\D/g, "").replace(/^0+/, "");
  const fullE164 = nationalDigits ? `${dial}${nationalDigits}` : "";

  return { countryDial: dial, national, fullE164 };
}

export function normalizePhone(raw?: string | number, countryDial = "+212"): string {
  const { fullE164 } = parsePhoneParts(raw, countryDial);
  return fullE164;
}

export function buildPayload(data: BriefData, initial: BriefInitial) {
  const nicheLabel = NICHES.find((n) => n.id === data.niche)?.label ?? "";
  const nicheDetail = data.niche === "ecole" ? data.cycles.join(", ") : data.nicheDetail;
  const finalPhone = normalizePhone(
    data.phoneNational || data.phone || initial.phone,
    data.phoneCountry || "+212",
  );

  return {
    company_name: data.company.trim(),
    city: data.city.trim(),
    niche: nicheLabel,
    brief_activite: data.activite.trim(),
    brief_services: data.services.trim(),
    brief_arguments: data.arguments.trim(),
    brief_couleurs: data.couleurs.trim(),
    brief_lien: data.lien.trim(),
    brief_domaine_oui: data.domaineOui,
    brief_domaine: data.domaine.trim(),
    brief_niche_1: nicheDetail,
    brief_contact_crm: data.contactCrm.trim(),
    brief_horaires: data.horaires.trim(),
    first_name: data.firstName.trim(),
    last_name: data.lastName.trim(),
    email: data.email.trim() || (initial.email ?? ""),
    phone: finalPhone,
    name:
      [data.firstName.trim(), data.lastName.trim()].filter(Boolean).join(" ") ||
      (initial.name ?? ""),
    cid: initial.cid?.trim() ?? "",
    utm_id: initial.utm_id?.trim() ?? "",
    utm_adset: initial.utm_adset?.trim() ?? "",
    utm_content: initial.utm_content?.trim() ?? "",
    utm_campaign: initial.utm_campaign?.trim() ?? "",
    utm_medium: initial.utm_medium?.trim() ?? "",
    utm_term: initial.utm_term?.trim() ?? "",
    utm_source: initial.utm_source?.trim() ?? "",
    gclid: initial.gclid?.trim() ?? "",
    fbclid: initial.fbclid?.trim() ?? "",
  };
}

// Charge utile envoyée à l'étape 1 : identité, entreprise, activité et provenance.
// Elle permet de retrouver la fiche existante (téléphone / e-mail) ou de la créer.
export function buildStepOnePayload(data: BriefData, initial: BriefInitial) {
  const nicheLabel = NICHES.find((n) => n.id === data.niche)?.label ?? "";
  const finalPhone = normalizePhone(
    data.phoneNational || data.phone || initial.phone,
    data.phoneCountry || "+212",
  );

  return {
    first_name: data.firstName.trim(),
    last_name: data.lastName.trim(),
    name:
      [data.firstName.trim(), data.lastName.trim()].filter(Boolean).join(" ") ||
      (initial.name ?? ""),
    email: data.email.trim() || (initial.email ?? ""),
    phone: finalPhone,
    company_name: data.company.trim(),
    city: data.city.trim(),
    niche: nicheLabel,
    cid: initial.cid?.trim() ?? "",
    utm_id: initial.utm_id?.trim() ?? "",
    utm_adset: initial.utm_adset?.trim() ?? "",
    utm_content: initial.utm_content?.trim() ?? "",
    utm_campaign: initial.utm_campaign?.trim() ?? "",
    utm_medium: initial.utm_medium?.trim() ?? "",
    utm_term: initial.utm_term?.trim() ?? "",
    utm_source: initial.utm_source?.trim() ?? "",
    gclid: initial.gclid?.trim() ?? "",
    fbclid: initial.fbclid?.trim() ?? "",
  };
}
