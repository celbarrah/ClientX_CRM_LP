import { Check } from "lucide-react";
import { copy, type Lang } from "@/lib/i18n";
import { Eyebrow } from "@/components/ui";
import { DemoForm } from "@/components/DemoForm";

/** The demo request form, now a section of its own (the hero shows the founder instead). All "#demo" links land on the form. */
export function DemoSection({ lang = "fr" }: { lang?: Lang }) {
  const { HERO } = copy(lang);
  return (
    <section className="relative isolate overflow-hidden py-20 sm:py-28">
      <div className="pointer-events-none absolute -left-40 top-10 -z-10 size-[520px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.2),transparent)]" />
      <div className="container-x grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <Eyebrow>{HERO.eyebrow}</Eyebrow>
          <h2 className="mt-6 text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-6xl">{HERO.title.join(" ")}</h2>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{HERO.subtitle}</p>
          <ul className="mt-8 grid gap-3">
            {HERO.perks.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[15px] text-ink-soft">
                <span className="grid size-6 place-items-center rounded-full bg-brand text-ink"><Check className="size-3.5" strokeWidth={3} /></span>
                {p}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-6">
          <DemoForm lang={lang} />
        </div>
      </div>
    </section>
  );
}
