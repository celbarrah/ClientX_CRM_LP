import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = { title: "Prompts IA prêts à l’emploi | ClientX", alternates: { canonical: "/prompts-ia" } };
export default function Page() {
  return (
    <SitePage>
      <CloneSections sections={clonePage("prompts-ia") ?? []} />
    </SitePage>
  );
}
