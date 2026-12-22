/* eslint-disable @next/next/no-img-element */
import { PlanCtas } from "@/components/PlanCtas";
import type { Lang } from "@/lib/i18n";

const T = {
  fr: {
    // Morocco sees dirhams, other countries euros (the clientx.uk script swaps .ma_content / .fr_content).
    proofMa: "Plus de 4,2 Milliards de Dirhams générés pour nos clients depuis 2013.",
    proofFr: "Plus de 4,2 Millions d’euros générés pour nos clients depuis 2013.",
    title: "On ne fait pas du digital. On fait du résultat. Présence en ligne, leads, automatisation — pour les entreprises qui veulent croître",
    quote: "Ici, l’intuition s’arrête là où commence la data.",
  },
  en: {
    proofMa: "Over 4.2 billion dirhams generated for our clients since 2013.",
    proofFr: "Over €4.2 million generated for our clients since 2013.",
    title: "We don’t just do digital. We deliver results. Online presence, leads, automation — for businesses that want to grow",
    quote: "Here, intuition stops where data begins.",
  },
};

const UPLOADS = "/uk/wp-content/uploads";

/** First screen of the home page: clientx.uk's words and artwork, on the same grid as the sections below. */
export function HomeHero({ lang }: { lang: Lang }) {
  const t = T[lang];
  return (
    <section className="bg-white font-['DM_Sans',sans-serif]">
      <div className="mx-auto grid w-full max-w-[1344px] items-center gap-6 px-5 pb-10 pt-24 lg:w-[90%] lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:pb-16 lg:pt-32">
        {/* Artwork: above the text on phones, right column on desktop. */}
        <div className="relative isolate flex justify-center lg:order-2">
          <div aria-hidden className="hero-glow absolute inset-0 -z-10 bg-[radial-gradient(closest-side,rgb(50_220_50/0.22),rgb(50_220_50/0.07)_60%,transparent)]" />
          <img src={`${UPLOADS}/2025/08/Design-sans-titre-49.png`} alt="" width={561} height={268} className="hero-float h-auto max-h-40 w-auto max-w-full lg:hidden" />
          <img src={`${UPLOADS}/2025/08/webeuz-3.png`} alt="" width={512} height={536} fetchPriority="high" className="hero-float h-auto max-h-[min(560px,68vh)] w-auto max-w-full max-lg:hidden" />
        </div>

        <div className="lg:order-1">
          <p className="ma_content text-[15px] leading-snug text-[#7d7b7b] sm:text-lg">{t.proofMa}</p>
          <p className="fr_content hidden text-[15px] leading-snug text-[#7d7b7b] sm:text-lg">{t.proofFr}</p>
          <h1 className="mt-4 text-balance text-[clamp(1.55rem,2.5vw,2.5rem)] font-semibold leading-[1.2] tracking-[-0.02em] text-ink">
            {t.title}<span className="text-brand">.</span>
          </h1>
          <figure className="mt-7 flex items-center gap-4">
            <img src={`${UPLOADS}/2026/01/1690882302598.jpeg`} alt="Joris Blot" width={72} height={72} className="size-16 shrink-0 rounded-full object-cover ring-2 ring-brand/60 ring-offset-2 sm:size-[72px]" />
            <figcaption>
              <blockquote className="font-serif text-lg italic leading-snug text-ink sm:text-xl">“{t.quote}”</blockquote>
              <p className="mt-1 text-sm text-ink-soft">Joris Blot · Co-Founder, ClientX</p>
            </figcaption>
          </figure>
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <PlanCtas full={false} lang={lang} />
          </div>
        </div>
      </div>
    </section>
  );
}
