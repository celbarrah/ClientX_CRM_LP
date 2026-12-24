import type { Metadata } from "next";
import { Check } from "lucide-react";
import { BookingConfirmed } from "@/components/booking/BookingConfirmed";
import { Accent, Button, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Merci, votre rendez-vous est confirmé | ClientX",
  robots: { index: false },
};

const STEPS = [
  ["Vous recevez la confirmation", "Par e-mail, avec le lien de connexion à la visio. Ajoutez-la à votre agenda."],
  ["Nous préparons votre séance", "Votre consultant étudie votre tunnel de vente et la place des agents IA avant le rendez-vous."],
  ["Nous vous présentons votre plan", "En visio, au créneau que vous avez choisi."],
];

export default function RendezVousMerci() {
  return (
    <main className="relative isolate overflow-hidden pb-24 pt-32 sm:pt-40">
      <div className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
      <div className="pointer-events-none absolute -top-48 left-1/2 -z-10 h-[560px] w-[1000px] max-w-[170vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.3),transparent)]" />
      <div className="container-x flex flex-col items-center text-center">
        <span className="grid size-20 place-items-center rounded-full bg-brand text-ink shadow-glow"><Check className="size-9" strokeWidth={2.6} /></span>
        <Eyebrow className="mt-8">Rendez-vous réservé</Eyebrow>
        <h1 className="mt-6 max-w-3xl text-balance text-[2.2rem] font-semibold leading-[1.05] tracking-[-0.045em] sm:text-6xl">
          <BookingConfirmed /><Accent>confirmé</Accent>
        </h1>
        <p className="mt-6 max-w-lg text-lg text-muted">À la date et à l’heure que vous avez choisies, en visio.</p>
        <ol className="mt-14 grid w-full max-w-4xl gap-4 text-left md:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="rounded-3xl border border-line bg-surface p-7">
              <span className="grid size-10 place-items-center rounded-full bg-ink font-mono text-sm text-brand">{i + 1}</span>
              <h2 className="mt-6 text-xl font-semibold tracking-tight">{title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14"><Button href="/" variant="ghost">Retour à l’accueil</Button></div>
      </div>
    </main>
  );
}
