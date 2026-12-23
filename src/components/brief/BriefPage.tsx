"use client";

import { useEffect, useState } from "react";
import { captureAttribution, getAttribution } from "@/lib/attribution";
import { BriefForm } from "./brief-form";
import type { BriefInitial } from "./constants";

const pick = (from: Record<string, string>, keys: string[]) => Object.fromEntries(keys.filter((k) => from[k]).map((k) => [k, from[k]]));

/** Prefill and contact matching from the link (?cid=, ?phone=, utm_…). Static page: the address is only known in the browser. */
function fromQuery(search: string): BriefInitial {
  const q = new URLSearchParams(search);
  // A visitor who landed on another page with campaign parameters keeps them (stored for the session).
  const seen = getAttribution();
  const own = [...q.keys()].some((k) => k.startsWith("utm"));
  const get = (...names: string[]) => names.map((n) => q.get(n)).find((v) => v) ?? undefined;
  return {
    name: get("name"),
    firstname: get("firstname", "first_name", "firstName"),
    lastname: get("lastname", "last_name", "lastName"),
    company: get("companyName", "company_name", "company"),
    city: get("city", "ville"),
    email: get("email"),
    phone: get("phone", "tel", "telephone"),
    cid: get("cid"),
    utm_id: get("utm_id", "utmid"),
    utm_adset: get("utm_adset", "utmadset"),
    utm_content: get("utm_content", "utmcontent"),
    utm_campaign: get("utm_campaign", "utmcampaign"),
    utm_medium: get("utm_medium", "utmmedium"),
    utm_term: get("utm_term", "utmterm"),
    utm_source: get("utm_source", "utmsource"),
    ...(own ? {} : pick(seen, ["utm_id", "utm_adset", "utm_content", "utm_campaign", "utm_medium", "utm_term", "utm_source"])),
    gclid: get("gclid") ?? seen.gclid,
    fbclid: get("fbclid") ?? seen.fbclid,
  };
}

export function BriefPage() {
  const [initial, setInitial] = useState<BriefInitial | null>(null);
  useEffect(() => {
    captureAttribution();
    setInitial(fromQuery(window.location.search));
  }, []);
  // The key remounts the form once the link has been read: its fields take their first value on mount.
  return <BriefForm key={initial ? "ready" : "first"} initial={initial ?? {}} />;
}
