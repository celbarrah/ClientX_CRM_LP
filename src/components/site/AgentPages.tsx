import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui";
import { CtaBand, LinkCard, PageHero, SitePage } from "@/components/site/Page";
import { FONCTIONNALITES, type Fonctionnalite } from "@/lib/agents/features-data";
import { ACTIVITES, type Activite } from "@/lib/agents/activites-data";

const Faq = ({ items }: { items: { q: string; a: string }[] }) => (
  <section className="container-x py-14 sm:py-20">
    <h2 className="mb-8 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Questions fréquentes</h2>
    <div className="max-w-3xl divide-y divide-line-strong border-y border-line-strong">
      {items.map((x, i) => (
        <details key={x.q} open={i === 0} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold tracking-tight [&::-webkit-details-marker]:hidden">
            {x.q}
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-brand transition-transform group-open:rotate-45"><Plus className="size-4" /></span>
          </summary>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted">{x.a}</p>
        </details>
      ))}
    </div>
  </section>
);

const Hero = ({ f }: { f: { name: string; heroTitle: string; heroAccent: string; heroText: string; image: string; imageAlt: string; imagePosition?: string } }) => (
  <>
    <PageHero compact align="left" eyebrow={f.name} title={f.heroTitle} accent={f.heroAccent} lead={f.heroText}>
      <Button href="/#demo" size="lg">Essai gratuit 14 jours</Button>
      <Button href="/reserver" size="lg" variant="ghost" icon={false}>Réserver mon créneau</Button>
    </PageHero>
    <div className="container-x pb-14">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={f.image} alt={f.imageAlt} className="h-[320px] w-full rounded-[2rem] object-cover sm:h-[460px]" style={{ objectPosition: f.imagePosition }} />
    </div>
  </>
);

const Cards = ({ title, items }: { title: string; items: { title: string; text: string }[] }) => (
  <section className="container-x py-12 sm:py-16">
    <h2 className="mb-8 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">{title}</h2>
    <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((p, i) => (
        <li key={p.title} className="rounded-[1.5rem] border border-line bg-surface/60 p-7">
          <span className="font-serif text-4xl italic leading-none text-brand-deep">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="mt-5 text-xl font-semibold leading-tight tracking-[-0.025em]">{p.title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{p.text}</p>
        </li>
      ))}
    </ol>
  </section>
);

export function FeaturePage({ f }: { f: Fonctionnalite }) {
  return (
    <SitePage>
      <Hero f={f} />
      <Cards title="Ce qu’elle fait pour vous" items={f.points} />
      <Cards title="Comment ça se passe" items={f.steps} />
      <Faq items={f.faq} />
      <section className="container-x pb-16">
        <h2 className="mb-6 text-2xl font-semibold tracking-tight">Les autres fonctionnalités</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {FONCTIONNALITES.filter((x) => x.slug !== f.slug).slice(0, 3).map((x) => <LinkCard key={x.slug} href={`/fonctionnalites/${x.slug}`} title={x.name} text={x.short} meta="Découvrir" />)}
        </div>
      </section>
      <CtaBand />
    </SitePage>
  );
}

export function ActivitePage({ a }: { a: Activite }) {
  return (
    <SitePage>
      <Hero f={a} />
      <Cards title="Ce qui vous coûte des clientes" items={a.pains} />
      <Cards title={`ClientX pour ${a.audience}`} items={a.solutions} />
      {a.proof && (
        <section className="container-x py-12">
          <p className="max-w-2xl text-lg text-muted"><strong className="text-ink">{a.proof.client}</strong> · {a.proof.intro}</p>
          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            {a.proof.stats.map((s) => (
              <div key={s.label} className="rounded-[1.5rem] border border-line bg-surface/60 p-7">
                <dd className="font-serif text-5xl italic text-brand-deep">{s.value}</dd>
                <dt className="mt-2 flex gap-2 font-medium"><Check className="mt-1 size-4 text-brand-deep" />{s.label}</dt>
                {s.note && <p className="mt-1 text-sm text-muted">{s.note}</p>}
              </div>
            ))}
          </dl>
        </section>
      )}
      <Faq items={a.faq} />
      <CtaBand />
    </SitePage>
  );
}

export function AgentsIndex() {
  return (
    <SitePage>
      <PageHero compact eyebrow="Nos agents IA" title="Les fonctionnalités ClientX pour la beauté, le bien-être et le" accent="fitness" lead="Une assistante qui répond, relance vos clientes, collecte les avis et remplit votre planning." />
      <div className="container-x grid gap-4 pb-12 md:grid-cols-2 lg:grid-cols-3">
        {FONCTIONNALITES.map((x) => <LinkCard key={x.slug} href={`/fonctionnalites/${x.slug}`} title={x.name} text={x.short} meta="Découvrir" />)}
      </div>
      <div className="container-x pb-20">
        <h2 className="mb-6 text-3xl font-semibold tracking-[-0.035em]">Votre métier</h2>
        <div className="grid gap-4 md:grid-cols-4">
          {ACTIVITES.map((x) => <LinkCard key={x.slug} href={`/activites/${x.slug}`} title={x.name} text={x.heroTitle + " " + x.heroAccent} meta="Voir" />)}
        </div>
      </div>
      <CtaBand />
    </SitePage>
  );
}
