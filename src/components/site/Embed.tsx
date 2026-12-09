import { cn } from "@/lib/utils";

/** Third-party widgets used by the original clientx.uk pages (booking calendar, ROI calculator). */
export function Embed({ src, title, height = 900, className }: { src: string; title: string; height?: number; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[1.75rem] border border-line bg-white p-1.5 shadow-card", className)}>
      <iframe src={src} title={title} loading="lazy" allow="payment" className="w-full rounded-[1.4rem] border-0" style={{ height }} />
    </div>
  );
}
export const BOOKING = { contact: "https://link.clientx.ai/widget/booking/qx88HgXyGDFEor3k2HQr", audit: "https://link.clientx.ai/widget/booking/r771ZoLBgauLwSRKPTPt" };
export const ROI_CALC = "https://embed.calculoid.com/?calcId=109165&apiKey=3d4b3d2665a116228fbf8&showTitle=true&showDescription=true";
