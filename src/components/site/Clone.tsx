import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { Accent, Button, Eyebrow } from "@/components/ui";
import { LinkCard } from "@/components/site/Page";
import { POSTS, fmtDate } from "@/lib/site-content";
import { parseAccent, type CBlock, type CSection } from "@/lib/clone";
import { cn } from "@/lib/utils";
import { ReviewMarquee } from "@/components/site/ReviewMarquee";

/** Renders sections cloned from clientx.uk in the ClientX design (static, no client JS). */

const Rich = ({ html, className }: { html: string; className?: string }) => <span className={className} dangerouslySetInnerHTML={{ __html: html }} />;
const href = (h: string) => (h.startsWith("http") && !h.includes("clientx.uk") ? h : h.replace(/^https?:\/\/clientx\.uk/, "") || "/");

function Title({ text, lvl = 2, dark, className }: { text: string; lvl?: number; dark?: boolean; className?: string }) {
  const { head, accent, tail } = parseAccent(text);
  const Tag = (`h${Math.min(Math.max(lvl, 1), 3)}`) as "h1" | "h2" | "h3";
  return (
    <Tag className={cn("text-balance font-semibold leading-[1.04] tracking-[-0.045em]", lvl === 1 ? "text-[2.4rem] sm:text-6xl lg:text-[4.2rem]" : lvl === 2 ? "text-3xl sm:text-5xl" : "text-2xl sm:text-4xl", className)}>
      {head}{head && accent && !/^[.!?…]+$/.test(accent) ? " " : ""}{accent && <Accent dark={dark}>{accent}</Accent>}{tail}
    </Tag>
  );
}

function Head({ b, dark, center = true }: { b: Extract<CBlock, { t: "head" }>; dark?: boolean; center?: boolean }) {
  return (
    <div className={cn("flex flex-col", center ? "items-center text-center" : "items-start")}>
      {b.sub && <Eyebrow dark={dark}>{b.sub}</Eyebrow>}
      {b.title && <Title text={b.title} lvl={b.lvl <= 2 ? b.lvl : 3} dark={dark} className={cn(b.sub && "mt-6", "max-w-4xl")} />}
    </div>
  );
}

type Run = { kind: string; items: CBlock[] };
function runs(blocks: CBlock[]): Run[] {
  const out: Run[] = [];
  let card: Run | null = null;
  for (const b of blocks) {
    if (b.t === "head" && b.lvl >= 3 && !b.sub && b.title) {
      if (!card) { card = { kind: "cards", items: [] }; out.push(card); }
      card.items.push(b);
      continue;
    }
    if (card && (b.t === "p" || b.t === "ul")) { card.items.push(b); continue; }
    card = null;
    const kind = ["icon", "counter", "pillar", "quote", "logo", "feat", "acc"].includes(b.t) ? b.t : "flow";
    const last = out[out.length - 1];
    if (last && last.kind === kind) last.items.push(b);
    else out.push({ kind, items: [b] });
  }
  return out;
}

function Flow({ items, dark, center }: { items: CBlock[]; dark?: boolean; center?: boolean }) {
  const al = center ? "items-center text-center" : "items-start";
  return (
    <div className={cn("flex flex-col gap-5", al)}>
      {items.map((b, i) => {
        switch (b.t) {
          case "head": return <Head key={i} b={b} dark={dark} center={center} />;
          case "h": return b.lvl <= 2 ? <Title key={i} text={b.v.replace(/<[^>]+>/g, "")} lvl={b.lvl} dark={dark} className="max-w-4xl" /> : <h3 key={i} className="max-w-3xl text-2xl font-semibold tracking-[-0.03em]"><Rich html={b.v} /></h3>;
          case "p": return <p key={i} className={cn("max-w-3xl text-pretty text-lg leading-relaxed", dark ? "text-white/65" : "text-muted")}><Rich html={b.v} /></p>;
          case "ul": return <ul key={i} className="grid gap-2.5 text-left">{b.items.map((t) => <li key={t} className="flex gap-3 text-lg"><Check className="mt-1 size-5 shrink-0 text-brand-deep" /><Rich html={t} /></li>)}</ul>;
          case "btn": return <Button key={i} href={href(b.href)} size="lg" variant={dark ? "brand" : "dark"}>{b.v}</Button>;
          case "img": return /* eslint-disable-next-line @next/next/no-img-element */ <img key={i} src={b.src} alt={b.alt} loading="lazy" className="max-h-[520px] w-auto max-w-full rounded-[1.5rem] object-contain" />;
          case "form": return <Button key={i} href="/contact" size="lg">Nous contacter</Button>;
          case "blogs": return <LatestPosts key={i} />;
          case "banner": case "progress": return null;
          default: return null;
        }
      })}
    </div>
  );
}

