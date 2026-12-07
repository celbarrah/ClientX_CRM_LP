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
