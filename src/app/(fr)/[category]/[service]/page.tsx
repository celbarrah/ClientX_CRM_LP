import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, SITE_URL } from "@/lib/site-content";
import { Crumbs, CtaBand, LinkCard, PageHero, SitePage, jsonLd } from "@/components/site/Page";
import { Button } from "@/components/ui";

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.flatMap((c) => c.services.map((s) => ({ category: c.slug, service: s.slug })));

type P = { params: Promise<{ category: string; service: string }> };
const find = async (params: P["params"]) => {
  const { category, service } = await params;
  const c = CATEGORIES.find((x) => x.slug === category);
  const s = c?.services.find((x) => x.slug === service);
  return c && s ? { c, s } : null;
};

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const f = await find(params);
  if (!f) return {};
  return {
    title: `${f.s.title} | ${f.c.title} | ClientX`,
    description: f.s.lead || f.c.blurb,
    alternates: { canonical: `/${f.c.slug}/${f.s.slug}` },
    openGraph: { title: f.s.title, description: f.s.lead, type: "website" },
  };
}

export default async function ServicePage({ params }: P) {
  const f = await find(params);
  if (!f) notFound();
  const { c, s } = f;
  const siblings = c.services.filter((x) => x.slug !== s.slug).slice(0, 3);
  return (
    <SitePage>
      {jsonLd({
        "@context": "https://schema.org", "@type": "Service", name: s.title, description: s.lead, provider: { "@type": "Organization", name: "ClientX", url: SITE_URL },
        url: `${SITE_URL}/${c.slug}/${s.slug}`,
      })}
      <Crumbs items={[{ label: "Accueil", href: "/" }, { label: "Services", href: "/services" }, { label: c.title, href: `/${c.slug}` }, { label: s.title }]} />
      <PageHero compact align="left" eyebrow={c.title} title={s.title} lead={s.lead}>
        <Button href="/#demo" size="lg">Réserver une démo</Button>
        <Button href="/services" size="lg" variant="ghost" icon={false}>Tous les services</Button>
      </PageHero>

      {s.points.length > 0 && (
        <section className="container-x pb-20">
          <h2 className="font-mono text-[12px] uppercase tracking-[0.16em] text-muted">Ce que vous obtenez</h2>
          <ol className="mt-6 grid gap-px overflow-hidden rounded-[2rem] border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {s.points.map((p, i) => (
              <li key={p} className="flex flex-col gap-6 bg-canvas p-7 sm:p-9">
                <span className="font-serif text-5xl italic leading-none text-brand-deep">{String(i + 1).padStart(2, "0")}</span>
                <p className="text-balance text-lg font-medium leading-snug tracking-tight">{p}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {s.sections.map((sec, i) => (
        <section key={sec.h + i} className="container-x grid gap-8 border-t border-line py-14 lg:grid-cols-12 lg:py-20">
          <h2 className="font-serif text-5xl italic leading-none text-brand-deep sm:text-6xl lg:col-span-4">{sec.h.replace(/[.\s]+$/, "")}</h2>
          <div className="grid gap-5 text-lg leading-relaxed text-ink-soft lg:col-span-8">
            {sec.paras.map((p) => <p key={p}>{p}</p>)}
          </div>
        </section>
      ))}

      {siblings.length > 0 && (
        <section className="container-x border-t border-line py-16 sm:py-24">
          <h2 className="mb-8 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Dans la même expertise</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {siblings.map((x) => <LinkCard key={x.slug} href={`/${c.slug}/${x.slug}`} title={x.title} text={x.lead} meta="Découvrir" />)}
          </div>
        </section>
      )}
      <CtaBand />
    </SitePage>
  );
}
