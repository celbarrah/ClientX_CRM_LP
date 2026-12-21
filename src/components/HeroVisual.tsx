import type { Lang } from "@/lib/i18n";

const T = {
  fr: { quote: "Ici, l’intuition s’arrête là où commence la data.", name: "Joris Blot", role: "Co-fondateur, ClientX", stat: "4,2 Mds DH", statLabel: "générés pour nos clients depuis 2013", alt: "Joris Blot, co-fondateur de ClientX" },
  en: { quote: "Here, intuition stops where data begins.", name: "Joris Blot", role: "Co-founder, ClientX", stat: "MAD 4.2bn", statLabel: "generated for our clients since 2013", alt: "Joris Blot, co-founder of ClientX" },
} as const;

/** Concentric "C" stripes: a half-ring stack, like the clientx.uk identity. */
function Stripes({ cx, cy, r, n, step, w, color, opacity = 1, flip = false }: { cx: number; cy: number; r: number; n: number; step: number; w: number; color: string; opacity?: number; flip?: boolean }) {
  const s = flip ? -1 : 1;
  return (
    <g fill="none" stroke={color} strokeWidth="1.5" opacity={opacity}>
      {Array.from({ length: n }, (_, i) => {
        const rr = r - i * step;
        return <path key={i} d={`M${cx + s * w} ${cy - rr}H${cx}A${rr} ${rr} 0 0 ${flip ? 1 : 0} ${cx} ${cy + rr}H${cx + s * w}`} />;
      })}
    </g>
  );
}

/** Hero visual: founder portrait on a geometric composition, with his quote and the headline figure. */
export function HeroVisual({ lang = "fr" }: { lang?: Lang }) {
  const t = T[lang];
  return (
    <div className="relative mx-auto w-full max-w-[34rem] lg:max-w-none">
      <div className="relative aspect-[5/6] w-full">
        <svg viewBox="0 0 440 528" className="absolute inset-0 size-full" aria-hidden="true" fill="none">
          {/* construction lines */}
          <g stroke="#0b0f0c" strokeOpacity=".09" strokeWidth="1" strokeDasharray="2 5">
            <path d="M30 150H410M30 380H410M150 20V510M300 20V510" />
          </g>
          <Stripes cx={150} cy={150} r={112} n={11} step={10} w={150} color="#16a34a" />
          <circle cx="318" cy="112" r="52" stroke="#0b0f0c" strokeOpacity=".15" />
          <path d="M318 60A52 52 0 0 0 318 164Z" fill="#0b0f0c" />
          <Stripes cx={300} cy={388} r={100} n={11} step={9} w={110} color="#32dc32" opacity={0.45} />
          <circle cx="116" cy="404" r="48" stroke="#0b0f0c" strokeOpacity=".15" />
          <path d="M116 356A48 48 0 0 1 116 452Z" fill="#12b312" />
        </svg>

        <div className="absolute right-[4%] top-[44%] rounded-2xl bg-ink px-5 py-4 text-white shadow-float">
          <p className="font-serif text-2xl italic leading-none text-brand">{t.stat}</p>
          <p className="mt-1 max-w-[9.5rem] text-[11px] leading-snug text-white/65">{t.statLabel}</p>
        </div>
      </div>
    </div>
  );
}

/** Founder signature: small round portrait next to his quote, shown in the hero's text column. */
export function FounderQuote({ lang = "fr" }: { lang?: Lang }) {
  const t = T[lang];
  return (
    <figure className="mt-7 flex max-w-xl items-center gap-4 sm:mt-9">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/clone/2026/01/1690882302598.jpeg" alt={t.alt} className="size-16 shrink-0 rounded-full object-cover object-top ring-2 ring-brand/70 ring-offset-2 ring-offset-canvas sm:size-20" />
      <div>
        <blockquote className="font-serif text-xl italic leading-snug text-ink sm:text-2xl">
          <span className="mr-1 text-brand-deep">“</span>{t.quote}<span className="ml-1 text-brand-deep">”</span>
        </blockquote>
        <figcaption className="mt-1.5 text-sm text-muted"><span className="font-medium text-ink">{t.name}</span> · {t.role}</figcaption>
      </div>
    </figure>
  );
}
