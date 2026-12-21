import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PAGE_COUNT, PAGE_COUNT_EN, POSTS, POSTS_EN, POSTS_PER_PAGE, fmtDate } from "@/lib/site-content";
import { CtaBand, LinkCard, PageHero, SitePage } from "@/components/site/Page";

const TX = {
  fr: { eyebrow: "Le blog", title: "Marketing, leads et", accent: "IA", lead: "Analyses, retours de terrain et méthodes des équipes ClientX pour générer, qualifier et convertir vos leads.", feat: "À la une", prev: "{L.prev}", next: "Plus anciens", page: "Page" },
  en: { eyebrow: "The blog", title: "Marketing, leads and", accent: "AI", lead: "Insights, field notes and methods from the ClientX teams to generate, qualify and convert your leads.", feat: "Featured", prev: "Newer", next: "Older", page: "Page" },
} as const;

/** Paginated list of articles: one static page per 12 articles. */
export function BlogIndex({ page, lang = "fr" }: { page: number; lang?: "fr" | "en" }) {
  const base = lang === "en" ? "/en/blog" : "/blog", L = TX[lang];
  const POSTS_L = lang === "en" ? POSTS_EN : POSTS, COUNT = lang === "en" ? PAGE_COUNT_EN : PAGE_COUNT;
  const href = (n: number) => (n === 1 ? base : `${base}/page/${n}`);
  const list = POSTS_L.slice((page - 1) * POSTS_PER_PAGE, page * POSTS_PER_PAGE);
  const [feat, ...rest] = list;
  return (
    <SitePage lang={lang}>
      <PageHero eyebrow={L.eyebrow} title={L.title} accent={L.accent} lead={L.lead} compact />
      <div className="container-x pb-20">
        {page === 1 && feat && (
          <Link href={`${base}/${feat.slug}`} className="group mb-4 grid overflow-hidden rounded-[2rem] bg-ink text-white transition-shadow hover:shadow-glow lg:grid-cols-12">
            {feat.img /* eslint-disable-next-line @next/next/no-img-element */ && <img src={feat.img} alt={feat.imgAlt ?? ""} className="h-64 w-full object-cover lg:col-span-6 lg:h-full lg:min-h-[420px]" />}
            <div className="flex flex-col justify-between gap-8 p-8 sm:p-12 lg:col-span-6">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand">{L.feat} · {feat.cat}</span>
                <h2 className="mt-4 text-balance text-3xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-4xl">{feat.title}</h2>
                <p className="mt-5 line-clamp-4 text-white/60">{feat.excerpt}</p>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-white/45">{fmtDate(feat.date, lang)}</span>
                <span className="grid size-12 place-items-center rounded-full bg-brand text-ink transition-transform group-hover:translate-x-1"><ArrowRight className="size-5" /></span>
              </div>
            </div>
          </Link>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(page === 1 ? rest : list).map((p) => <LinkCard key={p.slug} href={`${base}/${p.slug}`} kicker={p.cat} title={p.title} text={p.excerpt} meta={fmtDate(p.date, lang)} img={p.img} />)}
        </div>
        <nav aria-label="Pagination" className="mt-14 flex items-center justify-between gap-4">
          {page > 1 ? <Link href={href(page - 1)} rel="prev" className="inline-flex items-center gap-2 rounded-full border border-line-strong px-5 py-3 text-sm hover:bg-surface"><ArrowLeft className="size-4" />{L.prev}</Link> : <span />}
          <span className="font-mono text-[12px] uppercase tracking-[0.14em] text-muted">{L.page} {page} / {COUNT}</span>
          {page < COUNT ? <Link href={href(page + 1)} rel="next" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm text-white hover:shadow-glow">{L.next}<ArrowRight className="size-4" /></Link> : <span />}
        </nav>
      </div>
      <CtaBand />
    </SitePage>
  );
}
