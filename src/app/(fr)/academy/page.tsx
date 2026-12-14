import type { Metadata } from "next";
import { ACADEMY } from "@/lib/site-content";
import { CtaBand, PageHero, SitePage } from "@/components/site/Page";
import { Embed, GHL_FORMS } from "@/components/site/Embed";
import { Prose } from "@/components/site/Prose";

export const metadata: Metadata = {
  title: "Webeuz Academy : formations IA et marketing automation | ClientX",
  description: "Formations pour marketeurs, commerciaux et dirigeants : agents IA, marketing automation, qualification de leads.",
  alternates: { canonical: "/academy" },
};
export default function Academy() {
  const intro = ACADEMY.filter((b) => b.t === "p").slice(0, 2);
  const courses = ACADEMY.filter((b) => b.t === "h3" && !/Webeuz Academy/.test(b.v as string));
  return (
    <SitePage>
      <PageHero eyebrow="Academy" title="Formez vos équipes à" accent="l’IA" lead={intro[0] ? (intro[0].v as string) : undefined} compact />
      <div className="container-x pb-24">
        <div className="mx-auto max-w-3xl">
          {intro[1] && <Prose blocks={[intro[1]]} />}
          <h2 className="mt-14 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Nos formations</h2>
          <ul className="mt-6 grid gap-3">
            {courses.map((c) => <li key={c.v as string} className="rounded-2xl border border-line bg-surface/60 p-6 text-lg font-medium tracking-tight">{c.v as string}</li>)}
          </ul>
        </div>
      </div>
      <section className="container-x pb-20"><Embed src={GHL_FORMS.academy} title="Demande d’information Academy" height={680} className="mx-auto max-w-2xl" /></section>
      <CtaBand title="Parlons de votre" accent="formation" />
    </SitePage>
  );
}
