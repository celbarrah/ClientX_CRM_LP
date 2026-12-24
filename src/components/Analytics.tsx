"use client";

import { useEffect } from "react";
import { captureAttribution } from "@/lib/attribution";
import { captureFunnelAttribution } from "@/lib/funnel";

/**
 * Captures UTMs on every page. The only tag of the site is the Tag Manager container in the <head> (Shell.tsx):
 * pixels and conversion tags are configured inside it, from the dataLayer events below.
 */
export function Analytics() {
  useEffect(() => {
    captureAttribution();
    captureFunnelAttribution(); // same campaign parameters, kept for the landing funnels (brief webhook payload)
  }, []);
  return null;
}

function pushDataLayer(data: Record<string, unknown>) {
  const w = window as Window & { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push(data);
}

/**
 * Fired each time a visitor completes a step of the demo form.
 * No personal data is sent, only the step and the funnel position.
 */
export function trackFormStep(step: number, stepName: string, totalSteps = 2) {
  pushDataLayer({ event: "form_step_complete", form_name: "demo", form_step: step, form_step_name: stepName, form_total_steps: totalSteps });
}

/**
 * Fired right after the form is accepted by the server, before the redirect to the thank-you page.
 * No personal data: sector, team size and market only.
 */
export function trackFormSubmit(data: { sector?: string; teamSize?: string; market?: string }) {
  const maroc = data.market === "MA";
  // One event per market: form_submitted_maroc / form_submitted_global.
  pushDataLayer({ event: maroc ? "form_submitted_maroc" : "form_submitted_global", form_name: "demo", lead_sector: data.sector, lead_team_size: data.teamSize, lead_market: maroc ? "MA" : "global" });
}

/** Partner Program application sent (the page then opens the partner thank-you page). */
export function trackPartnerSubmit(data: { plan?: string }) {
  pushDataLayer({ event: "form_submitted_partner", form_name: "partner", partner_plan: data.plan });
}

/** Partner conversion, fired once on the partner thank-you page after a real submission. */
export function trackPartnerLead(data: { plan?: string }) {
  pushDataLayer({ event: "generate_lead", form_name: "partner", partner_plan: data.plan });
}

/** Conversion event, fired on the thank-you page after a real submission. */
export function trackLead(data: { sector?: string; teamSize?: string; market?: string }) {
  pushDataLayer({ event: "generate_lead", lead_sector: data.sector, lead_team_size: data.teamSize, lead_market: data.market });
}
