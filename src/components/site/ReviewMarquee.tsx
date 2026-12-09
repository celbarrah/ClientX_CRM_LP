"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

export type Review = { co: string; q: string; name: string; role: string; av?: string | null };

function Card({ r, dark }: { r: Review; dark?: boolean }) {
  return (
    <figure className={cn("flex h-[250px] w-[330px] shrink-0 flex-col rounded-[1.5rem] border p-6 sm:w-[380px]", dark ? "border-white/10 bg-white/[0.05]" : "border-line bg-white")}>
      <div className="flex items-center justify-between">
        <figcaption className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-brand-deep">{r.co}</figcaption>
        <span aria-hidden className="font-serif text-4xl italic leading-none text-brand/70">“</span>
      </div>
      <blockquote className="mt-2 line-clamp-5 text-pretty text-[15px] leading-relaxed">{r.q.replace(/^[“"]|[”"]$/g, "")}</blockquote>
      <div className="mt-auto flex items-center gap-3 pt-4">
        {r.av /* eslint-disable-next-line @next/next/no-img-element */ && <img src={r.av} alt="" loading="lazy" className="size-9 rounded-full object-cover" />}
        <div className="min-w-0 text-[13px] leading-tight"><div className="truncate font-semibold">{r.name}</div><div className={cn("truncate", dark ? "text-white/55" : "text-muted")}>{r.role}</div></div>
      </div>
    </figure>
  );
}

function Row({ items, reverse, dark }: { items: Review[]; reverse?: boolean; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} className="mq-row group relative overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" tabIndex={0} aria-label="Avis clients, faites défiler">
      <div className={cn("mq-track flex w-max gap-4 pr-4 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]", reverse ? "mq-rev" : "mq-fwd")}>
        {[...items, ...items].map((r, i) => <Card key={i} r={r} dark={dark} />)}
      </div>
    </div>
  );
}

/** Two rows of reviews drifting in opposite directions; they pause on hover and can be swiped. */
export function ReviewMarquee({ reviews, dark }: { reviews: Review[]; dark?: boolean }) {
  const half = Math.ceil(reviews.length / 2);
  const a = reviews.slice(0, half), b = reviews.slice(half).length ? reviews.slice(half) : reviews;
  return (
    <div className="w-full space-y-4 [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]">
      <Row items={a} dark={dark} />
      <Row items={b} reverse dark={dark} />
    </div>
  );
}
