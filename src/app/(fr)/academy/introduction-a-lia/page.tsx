import type { Metadata } from "next";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = { title: "Formation : introduction à l’IA | Webeuz Academy", alternates: { canonical: "/academy/introduction-a-lia" } };
export default function Page() {
  return (
    <SitePage>
      <CloneSections sections={clonePage("academy/introduction-a-lia") ?? []} />
    </SitePage>
  );
}