function LatestPosts() {
  return (
    <div className="mt-4 grid w-full gap-4 text-left md:grid-cols-3">
      {POSTS.slice(0, 3).map((p) => <LinkCard key={p.slug} href={`/blog/${p.slug}`} kicker={p.cat} title={p.title} text={p.excerpt} meta={fmtDate(p.date)} />)}
    </div>
  );
}

function Group({ run, dark }: { run: Run; dark?: boolean }) {
  const card = dark ? "border-white/10 bg-white/[0.04]" : "border-line bg-surface/60";
  switch (run.kind) {
    case "icon": {
      const it = run.items as Extract<CBlock, { t: "icon" }>[];
      return (
        <ul className={cn("w-full border-b text-left", dark ? "border-white/15" : "border-line-strong")}>
          {it.map((x, i) => (
            <li key={x.h} className={cn("group grid items-baseline gap-x-8 gap-y-1 border-t px-2 py-6 transition-colors duration-300 sm:grid-cols-12 sm:px-6 sm:py-8", dark ? "border-white/15 hover:bg-white/[0.06]" : "border-line-strong hover:bg-ink hover:text-white")}>
              <span className="font-serif text-4xl italic leading-none text-brand-deep group-hover:text-brand sm:col-span-1">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.035em] sm:col-span-6 sm:text-3xl">{x.h}</h3>
              <p className={cn("text-lg leading-snug sm:col-span-5", dark ? "text-white/60" : "text-muted group-hover:text-white/70")}>{x.p}</p>
            </li>
          ))}
        </ul>
      );
    }
    case "counter": {
      const it = run.items as Extract<CBlock, { t: "counter" }>[];
      return (
        <dl className={cn("grid w-full gap-x-10 gap-y-10 text-left", it.length >= 4 ? "sm:grid-cols-2 lg:grid-cols-4" : it.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
          {it.map((x, i) => (
            <div key={i} className={cn("border-t-2 pt-6", dark ? "border-brand" : "border-ink")}>
              <dd className="font-serif text-7xl italic leading-[0.9] tracking-tight text-brand-deep sm:text-8xl">{x.pre}{Number(x.n).toLocaleString("fr-FR")}{x.sfx}</dd>
              <dt className="mt-5 text-xl font-semibold tracking-tight">{x.h}</dt>
              {x.p && <p className={cn("mt-1.5 max-w-xs text-[15px] leading-relaxed", dark ? "text-white/60" : "text-muted")}>{x.p}</p>}
            </div>
          ))}
        </dl>
      );
    }
    case "pillar": {
      const it = run.items as Extract<CBlock, { t: "pillar" }>[];
      return (
        <ol className="grid w-full items-end gap-5 text-left lg:grid-cols-3">
          {it.map((x, i) => (
            <li key={x.h} className={cn("relative flex flex-col overflow-hidden rounded-t-[2rem] border border-b-0", dark ? "border-white/15 bg-white/[0.04]" : "border-line-strong bg-gradient-to-b from-white to-surface/40", i === 0 ? "lg:min-h-[480px]" : i === 1 ? "lg:min-h-[540px]" : "lg:min-h-[600px]")}>
              <div className="h-2 bg-brand" />
              <div className="flex flex-1 flex-col px-7 pt-6">
                <span className={cn("font-serif text-[6.5rem] italic leading-[0.8]", dark ? "text-white/10" : "text-ink/[0.07]")}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className="-mt-5 text-balance text-2xl font-semibold leading-tight tracking-[-0.03em]">{x.h}</h3>
                <ul className="mt-5 grid text-[15px]">{x.items.map((t) => <li key={t} className={cn("flex gap-3 border-t py-3", dark ? "border-white/10" : "border-line")}><span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />{t}</li>)}</ul>
              </div>
              {x.goal && <p className="mt-6 bg-ink px-7 py-6 text-[15px] leading-snug text-white" dangerouslySetInnerHTML={{ __html: x.goal }} />}
            </li>
          ))}
        </ol>
      );
    }
    case "quote": {
      const it = run.items as Extract<CBlock, { t: "quote" }>[];
      const seen = new Set<string>();
      const uniq = it.filter((x) => (seen.has(x.q) ? false : (seen.add(x.q), true)));
      return <ReviewMarquee reviews={uniq} dark={dark} />;
    }
    case "logo": {
      const it = run.items as Extract<CBlock, { t: "logo" }>[];
      const seen = new Set<string>();
      const uniq = it.filter((x) => (seen.has(x.src) ? false : (seen.add(x.src), true))).slice(0, 24);
      return (
        <ul className="grid w-full grid-cols-2 items-center gap-x-8 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {uniq.map((x) => (
            <li key={x.src} className="flex h-14 items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={x.src} alt={x.alt} loading="lazy" className={cn("max-h-12 w-auto max-w-[140px] object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0", dark && "invert")} />
            </li>
          ))}
        </ul>
      );
    }
    case "feat": {
      const it = run.items as Extract<CBlock, { t: "feat" }>[];
      return (
        <div className="grid w-full gap-x-10 gap-y-14 text-left md:grid-cols-2 lg:grid-cols-3">
          {it.map((x, i) => (
            <article key={x.h} className={cn("border-t-2 pt-6", dark ? "border-brand" : "border-ink")}>
              <span className="font-serif text-3xl italic text-brand-deep">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 text-balance text-2xl font-semibold leading-tight tracking-[-0.03em]">{x.h}</h3>
              <p className={cn("mt-2 text-[15px] leading-snug", dark ? "text-white/55" : "text-muted")}>{x.sub}</p>
              <ul className="mt-5 grid">{x.items.map((t) => <li key={t} className={cn("flex gap-3 border-t py-2.5 text-[15px]", dark ? "border-white/10" : "border-line")}><Check className="mt-0.5 size-4 shrink-0 text-brand-deep" />{t}</li>)}</ul>
            </article>
          ))}
        </div>
      );
    }
    case "cards": {
      const cards: { h: string; ps: string[]; li: string[] }[] = [];
      for (const b of run.items) {
        if (b.t === "head") cards.push({ h: b.title, ps: [], li: [] });
        else if (cards.length && b.t === "p") {
          const parts = b.v.split(/<br\s*\/?>/i).map((x) => x.replace(/<\/?b>/g, "").replace(/[\u2060\s]+/g, " ").trim()).filter(Boolean);
          if (parts.length && parts.every((x) => x.startsWith("+"))) cards[cards.length - 1].li.push(...parts.map((x) => x.replace(/^\+\s*/, "")));
          else cards[cards.length - 1].ps.push(b.v);
        } else if (cards.length && b.t === "ul") cards[cards.length - 1].li.push(...b.items);
      }
      return (
        <div className="grid w-full gap-x-10 gap-y-14 text-left md:grid-cols-2">
          {cards.map((c, i) => (
            <article key={c.h} className={cn("border-t-2 pt-6", dark ? "border-brand" : "border-ink")}>
              <div className="flex items-baseline gap-4">
                <span className="font-serif text-3xl italic text-brand">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-balance text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-3xl">{c.h}</h3>
              </div>
              {c.ps.map((p, k) => <p key={k} className={cn("mt-3 leading-relaxed", dark ? "text-white/65" : "text-muted")}><Rich html={p} /></p>)}
              {c.li.length > 0 && <ul className="mt-5 grid">{c.li.map((t) => <li key={t} className={cn("flex gap-3 border-t py-2.5", dark ? "border-white/10" : "border-line")}><Check className="mt-1 size-4 shrink-0 text-brand" />{t}</li>)}</ul>}
            </article>
          ))}
        </div>
      );
    }
    case "acc": {
      const it = (run.items as Extract<CBlock, { t: "acc" }>[]).flatMap((a) => a.items);
      return (
        <div className="w-full max-w-3xl divide-y divide-line-strong border-y border-line-strong text-left">
          {it.map((x, i) => (
            <details key={x.h} open={i === 0} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold tracking-tight [&::-webkit-details-marker]:hidden">
                {x.h}
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink text-brand transition-transform group-open:rotate-45"><Plus className="size-4" /></span>
              </summary>
              <p className={cn("mt-3 max-w-2xl leading-relaxed", dark ? "text-white/65" : "text-muted")}><Rich html={x.p} /></p>
            </details>
          ))}
        </div>
      );
    }
    default: return <Flow items={run.items} dark={dark} center />;
  }
}

