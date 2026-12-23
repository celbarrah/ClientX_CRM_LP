import type { Metadata } from "next";
import { BriefPage } from "@/components/brief/BriefPage";

export const metadata: Metadata = {
  title: "Brief site web en 3 minutes · ClientX AI",
  description: "Préparez votre site web et CRM en 3 minutes avec ClientX AI. Recevez votre démo interactive sous 48 heures sur WhatsApp.",
};

export default function Page() {
  return <BriefPage />;
}
