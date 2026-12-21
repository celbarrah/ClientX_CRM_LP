import type { Metadata } from "next";
import { BlogIndex } from "@/components/site/BlogIndex";

export const metadata: Metadata = {
  title: "Digital marketing & AI blog | ClientX",
  description: "Lead generation, AI agents, automation and sales funnels: insights and advice from the ClientX teams.",
  alternates: { canonical: "/en/blog" },
};
export default function Blog() { return <BlogIndex page={1} lang="en" />; }
