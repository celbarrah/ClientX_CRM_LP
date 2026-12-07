import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIndex } from "@/components/site/BlogIndex";
import { PAGE_COUNT } from "@/lib/site-content";

export const dynamicParams = false;
export const generateStaticParams = () => Array.from({ length: PAGE_COUNT - 1 }, (_, i) => ({ n: String(i + 2) }));

type P = { params: Promise<{ n: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { n } = await params;
  return { title: `Blog marketing digital & IA, page ${n} | ClientX`, alternates: { canonical: `/blog/page/${n}` } };
}
export default async function BlogPage({ params }: P) {
  const n = Number((await params).n);
  if (!Number.isInteger(n) || n < 2 || n > PAGE_COUNT) notFound();
  return <BlogIndex page={n} />;
}
