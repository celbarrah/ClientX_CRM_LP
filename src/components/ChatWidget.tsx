"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { detectCountry } from "@/lib/geo";

/* LeadConnector chat bubble, chosen by visitor location (IP, see lib/geo): a dedicated widget for Morocco,
   the global one everywhere else. IDs come from the environment. */
const clean = (v?: string) => v?.trim().replace(/[^A-Za-z0-9]/g, "") || undefined;
const WIDGET_GLOBAL = clean(process.env.NEXT_PUBLIC_CHAT_WIDGET_ID);
const WIDGET_MA = clean(process.env.NEXT_PUBLIC_CHAT_WIDGET_ID_MA);

const LOADER = "https://widgets.leadconnectorhq.com/loader.js";
const RESOURCES = "https://widgets.leadconnectorhq.com/chat-widget/loader.js";
const SCRIPT_ID = "cx-global-chat-widget";

export const CHAT_ENABLED = Boolean(WIDGET_GLOBAL || WIDGET_MA);

export function ChatWidget() {
  const pathname = usePathname();
  // The agents page runs its own chat/voice simulators from the same LeadConnector loader: the site bubble stays off there,
  // otherwise the loader starts once with the wrong widget and the demos never open.
  // Also off on the website brief (/plan-site): on phones the bubble covered the form fields.
  const demoPage = /^\/(agents-ia|plan-site|rendez-vous)/.test(pathname ?? "");
  useEffect(() => {
    if (!CHAT_ENABLED || demoPage || document.getElementById(SCRIPT_ID)) return;

    const load = async () => {
      // Same IP-based country as the pricing: Morocco gets its own widget.
      const country = await detectCountry();
      const widgetId = (country === "MA" && WIDGET_MA) || WIDGET_GLOBAL || WIDGET_MA;
      if (!widgetId || document.getElementById(SCRIPT_ID)) return;
      const s = document.createElement("script");
      s.id = SCRIPT_ID;
      s.src = LOADER;
      s.async = true;
      s.setAttribute("data-resources-url", RESOURCES);
      s.setAttribute("data-widget-id", widgetId);
      document.body.appendChild(s);
    };

    // Load after the page is interactive (first interaction or a few seconds),
    // so the widget never competes with the hero and the form.
    const events = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    const trigger = () => {
      events.forEach((e) => window.removeEventListener(e, trigger));
      clearTimeout(timer);
      load();
    };
    const timer = setTimeout(trigger, 3500);
    events.forEach((e) => window.addEventListener(e, trigger, { once: true, passive: true }));
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, trigger));
    };
  }, [demoPage]);

  return null;
}
