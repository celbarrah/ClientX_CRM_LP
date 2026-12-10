import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = { title: "Guide du tunnel de vente automatisé | ClientX", alternates: { canonical: "/tunnel-de-vente" } };
export default function Page() {
  return (
    <SitePage>
      <CloneSections sections={clonePage("tunnel-de-vente") ?? []} />
    </SitePage>
  );
}
