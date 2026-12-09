import type { Metadata } from "next";
import { SitePage, PageHero } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { BOOKING, Embed } from "@/components/site/Embed";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = {
  title: "Audit marketing offert | ClientX",
  description: "Réservez votre créneau pour un audit marketing avec un expert ClientX.",
  alternates: { canonical: "/audit" },
};
export default function Audit() {
  const rest = (clonePage("audit") ?? []).slice(2);
  return (
    <SitePage>
      <PageHero compact eyebrow="Audit offert" title="Réservez votre créneau en quelques" accent="clics" lead="Sélectionnez la date qui vous convient dans le calendrier pour planifier votre prochain rendez-vous avec nos experts." />
      <section className="container-x pb-16"><Embed src={BOOKING.audit} title="Réserver un audit" height={900} /></section>
      <CloneSections sections={rest} hero={false} />
    </SitePage>
  );
}
