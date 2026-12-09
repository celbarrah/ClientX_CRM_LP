import type { Metadata } from "next";
import { SitePage, PageHero } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { Embed, ROI_CALC } from "@/components/site/Embed";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = {
  title: "Calculateur de coût d’acquisition client (CAC) | ClientX",
  description: "Calculez votre coût d’acquisition client et votre retour sur investissement pour piloter vos décisions marketing.",
  alternates: { canonical: "/calculateur-roi" },
};
export default function RoiCalculator() {
  const rest = (clonePage("calculateur-roi") ?? []).slice(2);
  return (
    <SitePage>
      <PageHero compact eyebrow="Outil gratuit" title="Calculez votre coût d’acquisition" accent="client" lead="Renseignez vos chiffres : le calculateur estime votre CAC et votre retour sur investissement pour décider où investir." />
      <section className="container-x pb-16"><Embed src={ROI_CALC} title="Calculateur de coût d’acquisition client" height={1100} /></section>
      <CloneSections sections={rest} hero={false} />
    </SitePage>
  );
}