function Hero({ s }: { s: CSection }) {
  const img = s.blocks.find((b) => b.t === "img") as Extract<CBlock, { t: "img" }> | undefined;
  const rest = s.blocks.filter((b) => b.t !== "img");
  const dec = img && /Design-sans-titre|CX-V/.test(img.src);
  return (
    <section className="relative isolate overflow-hidden pb-14 pt-32 sm:pb-20 sm:pt-44">
      <div className="absolute inset-0 -z-10 bg-paper [mask-image:radial-gradient(ellipse_75%_65%_at_50%_10%,black,transparent)]" />
      <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.3),transparent)]" />
      <div className={cn("container-x grid items-center gap-10", img && !dec ? "lg:grid-cols-2" : "")}>
        <div><Flow center={false} items={rest.map((b) => (b.t === "head" ? { ...b, lvl: 1 } : b.t === "h" ? { ...b, lvl: 1 } : b))} /></div>
        {img && !dec && /* eslint-disable-next-line @next/next/no-img-element */ <img src={img.src} alt={img.alt} className={/\.png(\?|$)/i.test(img.src) ? "mx-auto h-auto max-h-[34rem] w-full object-contain" : "w-full rounded-[2rem] object-cover"} />}
      </div>
    </section>
  );
}

function SplitRows({ blocks, dark }: { blocks: CBlock[]; dark?: boolean }) {
  const segs: { img?: Extract<CBlock, { t: "img" }>; rest: CBlock[] }[] = [];
  for (const b of blocks) {
    if (b.t === "img") segs.push({ img: b, rest: [] });
    else if (segs.length) segs[segs.length - 1].rest.push(b);
    else segs.push({ rest: [b] });
  }
  return (
    <div className="container-x grid gap-16 sm:gap-24">
      {segs.map((g, i) => (
        <div key={i} className={cn("grid items-center gap-8 lg:grid-cols-12 lg:gap-16", !g.img && "lg:grid-cols-1")}>
          {g.img && (
            <div className={cn("lg:col-span-6", i % 2 === 1 && "lg:order-2")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.img.src} alt={g.img.alt} loading="lazy" className={/\.png(\?|$)/i.test(g.img.src) ? "mx-auto h-auto max-h-[34rem] w-full object-contain" : "aspect-[4/3] w-full rounded-[2rem] object-cover shadow-card"} />
            </div>
          )}
          <div className={cn(g.img ? "lg:col-span-6" : "")}><Flow items={g.rest.map((b) => (b.t === "h" ? { ...b, lvl: 2 } : b))} dark={dark} center={false} /></div>
        </div>
      ))}
    </div>
  );
}

