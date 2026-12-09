import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeaturePage } from "@/components/site/AgentPages";
import { FONCTIONNALITES } from "@/lib/agents/features-data";

export const dynamicParams = false;
export const generateStaticParams = () => FONCTIONNALITES.map((f) => ({ slug: f.slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const f = FONCTIONNALITES.find((x) => x.slug === slug);
  return f ? { title: f.seoTitle, description: f.seoDescription, alternates: { canonical: `/fonctionnalites/${f.slug}` } } : {};
}
export default async function Page({ params }: P) {
  const { slug } = await params;
  const f = FONCTIONNALITES.find((x) => x.slug === slug);
  if (!f) notFound();
  return <FeaturePage f={f} />;
}
