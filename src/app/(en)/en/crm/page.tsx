import type { Metadata } from "next";
import { HomePage } from "@/components/pages/HomePage";

// The CRM AI landing page (demo form, pricing…). "/en" is the English version of the clientx.uk home.
export const metadata: Metadata = {
  title: "ClientX AI: book your demo of the all-in-one AI CRM",
  alternates: { canonical: "/en/crm", languages: { fr: "/crm", en: "/en/crm" } },
};

export default function Page() {
  return <HomePage lang="en" />;
}
