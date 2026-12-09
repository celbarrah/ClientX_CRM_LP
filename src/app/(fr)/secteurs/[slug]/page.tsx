import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SECTORS, fmtDate, postBySlug } from "@/lib/site-content";
import { LinkCard, SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { clonePage } from "@/lib/clone";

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
      <CloneSections sections={clonePage(s.slug) ?? []} />
      {posts.length > 0 && (
        <section className="container-x border-t border-line py-16 sm:py-20">
          <h2 className="mb-8 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Pour aller plus loin</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {posts.map((p) => p && <LinkCard key={p.slug} href={`/blog/${p.slug}`} kicker={p.cat} title={p.title} text={p.excerpt} meta={fmtDate(p.date)} />)}
          </div>
        </section>
      )}
    </SitePage>
  );
}
