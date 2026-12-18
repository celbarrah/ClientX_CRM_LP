import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { AgentDemoSection } from "@/components/agents/AgentDemoSection";

export const metadata: Metadata = {
  title: "Nos agents IA en action | ClientX",
  description: "Simulations de Léa (voice AI), Axel (chat AI), Jade (avis clients) et Max (automatisation) : voyez-les travailler.",
  alternates: { canonical: "/fonctionnalites/demos" },
};
export default function Page() {
  return (
    <SitePage>
      <div className="agents-demo">
        <AgentDemoSection />
      </div>
    </SitePage>
  );
}
