// Snapshot of the clientx.uk home page -> public/index.html + public/uk/ (styles, scripts, images, fonts).
// The page keeps its own markup, CSS and theme scripts, so it looks and behaves like the original.
// Run by hand when the original changes: node scripts/clone-home.mjs  (then commit the result).
import fs from "node:fs";
import path from "node:path";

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

/* ---------- this site's own tracking (same IDs as the other pages) ---------- */
const gtm = env.NEXT_PUBLIC_GOOGLE_TAG_ID;
const pixels = (env.NEXT_PUBLIC_META_PIXEL_ID || "").split(",").map((s) => s.trim()).filter(Boolean);
let head = "";
if (gtm?.startsWith("GTM-")) head += `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');</script>`;
if (pixels.length) head += `<script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');${pixels.map((p) => `fbq('init','${p}');`).join("")}fbq('track','PageView');</script>`;
html = html.replace("</head>", head + "\n</head>");

/* ---------- links: stay on this site ---------- */
const ROUTES = [
  [/^https:\/\/agents\.clientx\.ai\/use-cases\/?$/, "/cas-d-usage"],
  [/^https:\/\/agents\.clientx\.ai\/agents-ia\/?$/, "/agents-ia"],
  [/^https:\/\/agents\.clientx\.ai\/marketing-plan\/?$/, "/reserver"],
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
fs.writeFileSync("public/index.html", html);
console.log("assets:", assets.size, "| html:", html.length);
