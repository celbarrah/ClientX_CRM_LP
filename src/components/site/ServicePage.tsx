import Link from "next/link";
import { ArrowRight, ArrowUpRight, BarChart3, Bot, CalendarCheck, Clapperboard, Compass, Database, FileText, Filter, Gauge, Layers, LineChart, Megaphone, MessageCircle, PhoneCall, Route, ScrollText, Search, Star, Target, UserCheck, Workflow, Zap, type LucideIcon } from "lucide-react";
import { Accent, Button, Eyebrow } from "@/components/ui";
import { CloneSections } from "@/components/site/Clone";
import { parseAccent, type CBlock, type CSection } from "@/lib/clone";
import type { Category, Service } from "@/lib/site-content";
import { cn } from "@/lib/utils";

/** One icon per service so each page carries its own visual identity. */
const ICON: Record<string, LucideIcon> = {
  "diagnostic-dacquisition": Search, "messages-offres-orientes-action": FileText, "structuration-de-tunnel": Filter, "cadrage-des-objectifs-kpis": Target,
  "contenu-social-videos-courtes": Clapperboard, "declinaisons-multi-formats": Layers, "scripts-orientes-conversion": ScrollText, "videos-courtes-pour-la-publicite": Megaphone,
  "campagnes-meta-google-tiktok": Megaphone, "campagnes-whatsapp": MessageCircle, "generation-de-leads-qualifies": UserCheck, "optimisation-couts-volumes": Gauge, "tracking-pilotage-de-la-performance": LineChart,
  "avis-google-e-reputation": Star, "call-center-integre": PhoneCall, "chatbot-whatsapp-agents-ia": Bot, "crm-automatisations": Database, "prise-de-rendez-vous": CalendarCheck, "qualification-mise-en-relation": Workflow,
};
const LEVER_ICONS: LucideIcon[] = [Compass, Route, BarChart3, Zap];

type Icon = Extract<CBlock, { t: "icon" }>;
type Counter = Extract<CBlock, { t: "counter" }>;
type Acc = Extract<CBlock, { t: "acc" }>;
type Head = Extract<CBlock, { t: "head" }>;
const all = (secs: CSection[]) => secs.flatMap((s) => s.blocks);

