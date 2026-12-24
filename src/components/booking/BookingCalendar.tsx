"use client";

import { useEffect, useState } from "react";
import { getAttribution } from "@/lib/attribution";
import { calendarParams, captureContact, captureFunnelAttribution, store, type Contact } from "@/lib/funnel";
import { BOOKING_PATH, CALENDAR } from "./shared";

/** The CRM calendar, with the visitor's details and campaign parameters; goes to our own thank-you page once booked. */
export function BookingCalendar() {
  const [frame, setFrame] = useState<{ src: string; id: string }>();

  useEffect(() => {
    // This is an ad landing page: store the parameters of this visit before reading them.
    captureFunnelAttribution();
    captureContact("rdv");
    const q = calendarParams(store.get<Contact>("contact") || {});
    const seen = { ...getAttribution(), ...(store.get<Record<string, string>>("utm") || {}) };
    for (const [k, v] of Object.entries(seen)) if (v && (k.startsWith("utm_") || k.endsWith("clid"))) q.set(k, v);
    // Also in this page's own address: the CRM embed script (form_embed.js) copies the page's query string into the calendar.
    const own = new URLSearchParams(location.search);
    q.forEach((v, k) => { if (!own.has(k)) own.set(k, v); });
    if (own.toString()) history.replaceState(null, "", location.pathname + "?" + own.toString() + location.hash);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    const query = q.toString();
    setFrame({ src: CALENDAR + (query ? "?" + query : ""), id: CALENDAR.split("/").pop()! + "_" + Date.now() });
    const script = document.createElement("script");
    script.src = new URL(CALENDAR).origin + "/js/form_embed.js";
    document.body.appendChild(script);
    return () => script.remove();
  }, []);

  useEffect(() => {
    let done = false;
    const onMessage = (e: MessageEvent) => {
      try {
        const data = typeof e.data === "string" ? e.data : JSON.stringify(e.data);
        if (!done && /booking-complete/i.test(data)) {
          done = true;
          location.href = BOOKING_PATH + "/merci";
        }
      } catch {}
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, []);

  return frame ? (
    <iframe src={frame.src} id={frame.id} title="Calendrier de réservation ClientX" scrolling="no" className="block min-h-[760px] w-full border-0" />
  ) : (
    <div className="grid min-h-[760px] place-items-center text-muted">Chargement du calendrier…</div>
  );
}
