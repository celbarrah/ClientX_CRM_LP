import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { Embed, GHL_FORMS } from "@/components/site/Embed";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = { title: "Formation : introduction à l’IA | Webeuz Academy", alternates: { canonical: "/academy/introduction-a-lia" } };
export default function Page() {
  return (
    <SitePage>
      <CloneSections sections={clonePage("academy/introduction-a-lia") ?? []} />
      <section className="container-x pb-20"><Embed src={GHL_FORMS.academyIa} title="Inscription à la formation" height={680} className="mx-auto max-w-2xl" /></section>
    </SitePage>
  );
}
