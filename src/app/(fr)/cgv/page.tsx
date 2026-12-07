import type { Metadata } from "next";
import { CGV } from "@/lib/site-content";
import { PageHero, SitePage } from "@/components/site/Page";
import { Prose } from "@/components/site/Prose";

export const metadata: Metadata = { title: "Conditions générales de vente | ClientX", alternates: { canonical: "/cgv" } };
export default function Cgv() {
  return (
    <SitePage>
      <PageHero compact eyebrow="Légal" title="Conditions générales de vente" accent="" />
      <div className="container-x pb-24"><div className="mx-auto max-w-3xl"><Prose blocks={CGV.slice(1).map((b) => (b.t === "p" && /^\d+\.\s/.test(b.v as string) ? { t: "h3", v: b.v } : b) as typeof CGV[number])} /></div></div>
    </SitePage>
  );
}
