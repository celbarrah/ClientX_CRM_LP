import { Mail, Phone } from "lucide-react";
import { copy, type Lang } from "@/lib/i18n";
import { pathIn } from "@/lib/lang";
import { Accent, Button, Eyebrow, Logo, Reveal, Sticker } from "@/components/ui";
import { LangSwitch } from "@/components/LangSwitch";
import { navHref } from "@/lib/utils";
import { A } from "@/components/SmartLink";

const BADGES = [
  ["/badges/iso-9001.png", "ISO 9001 Bureau Veritas Certification"],
  ["/badges/google-partner.png", "Google Partner"],
  ["/badges/meta-partner.png", "Meta Business Partner"],
];

/** Dark closing block: final CTA and footer live in the same surface. */
export function Footer({ cta = false, lang = "fr" }: { cta?: boolean; lang?: Lang }) {
  const { CONTACT, NAV, CTA, UI } = copy(lang);
  const t = UI.footer;
  return (
    <footer className="px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="grain relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[2.5rem] bg-ink text-white">
        <div className="absolute inset-0 -z-10 bg-grid-dark [mask-image:radial-gradient(ellipse_70%_55%_at_50%_0%,black,transparent)]" />
        <div className="pointer-events-none absolute -top-48 left-1/2 -z-10 h-[420px] w-[900px] max-w-[160vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.26),transparent)]" />

        {cta && (
          <Reveal className="container-x flex flex-col items-center pb-20 pt-24 text-center sm:pb-28 sm:pt-32">
            <Eyebrow dark>{t.eyebrow}</Eyebrow>
            <h2 className="mt-7 max-w-4xl text-balance text-[2.5rem] font-semibold leading-[1] tracking-[-0.045em] sm:text-6xl lg:text-7xl">
              {t.title} <Accent dark>{t.accent}</Accent>
            </h2>
            <p className="mt-6 max-w-xl text-lg text-white/60">{t.text}</p>
            <div className="relative mt-10">
              <Button href="#demo" variant="brand" size="lg">{CTA.primary}</Button>
              <span className="absolute -right-24 -top-8 hidden sm:block">
                <Sticker rotate={8} className="bg-canvas">{t.sticker}</Sticker>
              </span>
            </div>
            <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-white/45">{t.small}</p>
          </Reveal>
        )}

        <div className={cta ? "border-t border-white/10" : ""}>
          <div className="container-x grid gap-12 py-14 md:grid-cols-12">
            <div className="md:col-span-5">
              <Logo dark className="h-8" />
              <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/55">{t.tagline}</p>
              {/* Same three badges as the clientx.uk footer. */}
              <ul className="mt-6 flex flex-wrap items-center gap-2 sm:gap-2.5">
                {BADGES.map(([src, alt]) => (
                  <li key={src}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={alt} width={260} height={108} loading="lazy" decoding="async" className="h-10 w-auto rounded-lg bg-white sm:h-12" />
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/40">{t.nav}</p>
              <ul className="mt-5 grid gap-3 text-[15px]">
                {NAV.filter((n) => n.href !== "/expertises").map((n) => (
                  <li key={n.href}>
                    <A href={navHref(n.href, cta, lang)} className="inline-block py-1 text-white/70 transition-colors hover:text-brand">{n.label}</A>
                  </li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/40">{t.contact}</p>
              <ul className="mt-5 grid gap-3 text-[15px]">
                <li>
                  <A href={`mailto:${CONTACT.email}`} className="inline-flex items-center gap-2.5 text-white/70 hover:text-brand">
                    <Mail className="size-4 text-brand" /> {CONTACT.email}
                  </A>
                </li>
                <li>
                  <A href={`tel:${CONTACT.phoneHref}`} className="inline-flex items-center gap-2.5 text-white/70 hover:text-brand">
                    <Phone className="size-4 text-brand" /> {CONTACT.phone}
                  </A>
                </li>
              </ul>
            </div>
          </div>
          {lang === "fr" && (
            <nav aria-label="Plan du site" className="container-x flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 py-6 text-[13px] text-white/55">
              {[["Secteurs", "/secteurs"], ["Cas d’usage", "/cas-d-usage"], ["Agence", "/agence"], ["Blog", "/blog"], ["Innovations", "/innovations"], ["Academy", "/academy"], ["Calculateur CAC", "/calculateur-roi"], ["Contact", "/contact"], ["CGV", "/cgv"]].map(([label, href]) => (
                <A key={href} href={href} className="py-1 hover:text-brand">{label}</A>
              ))}
            </nav>
          )}
          <div className="border-t border-white/10">
            <div className="container-x flex flex-col gap-3 py-6 text-[13px] text-white/45 md:flex-row md:items-center md:justify-between">
              <p>© {new Date().getFullYear()} {CONTACT.entities}. {t.rights}</p>
              <div className="flex flex-wrap items-center gap-6">
                <A href={pathIn("/mentions-legales", lang)} className="hover:text-white">{t.legal}</A>
                <A href={pathIn("/politique-de-confidentialite", lang)} className="hover:text-white">{t.privacy}</A>
                <LangSwitch lang={lang} label={UI.langSwitch} dark />
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
