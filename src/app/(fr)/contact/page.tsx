import type { Metadata } from "next";
import { Mail, Phone } from "lucide-react";
import { CONTACT } from "@/lib/content";
import { PageHero, SitePage } from "@/components/site/Page";
import { Button } from "@/components/ui";
import { BOOKING, Embed } from "@/components/site/Embed";

export const metadata: Metadata = {
  title: "Contact | ClientX",
  description: "Écrivez-nous, appelez-nous ou réservez une démo : l’équipe ClientX vous répond sous 24 h.",
  alternates: { canonical: "/contact" },
};
export default function Contact() {
  return (
    <SitePage>
      <PageHero eyebrow="Contact" title="Parlons de votre" accent="croissance" lead="Une question, un projet, une démo : l’équipe ClientX vous répond sous 24 h." compact>
        <Button href="/crm#demo" size="lg">Réserver une démo</Button>
        <Button href="/reserver" size="lg" variant="ghost" icon={false}>Réserver mon créneau</Button>
      </PageHero>
      <div className="container-x grid gap-4 pb-24 md:grid-cols-2">
        <a href={`mailto:${CONTACT.email}`} className="group rounded-[1.75rem] border border-line bg-surface/60 p-8 transition-colors hover:bg-white"><Mail className="size-6 text-brand-deep" /><p className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">E-mail</p><p className="mt-2 text-2xl font-semibold tracking-tight">{CONTACT.email}</p></a>
        <a href={`tel:${CONTACT.phoneHref}`} className="group rounded-[1.75rem] border border-line bg-surface/60 p-8 transition-colors hover:bg-white"><Phone className="size-6 text-brand-deep" /><p className="mt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Téléphone</p><p className="mt-2 text-2xl font-semibold tracking-tight">{CONTACT.phone}</p></a>
      </div>
      <section className="container-x pb-24"><h2 className="mb-6 text-3xl font-semibold tracking-[-0.035em]">Réservez votre audit stratégique gratuit</h2><p className="mb-6 max-w-2xl text-muted">Sélectionnez votre créneau dans le calendrier ci-dessous pour réserver votre audit stratégique gratuit avec un expert.</p><Embed src={BOOKING.contact} title="Réserver un audit stratégique" height={900} /></section>
    </SitePage>
  );
}
