import type { Metadata } from "next";
import { RdvLanding } from "@/components/funnel/Landing";

export const metadata: Metadata = {
  title: "Plan 2027 : réservez votre séance avec nos consultants | ClientX",
  description: "Pour la première fois, réservez une séance avec nos consultants : analyse de votre tunnel de vente, agents IA, plan d’acquisition 2027. Réservez votre créneau en ligne. Accès limité.",
};
export default function Page() { return <RdvLanding />; }
