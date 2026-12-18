import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { Accent, Button, Eyebrow } from "@/components/ui";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = {
  title: "L’agence ClientX : performance digitale, IA et génération de leads",
  description: "12 ans de performance digitale, des centaines de marques accompagnées, une méthode orientée ROI.",
  alternates: { canonical: "/agence" },
};
export default function Page() {
  // The cloned home hero is rebuilt below; the "free marketing plan" call to action of the old site is dropped.
  const seen = new Set<string>();
  const rest = (clonePage("agence") ?? []).slice(1).filter((s) => { const k = JSON.stringify(s.blocks.map((b) => (b.t === "head" ? b.title : b.t))); return seen.has(k) ? false : (seen.add(k), true); }).map((s) => ({ ...s, blocks: s.blocks.filter((b) => !(b.t === "btn" && /marketing-plan/.test(b.href))) }));
  return (
    <SitePage>
      <section className="relative isolate overflow-hidden pb-14 pt-32 sm:pt-44">
        <div className="absolute inset-0 -z-10 bg-paper [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,black,transparent)]" />
        <div className="pointer-events-none absolute -left-32 -top-32 -z-10 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.28),transparent)]" />
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Eyebrow>L’agence ClientX · depuis 2013</Eyebrow>
            <h1 className="mt-7 text-balance text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl lg:text-[4.2rem]">
              4,2 milliards de dirhams <Accent>générés</Accent> pour nos clients.
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-xl leading-relaxed text-muted">On ne fait pas du digital. On fait du résultat : présence en ligne, leads, automatisation, pour les entreprises qui veulent croître.</p>
            <figure className="mt-8 max-w-xl border-l-2 border-brand pl-5">
              <blockquote className="font-serif text-2xl italic leading-snug">Ici, l’intuition s’arrête là où commence la data.</blockquote>
              <figcaption className="mt-2 text-sm text-muted">Joris Blot, co-fondateur de ClientX</figcaption>
            </figure>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button href="/reserver" size="lg">Réserver mon créneau</Button>
              <Button href="/cas-d-usage" size="lg" variant="ghost" icon={false}>Voir nos cas d’usage</Button>
            </div>
          </div>
          <div className="relative lg:col-span-5">
            <div className="absolute -inset-3 rounded-[999px_999px_2rem_2rem] border border-brand/60" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/clone/2026/01/1690882302598.jpeg" alt="Joris Blot, co-fondateur de ClientX" className="relative aspect-[4/5] w-full rounded-[999px_999px_2rem_2rem] object-cover" />
          </div>
        </div>
      </section>
      <CloneSections sections={rest} hero={false} />
    </SitePage>
  );
}
