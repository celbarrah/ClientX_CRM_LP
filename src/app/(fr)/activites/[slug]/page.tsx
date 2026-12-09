import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActivitePage } from "@/components/site/AgentPages";
import { ACTIVITES } from "@/lib/agents/activites-data";

export const dynamicParams = false;
export const generateStaticParams = () => ACTIVITES.map((f) => ({ slug: f.slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const a = ACTIVITES.find((x) => x.slug === slug);
  return a ? { title: a.seoTitle, description: a.seoDescription, alternates: { canonical: `/activites/${a.slug}` } } : {};
}
export default async function Page({ params }: P) {
  const { slug } = await params;
  const a = ACTIVITES.find((x) => x.slug === slug);
  if (!a) notFound();
  return <ActivitePage a={a} />;
}
