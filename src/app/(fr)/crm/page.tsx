import type { Metadata } from "next";
import { HomePage } from "@/components/pages/HomePage";

// The CRM IA landing page (demo form, pricing…). "/" is now the clientx.uk home (public/index.html).
export const metadata: Metadata = {
  title: "ClientX AI : réservez votre démo du CRM IA tout-en-un",
  alternates: { canonical: "/crm" },
};

export default function Page() {
  return <HomePage lang="fr" />;
}
