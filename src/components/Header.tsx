"use client";

import { useEffect, useRef, useState } from "react";
import { copy, homeOf, type Lang } from "@/lib/i18n";
import { Button, Logo } from "@/components/ui";
import { LangSwitch } from "@/components/LangSwitch";
import { cn, navHref } from "@/lib/utils";
import { MEGA_MENU } from "@/lib/mega-menu";
import { A } from "@/components/SmartLink";

/** `home`: rendered on the home page, where section links scroll instead of navigating. */
export function Header({ home = true, lang = "fr" }: { home?: boolean; lang?: Lang }) {
  const { NAV, CTA, UI } = copy(lang);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const [mobileSvc, setMobileSvc] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const openMega = () => { clearTimeout(closeTimer.current); setMega(true); };
  const closeMega = () => { clearTimeout(closeTimer.current); closeTimer.current = setTimeout(() => setMega(false), 280); };
  useEffect(() => {
    // Passive listener; React skips the render when the boolean doesn't change.
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMega(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-4">
      <div
        className={cn(
          "mx-auto flex h-16 max-w-[1440px] items-center justify-between rounded-full border pl-5 pr-2",
          scrolled || open ? "border-line bg-canvas/95 shadow-card" : "border-transparent",
        )}
      >
        <A href={home ? "#top" : homeOf(lang)} aria-label={UI.home}>
          <Logo className="h-6 sm:h-7" />
        </A>
        <nav className="hidden items-center gap-1 whitespace-nowrap xl:flex">
          {NAV.map((n) =>
            n.href === "/expertises" ? (
              <div key={n.href} onMouseEnter={openMega} onMouseLeave={closeMega} onFocus={openMega}>
                <button
                  type="button"
                  aria-expanded={mega}
                  aria-haspopup="true"
                  onClick={() => setMega((v) => !v)}
                  className={cn("flex items-center gap-1 rounded-full px-3 py-2 text-sm transition-colors hover:bg-ink/5 hover:text-ink xl:px-4", mega ? "bg-ink/5 text-ink" : "text-ink-soft")}
                >
                  {n.label}
                  <svg viewBox="0 0 24 24" className={cn("size-3.5 transition-transform", mega && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                <div className={cn("absolute inset-x-0 top-full px-3 pt-2 transition-all duration-200 sm:px-4", mega ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-1 opacity-0")}>
                  <div className="mx-auto max-w-[1440px] rounded-[2rem] border border-line bg-canvas p-3 shadow-float">
                    <div className="grid gap-2 lg:grid-cols-4">
                      {MEGA_MENU.map((c) => (
                        <div key={c.slug} className="rounded-[1.5rem] bg-surface/70 p-5">
                          <A href={`/${c.slug}`} onClick={() => setMega(false)} className="group flex items-start justify-between gap-2 text-[15px] font-semibold leading-snug tracking-tight text-ink hover:text-brand-deep">
                            {c.title}
                            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
                          </A>
                          <ul className="mt-4 grid gap-0.5 border-t border-line pt-3">
                            {c.services.map((s) => (
                              <li key={s.slug}>
                                <A href={`/${c.slug}/${s.slug}`} onClick={() => setMega(false)} className="block rounded-lg px-2 py-1.5 text-sm text-ink-soft transition-colors hover:bg-white hover:text-ink">{s.title}</A>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 grid gap-2 md:grid-cols-2">
                      <A href="/reserver" onClick={() => setMega(false)} className="group flex items-center justify-between gap-4 rounded-[1.5rem] bg-ink p-5 text-white">
                        <span><span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-brand">{lang === "en" ? "Free" : "Gratuit"}</span><span className="mt-1 block text-[17px] font-semibold tracking-tight">{lang === "en" ? "Book a slot with an expert" : "Réserver mon créneau avec un expert"}</span></span>
                        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-ink transition-transform group-hover:translate-x-1">→</span>
                      </A>
                      <A href="/plan-2027" onClick={() => setMega(false)} className="group flex items-center justify-between gap-4 rounded-[1.5rem] border border-line bg-white p-5">
                        <span><span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-brand-deep">Plan 2027</span><span className="mt-1 block text-[17px] font-semibold tracking-tight">{lang === "en" ? "Order my marketing plan" : "Commander mon plan marketing"}</span></span>
                        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-brand transition-transform group-hover:translate-x-1">→</span>
                      </A>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <A key={n.href} href={navHref(n.href, home, lang)} className="rounded-full px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink xl:px-4">
                {n.label}
              </A>
            ),
          )}
        </nav>
        <div className="flex items-center gap-2">
          <LangSwitch lang={lang} label={UI.langSwitch} className="max-sm:hidden" />
          <Button href={lang === "fr" ? "/plan-2027" : navHref("#demo", home, lang)} className="whitespace-nowrap max-sm:pl-4 max-sm:text-[13px]">
            <span className="sm:hidden">{lang === "fr" ? "Plan 2027" : CTA.short}</span>
            <span className="max-sm:hidden">{lang === "fr" ? "Mon Plan 2027" : CTA.primary}</span>
          </Button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
            className="grid size-11 place-items-center rounded-full text-ink hover:bg-ink/5 xl:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {/* Mobile menu: full-screen sheet under the header bar. */}
      <div
        className={cn(
          "fixed inset-0 -z-10 flex flex-col bg-canvas px-6 pb-8 pt-28 transition-all duration-300 xl:hidden",
          open ? "visible opacity-100" : "pointer-events-none invisible opacity-0",
        )}
      >
        <nav className="flex flex-col">
          {NAV.map((n, i) => n.href === "/expertises" ? (
            <div key={n.href} className="border-b border-line">
              <button type="button" aria-expanded={mobileSvc} onClick={() => setMobileSvc((v) => !v)} className="flex w-full items-center justify-between py-5 text-[26px] font-medium tracking-tight text-ink">
                {n.label}
                <svg viewBox="0 0 24 24" className={cn("size-5 transition-transform", mobileSvc && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
              </button>
              {mobileSvc && (
                <div className="grid gap-5 pb-5">
                  {MEGA_MENU.map((c) => (
                    <div key={c.slug}>
                      <A href={`/${c.slug}`} onClick={() => setOpen(false)} className="text-base font-semibold text-ink">{c.title}</A>
                      <ul className="mt-2 grid gap-1 border-l border-line-strong pl-4">
                        {c.services.map((s) => <li key={s.slug}><A href={`/${c.slug}/${s.slug}`} onClick={() => setOpen(false)} className="block py-1 text-[15px] text-ink-soft">{s.title}</A></li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <A
              key={n.href}
              href={navHref(n.href, home, lang)}
              onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }}
              className={cn(
                "group flex items-center justify-between border-b border-line py-5 text-[26px] font-medium tracking-tight text-ink transition-all duration-500",
                open ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
              )}
            >
              {n.label}
              <svg viewBox="0 0 24 24" className="size-5 text-ink-soft transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </A>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-4">
          <div onClick={() => setOpen(false)}>
            <Button href={lang === "fr" ? "/plan-2027" : navHref("#demo", home, lang)} className="w-full justify-center py-4 text-base">
              {lang === "fr" ? "Mon Plan 2027" : CTA.primary}
            </Button>
          </div>
          <div className="flex justify-center">
            <LangSwitch lang={lang} label={UI.langSwitch} />
          </div>
        </div>
      </div>
    </header>
  );
}
