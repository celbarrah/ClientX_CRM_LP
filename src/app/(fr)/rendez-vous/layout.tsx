import { FunnelTags } from "@/components/funnel/FunnelTags";
import { A } from "@/components/SmartLink";
import { Logo } from "@/components/ui";
import { HeaderCta } from "@/components/booking/HeaderCta";

// Booking landing page: no site menu, one action. Same Tag Manager container as the Plan 2027 funnels.
export default function BookingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <FunnelTags />
      <header className="border-b border-line bg-white">
        <div className="container-x flex h-20 items-center justify-between gap-4">
          <A href="/" aria-label="ClientX, accueil"><Logo className="h-7 sm:h-9" /></A>
          <HeaderCta />
        </div>
      </header>
      {children}
      <footer className="border-t border-line pb-28 pt-8 text-sm text-muted">
        <div className="container-x flex flex-wrap items-center justify-between gap-4">
          <span>© ClientX · Casablanca · Dubai · Paris · London</span>
          <span className="flex gap-5">
            <A href="/mentions-legales" className="hover:text-ink">Mentions légales</A>
            <A href="/politique-de-confidentialite" className="hover:text-ink">Confidentialité</A>
          </span>
        </div>
      </footer>
    </>
  );
}
