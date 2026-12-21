// Content merged from clientx.uk (services, blog, sectors, innovations, academy, CGV) and ClientX_Agents (use cases).
// Data files live in src/data (generated once from the public WordPress REST API and the Agents project); server-side use only.
import servicesData from "@/data/services.json";
import blogData from "@/data/blog.json";
import blogExtra from "@/data/blog-extra.json";
import sectorsData from "@/data/sectors.json";
import innovationsData from "@/data/innovations.json";
import academyData from "@/data/academy.json";
import cgvData from "@/data/cgv.json";
import useCasesData from "@/data/usecases.json";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://clientx.ai").replace(/\/$/, "");

export type Block = { t: "p" | "h2" | "h3" | "q" | "ul" | "ol"; v: string | string[] };
export type Service = { slug: string; title: string; lead: string; points: string[]; sections: { h: string; paras: string[] }[] };
export type Category = { slug: string; title: string; blurb: string; services: Service[] };
export type Post = { img?: string; imgAlt?: string; slug: string; date: string; title: string; excerpt: string; cat: string; blocks: Block[] };
export type Sector = { slug: string; name: string; hero: string; paras: string[]; related: string[] };

export const CATEGORIES = servicesData as Category[];
export const SECTORS = sectorsData as Sector[];
export const INNOVATIONS = innovationsData as { intro: string; items: { name: string; text: string }[] };
export const ACADEMY = academyData as Block[];
export const CGV = cgvData as Block[];

export type UseCase = {
  initials: string; name: string; sub: string; status: string; summary: string; context: string; image?: string; imagePosition?: string;
  defis: string[]; results: { label: string; val: string; pct?: string }[];
};
export type UseCaseSector = {
  id: string; title: string; desc: string; badge: string; image?: string; challenges: string[]; solution: string;
  metrics: { label: string; value: string }[]; results: string; useCases: UseCase[];
};
export const USE_CASES = useCasesData as UseCaseSector[];

const CAT_LABEL: Record<string, string> = {
  santé: "Santé", immobilier: "Immobilier", "home servies": "Services à domicile", énergie: "Énergie", éducation: "Éducation", assurance: "Assurance",
  AI: "IA", Blog: "Marketing digital", blog: "Marketing digital", Digital: "Marketing digital", "Marketing digital": "Marketing digital",
};
const CAT_LABEL_EN: Record<string, string> = { AI: "AI", Blog: "Digital marketing", blog: "Digital marketing", Digital: "Digital marketing", "Marketing digital": "Digital marketing" };
const FR_WORDS = /\b(le|la|les|des|est|une|pour|dans|vos|votre|que|qui|avec|sur|aux|du)\b/gi;
const EN_WORDS = /\b(the|and|of|to|is|for|your|with|that|are|this|in)\b/gi;
const textOf = (p: Post) => p.title + " " + p.excerpt + " " + p.blocks.slice(0, 6).map((b) => (Array.isArray(b.v) ? b.v.join(" ") : b.v)).join(" ");
/** The clientx.uk archive mixes French and English posts: each one is published on the blog of its own language. */
export const postLang = (p: Post): "fr" | "en" => ((textOf(p).match(EN_WORDS) || []).length > (textOf(p).match(FR_WORDS) || []).length ? "en" : "fr");

const ALL_POSTS: Post[] = (blogData as Post[])
  .map((p) => ({ ...p, blocks: (blogExtra as Record<string, Post["blocks"]>)[p.slug] ?? p.blocks }))
  .sort((a, b) => b.date.localeCompare(a.date));
export const POSTS: Post[] = ALL_POSTS.filter((p) => postLang(p) === "fr").map((p) => ({ ...p, cat: CAT_LABEL[p.cat] ?? p.cat }));
export const POSTS_EN: Post[] = ALL_POSTS.filter((p) => postLang(p) === "en").map((p) => ({ ...p, cat: CAT_LABEL_EN[p.cat] ?? p.cat }));
export const POSTS_PER_PAGE = 12;
export const PAGE_COUNT = Math.ceil(POSTS.length / POSTS_PER_PAGE);
export const PAGE_COUNT_EN = Math.ceil(POSTS_EN.length / POSTS_PER_PAGE);
export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);
export const postBySlugEn = (slug: string) => POSTS_EN.find((p) => p.slug === slug);

export const fmtDate = (d: string, lang: "fr" | "en" = "fr") => new Date(d + "T12:00:00Z").toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const readMinutes = (p: Post) => Math.max(1, Math.round(p.blocks.map((b) => (Array.isArray(b.v) ? b.v.join(" ") : b.v)).join(" ").split(/\s+/).length / 210));

/** Last word of a title becomes the serif accent. */
export function splitAccent(title: string): [string, string] {
  const w = title.replace(/[.\s]+$/, "").split(" ");
  if (w.length < 2) return ["", w[0]];
  return [w.slice(0, -1).join(" "), w[w.length - 1]];
}
