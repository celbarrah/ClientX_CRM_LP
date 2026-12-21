"use client";
import { useEffect, useState } from "react";

/** Thin brand-green bar at the top of the window that fills as the article is read. */
export function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const el = document.getElementById("article-body");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      setP(Math.min(1, Math.max(0, (-r.top + window.innerHeight * 0.3) / Math.max(total, 1))));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  return <div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent"><div className="h-full origin-left bg-brand" style={{ transform: `scaleX(${p})` }} /></div>;
}
