import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = { title: "Les 12 secrets du marketing de performance | ClientX", alternates: { canonical: "/livre" } };
export default function Page() {
  return (
    <SitePage>
      <CloneSections sections={clonePage("livre") ?? []} />
    </SitePage>
  );
}
