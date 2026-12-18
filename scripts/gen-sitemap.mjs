// Writes public/sitemap.xml from the content data (runs before `next build`). Works for the Node/Netlify build and the static export.
import fs from "node:fs";
const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://clientx.ai").replace(/\/$/, "");
const read = (f) => JSON.parse(fs.readFileSync(new URL(`../src/data/${f}.json`, import.meta.url), "utf8"));
const services = read("services"), blog = read("blog"), sectors = read("sectors");
const PER_PAGE = 12;
const urls = [
  ["/", "weekly", 1], ["/en", "weekly", 0.8], ["/partenaires", "monthly", 0.6], ["/en/partners", "monthly", 0.5],
  ["/secteurs", "monthly", 0.8], ["/cas-d-usage", "monthly", 0.8], ["/blog", "weekly", 0.8],
  ["/innovations", "yearly", 0.5], ["/academy", "yearly", 0.5], ["/contact", "yearly", 0.6], ["/calculateur-roi", "yearly", 0.5], ["/audit", "yearly", 0.4], ["/fonctionnalites", "monthly", 0.7], ["/fonctionnalites/demos", "monthly", 0.6], ["/cgv", "yearly", 0.2], ["/agence", "monthly", 0.6], ["/livre", "yearly", 0.4], ["/prompts-ia", "yearly", 0.4], ["/tunnel-de-vente", "yearly", 0.4], ["/rejoignez-nous", "yearly", 0.4], ["/terms-conditions", "yearly", 0.2], ["/academy/introduction-a-lia", "yearly", 0.4],
  ["/mentions-legales", "yearly", 0.2], ["/politique-de-confidentialite", "yearly", 0.2],
  ...services.flatMap((c) => [[`/${c.slug}`, "monthly", 0.7], ...c.services.map((s) => [`/${c.slug}/${s.slug}`, "monthly", 0.7])]),
  ...sectors.map((s) => [`/secteurs/${s.slug}`, "monthly", 0.6]),
  ...Array.from({ length: Math.ceil(blog.length / PER_PAGE) - 1 }, (_, i) => [`/blog/page/${i + 2}`, "weekly", 0.3]),
  ...blog.map((p) => [`/blog/${p.slug}`, "yearly", 0.5, p.date]),
];
const slugs = (file, dir) => [...fs.readFileSync(new URL(`../src/lib/agents/${file}.ts`, import.meta.url), "utf8").matchAll(/^ {4}slug: "([^"]+)"/gm)].map((m) => [`/${dir}/${m[1]}`, "monthly", 0.6]);
urls.push(...slugs("features-data", "fonctionnalites"), ...slugs("activites-data", "activites"));
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map(([p, f, pr, d]) => `  <url><loc>${SITE}${p}</loc>${d ? `<lastmod>${d}</lastmod>` : ""}<changefreq>${f}</changefreq><priority>${pr}</priority></url>`).join("\n") + `\n</urlset>\n`;
fs.writeFileSync(new URL("../public/sitemap.xml", import.meta.url), xml);
console.log(`sitemap.xml: ${urls.length} urls`);
