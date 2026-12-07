# Merge plan (branch `merge-sites`)

Goal: one Next.js site (this repo) = existing FR/EN site + clientx.uk content + ClientX_Agents use cases + both funnels.

## Hosting note
The repo supports two hosts: Node/Netlify (Next route handlers in `src/app/api/*`) and Cloudflare Pages static export
(`functions/api/*.ts`, selected by `CF_PAGES`/`STATIC_EXPORT`). New server logic follows the same pattern:
shared handler in `src/lib/`, a route handler for Node/Netlify and a Pages Function for the static export.

## Routes
| Route | Source | Notes |
|---|---|---|
| `/`, `/partenaires`, `/merci*`, legal, `/en/*` | existing | unchanged |
| `/reserver` , `/reserver/rdv`, `/reserver/merci` | clientx-plan-rdv | appointment funnel (noindex) |
| `/plan-2027`, `/plan-2027/commander`, `/plan-2027/brief`, `/plan-2027/rdv`, `/plan-2027/merci`, `/plan-2027/merci-rdv` | clientx-plan-2027 | payment funnel (noindex) |
| `/api/notify` | both `functions/api/notify.js` | Google Chat only, secret server side |
| `/services`, `/<category>/<service>` (22 services, same slugs as clientx.uk) | clientx.uk | scraped through the public WP REST API |
| `/blog`, `/blog/<slug>` | clientx.uk posts | all published posts |
| `/secteurs/<x>`, `/innovations`, `/academy`, `/contact`, `/carrieres`, `/cgv` ... | clientx.uk pages | |
| `/cas-d-usage` | ClientX_Agents `use-cases-data.ts` | use cases come from here, not clientx.uk |

## Excluded
- clientx.uk "Votre plan marketing" (agents.clientx.ai/marketing-plan) and the "use cases" link (agents.clientx.ai/use-cases)
- clientx.uk `/used-case/*` client case pages (treated as the "use cases" page), thank-you pages, old English menu duplicates, WordPress homepage

## Status (end of this pass)
Done: both funnels, /api/notify (route handler + Pages Function), services (19), blog (291 posts, 25 index pages), sectors (6),
use cases (8 sectors, 17 cases), innovations, academy, CGV, contact, sitemap (scripts/gen-sitemap.mjs, run by `npm run build`).
Not done / to review: clientx.uk pages left out on purpose or for lack of time: /calculateur-roi (only a booking embed), /livre (white paper),
/rejoignez-nous, /terms-conditions, /privacy-policy (the site already has its own), /used-case/* (client case pages, treated as "use cases"),
/iads, /12ans, /prompts-ia, /tunnel-de-vente, /presentation-*, blog images. English versions of the new pages do not exist (French only).
Server: set GOOGLE_CHAT_WEBHOOK_URL in the host environment (the old appointment function had a Chat URL hard-coded; it was NOT copied).
CRM: the brief link sent by the CRM and the payment link's return URL still point to the old pages; update to /plan-2027/brief and /plan-2027/merci.
