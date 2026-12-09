// Content merged from clientx.uk (services, blog, sectors, innovations, academy, CGV) and ClientX_Agents (use cases).
// Data files live in src/data (generated once from the public WordPress REST API and the Agents project); server-side use only.
import servicesData from "@/data/services.json";
import blogData from "@/data/blog.json";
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
export const POSTS: Post[] = (blogData as Post[])
  .map((p) => ({ ...p, cat: CAT_LABEL[p.cat] ?? p.cat }))
  .sort((a, b) => b.date.localeCompare(a.date));
export const POSTS_PER_PAGE = 12;
export const PAGE_COUNT = Math.ceil(POSTS.length / POSTS_PER_PAGE);
export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);

export const fmtDate = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const readMinutes = (p: Post) => Math.max(1, Math.round(p.blocks.map((b) => (Array.isArray(b.v) ? b.v.join(" ") : b.v)).join(" ").split(/\s+/).length / 210));

/** Last word of a title becomes the serif accent. */
export function splitAccent(title: string): [string, string] {
  const w = title.replace(/[.\s]+$/, "").split(" ");
  if (w.length < 2) return ["", w[0]];
  return [w.slice(0, -1).join(" "), w[w.length - 1]];
}
