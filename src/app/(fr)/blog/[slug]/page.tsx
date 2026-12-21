import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { POSTS, POSTS_EN, postBySlug } from "@/lib/site-content";
import { BlogArticle } from "@/components/site/BlogArticle";

export const dynamicParams = false;
// English posts keep their old address: it forwards to the English blog.
export const generateStaticParams = () => [...POSTS, ...POSTS_EN].map((p) => ({ slug: p.slug }));

type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = postBySlug((await params).slug);
  if (!p) return {};
  return {
    title: `${p.title} | ClientX`,
    description: p.excerpt,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { title: p.title, description: p.excerpt, type: "article", publishedTime: p.date },
  };
}

export default async function Article({ params }: P) {
  const slug = (await params).slug;
  const p = postBySlug(slug);
  if (!p) {
    if (POSTS_EN.some((x) => x.slug === slug)) redirect(`/en/blog/${slug}`);
    notFound();
  }
  return <BlogArticle p={p} lang="fr" />;
}
