import type { Metadata } from "next";
import "@/components/funnel/generated/fxb.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FunnelTags } from "@/components/funnel/FunnelTags";
import { PaymentProvider } from "@/components/funnel/FunnelParts";

// Campaign funnel (payment): not indexed, outside the sitemap.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header home={false} lang="fr" />
      <div className="fxb pg fx-under-header"><FunnelTags /><PaymentProvider>{children}</PaymentProvider></div>
      <Footer lang="fr" />
    </>
  );
}
