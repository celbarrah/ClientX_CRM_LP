import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POSTS, SITE_URL, fmtDate, postBySlug, readMinutes } from "@/lib/site-content";
import { Crumbs, CtaBand, LinkCard, SitePage, jsonLd } from "@/components/site/Page";
import { Prose } from "@/components/site/Prose";
import { Eyebrow } from "@/components/ui";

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

export default async function Article({ params }: P) {
  const p = postBySlug((await params).slug);
  if (!p) notFound();
  const i = POSTS.indexOf(p);
  const toc = p.blocks.map((b, k) => ({ b, k })).filter(({ b }) => b.t === "h2").map(({ b, k }) => ({ id: `s${k}`, label: b.v as string }));
  const related = POSTS.filter((x) => x.cat === p.cat && x.slug !== p.slug).slice(0, 3);
  const more = related.length === 3 ? related : [...related, ...POSTS.filter((x) => x.slug !== p.slug && !related.includes(x)).slice(0, 3 - related.length)];
  return (
    <SitePage>
      {jsonLd({
        "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, datePublished: p.date, inLanguage: "fr",
        author: { "@type": "Organization", name: "ClientX" }, publisher: { "@type": "Organization", name: "ClientX", url: SITE_URL },
        mainEntityOfPage: `${SITE_URL}/blog/${p.slug}`,
      })}
      <Crumbs items={[{ label: "Accueil", href: "/" }, { label: "Blog", href: "/blog" }, { label: p.cat }]} />
      <article>
        <header className="container-x pb-10 pt-8 sm:pb-14">
          <div className="mx-auto max-w-3xl">
            <Eyebrow>{p.cat}</Eyebrow>
            <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-6xl">{p.title}</h1>
            <p className="mt-6 font-mono text-[12px] uppercase tracking-[0.14em] text-muted">{fmtDate(p.date)} · {readMinutes(p)} min de lecture</p>
          </div>
        </header>
        {p.img /* eslint-disable-next-line @next/next/no-img-element */ && <div className="container-x pb-12"><img src={p.img} alt={p.imgAlt ?? p.title} className="mx-auto aspect-[21/9] w-full max-w-5xl rounded-[2rem] object-cover" /></div>}
        <div className="container-x pb-20">
          <div className="mx-auto grid max-w-5xl gap-12 border-t border-line pt-10 lg:grid-cols-[220px_1fr]">
            <aside className="hidden lg:block">
              {toc.length > 1 && (
                <nav aria-label="Sommaire" className="sticky top-28">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Sommaire</p>
                  <ol className="mt-4 grid gap-3 border-l border-line-strong text-[13.5px] leading-snug">
                    {toc.map((t) => <li key={t.id}><a href={`#${t.id}`} className="-ml-px block border-l border-transparent pl-4 text-ink-soft transition-colors hover:border-brand hover:text-ink">{t.label}</a></li>)}
                  </ol>
                </nav>
              )}
            </aside>
            <div className="min-w-0">
            <Prose blocks={p.blocks} />
            <div className="mt-14 flex items-center justify-between gap-4 border-t border-line pt-8 text-sm">
              {POSTS[i + 1] ? <Link href={`/blog/${POSTS[i + 1].slug}`} className="max-w-[45%] text-ink-soft hover:text-ink"><span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Précédent</span>{POSTS[i + 1].title}</Link> : <span />}
              {POSTS[i - 1] ? <Link href={`/blog/${POSTS[i - 1].slug}`} className="max-w-[45%] text-right text-ink-soft hover:text-ink"><span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-muted">Suivant</span>{POSTS[i - 1].title}</Link> : <span />}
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
