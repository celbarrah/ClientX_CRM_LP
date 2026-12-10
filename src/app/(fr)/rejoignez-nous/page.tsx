import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = { title: "Rejoignez-nous | ClientX", alternates: { canonical: "/rejoignez-nous" } };
export default function Page() {
  return (
    <SitePage>
      <CloneSections sections={clonePage("rejoignez-nous") ?? []} />
    </SitePage>
  );
}
