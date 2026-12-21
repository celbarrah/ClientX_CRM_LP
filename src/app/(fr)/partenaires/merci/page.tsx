import type { Metadata } from "next";
import { PartnerThanks } from "@/components/PartnerThanks";

export const metadata: Metadata = { title: "Merci — Votre candidature partenaire ClientX", robots: { index: false } };

export default function PartenairesMerci() {
  return <PartnerThanks lang="fr" />;
}