export function CloneSections({ sections, hero = true, flush }: { sections: CSection[]; hero?: boolean; flush?: boolean }) {
  return (
    <>
      {sections.map((s, si) => {
        if (si === 0 && hero && s.blocks.some((b) => (b.t === "head" && b.lvl === 1) || (b.t === "h" && b.lvl === 1))) return <Hero key={si} s={s} />;
        const splitLike = s.blocks.length > 2 && s.blocks[0].t === "img" && s.blocks.filter((b) => b.t === "img").length >= 1 && !s.blocks.some((b) => ["icon", "counter", "pillar", "quote", "logo", "feat", "acc"].includes(b.t));
        const body = splitLike ? <SplitRows blocks={s.blocks} dark={s.dark} /> : (
          <div className="container-x flex flex-col items-center gap-10">
            {runs(s.blocks).map((r, i, all) => (r.kind === "flow" ? <Flow key={i} items={r.items} dark={s.dark} center /> : <Group key={i} run={r} dark={s.dark} />))}
          </div>
        );
        if (flush) return <div key={si}>{body}</div>;
        return s.dark ? (
          <section key={si} className="px-3 py-3 sm:px-4">
            <div className="grain relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[2.5rem] bg-ink py-16 text-white sm:py-24">
              <div className="absolute inset-0 -z-10 bg-grid-dark [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
              <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[360px] w-[800px] max-w-[150vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.22),transparent)]" />
              {body}
            </div>
          </section>
        ) : (
          <section key={si} className={cn("py-14 sm:py-20", si === 0 && "pt-32 sm:pt-44")}>{body}</section>
        );
      })}
    </>
  );
}
