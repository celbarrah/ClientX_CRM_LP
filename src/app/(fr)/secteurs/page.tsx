import type { Metadata } from "next";
import { SECTORS } from "@/lib/site-content";
import { CtaBand, LinkCard, PageHero, SitePage } from "@/components/site/Page";

export const metadata: Metadata = {
  title: "Secteurs : leads qualifiés par métier | ClientX",
  description: "Immobilier, assurance, énergie, santé, services à domicile, éducation : des leads exclusifs à forte intention, secteur par secteur.",
  alternates: { canonical: "/secteurs" },
};
export default function Secteurs() {
  return (
    <SitePage>
      <PageHero eyebrow="Secteurs" title="Des leads pensés pour votre" accent="métier" lead="Chaque secteur a ses signaux d’intention, son cycle de vente et ses contraintes. Nos dispositifs s’y adaptent." compact />
      <div className="container-x grid gap-4 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {SECTORS.map((s) => <LinkCard key={s.slug} href={`/secteurs/${s.slug}`} kicker="Secteur" title={s.name} text={s.hero} meta="Voir le secteur" />)}
      </div>
      <CtaBand />
    </SitePage>
  );
}
