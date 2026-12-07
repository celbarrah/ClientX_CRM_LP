import type { Metadata } from "next";
import { PayLanding } from "@/components/funnel/Landing";

export const metadata: Metadata = {
  title: "Plan de croissance 2027 | ClientX",
  description: "Audit de votre tunnel de vente, agents IA, plan d’acquisition 2027 : votre plan de croissance présenté en visio par un consultant ClientX.",
};
export default function Page() { return <PayLanding />; }
