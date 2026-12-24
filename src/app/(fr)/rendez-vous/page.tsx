import type { Metadata } from "next";
import { Check } from "lucide-react";
import { BookingCalendar } from "@/components/booking/BookingCalendar";
import { StickyBook } from "@/components/booking/StickyBook";
import { Faq } from "@/components/Faq";
import { LogoMarquee } from "@/components/LogoMarquee";
import { Accent, Button, Eyebrow, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "Réservez votre rendez-vous pour votre plan 2027 | ClientX",
  description: "Choisissez votre créneau : 1 heure en visio avec un consultant ClientX pour construire votre plan d’acquisition 2027.",
  alternates: { canonical: "/rendez-vous" },
};

const POINTS = ["1 heure en visio", "Avec un consultant ClientX", "Sans paiement en ligne"];

const GET = [
  ["Analyse de votre tunnel de vente", "Nous repérons où vos prospects décrochent, et votre coût par client, canal par canal."],
  ["Vos priorités pour 2027", "Une stratégie d’acquisition chiffrée, étape par étape."],
  ["Les agents IA à mettre en place", "Là où ils vous font vraiment gagner des clients, et dans quel ordre."],
  ["Votre plan présenté en visio", "Par votre consultant, au créneau de votre choix."],
];

const STEPS = [
  ["Vous réservez votre créneau", "Dans le calendrier, à la date et à l’heure qui vous conviennent."],
  ["Vous recevez la confirmation", "Par e-mail, avec le lien de la visio."],
  ["Nous préparons votre séance", "Votre consultant étudie votre tunnel de vente et la place des agents IA."],
  ["Nous vous présentons votre plan", "En visio, avec votre consultant."],
];

const FAQ = [
  { q: "Combien de temps dure la séance ?", a: "1 heure, en visio, avec un consultant ClientX." },
  { q: "Qui sont les consultants ?", a: "Des experts seniors en acquisition et en agents IA, qui accompagnent de grands comptes depuis plus de 13 ans." },
  { q: "Que se passe-t-il après la séance ?", a: "Vous repartez avec votre plan, prêt à être mis en œuvre. Si vous le souhaitez, nos équipes peuvent vous accompagner dans son exécution." },
  { q: "Mes données restent-elles confidentielles ?", a: "Oui. Elles servent uniquement à préparer votre séance et ne sont jamais partagées." },
  { q: "Je n’utilise pas encore l’IA. Est-ce pour moi ?", a: "Oui. La séance commence par votre tunnel de vente : les agents IA n’interviennent que là où ils vous font vraiment gagner des clients." },
];

export default function RendezVous() {
  return (
    <main>
      <section className="relative isolate overflow-hidden pb-16 pt-28 sm:pt-32">
        <div className="absolute inset-0 -z-10 bg-paper [mask-image:radial-gradient(ellipse_75%_55%_at_50%_0%,black,transparent)]" />
        <div className="pointer-events-none absolute -top-48 left-1/2 -z-10 h-[520px] w-[1000px] max-w-[170vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.28),transparent)]" />
        <div className="container-x flex flex-col items-center text-center">
          <Eyebrow>Plan de croissance 2027 · Places limitées</Eyebrow>
          <h1 className="mt-4 max-w-6xl text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.045em] sm:text-5xl">
            Réservez votre rendez-vous pour votre <Accent>plan 2027</Accent>
          </h1>
          <p className="mt-3 max-w-3xl text-pretty text-base leading-relaxed text-muted sm:text-lg">
            Choisissez votre créneau. Un consultant ClientX analyse votre tunnel de vente et construit avec vous votre plan d’acquisition 2027.
          </p>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-ink-soft">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-2"><span className="grid size-5 place-items-center rounded-full bg-brand text-ink"><Check className="size-3" strokeWidth={3} /></span>{p}</li>
            ))}
          </ul>
        </div>
        <div id="calendrier" className="container-x mt-6 scroll-mt-24">
          <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-white p-2 shadow-float sm:p-3">
            <BookingCalendar />
          </div>
        </div>
      </section>

      <LogoMarquee label="Ils nous font confiance" />

      <section className="container-x py-20 sm:py-28">
        <SectionHeading eyebrow="Votre séance" title="Ce que vous" accent="obtenez" />
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {GET.map(([title, text], i) => (
            <div key={title} className="rounded-[1.75rem] border border-line bg-surface/60 p-7 sm:p-9">
              <span className="grid size-10 place-items-center rounded-full bg-ink font-mono text-sm text-brand">{i + 1}</span>
              <h3 className="mt-6 text-xl font-semibold tracking-tight sm:text-2xl">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-3 sm:px-4">
        <div className="grain relative isolate mx-auto max-w-[1600px] overflow-hidden rounded-[2.5rem] bg-ink px-6 py-16 text-white sm:px-12 sm:py-24">
          <div className="pointer-events-none absolute -right-40 -top-40 -z-10 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(50_220_50/0.26),transparent)]" />
          <SectionHeading dark eyebrow="Le parcours" title="Comment ça" accent="marche" />
          <ol className="mx-auto mt-12 grid max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="rounded-[1.5rem] border border-white/10 bg-white/5 p-6">
                <span className="font-mono text-sm text-brand">0{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold tracking-tight">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-white/60">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-12 flex justify-center"><Button href="#calendrier" variant="brand" size="lg">Réservez votre rendez-vous</Button></div>
        </div>
      </section>

      <div className="pt-16"><Faq items={FAQ} /></div>

      <section className="container-x pb-24 text-center">
        <h2 className="mx-auto max-w-3xl text-balance text-3xl font-semibold tracking-[-0.04em] sm:text-5xl">Préparez 2027 <Accent>dès maintenant</Accent></h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-muted">Quelques places sont ouvertes chaque semaine.</p>
        <div className="mt-8 flex justify-center"><Button href="#calendrier" size="lg">Réservez votre rendez-vous</Button></div>
      </section>

      <StickyBook />
    </main>
  );
}
