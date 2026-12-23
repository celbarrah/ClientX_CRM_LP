// CRM identifiers used by the website brief (not secrets).
export const LOCATION_ID = "sMBdtpAowNv22pz2kxma";
export const CID_FIELD_ID = "P3so8OVRDIKrFdzlCV3x";

// Ids des champs personnalisés enregistrés dans le CRM
export const CF = {
  niche: "qbXJnIjJwyodsJCFanHN", // Secteur d'activité (ou niche)
  brief_activite: "RKOXF3Lb7Q7g4shiAbeI", // brief_activite (multiligne)
  brief_services: "ASHjUesYkBSJ1629pH28", // brief_services (multiligne)
  brief_arguments: "5xWc3Uq9j84mR6dZ4yqV", // ID à vérifier ou injecter
  brief_logo: "DZbvu3zJlAezvAa7Ie2W", // brief_logo (tableau d'objets fichier)
  brief_photos: "KR2L9ALoqrGbVt4K1Xwd", // brief_photos (tableau d'objets fichier)
  brief_couleurs: "h5sE7TvjJCx06E2ykg1b", // brief_couleurs
  brief_lien: "NSDSnlTIqP5WZuW5oOzB", // brief_lien
  brief_domaine_oui: "o9CCtpB3j2QCGjLJgmzx", // brief_domaine_oui
  brief_domaine: "zNr6gtADec5oBGe8bmZ6", // brief_domaine
  brief_niche_1: "mgVtFzClQPVhU7xIUMMG", // brief_niche_1
  brief_contact_crm: "fKHBDJgTNHqoKI6PlpCn", // brief_contact_crm
  brief_horaires: "WZlkh3uae3OyKHw7v8UM", // brief_horaires
  brief_lp_score: "q9gZyHkIbpb1WOkq2vXW", // brief LP Score (pourcentage de complétion)
  cid: CID_FIELD_ID, // CID du contact (paramètre ?cid= de l'URL)
  utm_id: "utm_id",
  utm_adset: "utm_adset",
  utm_content: "utm_content",
  utm_campaign: "utm_campaign",
  utm_medium: "contactutm_medium",
  utm_term: "utm_term",
  utm_source: "utm_source",
  click_id: "", // resolved by its key (fb_gclid)
} as const;
