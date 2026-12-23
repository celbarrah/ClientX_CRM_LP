"use client";

import { ArrowRight, Check, Sparkles, Zap } from "lucide-react";

const TRUST_LOGOS = [
  { name: "Inwi", src: "/uk/wp-content/uploads/2025/06/inwi_2.png" },
  { name: "SOFAC", src: "/uk/wp-content/uploads/2025/06/sofac_3.png" },
  { name: "Tanger Med", src: "/uk/wp-content/uploads/2025/06/tangez_med.png" },
  { name: "Autocaz", src: "/uk/wp-content/uploads/2025/06/autocaz.png" },
  { name: "FUSO", src: "/uk/wp-content/uploads/2025/06/fuso.png" },
  { name: "Centrale", src: "/uk/wp-content/uploads/2025/06/centrale.png" },
];

export function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="clientx-canvas min-h-screen pt-24 text-foreground flex flex-col selection:bg-primary/30">
      {/* Hero Section */}
      <main className="mx-auto w-full max-w-5xl px-5 py-12 sm:py-16 flex-1 flex flex-col justify-center items-center z-10 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/90 px-3.5 py-1.5 shadow-xs text-xs font-medium text-foreground brief-fade-up">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span>Création de votre site web & CRM</span>
          <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[11px] font-bold text-foreground">
            Offert
          </span>
        </div>

        {/* Title */}
        <h1
          className="brief-fade-up mt-7 text-4xl sm:text-6xl lg:text-[4.75rem] font-bold tracking-[-0.04em] leading-[1.04] text-foreground max-w-4xl"
          style={{ animationDelay: "0.08s" }}
        >
          Préparons votre <br className="hidden sm:inline" />
          <span className="clientx-marker">
            <span>site web</span>
          </span>{" "}
          <span className="font-serif italic font-normal text-emerald-800">sur-mesure</span>{" "}
          aujourd'hui.
          <span className="clientx-sticker ml-3 align-middle hidden sm:inline-flex">Démo 48h</span>
        </h1>

        {/* Subtitle */}
        <p
          className="brief-fade-up mx-auto mt-6 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed"
          style={{ animationDelay: "0.16s" }}
        >
          3 minutes pour nous donner l'essentiel de votre activité. Votre site de démonstration avec
          CRM connecté arrive{" "}
          <strong className="text-foreground font-semibold">sous 48 heures sur WhatsApp</strong>.
        </p>

        {/* Bullets with green check */}
        <div
          className="brief-fade-up mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-foreground/85"
          style={{ animationDelay: "0.22s" }}
        >
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-foreground font-bold text-xs">
              <Check size={12} strokeWidth={3.5} />
            </span>
            <span>Site web vitrine responsive</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-foreground font-bold text-xs">
              <Check size={12} strokeWidth={3.5} />
            </span>
            <span>CRM & capture de leads inclus</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-foreground font-bold text-xs">
              <Check size={12} strokeWidth={3.5} />
            </span>
            <span>Sans engagement ni carte bancaire</span>
          </div>
        </div>

        {/* CTA */}
        <div className="brief-fade-up mt-10 w-full sm:w-auto" style={{ animationDelay: "0.28s" }}>
          <button
            type="button"
            onClick={onStart}
            className="clientx-glow-button group flex h-14 w-full sm:w-auto sm:min-w-[280px] items-center justify-between rounded-full bg-foreground pl-7 pr-2 text-base font-semibold text-white shadow-lg transition"
          >
            <span>Commencer mon brief</span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-foreground transition-transform group-hover:translate-x-1">
              <ArrowRight size={18} strokeWidth={2.5} />
            </span>
          </button>
        </div>

        {/* Trust Strip with Official Client Logos */}
        <div className="mt-16 sm:mt-20 w-full max-w-4xl pt-8 border-t border-black/10">
          <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-muted-foreground/80 mb-5">
            Ils font confiance à ClientX
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6 sm:gap-10 opacity-60 grayscale hover:grayscale-0 transition duration-300">
            {TRUST_LOGOS.map((c) => (
              <img
                key={c.name}
                src={c.src}
                alt={c.name}
                className="h-6 sm:h-7 w-auto object-contain"
              />
            ))}
          </div>
        </div>
      </main>

    </div>
  );
}

export function SuccessScreen() {
  return (
    <div className="clientx-canvas min-h-screen pt-24 text-foreground flex flex-col selection:bg-primary/30">
      <main className="mx-auto w-full max-w-lg px-6 py-12 flex-1 flex flex-col items-center justify-center text-center z-10">
        {/* Animated Green Badge */}
        <div className="brief-circle relative flex h-22 w-22 items-center justify-center rounded-full bg-primary/20 shadow-lg shadow-primary/25">
          <svg viewBox="0 0 52 52" className="h-12 w-12" aria-hidden="true">
            <circle
              cx="26"
              cy="26"
              r="24"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="3.5"
              className="brief-ring"
            />
            <path
              fill="none"
              stroke="var(--foreground)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14 27l8 8 16-16"
              className="brief-check"
            />
          </svg>
        </div>

        <div className="inline-flex items-center gap-1.5 mt-7 rounded-full bg-primary/20 px-3.5 py-1 text-xs font-bold text-foreground">
          <Sparkles size={13} className="text-foreground" />
          Brief transmis avec succès
        </div>

        <h1
          className="brief-fade-up mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground"
          style={{ animationDelay: "0.2s" }}
        >
          Merci ! Votre projet est lancé.
        </h1>

        <p
          className="brief-fade-up mt-3 text-base sm:text-lg text-muted-foreground leading-relaxed"
          style={{ animationDelay: "0.3s" }}
        >
          Votre site de démonstration arrive{" "}
          <strong className="text-foreground font-semibold">sous 48 heures sur WhatsApp</strong>.
        </p>

        {/* Deliverables summary */}
        <div
          className="brief-fade-up mt-7 w-full rounded-2xl border border-black/10 bg-white p-5 text-left text-xs space-y-3 shadow-xs"
          style={{ animationDelay: "0.4s" }}
        >
          <div className="flex items-center gap-2 font-semibold text-foreground text-sm">
            <Zap size={16} className="text-primary" />
            Ce qui se passe maintenant :
          </div>
          <div className="flex items-start gap-2.5 text-muted-foreground">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/5 font-mono text-[11px] font-bold text-foreground">
              1
            </span>
            <span>
              Notre équipe et l'IA ClientX structurent vos pages, textes et offres commerciales.
            </span>
          </div>
          <div className="flex items-start gap-2.5 text-muted-foreground">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/5 font-mono text-[11px] font-bold text-foreground">
              2
            </span>
            <span>
              Votre compte CRM est préparé avec les formulaires de capture et les automatisations.
            </span>
          </div>
          <div className="flex items-start gap-2.5 text-muted-foreground">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/5 font-mono text-[11px] font-bold text-foreground">
              3
            </span>
            <span>Vous recevez le lien de démonstration privée directement sur WhatsApp.</span>
          </div>
        </div>
      </main>

    </div>
  );
}
