"use client";

import { useEffect, useState } from "react";
import { captureAttribution, getAttribution } from "@/lib/attribution";
import { cn } from "@/lib/utils";

/** CRM widgets read campaign parameters from their own address: the visitor's UTMs and click ids are passed on. */
function withCampaign(src: string) {
  if (!src.startsWith("https://link.clientx.ai/")) return src;
  captureAttribution();
  const url = new URL(src);
  for (const [k, v] of Object.entries(getAttribution())) if (k.startsWith("utm_") || k.endsWith("clid")) url.searchParams.set(k, v);
  return url.toString();
}

/** Third-party widgets used by the original clientx.uk pages (booking calendar, ROI calculator). */
export function Embed({ src, title, height = 900, className }: { src: string; title: string; height?: number; className?: string }) {
  // Set in the browser only: the widget loads once, with the campaign already in its address.
  const [url, setUrl] = useState<string>();
  useEffect(() => setUrl(withCampaign(src)), [src]);
  return (
    <div className={cn("overflow-hidden rounded-[1.75rem] border border-line bg-white p-1.5 shadow-card", className)}>
      <iframe src={url} title={title} loading="lazy" allow="payment" className="w-full rounded-[1.4rem] border-0" style={{ height }} />
    </div>
  );
}
