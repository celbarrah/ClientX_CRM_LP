"use client";

import { useEffect } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { captureAttribution } from "@/lib/attribution";
import { captureFunnelAttribution } from "@/lib/funnel";

// IDs are injected into inline scripts, so only allow their expected characters.
const clean = (v?: string) => v?.trim().replace(/[^A-Za-z0-9-]/g, "") || undefined;
const GOOGLE_TAG_ID = clean(process.env.NEXT_PUBLIC_GOOGLE_TAG_ID);
// One or more Meta pixels, comma-separated ("1250950373673981,1101284526029680"): all get the same events.
const META_PIXEL_IDS = (process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "").split(",").map(clean).filter((id): id is string => !!id);
const META_PIXEL_ID = META_PIXEL_IDS.length > 0;
const isGTM = GOOGLE_TAG_ID?.startsWith("GTM-");

/**
 * Loads Google Tag Manager (GTM-…) or the Google tag (G-… / AW-…) and the Meta Pixel,
 * only when their IDs are set in the environment. Also captures UTMs on every page.
 */
export function Analytics() {
  // The two landing funnels run their own Tag Manager container (GTM-WGJ3SDLL, see FunnelTags): the site container and
  // the site Meta pixels stay off there, as on the former static pages, so no event is counted twice.
  const funnel = /^\/(reserver|plan-2027|plan-site|rendez-vous)(\/|$)/.test(usePathname() ?? "");
  useEffect(() => {
    captureAttribution();
    captureFunnelAttribution(); // same campaign parameters, kept for the landing funnels (brief webhook payload)
  }, []);

  return (
    <>
      {!funnel && GOOGLE_TAG_ID && isGTM && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GOOGLE_TAG_ID}');`}
        </Script>
      )}

      {!funnel && GOOGLE_TAG_ID && !isGTM && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_TAG_ID}`} strategy="afterInteractive" />
          <Script id="gtag" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GOOGLE_TAG_ID}');`}
          </Script>
        </>
      )}

      {!funnel && META_PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');${META_PIXEL_IDS.map((id) => `fbq('init','${id}');`).join("")}fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}

/** GTM <noscript> fallback, rendered right after <body>. */
export function GtmNoScript() {
  if (!GOOGLE_TAG_ID || !isGTM) return null;
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GOOGLE_TAG_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
      />
    </noscript>
  );
}

type Win = Window & {
  dataLayer?: unknown[];
  fbq?: (...args: unknown[]) => void;
  gtag?: (...args: unknown[]) => void;
};

/** Pixel scripts load after hydration: wait for them rather than dropping the event. */
function whenTagsReady(fire: (w: Win) => void) {
  const w = window as Win;
  let tries = 0;
  const attempt = () => {
    const metaReady = !META_PIXEL_ID || w.fbq;
    const gtagReady = !GOOGLE_TAG_ID || isGTM || w.gtag;
    if ((!metaReady || !gtagReady) && tries++ < 25) return void setTimeout(attempt, 200);
    fire(w);
  };
  attempt();
}

/**
 * Meta events are sent from this code only when this code loaded the pixels (NEXT_PUBLIC_META_PIXEL_ID).
 * Then the Meta tags in GTM must stay paused, or every event counts twice.
 * Without it, GTM owns the Meta events (it listens to the dataLayer events below).
 * One fbq('track', …) call reaches every initialised pixel.
 */
const sitePixel = (w: Win) => (META_PIXEL_ID ? w.fbq : undefined);

function pushDataLayer(data: Record<string, unknown>) {
  const w = window as Win;
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push(data);
}

/**
 * Fired each time a visitor completes a step of the demo form.
 * No personal data is sent, only the step and the funnel position.
 */
export function trackFormStep(step: number, stepName: string, totalSteps = 2) {
  const params = { form_name: "demo", form_step: step, form_step_name: stepName, form_total_steps: totalSteps };
  pushDataLayer({ event: "form_step_complete", ...params });
  whenTagsReady((w) => {
    sitePixel(w)?.("trackCustom", "FormStepComplete", params);
    if (!isGTM) w.gtag?.("event", "form_step_complete", params);
  });
}

/**
 * Fired right after the form is accepted by the server, before the redirect to the thank-you page.
 * No personal data: sector, team size and market only.
 */
export function trackFormSubmit(data: { sector?: string; teamSize?: string; market?: string }) {
  const maroc = data.market === "MA";
  // One event per market: form_submitted_maroc / form_submitted_global (Meta: FormSubmittedMaroc / FormSubmittedGlobal).
  const name = maroc ? "form_submitted_maroc" : "form_submitted_global";
  const metaName = maroc ? "FormSubmittedMaroc" : "FormSubmittedGlobal";
  const params = { form_name: "demo", lead_sector: data.sector, lead_team_size: data.teamSize, lead_market: maroc ? "MA" : "global" };
  pushDataLayer({ event: name, ...params });
  whenTagsReady((w) => {
    sitePixel(w)?.("trackCustom", metaName, params);
    if (!isGTM) w.gtag?.("event", name, params);
  });
}

/** Partner Program application sent (the page then opens the partner thank-you page). */
export function trackPartnerSubmit(data: { plan?: string }) {
  const params = { form_name: "partner", partner_plan: data.plan };
  pushDataLayer({ event: "form_submitted_partner", ...params });
  whenTagsReady((w) => {
    sitePixel(w)?.("trackCustom", "FormSubmittedPartner", params);
    if (!isGTM) w.gtag?.("event", "form_submitted_partner", params);
  });
}

/** Partner conversion, fired once on the partner thank-you page after a real submission. */
export function trackPartnerLead(data: { plan?: string }) {
  pushDataLayer({ event: "generate_lead", form_name: "partner", partner_plan: data.plan });
  whenTagsReady((w) => {
    sitePixel(w)?.("track", "Lead", { content_category: "partner" });
    if (!isGTM) w.gtag?.("event", "generate_lead", { form_name: "partner" });
  });
}

/** Conversion event, fired on the thank-you page after a real submission. */
export function trackLead(data: { sector?: string; teamSize?: string; market?: string }) {
  pushDataLayer({ event: "generate_lead", lead_sector: data.sector, lead_team_size: data.teamSize, lead_market: data.market });
  whenTagsReady((w) => {
    sitePixel(w)?.("track", "Lead", { content_category: data.sector });
    if (!isGTM) w.gtag?.("event", "generate_lead", { lead_sector: data.sector });
  });
}
