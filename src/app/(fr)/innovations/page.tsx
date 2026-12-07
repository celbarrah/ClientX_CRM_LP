import type { Metadata } from "next";
import { INNOVATIONS } from "@/lib/site-content";
import { CtaBand, PageHero, SitePage } from "@/components/site/Page";

export const metadata: Metadata = {
  title: "Nos innovations | ClientX",
  description: INNOVATIONS.intro.slice(0, 160),
  alternates: { canonical: "/innovations" },
};
export default function Innovations() {
  return (
    <SitePage>
      <PageHero eyebrow="Innovation" title="L’innovation au service du" accent="ROI" lead={INNOVATIONS.intro} compact />
      <div className="container-x grid gap-4 pb-24 md:grid-cols-2">
        {INNOVATIONS.items.map((x, i) => (
          <article key={x.name} className="rounded-[1.75rem] border border-line bg-surface/60 p-7 sm:p-9">
            <span className="font-serif text-5xl italic leading-none text-brand-deep">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="mt-6 text-2xl font-semibold tracking-[-0.03em]">{x.name}</h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">{x.text}</p>
          </article>
        ))}
      </div>
      <CtaBand />
    </SitePage>
  );
}
