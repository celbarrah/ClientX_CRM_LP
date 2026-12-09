// Page content cloned from the rendered clientx.uk pages (scripts/clone-extract.mjs) and re-skinned in the ClientX design.
import pagesData from "@/data/clone/pages.json";
import sharedData from "@/data/clone/shared.json";

export type CBlock =
  | { t: "head"; lvl: number; sub: string; title: string }
  | { t: "h"; lvl: number; v: string }
  | { t: "p"; v: string }
  | { t: "ul"; items: string[] }
  | { t: "btn"; href: string; v: string }
  | { t: "icon"; h: string; p: string }
  | { t: "counter"; n: string; pre: string; sfx: string; h: string; p: string }
  | { t: "acc"; items: { h: string; p: string }[] }
  | { t: "pillar"; num: string; h: string; p: string; items: string[]; goal: string; img?: string | null }
  | { t: "quote"; co: string; q: string; name: string; role: string; av?: string | null }
  | { t: "logo"; src: string; alt: string }
  | { t: "img"; src: string; alt: string }
  | { t: "feat"; sub: string; h: string; items: string[] }
  | { t: "blogs" }
  | { t: "form" }
  | { t: "banner"; h: string }
  | { t: "progress"; v: string };
export type CSection = { dark: boolean; blocks: CBlock[] };

const shared = sharedData as Record<string, CSection>;
const pages = pagesData as Record<string, ({ shared: string } | CSection)[]>;

export const clonePage = (key: string): CSection[] | null =>
  pages[key] ? pages[key].map((s) => ("shared" in s ? shared[s.shared] : s)) : null;
export const cloneKeys = () => Object.keys(pages);

/** Split "Title with *accent*." into plain / accent parts. */
export function parseAccent(title: string): { head: string; accent: string; tail: string } {
  const m = title.match(/^(.*?)\*(.+?)\*(.*)$/);
  return m ? { head: m[1].trim(), accent: m[2].trim(), tail: m[3] } : { head: title.replace(/\*/g, ""), accent: "", tail: "" };
}
