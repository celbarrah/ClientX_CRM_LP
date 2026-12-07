import type { Metadata } from "next";
import { BlogIndex } from "@/components/site/BlogIndex";

export const metadata: Metadata = {
  title: "Blog marketing digital & IA | ClientX",
  description: "Génération de leads, agents IA, automatisation, tunnel de vente : les analyses et conseils des équipes ClientX.",
  alternates: { canonical: "/blog" },
};
export default function Blog() { return <BlogIndex page={1} />; }
