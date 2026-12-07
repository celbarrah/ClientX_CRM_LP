import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PAGE_COUNT, POSTS, POSTS_PER_PAGE, fmtDate } from "@/lib/site-content";
import { CtaBand, LinkCard, PageHero, SitePage } from "@/components/site/Page";

const href = (n: number) => (n === 1 ? "/blog" : `/blog/page/${n}`);

/** Paginated list of articles: one static page per 12 articles. */
export function BlogIndex({ page }: { page: number }) {
  const list = POSTS.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  const [feat, ...rest] = list;
  return (
    <SitePage>
      <PageHero eyebrow="Le blog" title="Marketing, leads et" accent="IA" lead="Analyses, retours de terrain et méthodes des équipes ClientX pour générer, qualifier et convertir vos leads." compact />
      <div className="container-x pb-20">
        {page === 1 && feat && (
          <Link href={`/blog/${feat.slug}`} className="group mb-4 grid gap-6 rounded-[2rem] bg-ink p-8 text-white transition-shadow hover:shadow-glow sm:p-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand">À la une · {feat.cat}</span>
              <h2 className="mt-4 max-w-3xl text-balance text-3xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-5xl">{feat.title}</h2>
              <p className="mt-5 max-w-2xl text-white/60">{feat.excerpt}</p>
            </div>
            <div className="flex items-end justify-between gap-4 lg:col-span-4 lg:flex-col lg:items-end">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/45">{fmtDate(feat.date)}</span>
              <span className="grid size-12 place-items-center rounded-full bg-brand text-ink transition-transform group-hover:translate-x-1"><ArrowRight className="size-5" /></span>
            </div>
          </Link>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(page === 1 ? rest : list).map((p) => <LinkCard key={p.slug} href={`/blog/${p.slug}`} kicker={p.cat} title={p.title} text={p.excerpt} meta={fmtDate(p.date)} />)}
        </div>
        <nav aria-label="Pagination" className="mt-14 flex items-center justify-between gap-4">
          {page > 1 ? <Link href={href(page - 1)} rel="prev" className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-sm hover:bg-surface"><ArrowLeft className="size-4" />Plus récents</Link> : <span />}
          <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted">Page {page} / {PAGE_COUNT}</span>
          {page < PAGE_COUNT ? <Link href={href(page + 1)} rel="next" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm text-white hover:shadow-glow">Plus anciens<ArrowRight className="size-4" /></Link> : <span />}
        </nav>
      </div>
      <CtaBand />
    </SitePage>
  );
}
