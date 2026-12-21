import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { POSTS_EN, postBySlugEn } from "@/lib/site-content";
import { BlogArticle } from "@/components/site/BlogArticle";

export const dynamicParams = false;
export const generateStaticParams = () => POSTS_EN.map((p) => ({ slug: p.slug }));

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = postBySlugEn((await params).slug);
  if (!p) return {};
  return {
    title: `${p.title} | ClientX`,
    description: p.excerpt,
    alternates: { canonical: `/en/blog/${p.slug}` },
    openGraph: { title: p.title, description: p.excerpt, type: "article", publishedTime: p.date },
  };
}

export default async function Article({ params }: P) {
  const p = postBySlugEn((await params).slug);
  if (!p) notFound();
  return <BlogArticle p={p} lang="en" />;
}
