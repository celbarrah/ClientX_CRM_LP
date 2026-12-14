import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { Embed, GHL_FORMS } from "@/components/site/Embed";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = { title: "Prompts IA prêts à l’emploi | ClientX", alternates: { canonical: "/prompts-ia" } };
export default function Page() {
  return (
    <SitePage>
      <CloneSections sections={clonePage("prompts-ia") ?? []} />
      <section className="container-x pb-20"><div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">{GHL_FORMS.prompts.map((u, i) => <Embed key={i} src={u} title={`Formulaire prompts IA ${i + 1}`} height={620} />)}</div></section>
    </SitePage>
  );
}
