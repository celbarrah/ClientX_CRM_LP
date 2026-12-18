import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CtaBand, SitePage } from "@/components/site/Page";
import { Embed, GHL_FORMS } from "@/components/site/Embed";
import { Accent, Eyebrow } from "@/components/ui";
import pages from "@/data/clone/pages.json";

export const metadata: Metadata = {
  title: "ClientX Academy : formations IA, marketing automation et ROI | ClientX",
  description: "L’académie du marketing et de la performance orientée ROI : agents IA, n8n, Meta Ads, marketing automation.",
  alternates: { canonical: "/academy" },
};

type Blk = { t: string; v?: string; src?: string; cat?: string };
type Course = { img: string; title: string; cat: string; desc: string; href: string };

// Courses are read from the cloned clientx.uk pages (academy + introduction-a-lia).
function readCourses(sec: { blocks?: Blk[] } | undefined): Omit<Course, "href">[] {
  const out: Omit<Course, "href">[] = [];
  let cur: Partial<Course> = {};
  for (const b of sec?.blocks ?? []) {
    if (b.t === "img" && b.src) cur = { img: b.src };
    else if (b.t === "h" && b.v) cur.title = b.v;
    else if (b.t === "p" && b.cat) { out.push({ img: cur.img ?? "", title: cur.title ?? "", cat: b.cat, desc: b.v ?? "" }); cur = {}; }
  }
  return out;
}
const P = pages as unknown as Record<string, { blocks?: Blk[] }[]>;
const COURSES: Course[] = [...readCourses(P["academy"]?.[2]), ...readCourses(P["academy/introduction-a-lia"]?.[1])].map((c, i) => ({
  ...c,
  href: i === 0 ? "/academy/introduction-a-lia" : "#inscription",
}));

export default function Academy() {
  const head = P["academy"][0].blocks ?? [];
  const paras = head.filter((b) => b.t === "p").map((b) => b.v as string);
  const photo = head.find((b) => b.t === "img")?.src;
  return (
    <SitePage>
      <section className="relative isolate overflow-hidden pb-14 pt-32 sm:pt-44">
        <div className="absolute inset-0 -z-10 bg-paper [mask-image:radial-gradient(ellipse_75%_65%_at_50%_0%,black,transparent)]" />
        <div className="pointer-events-none absolute -right-32 -top-32 -z-10 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.28),transparent)]" />
        <div className="container-x grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Eyebrow>ClientX Academy</Eyebrow>
            <h1 className="mt-7 text-balance text-[2.6rem] font-semibold leading-[1.02] tracking-[-0.05em] sm:text-6xl lg:text-[4.4rem]">L’académie du marketing <Accent>orienté ROI.</Accent></h1>
            <p className="mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted">{paras[0]}</p>
            <p className="mt-4 max-w-xl text-pretty leading-relaxed text-muted">{paras[1]}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#formations" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white">Découvrir nos formations <ArrowRight className="size-4" /></a>
              <a href="#inscription" className="inline-flex items-center rounded-full border border-line-strong px-6 py-3.5 text-sm font-medium">Être informé du prochain cohort</a>
            </div>
          </div>
          {photo && (
            <div className="relative lg:col-span-5">
              <div className="absolute -inset-3 rounded-[999px_999px_2rem_2rem] border border-brand/60" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="" className="relative aspect-[4/5] w-full rounded-[999px_999px_2rem_2rem] object-cover" />
            </div>
          )}
        </div>
      </section>

      <section id="formations" className="container-x scroll-mt-28 py-16 sm:py-24">
        <div className="flex items-end justify-between gap-6">
          <h2 className="max-w-2xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl">Nos <Accent>formations.</Accent></h2>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-muted sm:block">{String(COURSES.length).padStart(2, "0")} programmes</span>
        </div>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {COURSES.map((c) => (
            <li key={c.title}>
              <Link href={c.href} className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-white transition-shadow hover:shadow-card">
                <div className="aspect-[4/3] overflow-hidden bg-surface">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.img} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-deep">{c.cat}</span>
                  <h3 className="mt-3 text-balance text-xl font-semibold leading-snug tracking-[-0.025em]">{c.title}</h3>
                  <p className="mt-3 line-clamp-4 text-[15px] leading-relaxed text-muted">{c.desc}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium">Accéder à la formation <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="inscription" className="container-x scroll-mt-28 pb-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-3xl font-semibold tracking-[-0.04em] sm:text-5xl">Demandez le <Accent>programme.</Accent></h2>
          <p className="mt-3 text-muted">Laissez vos coordonnées : nous vous envoyons les dates, le contenu et les tarifs.</p>
        </div>
        <Embed src={GHL_FORMS.academy} title="Demande d’information Academy" height={680} className="mx-auto mt-8 max-w-2xl" />
      </section>
      <CtaBand title="Parlons de votre" accent="formation" />
    </SitePage>
  );
}
