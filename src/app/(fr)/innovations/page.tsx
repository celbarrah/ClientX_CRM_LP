import type { Metadata } from "next";
import { INNOVATIONS } from "@/lib/site-content";
import { SitePage } from "@/components/site/Page";
import { CloneSections } from "@/components/site/Clone";
import { clonePage } from "@/lib/clone";

export const metadata: Metadata = {
  title: "Nos innovations | ClientX",
  description: INNOVATIONS.intro.slice(0, 160),
  alternates: { canonical: "/innovations" },
};
export default function Innovations() {
  return (
    <SitePage>
      <CloneSections sections={clonePage("nos-innovations") ?? []} />
    </SitePage>
  );
}
