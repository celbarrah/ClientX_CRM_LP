import type { Metadata } from "next";
import "@/components/funnel/generated/fxa.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FunnelTags } from "@/components/funnel/FunnelTags";

// Campaign funnel (appointment): not indexed, outside the sitemap.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header home={false} lang="fr" />
      <div className="fxa pg fx-under-header"><FunnelTags />{children}</div>
      <Footer lang="fr" />
    </>
  );
}
