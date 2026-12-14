import type { Metadata } from "next";
import { PageHero, SitePage } from "@/components/site/Page";
import { Embed, GHL_FORMS } from "@/components/site/Embed";

export const metadata: Metadata = { title: "Votre avis compte | ClientX", robots: { index: false } };
export default function Page() {
  return (
    <SitePage>
      <PageHero compact eyebrow="Satisfaction" title="Votre avis nous fait" accent="progresser" />
      <section className="container-x pb-24"><Embed src={GHL_FORMS.satisfaction} title="Enquête de satisfaction" height={900} className="mx-auto max-w-2xl" /></section>
    </SitePage>
  );
}
