// English version of the home sections: src/data/uk-home.json + scripts/uk-home.en.json → src/data/uk-home.en.json.
// Run after clone-home.mjs (which calls it). Fails on any text without a translation.
import fs from "node:fs";

const fr = JSON.parse(fs.readFileSync("src/data/uk-home.json", "utf8"));
const dict = JSON.parse(fs.readFileSync("scripts/uk-home.en.json", "utf8"));
const norm = (s) => s.replace(/\s+/g, " ").trim();
const missing = new Set();

let html = fr.html.replace(/(<(script|style|svg)\b[\s\S]*?<\/\2>)|>([^<]+)</g, (all, block, _tag, text) => {
  if (block) return block;
  const key = norm(text);
  if (!/\p{L}{2}/u.test(key)) return all;
  if (!(key in dict)) return missing.add(key), all;
  return ">" + text.match(/^\s*/)[0] + dict[key] + text.match(/\s*$/)[0] + "<";
});

// Attributes that show or announce text.
html = html.replace(/(data-uk-title|data-uk-label|aria-label|alt)="([^"]*)"/g, (all, name, value) => {
  const key = norm(value.replace(/(&lt;|<)br\s*\/?(&gt;|>)/g, " "));
  const parts = value.split(/(?:&lt;|<)br\s*\/?(?:&gt;|>)/).map(norm);
  const out = dict[key] ?? (parts.every((p) => p in dict) ? parts.map((p) => dict[p]).join(" ") : null);
  return out ? `${name}="${out.replace(/"/g, "&quot;")}"` : all;
});

if (missing.size) throw new Error("untranslated text:\n" + [...missing].join("\n"));

// Blog teaser: the newest English articles instead of the French ones.
const F = /\b(le|la|les|des|est|une|pour|dans|vos|votre|que|qui|avec|sur|aux|du)\b/gi;
const E = /\b(the|and|of|to|is|for|your|with|that|are|this|in)\b/gi;
const extra = JSON.parse(fs.readFileSync("src/data/blog-extra.json", "utf8"));
const textOf = (p) => p.title + " " + p.excerpt + " " + (extra[p.slug] ?? p.blocks).slice(0, 6).map((b) => [].concat(b.v).join(" ")).join(" ");
const posts = JSON.parse(fs.readFileSync("src/data/blog.json", "utf8"))
  .filter((p) => (textOf(p).match(E) || []).length > (textOf(p).match(F) || []).length)
  .sort((a, b) => b.date.localeCompare(a.date));

const slugs = [...new Set([...html.matchAll(/href="\/blog\/([^"]+)"/g)].map((m) => m[1]))];
slugs.forEach((slug, i) => {
  const post = posts[i];
  const card = html.indexOf(`href="/blog/${slug}"`);
  const end = html.indexOf('class="category-holder', card);
  let part = html.slice(card, end)
    .replaceAll(`/blog/${slug}`, `/en/blog/${post.slug}`)
    .replace(/(<img[^>]*class="blog-archive-image" src=")[^"]*/, `$1${post.img}`)
    .replace(/aria-label="[^"]*"/, `aria-label="${post.title}"`)
    .replace(/(<a class="-undash"[^>]*>)[\s\S]*?(<\/a>)/, `$1${post.title}$2`);
  html = html.slice(0, card) + part + html.slice(end);
});
html = html.replace(/href="\/blog"/g, 'href="/en/blog"');

fs.writeFileSync("src/data/uk-home.en.json", JSON.stringify({
  ...fr,
  title: "ClientX | Digital Communication & Marketing Agency | Lead generation and appointment booking",
  description: "We don’t just do digital, we deliver results: online presence, leads and automation for businesses that want to grow. Casablanca, since 2013.",
  html,
}));
console.log("english home:", slugs.length, "blog cards,", html.length, "chars");
