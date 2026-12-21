import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POSTS, SITE_URL, fmtDate, postBySlug, readMinutes } from "@/lib/site-content";
import { Crumbs, CtaBand, LinkCard, SitePage, jsonLd } from "@/components/site/Page";
import { Prose } from "@/components/site/Prose";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui";
import { ReadingProgress } from "@/components/site/ReadingProgress";
import type { Block } from "@/lib/site-content";

export const dynamicParams = false;
export const generateStaticParams = () => POSTS.map((p) => ({ slug: p.slug }));

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = postBySlug((await params).slug);
  if (!p) return {};
  return {
    title: `${p.title} | ClientX`,
    description: p.excerpt,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { title: p.title, description: p.excerpt, type: "article", publishedTime: p.date },
  };
}

/** The source articles have no heading markup: a short unpunctuated line before a paragraph or list is a section title. */
function withHeadings(blocks: Block[]): Block[] {
  return blocks.map((b, i) => {
    const v = typeof b.v === "string" ? b.v.trim() : "";
    const next = blocks[i + 1];
    const isTitle = b.t === "p" && i > 0 && v.length > 3 && v.length < 90 && !/[.:;!?…]$/.test(v) && !!next && (next.t === "p" || next.t === "ul" || next.t === "ol");
    return isTitle ? { ...b, t: "h2" } : b;
  });
}

export default async function Article({ params }: P) {
  const p = postBySlug((await params).slug);
  if (!p) notFound();
  const i = POSTS.indexOf(p);
  const blocks = withHeadings(p.blocks);
  const toc = blocks.map((b, k) => ({ b, k })).filter(({ b }) => b.t === "h2").map(({ b, k }) => ({ id: `s${k}`, label: b.v as string }));
  const related = POSTS.filter((x) => x.cat === p.cat && x.slug !== p.slug).slice(0, 3);
  const more = related.length === 3 ? related : [...related, ...POSTS.filter((x) => x.slug !== p.slug && !related.includes(x)).slice(0, 3 - related.length)];
  const prev = POSTS[i + 1], next = POSTS[i - 1];
  return (
    <SitePage>
      <ReadingProgress />
      {jsonLd({
        "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, datePublished: p.date, inLanguage: "fr",
        author: { "@type": "Organization", name: "ClientX" }, publisher: { "@type": "Organization", name: "ClientX", url: SITE_URL },
        mainEntityOfPage: `${SITE_URL}/blog/${p.slug}`,
      })}
      <Crumbs items={[{ label: "Accueil", href: "/" }, { label: "Blog", href: "/blog" }, { label: p.cat }]} />
      <article>
        <header className="relative isolate overflow-hidden pb-10 pt-6 sm:pb-14">
          <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.22),transparent)]" />
          <div className="container-x">
            <Link href="/blog" className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 py-1.5 pl-3 pr-4 text-[13px] text-ink-soft transition-colors hover:bg-ink hover:text-white"><ArrowLeft className="size-3.5" />Blog · {p.cat}</Link>
            <h1 className="mt-8 max-w-5xl text-balance text-[2.3rem] font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl lg:text-[4.4rem]">{p.title}</h1>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
              <span className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-ink font-serif text-lg italic text-brand">C</span><span><span className="block font-medium text-ink">Équipe ClientX</span><span className="block text-[13px]">Performance &amp; IA</span></span></span>
              <span className="font-mono text-[12px] uppercase tracking-[0.14em]">{fmtDate(p.date)}</span>
              <span className="rounded-full border border-line-strong px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em]">{readMinutes(p)} min de lecture</span>
            </div>
          </div>
        </header>
        {p.img /* eslint-disable-next-line @next/next/no-img-element */ && <div className="container-x pb-14"><img src={p.img} alt={p.imgAlt ?? p.title} className="aspect-[16/8] w-full rounded-[2rem] object-cover shadow-card sm:rounded-[2.5rem]" /></div>}
        <div className="container-x pb-20">
          <div className="grid gap-12 lg:grid-cols-[250px_minmax(0,720px)_1fr] lg:gap-16">
            <aside className="hidden lg:block">
              {toc.length > 1 && (
                <nav aria-label="Sommaire" className="sticky top-28">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Dans cet article</p>
                  <ol className="mt-5 grid gap-1 text-[14px] leading-snug">
                    {toc.map((t, n) => <li key={t.id}><a href={`#${t.id}`} className="group flex gap-3 rounded-xl px-3 py-2 text-ink-soft transition-colors hover:bg-surface hover:text-ink"><span className="font-mono text-[11px] text-brand-deep">{String(n + 1).padStart(2, "0")}</span>{t.label}</a></li>)}
                  </ol>
                </nav>
              )}
            </aside>
            <div id="article-body" className="min-w-0">
              <Prose blocks={blocks} />
              <div className="grain relative isolate mt-14 overflow-hidden rounded-[1.75rem] bg-ink p-8 text-white sm:p-10">
                <div className="pointer-events-none absolute -right-16 -top-20 -z-10 size-[340px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.3),transparent)]" />
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">Passez à l’action</p>
                <p className="mt-3 max-w-md text-balance text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-3xl">Transformez ces idées en clients, avec un consultant ClientX.</p>
                <div className="mt-6 flex flex-wrap gap-3"><Button href="/reserver" size="lg">Réserver mon créneau</Button><Button href="/plan-2027" size="lg" variant="ghost" icon={false}>Voir le plan 2027</Button></div>
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {prev ? <Link href={`/blog/${prev.slug}`} className="group rounded-2xl border border-line p-5 transition-colors hover:bg-ink hover:text-white"><span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted group-hover:text-white/60"><ArrowLeft className="size-3.5" />Précédent</span><span className="mt-2 block text-[15px] font-medium leading-snug">{prev.title}</span></Link> : <span />}
                {next ? <Link href={`/blog/${next.slug}`} className="group rounded-2xl border border-line p-5 text-right transition-colors hover:bg-ink hover:text-white"><span className="flex items-center justify-end gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted group-hover:text-white/60">Suivant<ArrowRight className="size-3.5" /></span><span className="mt-2 block text-[15px] font-medium leading-snug">{next.title}</span></Link> : <span />}
              </div>
            </div>
          </div>
        </div>
      </article>
      <section className="container-x border-t border-line py-16 sm:py-20">
        <h2 className="mb-8 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">À lire aussi</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {more.map((x) => <LinkCard key={x.slug} href={`/blog/${x.slug}`} kicker={x.cat} title={x.title} text={x.excerpt} meta={fmtDate(x.date)} img={x.img} />)}
        </div>
      </section>
      <CtaBand />
    </SitePage>
  );
}
