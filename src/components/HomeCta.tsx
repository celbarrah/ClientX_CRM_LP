import { PlanCtas } from "@/components/PlanCtas";
import { Accent, Eyebrow } from "@/components/ui";
import type { Lang } from "@/lib/i18n";

const T = {
  fr: {
    eyebrow: "Votre acquisition repose sur un système intégré", title: "Co-créons votre", accent: "acquisition client.",
    text: ["Nous concevons et opérons des dispositifs qui transforment ", "contenus, publicité et technologie", " en ", "opportunités business concrètes", "."],
  },
  en: {
    eyebrow: "Your acquisition runs on an integrated system", title: "Let’s co-create your", accent: "customer acquisition.",
    text: ["We design and run systems that turn ", "content, advertising and technology", " into ", "real business opportunities", "."],
  },
};

/** Closing call to action of the home page (same words as clientx.uk, in this site's style). */
export function HomeCta({ lang = "fr" }: { lang?: Lang }) {
  const t = T[lang];
  return (
    <section className="container-x py-16 sm:py-24">
      <div className="grain relative isolate overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-center text-white sm:px-12 sm:py-20">
        <div className="absolute inset-0 -z-10 bg-grid-dark [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
        <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[360px] w-[800px] max-w-[150vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.26),transparent)]" />
        <Eyebrow dark>{t.eyebrow}</Eyebrow>
        <h2 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-semibold leading-[1.04] tracking-[-0.04em] sm:text-6xl">
          {t.title} <Accent dark>{t.accent}</Accent>
        </h2>
        <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-white/65">
          {t.text[0]}<strong className="font-medium text-white">{t.text[1]}</strong>{t.text[2]}<strong className="font-medium text-white">{t.text[3]}</strong>{t.text[4]}
        </p>
        <div className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-4">
          <PlanCtas dark full={false} lang={lang} />
        </div>
      </div>
    </section>
  );
}
