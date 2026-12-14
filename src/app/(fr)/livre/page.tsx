import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { Embed, GHL_FORMS } from "@/components/site/Embed";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = { title: "Les 12 secrets du marketing de performance | ClientX", alternates: { canonical: "/livre" } };
export default function Page() {
  return (
    <SitePage>
      <CloneSections sections={clonePage("livre") ?? []} />
      <section className="container-x pb-20"><Embed src={GHL_FORMS.livre} title="Télécharger le playbook" height={620} className="mx-auto max-w-2xl" /></section>
    </SitePage>
  );
}
