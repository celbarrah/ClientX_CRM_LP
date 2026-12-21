import { ShieldCheck } from "lucide-react";
import { copy, type Lang } from "@/lib/i18n";
import { Accent, Button, Eyebrow, Highlight, Sticker, Target } from "@/components/ui";
import { FounderQuote, HeroVisual } from "@/components/HeroVisual";
import { LogoMarquee } from "@/components/LogoMarquee";

/* Painted in its final state on the first frame: no entrance fades, no scroll parallax. */
export function Hero({ lang = "fr" }: { lang?: Lang }) {
  const { HERO, CTA, UI } = copy(lang);
  const t = UI.hero;
  return (
    <section id="top" className="relative isolate overflow-hidden pt-24 sm:pt-40">
      <div className="absolute inset-0 -z-10 bg-paper [mask-image:radial-gradient(ellipse_75%_65%_at_50%_10%,black,transparent)]" />
      <div
        className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.35),transparent)]"
      />
      <div className="pointer-events-none absolute -left-48 top-[55%] -z-10 size-[420px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.22),transparent)]" />

      <div className="container-x grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <div>
            <Eyebrow>{HERO.eyebrow}</Eyebrow>
          </div>

          <h1 className="relative mt-5 text-[2.6rem] sm:mt-8 font-semibold leading-[1.02] tracking-[-0.05em] sm:text-7xl lg:text-[5.2rem]">
            <span className="block">
              {t.line1}
            </span>
            <span className="block">
              <Highlight>{t.highlight}</Highlight> <Accent>{t.accent}</Accent>
            </span>
            <span className="flex items-center gap-4">
              {t.line3}
              <Sticker rotate={-8} className="hidden sm:inline-flex">
                {t.sticker}
              </Sticker>
            </span>
            <span className="absolute -top-2 right-[8%] hidden lg:block">
              <Target />
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-pretty text-base leading-relaxed text-muted sm:mt-8 sm:text-lg">
            <span className="font-medium text-ink">{t.lead}</span>
          </p>

          <FounderQuote lang={lang} />

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4 sm:mt-10">
            <Button href="#demo" size="lg">{CTA.primary}</Button>
            <span className="hidden sm:inline-flex">
              <Button href="#plateforme" variant="ghost" size="lg">
                {CTA.secondary}
              </Button>
            </span>
            <div className="flex items-center gap-2.5 text-sm text-muted">
              <ShieldCheck className="size-5 text-brand-deep" />
              <span>
                {t.certified} <span className="font-medium text-ink">ISO 9001</span>
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <HeroVisual lang={lang} />
        </div>
      </div>

      <div className="mt-12 sm:mt-24">
        <LogoMarquee label={UI.logos} />
      </div>
    </section>
  );
}
