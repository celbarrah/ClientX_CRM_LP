import { copy, type Lang } from "@/lib/i18n";
import { ReviewMarquee, type Review } from "@/components/site/ReviewMarquee";
import REVIEWS from "@/data/reviews.json";
import { Accent, Eyebrow, Reveal, Sticker } from "@/components/ui";
import { cn } from "@/lib/utils";

/** Testimonials + trust + support in one section. */
export function Proof({ lang = "fr" }: { lang?: Lang }) {
  const { TRUST, SUPPORT, UI } = copy(lang);
  const p = UI.proof;
  return (
    <section className="relative isolate overflow-hidden py-24 sm:py-32">
      <div className="absolute inset-0 -z-10 bg-paper [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,black,transparent)]" />
      <div className="container-x">
        <Reveal className="flex flex-col items-center text-center">
          <Eyebrow>{p.eyebrow}</Eyebrow>
        </Reveal>

        {/* Real client reviews (from clientx.uk), two rows drifting in opposite directions */}
        <Reveal className="-mx-5 mt-14 sm:-mx-8">
          <ReviewMarquee reviews={REVIEWS as Review[]} />
        </Reveal>

        {/* Trust strip */}
        <Reveal className="mt-20 grid border-y border-line-strong sm:grid-cols-3">
          {TRUST.map((x, k) => (
            <div
              key={x.value}
              className={cn(
                "px-4 py-8 text-center",
                k > 0 && "border-t border-line-strong sm:border-l sm:border-t-0",
              )}
            >
              <p className="text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">{x.value}</p>
              <p className="mx-auto mt-2 max-w-[22ch] text-[13px] leading-snug text-muted">{x.label}</p>
            </div>
          ))}
        </Reveal>

        {/* Support, written as an editorial line instead of three cards */}
        <Reveal className="mx-auto mt-16 max-w-4xl text-center">
          <p className="text-balance text-2xl font-medium leading-snug tracking-[-0.02em] sm:text-4xl">
            {p.supportA}
            <Accent>{p.supportAccent}</Accent>
            {p.supportB}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {SUPPORT.items.map((s, k) => (
              <Sticker key={s.title} rotate={[-4, 3, -2][k]} dark={k === 1}>
                {s.title}
              </Sticker>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
