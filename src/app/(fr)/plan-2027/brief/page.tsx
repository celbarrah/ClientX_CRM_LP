import type { Metadata } from "next";
import { FxHeader } from "@/components/funnel/FunnelParts";
import { BriefForm } from "@/components/funnel/BriefForm";

export const metadata: Metadata = { title: "Votre brief ClientX" };
export default function Page() {
  return (
    <>
      <FxHeader funnel="pay"><span className="small hide-m">Brief confidentiel · 6 min</span></FxHeader>
      <main className="band"><div className="lay"><div><BriefForm funnel="pay" /></div></div></main>
    </>
  );
}
