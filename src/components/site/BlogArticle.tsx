import Link from "next/link";
import { POSTS as POSTS_FR, POSTS_EN, SITE_URL, fmtDate, readMinutes } from "@/lib/site-content";
import { Crumbs, CtaBand, LinkCard, SitePage, jsonLd } from "@/components/site/Page";
import { Prose } from "@/components/site/Prose";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui";
import { ReadingProgress } from "@/components/site/ReadingProgress";
import type { Block, Post } from "@/lib/site-content";

const T = {
  fr: { home: "Accueil", team: "Équipe ClientX", role: "Performance & IA", read: "min de lecture", prev: "Précédent", next: "Suivant", toc: "Dans cet article", act: "Passez à l’action", actTitle: "Transformez ces idées en clients.", actText: "Un consultant ClientX analyse votre situation et vous remet un plan chiffré en 90 minutes.", book: "Réserver mon créneau", plan: "Voir le plan 2027", more: "À lire aussi" },
  en: { home: "Home", team: "ClientX team", role: "Performance & AI", read: "min read", prev: "Previous", next: "Next", toc: "In this article", act: "Take action", actTitle: "Turn these ideas into customers.", actText: "A ClientX consultant reviews your situation and hands you a costed plan in 90 minutes.", book: "Book my slot", plan: "See the 2027 plan", more: "Keep reading" },
} as const;

/** The source articles have no heading markup: a short unpunctuated line before a paragraph or list is a section title. */
function withHeadings(blocks: Block[]): Block[] {
  return blocks.map((b, i) => {
    const v = typeof b.v === "string" ? b.v.trim() : "";
    const next = blocks[i + 1];
    const isTitle = b.t === "p" && i > 0 && v.length > 3 && v.length < 90 && !/[.:;!?…]$/.test(v) && !!next && (next.t === "p" || next.t === "ul" || next.t === "ol");
    return isTitle ? { ...b, t: "h2" } : b;
  });
}

