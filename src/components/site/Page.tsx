import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Accent, Button, Eyebrow, Sticker } from "@/components/ui";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { splitAccent } from "@/lib/site-content";
import { cn } from "@/lib/utils";

/** Header + content + footer shared by every content page (services, blog, sectors, use cases…). */
export function SitePage({ children, lang = "fr" }: { children: React.ReactNode; lang?: "fr" | "en" }) {
  return (
    <>
      <Header home={false} lang={lang} />
      <main>{children}</main>
      <Footer lang={lang} />
    </>
  );
}

export function PageHero({
  eyebrow, title, accent, lead, children, align = "center", compact,
}: { eyebrow?: string; title: string; accent?: string; lead?: string; children?: React.ReactNode; align?: "center" | "left"; compact?: boolean }) {
  const [head, tail] = accent === undefined ? splitAccent(title) : [title, accent];
  return (
    <section className={cn("relative isolate overflow-hidden", compact ? "pb-12 pt-32 sm:pb-16 sm:pt-40" : "pb-16 pt-32 sm:pb-24 sm:pt-44")}>
      <div className="absolute inset-0 -z-10 bg-paper [mask-image:radial-gradient(ellipse_75%_65%_at_50%_10%,black,transparent)]" />
      <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.3),transparent)]" />
      <div className={cn("container-x flex flex-col", align === "center" ? "items-center text-center" : "items-start")}>
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className={cn("mt-7 text-balance font-semibold leading-[1.04] tracking-[-0.05em]", title.length > 48 ? "text-[2rem] sm:text-5xl lg:text-6xl" : "text-[2.4rem] sm:text-6xl lg:text-[4.5rem]", align === "center" ? "max-w-5xl" : "max-w-4xl")}>
          {head} <Accent>{tail}</Accent>
        </h1>
        {lead && <p className={cn("mt-7 max-w-2xl text-pretty text-lg leading-relaxed text-muted", align === "center" && "mx-auto")}>{lead}</p>}
        {children && <div className={cn("mt-9 flex flex-wrap items-center gap-4", align === "center" && "justify-center")}>{children}</div>}
      </div>
    </section>
  );
}

/** Closing call-to-action: the demo form on the home page, or the appointment funnel. */
export function CtaBand({ title = "Parlons de votre", accent = "acquisition", text = "30 minutes avec un consultant ClientX pour identifier où se cachent vos prochains clients." }: { title?: string; accent?: string; text?: string }) {
  return (
    <section className="px-3 pb-6 sm:px-4">
      <div className="grain relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[2.5rem] bg-ink px-6 py-16 text-center text-white sm:py-24">
        <div className="absolute inset-0 -z-10 bg-grid-dark [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
        <div className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-[360px] w-[800px] max-w-[150vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.26),transparent)]" />
        <Eyebrow dark>Prochaine étape</Eyebrow>
        <h2 className="mx-auto mt-6 max-w-3xl text-balance text-4xl font-semibold leading-[1] tracking-[-0.045em] sm:text-6xl">
          {title} <Accent dark>{accent}</Accent>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-white/60">{text}</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Button href="/crm#demo" variant="brand" size="lg">Réserver une démo</Button>
          <Button href="/reserver" variant="light" size="lg" className="!bg-white/10 !text-white hover:!bg-white/15">Réserver mon créneau</Button>
          <span className="max-sm:hidden"><Sticker rotate={6} className="bg-canvas">Réponse sous 24 h</Sticker></span>
        </div>
      </div>
    </section>
  );
}

/** Card used by the grids of services, sectors and articles. */
export function LinkCard({ href, kicker, title, text, meta, img }: { href: string; kicker?: string; title: string; text?: string; meta?: string; img?: string }) {
  return (
    <Link href={href} className="group relative flex h-full flex-col rounded-[1.75rem] border border-line bg-surface/60 p-1.5 transition-[box-shadow,transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-card focus-visible:-translate-y-0.5">
      {img /* eslint-disable-next-line @next/next/no-img-element */ && <img src={img} alt="" loading="lazy" className="aspect-[16/10] w-full rounded-[1.4rem] object-cover transition-transform duration-500 group-hover:scale-[1.01]" />}
      <div className="flex flex-1 flex-col rounded-[1.4rem] p-6 sm:p-7">
        {kicker && <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-deep">{kicker}</span>}
        <h3 className="mt-3 text-balance text-xl font-semibold leading-tight tracking-[-0.025em] sm:text-[1.4rem]">{title}</h3>
        {text && <p className="mt-3 line-clamp-4 text-[15px] leading-relaxed text-muted">{text}</p>}
        <span className="mt-auto flex items-center justify-between pt-6 text-sm text-ink-soft">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">{meta}</span>
          <span className="grid size-9 place-items-center rounded-full bg-ink text-brand transition-transform duration-300 group-hover:translate-x-1"><ArrowRight className="size-4" /></span>
        </span>
      </div>
    </Link>
  );
}

export const Crumbs = ({ items }: { items: { label: string; href?: string }[] }) => (
  <nav aria-label="Fil d’Ariane" className="container-x pt-28 text-[13px] text-muted sm:pt-32">
    <ol className="flex flex-wrap items-center gap-2">
      {items.map((c, i) => (
        <li key={c.label} className="flex items-center gap-2">
          {c.href ? <Link href={c.href} className="hover:text-ink">{c.label}</Link> : <span className="text-ink-soft" aria-current="page">{c.label}</span>}
          {i < items.length - 1 && <span aria-hidden>/</span>}
        </li>
      ))}
    </ol>
  </nav>
);

export const jsonLd = (data: unknown) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
