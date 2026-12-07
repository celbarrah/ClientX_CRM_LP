import type { Metadata } from "next";
import { USE_CASES } from "@/lib/site-content";
import { CtaBand, PageHero, SitePage } from "@/components/site/Page";
import { Accent, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Cas d’usage par secteur | ClientX",
  description: "Banque, automobile, éducation, e-commerce, énergie, immobilier, restauration, fitness : comment ClientX résout les défis de chaque métier, résultats à l’appui.",
  alternates: { canonical: "/cas-d-usage" },
};

export default function UseCasesPage() {
  return (
    <SitePage>
      <PageHero eyebrow="Cas d’usage" title="Ce que ClientX change, secteur par" accent="secteur" lead="Défis, solution et résultats mesurés, avec les entreprises qui l’utilisent au quotidien." compact />
      <nav aria-label="Secteurs" className="container-x -mt-2 pb-10">
        <ul className="flex flex-wrap justify-center gap-2">
          {USE_CASES.map((s) => (
            <li key={s.id}><a href={`#${s.id}`} className="inline-block rounded-full border border-line bg-surface/70 px-4 py-2 text-sm text-ink-soft transition-colors hover:bg-ink hover:text-white">{s.title}</a></li>
          ))}
        </ul>
      </nav>
      <div className="container-x grid gap-24 pb-24 sm:gap-32">
        {USE_CASES.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-28" aria-labelledby={`h-${s.id}`}>
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <Eyebrow>{s.badge}</Eyebrow>
                <h2 id={`h-${s.id}`} className="mt-6 text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.04em] sm:text-5xl">{s.title}</h2>
                <p className="mt-4 text-lg text-muted">{s.desc}</p>
                <ul className="mt-8 grid gap-3">
                  {s.challenges.map((c) => (
                    <li key={c} className="flex gap-3 text-[15px] leading-relaxed text-ink-soft"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-coral/70 bg-red-500/70" />{c}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[2rem] bg-ink p-1.5 text-white shadow-float lg:col-span-7">
                <div className="grain relative isolate overflow-hidden rounded-[1.6rem] p-7 sm:p-10">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand">La solution</p>
                  <p className="mt-4 text-lg leading-relaxed text-white/80">{s.solution}</p>
                  <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
                    {s.metrics.map((m) => (
                      <div key={m.label}>
                        <dd className="font-serif text-4xl italic text-brand sm:text-5xl">{m.value}</dd>
                        <dt className="mt-1 text-[12px] leading-snug text-white/55">{m.label}</dt>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-6 text-[15px] text-white/60"><Accent dark>Résultat</Accent> · {s.results}</p>
                </div>
              </div>
            </div>
            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {s.useCases.map((u) => (
                <article key={u.name} className="flex flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface/60">
                  {u.image && <img src={u.image} alt="" loading="lazy" decoding="async" width={800} height={450} className="aspect-[16/9] w-full object-cover" style={{ objectPosition: u.imagePosition }} />}
                  <div className="flex flex-1 flex-col p-6">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-deep">{u.sub}</p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">{u.name}</h3>
                    <p className="mt-3 text-[15px] leading-relaxed text-muted">{u.summary}</p>
                    <ul className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-5">
                      {u.results.slice(0, 4).map((r) => (
                        <li key={r.label}><span className="block text-2xl font-semibold tracking-tight">{r.val}</span><span className="text-[12px] leading-snug text-muted">{r.label}</span></li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
      <CtaBand title="Votre secteur est" accent="le prochain" />
    </SitePage>
  );
}
