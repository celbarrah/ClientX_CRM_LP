import type { Metadata } from "next";
import { CATEGORIES } from "@/lib/site-content";
import { CtaBand, LinkCard, PageHero, SitePage } from "@/components/site/Page";

export const metadata: Metadata = {
  title: "Services : acquisition, contenus, publicité, IA | ClientX",
  description: "De la stratégie d’acquisition à la conversion par l’IA : les 19 services ClientX pour générer des leads qualifiés et les transformer en rendez-vous.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <SitePage>
      <PageHero eyebrow="Nos services" title="Du premier clic au rendez-vous" accent="confirmé" lead="Quatre expertises, un seul système : stratégie, contenus, publicité et IA reliés à votre CRM, pour transformer la visibilité en clients." />
      <div className="container-x grid gap-20 pb-24 sm:gap-28 sm:pb-32">
        {CATEGORIES.map((c, i) => (
          <section key={c.slug} aria-labelledby={c.slug}>
            <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <span className="font-mono text-[12px] uppercase tracking-[0.16em] text-muted">0{i + 1}</span>
                <h2 id={c.slug} className="mt-3 max-w-2xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.04em] sm:text-5xl">{c.title}</h2>
              </div>
              <p className="max-w-md text-pretty text-lg text-muted">{c.blurb}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {c.services.map((s) => (
                <LinkCard key={s.slug} href={`/${c.slug}/${s.slug}`} kicker={c.title} title={s.title} text={s.lead} meta="Découvrir" />
              ))}
            </div>
          </section>
        ))}
      </div>
      <CtaBand />
    </SitePage>
  );
}
