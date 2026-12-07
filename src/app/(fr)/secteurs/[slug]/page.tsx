import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SECTORS, fmtDate, postBySlug } from "@/lib/site-content";
import { Crumbs, CtaBand, LinkCard, PageHero, SitePage } from "@/components/site/Page";
import { Button } from "@/components/ui";

export const dynamicParams = false;
export const generateStaticParams = () => SECTORS.map((s) => ({ slug: s.slug }));
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const s = SECTORS.find((x) => x.slug === slug);
  return s ? { title: `Leads ${s.name.toLowerCase()} | ClientX`, description: s.hero, alternates: { canonical: `/secteurs/${s.slug}` } } : {};
}

export default async function SectorPage({ params }: P) {
  const { slug } = await params;
  const s = SECTORS.find((x) => x.slug === slug);
  if (!s) notFound();
  const posts = s.related.map(postBySlug).filter((p) => !!p);
  return (
    <SitePage>
      <Crumbs items={[{ label: "Accueil", href: "/" }, { label: "Secteurs", href: "/secteurs" }, { label: s.name }]} />
      <PageHero compact align="left" eyebrow={s.name} title={s.hero} accent="" lead={s.paras[0]}>
        <Button href="/#demo" size="lg">Réserver une démo</Button>
      </PageHero>
      {s.paras.length > 1 && (
        <section className="container-x grid gap-6 pb-16 lg:grid-cols-2">
          {s.paras.slice(1).map((p, i) => (
            <div key={p} className="rounded-[1.75rem] border border-line bg-surface/60 p-7 sm:p-9">
              <span className="font-serif text-5xl italic leading-none text-brand-deep">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-5 text-lg leading-relaxed text-ink-soft">{p}</p>
            </div>
          ))}
        </section>
      )}
      {posts.length > 0 && (
        <section className="container-x border-t border-line py-16 sm:py-20">
          <h2 className="mb-8 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Pour aller plus loin</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {posts.map((p) => p && <LinkCard key={p.slug} href={`/blog/${p.slug}`} kicker={p.cat} title={p.title} text={p.excerpt} meta={fmtDate(p.date)} />)}
          </div>
        </section>
      )}
      <CtaBand />
    </SitePage>
  );
}