export function BlogArticle({ p, lang = "fr" }: { p: Post; lang?: "fr" | "en" }) {
  const POSTS = lang === "en" ? POSTS_EN : POSTS_FR;
  const L = T[lang], base = lang === "en" ? "/en/blog" : "/blog";
  const i = POSTS.indexOf(p);
  const blocks = withHeadings(p.blocks);
  const toc = blocks.map((b, k) => ({ b, k })).filter(({ b }) => b.t === "h2").map(({ b, k }) => ({ id: `s${k}`, label: b.v as string }));
  const related = POSTS.filter((x) => x.cat === p.cat && x.slug !== p.slug).slice(0, 3);
  const more = related.length === 3 ? related : [...related, ...POSTS.filter((x) => x.slug !== p.slug && !related.includes(x)).slice(0, 3 - related.length)];
  const prev = POSTS[i + 1], next = POSTS[i - 1];
  return (
    <SitePage lang={lang}>
      <ReadingProgress />
      {jsonLd({
        "@context": "https://schema.org", "@type": "BlogPosting", headline: p.title, description: p.excerpt, datePublished: p.date, inLanguage: lang,
        author: { "@type": "Organization", name: "ClientX" }, publisher: { "@type": "Organization", name: "ClientX", url: SITE_URL },
        mainEntityOfPage: `${SITE_URL}${base}/${p.slug}`,
      })}
      <Crumbs items={[{ label: L.home, href: lang === "en" ? "/en" : "/" }, { label: "Blog", href: base }, { label: p.cat }]} />
      <article>
        <header className="relative isolate overflow-hidden pb-10 pt-6 sm:pb-14">
          <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.22),transparent)]" />
          <div className="container-x">
            <Link href={base} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 py-1.5 pl-3 pr-4 text-[13px] text-ink-soft transition-colors hover:bg-ink hover:text-white"><ArrowLeft className="size-3.5" />Blog · {p.cat}</Link>
            <h1 className="mt-8 max-w-5xl text-balance text-[2.3rem] font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl lg:text-[4.4rem]">{p.title}</h1>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted">
              <span className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-ink font-serif text-lg italic text-brand">C</span><span><span className="block font-medium text-ink">{L.team}</span><span className="block text-[13px]">{L.role}</span></span></span>
              <span className="font-mono text-[12px] uppercase tracking-[0.14em]">{fmtDate(p.date, lang)}</span>
              <span className="rounded-full border border-line-strong px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em]">{readMinutes(p)} {L.read}</span>
            </div>
          </div>
        </header>
        {p.img /* eslint-disable-next-line @next/next/no-img-element */ && <div className="container-x pb-14"><img src={p.img} alt={p.imgAlt ?? p.title} className="aspect-[16/8] w-full rounded-[2rem] object-cover shadow-card sm:rounded-[2.5rem]" /></div>}
        <div className="container-x pb-20">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-16">
            <div id="article-body" className="min-w-0">
              <Prose blocks={blocks} />
              <div className="mt-14 grid gap-4 sm:grid-cols-2">
                {prev ? <Link href={`${base}/${prev.slug}`} className="group rounded-2xl border border-line p-5 transition-colors hover:bg-ink hover:text-white"><span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted group-hover:text-white/60"><ArrowLeft className="size-3.5" />{L.prev}</span><span className="mt-2 block text-[15px] font-medium leading-snug">{prev.title}</span></Link> : <span />}
                {next ? <Link href={`${base}/${next.slug}`} className="group rounded-2xl border border-line p-5 text-right transition-colors hover:bg-ink hover:text-white"><span className="flex items-center justify-end gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted group-hover:text-white/60">{L.next}<ArrowRight className="size-3.5" /></span><span className="mt-2 block text-[15px] font-medium leading-snug">{next.title}</span></Link> : <span />}
              </div>
            </div>
            <aside className="min-w-0">
              <div className="grid gap-5 lg:sticky lg:top-28">
                {toc.length > 1 && (
                  <nav aria-label={L.toc} className="hidden rounded-[1.5rem] border border-line bg-surface p-6 lg:block">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{L.toc}</p>
                    <ol className="mt-4 grid gap-0.5 text-[14px] leading-snug">
                      {toc.map((t, n) => <li key={t.id}><a href={`#${t.id}`} className="group flex gap-3 rounded-xl px-2.5 py-2 text-ink-soft transition-colors hover:bg-canvas hover:text-ink"><span className="font-mono text-[11px] text-brand-deep">{String(n + 1).padStart(2, "0")}</span>{t.label}</a></li>)}
                    </ol>
                  </nav>
                )}
                <div className="grain relative isolate overflow-hidden rounded-[1.5rem] bg-ink p-7 text-white">
                  <div className="pointer-events-none absolute -right-16 -top-16 -z-10 size-[300px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.4),transparent)]" />
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">{L.act}</p>
                  <p className="mt-3 text-balance text-2xl font-semibold leading-tight tracking-[-0.03em]">{L.actTitle}</p>
                  <p className="mt-3 text-[14px] leading-relaxed text-white/65">{L.actText}</p>
                  <div className="mt-6 grid gap-2.5">
                    <Button href="/reserver" size="lg" className="w-full">{L.book}</Button>
                    <Button href="/plan-2027" size="lg" variant="light" icon={false} className="w-full">{L.plan}</Button>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>
      <section className="container-x border-t border-line py-16 sm:py-20">
        <h2 className="mb-8 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">{L.more}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {more.map((x) => <LinkCard key={x.slug} href={`${base}/${x.slug}`} kicker={x.cat} title={x.title} text={x.excerpt} meta={fmtDate(x.date, lang)} img={x.img} />)}
        </div>
      </section>
      <CtaBand {...(lang === "en" ? { title: "Let’s talk about your", accent: "acquisition", text: "30 minutes with a ClientX consultant to find where your next customers are hiding." } : {})} />
    </SitePage>
  );
}
