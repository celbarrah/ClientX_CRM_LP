import type { Metadata } from "next";
import "@/components/funnel/generated/fxb.css";
import { FunnelTags } from "@/components/funnel/FunnelTags";
import { PaymentProvider } from "@/components/funnel/FunnelParts";

// Campaign funnel (payment): not indexed, outside the sitemap.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className="fxb pg"><FunnelTags /><PaymentProvider>{children}</PaymentProvider></div>;
}
