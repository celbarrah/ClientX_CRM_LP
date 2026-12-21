"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { homeOf, type Lang } from "@/lib/i18n";
import { pathIn } from "@/lib/lang";
import { trackPartnerLead } from "@/components/Analytics";
import { Accent, Button, Eyebrow, Logo } from "@/components/ui";
import { A } from "@/components/SmartLink";

const T = {
  fr: {
    eyebrow: "ClientX Partner Program",
    thanks: "Merci",
    received: ", votre candidature est bien reçue.",
    next: "Notre équipe partenaires étudie votre profil et vous recontacte rapidement.",
    steps: [
      { title: "Étude de votre candidature", text: "Nous regardons votre profil, votre réseau et le programme le plus adapté." },
      { title: "Prise de contact", text: "Un responsable partenaires vous écrit ou vous appelle pour échanger sur vos objectifs." },
      { title: "Accès partenaire", text: "Vous recevez votre lien, votre tableau de bord et les supports pour recommander ClientX." },
    ],
    back: "Retour au site",
    program: "Revoir le programme",
  },
  en: {
    eyebrow: "ClientX Partner Program",
    thanks: "Thank you",
    received: ", your application has been received.",
    next: "Our partner team is reviewing your profile and will get back to you shortly.",
    steps: [
      { title: "We review your application", text: "We look at your profile, your network and the best-fit program." },
      { title: "We get in touch", text: "A partner manager emails or calls you to talk through your goals." },
      { title: "Partner access", text: "You receive your link, your dashboard and the material to recommend ClientX." },
    ],
    back: "Back to the site",
    program: "See the program again",
  },
} as const;

/** Partner Program thank-you page: greets the applicant and fires the partner conversion once. */
export function PartnerThanks({ lang = "fr" }: { lang?: Lang }) {
  const t = T[lang];
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    let p: { firstName?: string; plan?: string } | null = null;
    try {
      p = JSON.parse(sessionStorage.getItem("cx_partner") ?? "null");
      sessionStorage.removeItem("cx_partner"); // a refresh must not count twice
    } catch {}
    if (!p) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setName(p.firstName ?? null);
    trackPartnerLead({ plan: p.plan });
  }, []);

  return (
    <main className="relative isolate min-h-dvh overflow-hidden pb-24">
      <div className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
      <div className="container-x flex justify-center pt-10">
        <A href={homeOf(lang)} aria-label="ClientX"><Logo className="h-7" /></A>
      </div>
      <div className="container-x mt-20 flex flex-col items-center text-center sm:mt-28">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-brand text-ink shadow-glow">
          <Check className="size-9" strokeWidth={2.6} />
        </span>
        <Eyebrow className="mt-8">{t.eyebrow}</Eyebrow>
        <h1 className="mt-6 max-w-3xl text-balance text-[2.6rem] font-semibold leading-[1] tracking-[-0.045em] sm:text-6xl">
          {t.thanks}{name ? ", " + name : ""}{t.received}{" "}
          <Accent>{lang === "fr" ? "Bienvenue." : "Welcome."}</Accent>
        </h1>
        <p className="mx-auto mt-6 max-w-lg text-lg text-muted">{t.next}</p>
        <div className="mt-14 grid w-full max-w-4xl gap-4 text-left md:grid-cols-3">
          {t.steps.map((s, i) => (
            <div key={s.title} className="h-full rounded-3xl border border-line bg-surface p-7">
              <span className="grid size-10 place-items-center rounded-full bg-ink font-mono text-sm text-brand">{i + 1}</span>
              <h2 className="mt-6 text-xl font-semibold tracking-tight">{s.title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{s.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 flex flex-col items-center gap-4 sm:flex-row">
          <Button href={homeOf(lang)} variant="ghost">{t.back}</Button>
          <A href={pathIn("/partenaires", lang)} className="text-sm text-muted underline underline-offset-4 hover:text-ink">{t.program}</A>
        </div>
      </div>
    </main>
  );
}
