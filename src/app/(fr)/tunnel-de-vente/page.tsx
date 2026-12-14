import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { Embed, GHL_FORMS } from "@/components/site/Embed";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = { title: "Guide du tunnel de vente automatisé | ClientX", alternates: { canonical: "/tunnel-de-vente" } };
export default function Page() {
  return (
    <SitePage>
      <CloneSections sections={clonePage("tunnel-de-vente") ?? []} />
      <section className="container-x pb-20"><div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">{GHL_FORMS.tunnel.map((u, i) => <Embed key={i} src={u} title={`Formulaire tunnel de vente ${i + 1}`} height={620} />)}</div></section>
    </SitePage>
  );
}
