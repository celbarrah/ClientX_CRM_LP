import type { Metadata } from "next";
import "@/components/funnel/generated/fxa.css";
import { FunnelTags } from "@/components/funnel/FunnelTags";

// Campaign funnel (appointment): not indexed, outside the sitemap.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="fxa pg"><FunnelTags />{children}</div>;
}
