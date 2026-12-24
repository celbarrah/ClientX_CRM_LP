import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES } from "@/lib/site-content";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SitePage } from "@/components/site/Page";
import { Accent, Eyebrow } from "@/components/ui";
import { parseAccent, type CBlock } from "@/lib/clone";

import { CloneSections } from "@/components/site/Clone";
import { clonePage } from "@/lib/clone";

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.map((c) => ({ category: c.slug }));

type P = { params: Promise<{ category: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { category } = await params;
  const c = CATEGORIES.find((x) => x.slug === category);
  return c ? { title: `${c.title} | ClientX`, description: c.blurb, alternates: { canonical: `/${c.slug}` } } : {};
}

export default async function CategoryPage({ params }: P) {
  const { category } = await params;
  const c = CATEGORIES.find((x) => x.slug === category);
  if (!c) notFound();
  const blocks = (clonePage(c.slug) ?? []).flatMap((x) => x.blocks);
  const head = blocks.find((b): b is Extract<CBlock, { t: "head" }> => b.t === "head");
  const lead = blocks.find((b): b is Extract<CBlock, { t: "p" }> => b.t === "p");
  const mission = blocks.find((b): b is Extract<CBlock, { t: "h" }> => b.t === "h");
  const feats = blocks.filter((b) => b.t === "feat");
  const t = parseAccent(head?.title ?? c.title);
  return (
    <SitePage>
      <section className="relative isolate overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-44">
        <div className="absolute inset-0 -z-10 bg-paper [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,black,transparent)]" />
        <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.28),transparent)]" />
        <div className="container-x grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <Eyebrow>{c.title}</Eyebrow>
            <h1 className="mt-7 text-balance text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl lg:text-[4.6rem]">{t.head}{t.accent && " "}{t.accent && <Accent>{t.accent}</Accent>}{t.tail}</h1>
          </div>
          <div className="lg:col-span-4">
            {lead && <p className="text-pretty text-lg leading-relaxed text-muted">{lead.v.replace(/<[^>]+>/g, "")}</p>}
            {mission && <p className="mt-4 text-[15px] font-medium leading-snug" dangerouslySetInnerHTML={{ __html: mission.v }} />}
          </div>
        </div>
      </section>

      <section className="container-x pb-20 sm:pb-28">
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-5xl">{String(c.services.length).padStart(2, "0")} services, <Accent>un système.</Accent></h2>
        </div>
        <ul className="mt-10 border-b border-line-strong">
          {c.services.map((s, i) => (
            <li key={s.slug}>
              <Link href={`/${c.slug}/${s.slug}`} className="group grid items-center gap-x-8 gap-y-1 border-t border-line-strong px-2 py-7 transition-colors duration-300 hover:bg-ink hover:text-white sm:grid-cols-12 sm:px-6 sm:py-9">
                <span className="font-serif text-4xl italic leading-none text-brand-deep group-hover:text-brand sm:col-span-1 sm:text-5xl">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.035em] sm:col-span-5 sm:text-4xl">{s.title}</h3>
                <p className="text-lg leading-snug text-muted group-hover:text-white/70 sm:col-span-5">{s.lead}</p>
                <span className="hidden justify-self-end sm:col-span-1 sm:block"><span className="grid size-11 place-items-center rounded-full border border-line-strong transition-colors group-hover:border-brand group-hover:bg-brand group-hover:text-ink"><ArrowRight className="size-4" /></span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {feats.length > 0 && (
        <section className="px-3 sm:px-4">
          <div className="grain relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[2.5rem] bg-ink py-16 text-white sm:py-24">
            <div className="absolute inset-0 -z-10 bg-grid-dark [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
            <div className="container-x mb-12"><Eyebrow dark>Ce que nous couvrons</Eyebrow></div>
            <CloneSections sections={[{ dark: true, blocks: feats }]} hero={false} flush />
          </div>
        </section>
      )}
      <section className="container-x py-16"><div className="grid gap-4 md:grid-cols-2">
        <Link href="/reserver" className="group flex items-center justify-between gap-4 rounded-[2rem] bg-ink p-8 text-white sm:p-10"><span><span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-brand">Gratuit · 30 min</span><span className="mt-2 block text-2xl font-semibold tracking-tight sm:text-3xl">Réserver mon créneau avec un expert</span></span><span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand text-ink transition-transform group-hover:translate-x-1"><ArrowRight className="size-5" /></span></Link>
        <Link href="/rendez-vous" className="group flex items-center justify-between gap-4 rounded-[2rem] border border-line-strong p-8 sm:p-10"><span><span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-brand-deep">Plan 2027</span><span className="mt-2 block text-2xl font-semibold tracking-tight sm:text-3xl">Commander mon plan marketing</span></span><span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink text-brand transition-transform group-hover:translate-x-1"><ArrowRight className="size-5" /></span></Link>
      </div></section>
    </SitePage>
  );
}
