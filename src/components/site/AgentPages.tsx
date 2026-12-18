import Link from "next/link";
import { ArrowRight, Check, Plus, ShieldCheck } from "lucide-react";
import { Accent, Button, Eyebrow } from "@/components/ui";
import { SitePage } from "@/components/site/Page";
import { FONCTIONNALITES, type Fonctionnalite } from "@/lib/agents/features-data";
import { ACTIVITES, type Activite } from "@/lib/agents/activites-data";
import { cn } from "@/lib/utils";

const ARCH = "999px 999px 2rem 2rem";
type HeroData = { name: string; heroTitle: string; heroAccent: string; heroText: string; image: string; imageAlt: string; imagePosition?: string };

function Hero({ f, kicker }: { f: HeroData; kicker: string }) {
  return (
    <section className="relative isolate overflow-hidden pb-16 pt-32 sm:pb-24 sm:pt-40">
      <div className="absolute inset-0 -z-10 bg-paper [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,black,transparent)]" />
      <div className="pointer-events-none absolute -left-40 -top-32 -z-10 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.26),transparent)]" />
      <div className="container-x grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <Eyebrow>{kicker} · {f.name}</Eyebrow>
          <h1 className="mt-7 text-balance text-[2.6rem] font-semibold leading-[1] tracking-[-0.05em] sm:text-6xl lg:text-[4.6rem]">
            {f.heroTitle} <Accent>{f.heroAccent}</Accent>
          </h1>
          <p className="mt-7 max-w-xl text-pretty text-lg leading-relaxed text-muted">{f.heroText}</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button href="/#demo" size="lg">Essai gratuit 14 jours</Button>
            <Button href="/reserver" size="lg" variant="ghost" icon={false}>Réserver mon créneau</Button>
          </div>
          <p className="mt-6 flex items-center gap-2 text-[13px] text-muted"><ShieldCheck className="size-4 text-brand-deep" />Zéro commission · Certifié ISO 9001</p>
        </div>
        <div className="relative mx-auto w-full max-w-[440px] lg:max-w-none">
          <div aria-hidden className="absolute inset-0 translate-x-4 translate-y-4 border border-brand" style={{ borderRadius: ARCH }} />
          <div className="relative aspect-[3/4] overflow-hidden shadow-float" style={{ borderRadius: ARCH }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={f.image} alt={f.imageAlt} className="size-full object-cover" style={{ objectPosition: f.imagePosition ?? "50% 50%" }} />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent from-60% to-ink/45" />
          </div>
        </div>
      </div>
    </section>
  );
}

const Label = ({ n, children }: { n: string; children: React.ReactNode }) => (
  <p className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-muted"><span className="text-brand-deep">({n})</span>{children}</p>
);

function Rows({ n, label, title, items }: { n: string; label: string; title: React.ReactNode; items: { title: string; text: string }[] }) {
  return (
    <section className="container-x py-14 sm:py-24">
      <Label n={n}>{label}</Label>
      <h2 className="mt-6 max-w-3xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl">{title}</h2>
      <ul className="mt-12 border-b border-line-strong">
        {items.map((p, i) => (
          <li key={p.title} className="grid items-baseline gap-x-10 gap-y-2 border-t border-line-strong py-8 sm:grid-cols-[6rem_1fr_1.2fr] sm:py-10">
            <span className="font-serif text-5xl italic leading-none text-brand-deep">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.035em] sm:text-3xl">{p.title}</h3>
            <p className="max-w-xl text-[17px] leading-relaxed text-muted">{p.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Steps({ items }: { items: { title: string; text: string }[] }) {
  return (
    <section className="container-x py-10 sm:py-16">
      <Label n="02">Comment ça marche</Label>
      <h2 className="mt-6 max-w-3xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl">Simple, <Accent>sans compétence technique.</Accent></h2>
      <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-10">
        {items.map((s, i) => (
          <li key={s.title} className="border-t-2 border-ink pt-7">
            <span className="font-serif text-[5.5rem] italic leading-[0.85] tracking-tight text-brand-deep">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-7 text-2xl font-semibold leading-tight tracking-[-0.03em]">{s.title}</h3>
            <p className="mt-3 text-[16px] leading-relaxed text-muted">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <section className="px-3 sm:px-4">
      <div className="grain relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[2.5rem] bg-ink px-6 py-16 text-white sm:px-12 sm:py-24">
        <div className="absolute inset-0 -z-10 bg-grid-dark [mask-image:radial-gradient(ellipse_70%_60%_at_0%_0%,black,transparent)]" />
        <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Eyebrow dark>FAQ</Eyebrow>
            <h2 className="mt-6 text-balance text-5xl font-semibold leading-[0.98] tracking-[-0.05em] sm:text-6xl">Questions <Accent dark>fréquentes.</Accent></h2>
          </div>
          <div className="divide-y divide-white/15 border-y border-white/15 lg:col-span-8">
            {items.map((x, i) => (
              <details key={x.q} open={i === 0} className="group py-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-xl font-semibold tracking-tight [&::-webkit-details-marker]:hidden">
                  {x.q}
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-ink transition-transform group-open:rotate-45"><Plus className="size-4" /></span>
                </summary>
                <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/65">{x.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Closing() {
  return (
    <section className="container-x py-16 sm:py-24">
      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/reserver" className="group flex items-center justify-between gap-4 rounded-[2rem] bg-ink p-8 text-white sm:p-10">
          <span><span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-brand">Gratuit · 30 min</span><span className="mt-2 block text-2xl font-semibold tracking-tight sm:text-3xl">Réserver mon créneau avec un expert</span></span>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-ink transition-transform group-hover:translate-x-1"><ArrowRight className="size-5" /></span>
        </Link>
        <Link href="/plan-2027" className="group flex items-center justify-between gap-4 rounded-[2rem] border border-line-strong p-8 sm:p-10">
          <span><span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-brand-deep">Plan 2027</span><span className="mt-2 block text-2xl font-semibold tracking-tight sm:text-3xl">Commander mon plan marketing</span></span>
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-brand transition-transform group-hover:translate-x-1"><ArrowRight className="size-5" /></span>
        </Link>
      </div>
    </section>
  );
}

export function FeaturePage({ f }: { f: Fonctionnalite }) {
  const others = FONCTIONNALITES.filter((x) => x.slug !== f.slug);
  return (
    <SitePage>
      <Hero f={f} kicker="Fonctionnalité" />
      <Rows n="01" label="Ce que ça fait" title={<>Concrètement, <Accent>voici ce que vous obtenez.</Accent></>} items={f.points} />
      <Steps items={f.steps} />
      <Faq items={f.faq} />
      <section className="container-x py-16 sm:py-20">
        <Label n="03">Autres fonctionnalités</Label>
        <ul className="mt-8 border-b border-line-strong">
          {others.map((x) => (
            <li key={x.slug}>
              <Link href={`/fonctionnalites/${x.slug}`} className="group grid items-center gap-x-8 border-t border-line-strong px-2 py-6 transition-colors hover:bg-ink hover:text-white sm:grid-cols-12 sm:px-6">
                <h3 className="text-2xl font-semibold tracking-[-0.03em] sm:col-span-4 sm:text-3xl">{x.name}</h3>
                <p className="text-muted group-hover:text-white/70 sm:col-span-7">{x.short}</p>
                <span className="hidden justify-self-end sm:col-span-1 sm:block"><ArrowRight className="size-5 transition-transform group-hover:translate-x-1" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Closing />
    </SitePage>
  );
}

export function ActivitePage({ a }: { a: Activite }) {
  return (
    <SitePage>
      <Hero f={a} kicker="Pour" />
      <Rows n="01" label="Ce qui vous coûte des clientes" title={<>Les trois fuites <Accent>de votre chiffre.</Accent></>} items={a.pains} />
      <section className="px-3 sm:px-4">
        <div className="grain relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[2.5rem] bg-ink px-6 py-16 text-white sm:px-12 sm:py-24">
          <div className="pointer-events-none absolute -bottom-40 -right-24 -z-10 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.2),transparent)]" />
          <div className="mx-auto max-w-[1280px]">
            <Eyebrow dark>ClientX pour {a.audience}</Eyebrow>
            <h2 className="mt-6 max-w-3xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl">Ce que ClientX <Accent dark>fait à votre place.</Accent></h2>
            <ul className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
              {a.solutions.map((s) => (
                <li key={s.title} className="border-t border-white/15 pt-6">
                  <h3 className="flex items-start gap-3 text-2xl font-semibold tracking-[-0.03em]"><Check className="mt-1.5 size-5 shrink-0 text-brand" />{s.title}</h3>
                  <p className="mt-3 pl-8 text-[16px] leading-relaxed text-white/65">{s.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      {a.proof && (
        <section className="container-x py-16 sm:py-24">
          <Label n="02">Preuve</Label>
          <p className="mt-6 max-w-2xl text-xl leading-relaxed"><strong>{a.proof.client}</strong> · <span className="text-muted">{a.proof.intro}</span></p>
          <dl className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-3">
            {a.proof.stats.map((s) => (
              <div key={s.label} className="border-t-2 border-ink pt-6">
                <dd className="font-serif text-7xl italic leading-[0.9] text-brand-deep">{s.value}</dd>
                <dt className="mt-4 text-lg font-semibold">{s.label}</dt>
                {s.note && <p className="mt-1 text-sm text-muted">{s.note}</p>}
              </div>
            ))}
          </dl>
        </section>
      )}
      <Faq items={a.faq} />
      <Closing />
    </SitePage>
  );
}

export function AgentsIndex() {
  return (
    <SitePage>
      <section className="relative isolate overflow-hidden pb-12 pt-32 sm:pt-44">
        <div className="absolute inset-0 -z-10 bg-paper [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,black,transparent)]" />
        <div className="container-x">
          <Eyebrow>Nos agents IA</Eyebrow>
          <h1 className="mt-7 max-w-5xl text-balance text-[2.6rem] font-semibold leading-[1] tracking-[-0.05em] sm:text-6xl lg:text-[4.6rem]">Des agents IA pour la beauté, le bien-être et le <Accent>fitness.</Accent></h1>
          <p className="mt-7 max-w-2xl text-lg leading-relaxed text-muted">Une assistante qui répond, relance vos clientes, collecte les avis et remplit votre planning.</p>
        </div>
      </section>
      <section className="container-x pb-16 sm:pb-24">
        <ul className="border-b border-line-strong">
          {FONCTIONNALITES.map((x, i) => (
            <li key={x.slug}>
              <Link href={`/fonctionnalites/${x.slug}`} className="group grid items-center gap-x-8 border-t border-line-strong px-2 py-7 transition-colors hover:bg-ink hover:text-white sm:grid-cols-12 sm:px-6 sm:py-9">
                <span className="font-serif text-4xl italic leading-none text-brand-deep group-hover:text-brand sm:col-span-1 sm:text-5xl">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-2xl font-semibold tracking-[-0.035em] sm:col-span-4 sm:text-4xl">{x.name}</h3>
                <p className="text-lg text-muted group-hover:text-white/70 sm:col-span-6">{x.short}</p>
                <span className="hidden justify-self-end sm:col-span-1 sm:block"><ArrowRight className="size-5 transition-transform group-hover:translate-x-1" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="container-x pb-16 sm:pb-24">
        <Link href="/fonctionnalites/demos" className="group grain relative isolate flex flex-col items-start justify-between gap-6 overflow-hidden rounded-[2rem] bg-ink p-8 text-white sm:flex-row sm:items-center sm:p-12">
          <div className="pointer-events-none absolute -right-20 -top-24 -z-10 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.3),transparent)]" />
          <div><span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">Léa · Axel · Jade · Max</span><h2 className="mt-3 max-w-xl text-balance text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-5xl">Voyez nos agents <Accent>au travail.</Accent></h2><p className="mt-3 max-w-lg text-white/65">Appel vocal, chat, avis clients et automatisations : testez chaque simulation en direct.</p></div>
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-brand text-ink transition-transform group-hover:translate-x-1"><ArrowRight className="size-6" /></span>
        </Link>
      </section>
      <section className="container-x pb-20 sm:pb-28">
        <Label n="02">Votre métier</Label>
        <h2 className="mt-6 max-w-3xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl">Un agent pensé pour <Accent>votre activité.</Accent></h2>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ACTIVITES.map((x) => (
            <li key={x.slug}>
              <Link href={`/activites/${x.slug}`} className="group block">
                <div className="relative aspect-[3/4] overflow-hidden shadow-card" style={{ borderRadius: ARCH }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.image} alt={x.imageAlt} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" style={{ objectPosition: x.imagePosition ?? "50% 50%" }} />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-transparent from-50% to-ink/60" />
                  <span className="absolute inset-x-0 bottom-6 px-6 text-center text-xl font-semibold tracking-tight text-white">{x.name}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <Closing />
    </SitePage>
  );
}
