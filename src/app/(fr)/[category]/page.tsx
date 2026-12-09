import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES } from "@/lib/site-content";
import { CtaBand, LinkCard, SitePage } from "@/components/site/Page";

import { CloneSections } from "@/components/site/Clone";
import { clonePage } from "@/lib/clone";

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
      <CloneSections sections={clonePage(c.slug) ?? []} hero={false} />
      <section className="container-x pb-20">
        <h2 className="mb-8 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Nos services · {c.title}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {c.services.map((s) => <LinkCard key={s.slug} href={`/${c.slug}/${s.slug}`} title={s.title} text={s.lead} meta="Découvrir" />)}
        </div>
      </section>
      <CtaBand />
    </SitePage>
  );
}
