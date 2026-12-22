"use client";

import { useEffect } from "react";

/** Runs the clientx.uk theme scripts one after the other (order matters: jQuery first), then replays the page events they wait for. */
export function UkScripts({ scripts }: { scripts: { src?: string; code?: string }[] }) {
  useEffect(() => {
    const w = window as typeof window & { __ukStarted?: boolean };
    if (w.__ukStarted) return;
    w.__ukStarted = true;
    (async () => {
      for (const s of scripts) {
        const el = document.createElement("script");
        if (s.src) {
          el.src = s.src;
          el.async = false;
          await new Promise<void>((done) => {
            el.onload = el.onerror = () => done();
            document.body.appendChild(el);
          });
        } else {
          el.text = s.code ?? "";
          document.body.appendChild(el);
        }
      }
      for (const name of ["DOMContentLoaded", "DOMContentLiteSpeedLoaded"]) document.dispatchEvent(new Event(name));
      window.dispatchEvent(new Event("load"));
      window.dispatchEvent(new Event("resize"));
    })();
  }, [scripts]);
  return null;
}
