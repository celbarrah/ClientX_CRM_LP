// Snapshot of the clientx.uk home page, rendered at "/" between this site's own header and footer.
// Output: src/data/uk-home.json (body sections + theme scripts), public/uk/home.css (theme styles, scoped to .uk-body)
// and public/uk/ (images, fonts, scripts). Local tweaks live in src/app/(fr)/home.css, never in the generated files.
// Run by hand when the original changes: node scripts/clone-home.mjs  (then commit the result).
import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";

const SRC = "https://clientx.uk";
const OUT = "public/uk";
const UA = { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36" };

const env = {};
for (const f of [".env", ".env.local"]) {
  if (!fs.existsSync(f)) continue;
  for (const l of fs.readFileSync(f, "utf8").split(/\r?\n/)) {
    const m = l.match(/^(NEXT_PUBLIC_[A-Z0-9_]+)=(.*)$/);
    if (m) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
}

const assets = new Set();
const local = (url) => {
  const u = new URL(url);
  return "/uk" + decodeURIComponent(u.pathname);
};
const isAsset = (p) => /^\/wp-(content|includes)\/.*\.(png|jpe?g|webp|gif|svg|avif|mp4|webm|woff2?|ttf|eot|otf|css|js|json|ico)$/i.test(p);

let html = await (await fetch(SRC + "/?LSCWP_CTRL=before_optm", { headers: UA })).text(); // LiteSpeed: the page before optimisation

/* ---------- scripts ---------- */
const DROP_SRC = /contentsquare|hellobar|googletagmanager|topvoitures|hostinger|instant_click|ajax\.googleapis/;
const DROP_INLINE = /gtm\.start|gtag\(|fbq\(|_linkedin|lintrk|hjSettings|openpixel|_hj|dynamic_optimization|litespeed_docref|lazyLoadOptions|litespeed_ui_events|litespeed_vary|contentsquare/;
html = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/g, (tag, attrs, body) => {
  if (/application\/ld\+json|speculationrules|text\/html/.test(attrs)) return /speculationrules/.test(attrs) ? "" : tag;
  const src = (attrs.match(/(?:data-src|\ssrc)=["']([^"']+)["']/) || [])[1];
  if (src ? DROP_SRC.test(src) : DROP_INLINE.test(body)) return "";
  // LiteSpeed holds scripts back until the first interaction: run them normally, in order.
  let a = attrs.replace(/\stype=["']litespeed\/javascript["']/, "").replace(/\sdata-src=/, " src=");
  if (src && /\ssrc=/.test(a) && !/leadconnector/.test(src)) a = a.replace(/\sdata-optimized=["']\d["']/, "");
  return `<script${a}>${body}</script>`;
});
// The theme's handlers wait for LiteSpeed's own "ready" event.
html = html.replace("</body>", `<script>document.dispatchEvent(new Event("DOMContentLiteSpeedLoaded"));</script>\n</body>`);
html = html.replace(/<noscript>[\s\S]*?(googletagmanager|facebook\.com\/tr|px\.ads\.linkedin)[\s\S]*?<\/noscript>/g, "");

/* ---------- lazy images: load them natively ---------- */
html = html.replace(/<(img|iframe)\b[^>]*>/g, (tag) => {
  if (!/\sdata-src=/.test(tag)) return tag;
  let t = tag.replace(/\ssrc=(["'])data:[^"']*\1/, "").replace(/\sdata-src=/, " src=").replace(/\sdata-srcset=/, " srcset=")
    .replace(/\sdata-sizes=/, " sizes=").replace(/\sdata-lazyloaded=(["'])\d\1/, "");
  if (!/\sloading=/.test(t)) t = t.replace(/^<(img|iframe)/, '<$1 loading="lazy"');
  return t;
});
html = html.replace(/\sdata-bg=(["'])([^"']+)\1/g, (_, q, u) => ` style="background-image:url(${u})"`);

/* ---------- links: stay on this site ---------- */
const ROUTES = [
  [/^https:\/\/agents\.clientx\.ai\/use-cases\/?$/, "/cas-d-usage"],
  [/^https:\/\/agents\.clientx\.ai\/agents-ia\/?$/, "/agents-ia"],
  [/^https:\/\/agents\.clientx\.ai\/marketing-plan\/?$/, "/plan-2027"],
];
const PAGES = {
  "/calculer-votre-retour-sur-investissement": "/calculateur-roi",
  "/blog-marketing-digital-performance": "/blog",
  "/nos-innovations": "/innovations",
  "/nos innovations": "/innovations",
  "/nos%20innovations": "/innovations",
  "/12ans": "/",
  // Already dead on clientx.uk (404): send them to the closest page here.
  "/experience-client-ai/ui-ux-creation-site-web": "/contact",
  "/media-performance/medias-offline-dooh": "/publicite-generation-de-leads",
};
const articles = JSON.stringify([...html.matchAll(/href=["']https:\/\/clientx\.uk\/([a-z0-9%-]+)\/["']/g)].map((m) => m[1]));
html = html.replace(/(<a\b[^>]*?\shref=)(["'])([^"']*)\2/g, (all, pre, q, href) => {
  for (const [re, to] of ROUTES) if (re.test(href)) return pre + q + to + q;
  if (!href.startsWith(SRC) && !href.startsWith("/")) return all;
  let p = href.replace(SRC, "") || "/";
  if (/^\/wp-/.test(p)) return all;
  const bare = p.length > 1 ? p.replace(/\/+$/, "") : p;
  if (PAGES[bare]) p = PAGES[bare];
  else if (/^\/category\//.test(p)) p = "/blog";
  else if (href.startsWith(SRC) && articles.includes(`"${bare.slice(1)}"`) && !/^\/(contact|academy|calculateur-roi|12ans)$/.test(bare)) p = "/blog" + bare;
  else p = bare;
  return pre + q + p + q;
});

/* ---------- assets ---------- */
// Root-relative WordPress paths (inline styles).
html = html.replace(/url\((\\?["']?)\/(wp-(?:content|includes)\/[^"')?#]+)/g, (all, q, p) => (assets.add(SRC + "/" + p), "url(" + q + "/uk/" + p));
// …and in attributes (src, srcset, href).
html = html.replace(/(["' ,])\/(wp-(?:content|includes)\/[^"'\s,?#)]+\.(?:png|jpe?g|webp|gif|svg|avif))/g, (all, q, p) => (assets.add(SRC + "/" + p), q + "/uk/" + p));
const grab = (text) => text.replace(/(?:https:)?(\\?\/\\?\/)clientx\.uk((?:\\?\/)wp-(?:content|includes)(?:\\?\/)[^"'\s)<>,?#]+)/g, (all, sl, p) => {
  const clean = p.replace(/\\\//g, "/");
  if (!isAsset(clean)) return all;
  assets.add(SRC + clean);
  const to = local(SRC + clean);
  return p.includes("\\/") ? to.replace(/\//g, "\\/") : to;
});
html = grab(html);
// Home canonical / social URLs point to this site.
const site = (env.NEXT_PUBLIC_SITE_URL || "https://clientx.ai").replace(/\/$/, "");
html = html.replace(/(<link rel=["\x27]canonical["\x27] href=|<meta property=["\x27]og:url["\x27] content=)(["\x27])[^"\x27]*\2/g, `$1"${site}/"`);

// The original still carries its old staging domain in the structured data.
html = html.replace(/slateblue-finch-688409\.hostingersite\.com/g, new URL(site).host);

async function save(url) {
  const file = path.join("public", local(url));
  if (fs.existsSync(file)) return;
  const res = await fetch(url, { headers: UA });
  if (!res.ok) return console.log("skip", res.status, url);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (/\.(css|js)$/i.test(file)) {
    let text = await res.text();
    if (file.endsWith(".css")) {
      // Follow url(...) references (fonts, backgrounds, icons), relative to the stylesheet.
      const refs = [];
      text = text.replace(/url\(\s*(["']?)([^"')]+)\1\s*\)/g, (all, q, ref) => {
        if (ref.startsWith("data:") || ref.startsWith("#")) return all;
        const abs = new URL(ref, url);
        if (abs.hostname !== "clientx.uk") return all;
        refs.push(abs.origin + abs.pathname);
        return `url("${local(abs.href)}${abs.hash}")`;
      });
      for (const r of refs) await save(r);
    }
    fs.writeFileSync(file, grab(text));
  } else fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
}

// Stylesheet and script addresses carry ?ver=…: drop it for the local copies.
html = html.replace(/(\/uk\/wp-[^"'\s]+?\.(?:css|js))\?ver=[^"'\s]*/g, "$1");
for (let n = 0; n !== assets.size; ) {
  n = assets.size;
  for (const u of [...assets]) await save(u);
}

/* ---------- split: styles, sections, scripts ---------- */
/** The element starting at `from`, up to its matching closing tag. */
function element(src, from, tag) {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "g");
  re.lastIndex = from;
  for (let depth = 0, m; (m = re.exec(src)); ) {
    depth += m[1] ? -1 : 1;
    if (!depth) return src.slice(from, re.lastIndex);
  }
  throw new Error("unclosed <" + tag + ">");
}
const at = (needle) => {
  const i = html.indexOf(needle);
  if (i < 0) throw new Error("not found on the original page: " + needle);
  return i;
};
const bodyClass = (html.match(/<body[^>]*class="([^"]*)"/) || [])[1] || "";

// Scripts, in document order. Chat, tracking and the country switch belong to the site layout.
const scripts = [];
for (const [, attrs, code] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
  // Data blocks (JSON, templates, speculation rules) are not programs, and the emoji polyfill is not needed.
  if (/ld\+json|text\/html|application\/json|speculationrules|wp-emoji/.test(attrs) || /wp-emoji|_wpemojiSettings/.test(code)) continue;
  const src = (attrs.match(/\ssrc=["']([^"']+)["']/) || [])[1];
  if (/leadconnector/.test(src || "") || /seo-tools/.test(code)) continue;
  scripts.push(src ? { src } : { code });
}

// Sections: the social side bar and the page content (not the old header, menu pop-up or footer).
let content = element(html, at('<div id="content"'), "div");
const bar = html.match(/<ul class="elements-bar left[\s\S]*?<\/ul>\s*(?=<)/);
if (bar) content = element(html, bar.index, "ul") + content;
content = content.replace(/<script\b[\s\S]*?<\/script>/g, "");
// The theme measures "#page" to stretch full-width rows.
content = '<div id="page" class="site">' + content + "</div>";

// The two offers replace the single "free marketing plan" button.
content = content.replace(/<a\b[^>]*href="\/(?:plan-2027|reserver)"[^>]*class="[^"]*\bbutton\b[\s\S]*?<\/a>/g, (a) => {
  const label = (to) => a.replace(/Votre plan marketing offert/i, to);
  return '<span class="uk-ctas">' + label("Mon Plan 2027").replace(/href="[^"]*"/, 'href="/plan-2027"') +
    label("Mon plan site").replace(/href="[^"]*"/, 'href="https://site.clientx.ai"').replace(/\sid="[^"]*"/, "").replace('class="', 'class="uk-cta-alt ') + "</span>";
});
content = content.replace(/href="\/reserver"/g, 'href="/plan-2027"');

// The hero is this site's own component (src/components/HomeHero.tsx).
{
  const at = content.indexOf('id="hero_section"');
  const i = content.lastIndexOf("<section", at);
  if (at < 0 || i < 0) throw new Error("hero section not found");
  content = content.replace(element(content, i, "section"), "");
}

// The closing call to action is this site's own component (src/components/HomeCta.tsx).
{
  const at = content.indexOf("Co-créons");
  const i = content.lastIndexOf("<div ", content.lastIndexOf("vc_row-fluid clb__dark_section", at));
  if (i < 0 || !content.includes("Co-créons")) throw new Error("closing call to action not found");
  content = content.replace(element(content, i, "div"), "");
}

// Pillar stack: each panel carries its name, shown in the visible half while it is closed (home.css).
content = content.replace(/<div class="horizontal-accordion-item[^"]*"/g, (tag, i) => {
  const next = content.slice(i, content.indexOf("</h3>", i) + 5);
  const title = (next.match(/<h3[^>]*>([\s\S]*?)<\/h3>/) || [])[1]?.replace(/<[^>]+>/g, "").trim() ?? "";
  const label = (next.match(/Pilier\s*\d/i) || [""])[0];
  return `${tag} data-uk-label="${label}" data-uk-title="${title.replace(/"/g, "&quot;")}"`;
});

// Headings that are oversized on phones.
content = content.replace(/<(h2|h3) class="title"(?=[^>]*>\s*(?:Nos Expertises|L’excellence|L&#8217;excellence|Conseils d))/g, '<$1 data-uk-cap class="title"');

// Theme styles, in document order, every selector confined to the .uk-body wrapper.
const fonts = new Set();
let css = "";
for (const [tag, style] of html.replace(/<noscript>[\s\S]*?<\/noscript>/g, "").matchAll(/<link\b[^>]*rel=["']stylesheet["'][^>]*>|<style\b[^>]*>([\s\S]*?)<\/style>/g)) {
  if (style !== undefined) { css += style + "\n"; continue; }
  const href = (tag.match(/href=["']([^"']+)["']/) || [])[1];
  if (href?.startsWith("/uk/")) {
    const file = path.join("public", href);
    if (fs.existsSync(file)) css += fs.readFileSync(file, "utf8").replace(/@charset[^;]+;/g, "") + "\n";
  } else if (href) fonts.add(href.startsWith("//") ? "https:" + href : href);
}
const onBody = new Set(bodyClass.split(/\s+/));
const scope = (sel) => {
  let v = sel.trim().replace(/^(?:html|:root)(?:[.[][^\s>+~]*)?(?=\s+\S)/, "").trim();
  if (/^(html|:root)\b/.test(v)) return v.replace(/^(html|:root)/, ".uk-body");
  if (/^body(?![\w-])/.test(v)) return v.replace(/^body/, ".uk-body");
  const first = v.match(/^(?:\.[\w-]+(?:\\.[\w-]+)*)+/);
  if (first && first[0].replace(/\\/g, "").match(/[^.]+(?:\.\d[^.]*)*/g).every((c) => onBody.has(c))) return ".uk-body" + v;
  return ".uk-body " + v;
};
const tree = postcss.parse(css);
tree.walkAtRules("import", (r) => { const u = r.params.match(/https?:[^"')]+/); if (u) fonts.add(u[0]); r.remove(); });
tree.walkRules((r) => {
  if (r.parent?.type === "atrule" && /keyframes$/i.test(r.parent.name)) return;
  r.selectors = r.selectors.map(scope);
});
// Drop rules for classes that neither the sections nor the theme scripts ever use.
const used = content + bodyClass + scripts.map((x) => x.code ?? (x.src.startsWith("/uk/") && fs.existsSync("public" + x.src) ? fs.readFileSync("public" + x.src, "utf8") : "")).join("\n");
tree.walkRules((r) => {
  if (r.parent?.type === "atrule" && /keyframes$/i.test(r.parent.name)) return;
  const keep = r.selectors.filter((sel) => (sel.replace(/:not\([^)]*\)/g, "").replace(/\[[^\]]*\]/g, "").match(/\.-?[_a-zA-Z][\w-]*/g) || []).every((c) => c === ".uk-body" || used.includes(c.slice(1))));
  if (keep.length) r.selectors = keep; else r.remove();
});
tree.walkAtRules((r) => { if (/^(media|supports)$/.test(r.name) && !r.nodes?.length) r.remove(); });
css = tree.toString();
fs.writeFileSync("public/uk/home.css", css);

const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1];
const description = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
fs.writeFileSync("src/data/uk-home.json", JSON.stringify({ title, description, bodyClass, fonts: [...fonts], html: content, scripts }));
console.log("assets:", assets.size, "| sections:", content.length, "| css:", css.length, "| scripts:", scripts.length);

// English version of the same sections.
await import("./translate-home.mjs");
