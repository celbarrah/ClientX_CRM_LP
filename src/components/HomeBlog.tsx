import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { POSTS, POSTS_EN, fmtDate, readMinutes } from "@/lib/site-content";
import { A } from "@/components/SmartLink";
import { Button, Eyebrow } from "@/components/ui";

const T = {
  fr: { eyebrow: "Le blog ClientX", title: "Idées, méthodes et cas concrets pour", accent: "faire croître", tail: "votre activité.", all: "Voir tous les articles", min: "min de lecture", base: "/blog" },
  en: { eyebrow: "The ClientX blog", title: "Ideas, methods and real cases to", accent: "grow", tail: "your business.", all: "See all articles", min: "min read", base: "/en/blog" },
} as const;

/** Home page teaser: the three latest articles that have a cover image. */
export function HomeBlog({ lang = "fr" }: { lang?: Lang }) {
  const t = T[lang];
  const list = (lang === "en" ? POSTS_EN : POSTS).filter((p) => p.img).slice(0, 3);
  if (list.length < 3) return null;
  const [big, ...rest] = list;
  return (
    <section className="relative isolate overflow-hidden py-20 sm:py-28">
      <div className="pointer-events-none absolute -right-40 top-0 -z-10 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.16),transparent)]" />
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <Eyebrow>{t.eyebrow}</Eyebrow>
            <h2 className="mt-6 text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.045em] sm:text-5xl">
              {t.title} <span className="font-serif font-normal italic text-brand-deep">{t.accent}</span> {t.tail}
            </h2>
          </div>
          <div className="hidden sm:block"><Button href={t.base} variant="ghost" size="lg">{t.all}</Button></div>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12 lg:gap-6">
          <A href={`${t.base}/${big.slug}`} className="group relative isolate flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-[2rem] lg:col-span-7 lg:min-h-[34rem]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={big.img} alt={big.imgAlt ?? big.title} loading="lazy" className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/35 to-transparent" />
            <div className="p-6 sm:p-9">
              <span className="rounded-full bg-brand px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] text-ink">{big.cat}</span>
              <h3 className="mt-4 max-w-xl text-balance text-2xl font-semibold leading-tight tracking-[-0.03em] text-white sm:text-4xl">{big.title}</h3>
              <p className="mt-3 flex items-center gap-3 text-sm text-white/70">
                {fmtDate(big.date, lang)} · {readMinutes(big)} {t.min}
                <span className="ml-auto grid size-11 place-items-center rounded-full bg-white text-ink transition-transform group-hover:rotate-45"><ArrowUpRight className="size-5" /></span>
              </p>
            </div>
          </A>

          <div className="grid gap-5 lg:col-span-5 lg:gap-6">
            {rest.map((p) => (
              <A key={p.slug} href={`${t.base}/${p.slug}`} className="group flex flex-col overflow-hidden rounded-[2rem] border border-line bg-surface shadow-card transition-shadow hover:shadow-float sm:flex-row lg:flex-col xl:flex-row">
                <div className="relative aspect-[16/10] overflow-hidden sm:aspect-auto sm:w-2/5 lg:aspect-[16/9] lg:w-full xl:aspect-auto xl:w-2/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.img} alt={p.imgAlt ?? p.title} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-brand-deep">{p.cat}</span>
                    <h3 className="mt-2 line-clamp-3 text-lg font-semibold leading-snug tracking-[-0.02em]">{p.title}</h3>
                  </div>
                  <p className="flex items-center gap-2 text-sm text-muted">
                    {fmtDate(p.date, lang)} · {readMinutes(p)} {t.min}
                    <ArrowUpRight className="ml-auto size-5 text-ink transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </p>
                </div>
              </A>
            ))}
          </div>
        </div>
        <div className="mt-8 sm:hidden"><Button href={t.base} variant="ghost" size="lg" className="w-full justify-between">{t.all}</Button></div>
      </div>
    </section>
  );
}
