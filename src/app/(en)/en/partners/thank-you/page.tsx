import type { Metadata } from "next";
import { PartnerThanks } from "@/components/PartnerThanks";

export const metadata: Metadata = { title: "Thank you — Your ClientX partner application", robots: { index: false } };

export default function PartnersThankYou() {
  return <PartnerThanks lang="en" />;
}
