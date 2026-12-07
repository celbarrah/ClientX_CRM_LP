import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES } from "@/lib/site-content";
import { Crumbs, CtaBand, LinkCard, PageHero, SitePage } from "@/components/site/Page";

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ category: c.slug }));

type P = { params: Promise<{ category: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { category } = await params;
  const c = CATEGORIES.find((x) => x.slug === category);
  return c ? { title: `${c.title} | ClientX`, description: c.blurb, alternates: { canonical: `/${c.slug}` } } : {};
}

export default async function CategoryPage({ params }: P) {
  const { category } = await params;
  const c = CATEGORIES.find((x) => x.slug === category);
  if (!c) notFound();
  return (
    <SitePage>
      <Crumbs items={[{ label: "Accueil", href: "/" }, { label: "Services", href: "/services" }, { label: c.title }]} />
      <PageHero compact eyebrow="Expertise" title={c.title} lead={c.blurb} align="left" />
      <div className="container-x grid gap-4 pb-24 sm:grid-cols-2 lg:grid-cols-3">
        {c.services.map((s) => <LinkCard key={s.slug} href={`/${c.slug}/${s.slug}`} title={s.title} text={s.lead} meta="Découvrir" />)}
      </div>
      <CtaBand />
    </SitePage>
  );
}
