import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = { title: "Termes et conditions | ClientX", alternates: { canonical: "/terms-conditions" } };
export default function Page() {
  return (
    <SitePage>
      <CloneSections sections={clonePage("terms-conditions") ?? []} />
    </SitePage>
  );
}