export function ServiceLayout({ cat, service, index, sections }: { cat: Category; service: Service; index: number; sections: CSection[] }) {
  const blocks = all(sections);
  const hero = blocks.find((b): b is Head => b.t === "head" && b.lvl === 1);
  const heroBtn = blocks.find((b): b is Extract<CBlock, { t: "btn" }> => b.t === "btn");
  const lead = blocks.find((b): b is Extract<CBlock, { t: "p" }> => b.t === "p");
  const levers = blocks.filter((b): b is Icon => b.t === "icon");
  const counters = blocks.filter((b): b is Counter => b.t === "counter");
  const accBlock = blocks.find((b): b is Acc => b.t === "acc");
  const detailHead = blocks.find((b): b is Head => b.t === "head" && b.lvl === 2 && !!b.sub && !/expertises|résultats|blog/i.test(b.title));
  const detailLead = blocks.filter((b): b is Extract<CBlock, { t: "p" }> => b.t === "p")[1];
  const Ico = ICON[service.slug] ?? Target;
  const title = parseAccent(hero?.title ?? service.title);
  const siblings = cat.services;
  const next = siblings[(index + 1) % siblings.length];
  // Shared closing sections (clients, proof, articles); "Nos Expertises" lives in the mega menu now.
  const tail = sections.filter((s, i) => i > 2 && !s.blocks.some((b) => (b.t === "head" && /expertises/i.test(b.title)) || b.t === "pillar"));
  const pillars = sections.flatMap((s) => s.blocks).filter((b): b is Extract<CBlock, { t: "pillar" }> => b.t === "pillar");

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden pb-10 pt-32 sm:pt-40">
        <div className="absolute inset-0 -z-10 bg-paper [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,black,transparent)]" />
        <div className="pointer-events-none absolute -left-40 -top-40 -z-10 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.28),transparent)]" />
        <div className="container-x grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Link href={`/${cat.slug}`} className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 py-1.5 pl-1.5 pr-4 text-[13px] text-ink-soft transition-colors hover:bg-white">
              <span className="grid size-7 place-items-center rounded-full bg-ink text-brand"><Ico className="size-3.5" /></span>
              {cat.title}
            </Link>
            <h1 className="mt-7 text-balance text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl lg:text-[4.4rem]">
              {title.head}{title.accent && (/^[.!?…]+$/.test(title.accent) ? "" : " ")}{title.accent && <Accent>{title.accent}</Accent>}
            </h1>
            {(lead?.v || service.lead) && <p className="mt-6 max-w-xl text-pretty text-xl leading-relaxed text-muted">{(lead?.v ?? service.lead).replace(/<[^>]+>/g, "")}</p>}
            <div className="mt-9 flex flex-wrap gap-3">
              <Button href="/reserver" size="lg">{heroBtn?.v ?? "Réserver mon créneau"}</Button>
              <Button href="/plan-2027" size="lg" variant="ghost" icon={false}>Voir le plan 2027</Button>
            </div>
          </div>
          <aside className="grain relative isolate overflow-hidden rounded-[2rem] bg-ink p-7 text-white lg:col-span-5 lg:p-9">
            <div className="absolute inset-0 -z-10 bg-grid-dark [mask-image:radial-gradient(ellipse_80%_70%_at_100%_0%,black,transparent)]" />
            <div className="flex items-start justify-between">
              <span className="font-serif text-7xl italic leading-none text-brand">{String(index + 1).padStart(2, "0")}</span>
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">sur {String(siblings.length).padStart(2, "0")} · {cat.title}</span>
            </div>
            <dl className="mt-8 grid gap-5">
              {counters.length ? counters.map((c, i) => (
                <div key={i} className="border-t border-white/10 pt-4">
                  <dd className="font-serif text-5xl italic leading-none tracking-tight text-brand">{c.pre}{Number(c.n).toLocaleString("fr-FR")}{c.sfx}</dd>
                  <dt className="mt-2 text-[15px] text-white/70">{c.p || c.h}</dt>
                </div>
              )) : <p className="text-white/70">{service.lead}</p>}
            </dl>
          </aside>
        </div>
      </section>

      {/* SIBLING TABS */}
      <nav aria-label={cat.title} className="container-x sticky top-[4.75rem] z-30 py-3">
        <ul className="flex gap-1.5 overflow-x-auto rounded-full border border-line bg-canvas/90 p-1.5 backdrop-blur [scrollbar-width:none]">
          {siblings.map((s) => (
            <li key={s.slug} className="shrink-0">
              <Link href={`/${cat.slug}/${s.slug}`} aria-current={s.slug === service.slug ? "page" : undefined} className={cn("block rounded-full px-4 py-2 text-[13px] transition-colors", s.slug === service.slug ? "bg-ink text-white" : "text-ink-soft hover:bg-ink/5")}>{s.title}</Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* LEVERS: bento */}
      {levers.length > 0 && (
        <section className="container-x py-16 sm:py-24">
          <Eyebrow>Ce que vous obtenez</Eyebrow>
          <div className="mt-8 grid gap-4 md:grid-cols-6">
            {levers.map((l, i) => {
              const I = LEVER_ICONS[i % LEVER_ICONS.length];
              const big = i === 0;
              return (
                <article key={l.h} className={cn("group relative flex flex-col justify-between overflow-hidden rounded-[2rem] p-7 sm:p-9", big ? "min-h-[300px] bg-ink text-white md:col-span-3 md:row-span-2" : "min-h-[200px] border border-line bg-surface/60 md:col-span-3", i === 3 && "bg-brand-soft md:col-span-6")}>
                  <span className={cn("grid size-12 place-items-center rounded-2xl", big ? "bg-brand text-ink" : "bg-ink text-brand")}><I className="size-5" /></span>
                  <div className="mt-10">
                    <h3 className={cn("text-balance font-semibold leading-tight tracking-[-0.035em]", big ? "text-3xl sm:text-4xl" : "text-2xl")}>{l.h}</h3>
                    {l.p && <p className={cn("mt-3 max-w-sm leading-relaxed", big ? "text-lg text-white/65" : "text-muted")}>{l.p}</p>}
                  </div>
                  <span aria-hidden className={cn("absolute right-6 top-6 font-serif text-5xl italic leading-none", big ? "text-white/15" : "text-brand-deep/25")}>{String(i + 1).padStart(2, "0")}</span>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* DETAIL */}
      {(detailHead || accBlock) && (
        <section className="border-y border-line bg-surface/40 py-16 sm:py-24">
          <div className="container-x grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-40">
                {detailHead?.sub && <Eyebrow>{detailHead.sub}</Eyebrow>}
                {detailHead && (() => { const t = parseAccent(detailHead.title); return <h2 className="mt-6 text-balance text-5xl font-semibold leading-[1] tracking-[-0.05em] sm:text-6xl">{t.head}{t.head && t.accent ? " " : ""}{t.accent && <Accent>{t.accent}</Accent>}{t.tail}</h2>; })()}
                {detailLead && <p className="mt-5 max-w-sm text-lg leading-relaxed text-muted">{detailLead.v}</p>}
              </div>
            </div>
            <ol className="grid gap-4 lg:col-span-7">
              {(accBlock?.items ?? []).map((it, i) => (
                <li key={it.h} className="flex gap-6 rounded-[1.75rem] border border-line bg-canvas p-7 sm:p-9">
                  <span className="font-serif text-5xl italic leading-none text-brand-deep">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="text-2xl font-semibold tracking-[-0.03em]">{it.h}</h3>
                    <p className="mt-3 text-lg leading-relaxed text-ink-soft" dangerouslySetInnerHTML={{ __html: it.p }} />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* METHOD */}
      {pillars.length > 0 && (
        <section className="container-x py-16 sm:py-24">
          <Eyebrow>Notre méthode</Eyebrow>
          <h2 className="mt-6 max-w-3xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-5xl">Trois piliers, <Accent>un seul système.</Accent></h2>
          <ol className="relative mt-12 grid gap-8 lg:grid-cols-3">
            <div aria-hidden className="absolute left-0 right-0 top-[1.15rem] hidden h-px bg-line-strong lg:block" />
            {pillars.map((p) => (
              <li key={p.h} className="relative">
                <span className="relative z-10 grid size-9 place-items-center rounded-full bg-ink font-mono text-[11px] text-brand">{p.num.replace(/\D/g, "")}</span>
                <h3 className="mt-5 text-xl font-semibold leading-tight tracking-[-0.025em]">{p.h}</h3>
                <ul className="mt-4 grid gap-1.5 text-[15px] text-ink-soft">{p.items.map((t) => <li key={t} className="flex gap-2.5"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />{t}</li>)}</ul>
                {p.goal && <p className="mt-4 text-sm font-medium leading-snug text-ink" dangerouslySetInnerHTML={{ __html: p.goal }} />}
              </li>
            ))}
          </ol>
        </section>
      )}

      <CloneSections sections={tail.filter((s) => !s.blocks.some((b) => b.t === "head" && /co-créons/i.test(b.title)))} hero={false} />

      {/* NEXT + FUNNELS */}
      <section className="container-x pb-20">
        <Link href={`/${cat.slug}/${next.slug}`} className="group flex items-center justify-between gap-6 rounded-[2rem] border border-line bg-surface/60 p-7 transition-colors hover:bg-white sm:p-10">
          <span><span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Service suivant</span><span className="mt-2 block text-2xl font-semibold tracking-[-0.03em] sm:text-4xl">{next.title}</span></span>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-brand transition-transform group-hover:translate-x-1"><ArrowRight className="size-5" /></span>
        </Link>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="grain relative isolate overflow-hidden rounded-[2rem] bg-ink p-8 text-white sm:p-10">
            <Eyebrow dark>Gratuit · 30 min</Eyebrow>
            <h2 className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">Parlons de votre <Accent dark>acquisition.</Accent></h2>
            <p className="mt-3 max-w-md text-white/60">Un expert ClientX analyse votre situation et vous propose un plan d’action chiffré.</p>
            <div className="mt-7"><Button href="/reserver" variant="brand" size="lg">Réserver mon créneau</Button></div>
          </div>
          <div className="relative overflow-hidden rounded-[2rem] border border-line bg-brand-soft p-8 sm:p-10">
            <Eyebrow>Plan 2027</Eyebrow>
            <h2 className="mt-5 text-balance text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">Votre plan marketing <Accent>clé en main.</Accent></h2>
            <p className="mt-3 max-w-md text-muted">Commandez votre plan 2027 et recevez un plan d’acquisition prêt à exécuter.</p>
            <Link href="/plan-2027" className="mt-7 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-medium text-white">Découvrir le plan <ArrowUpRight className="size-4 text-brand" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
