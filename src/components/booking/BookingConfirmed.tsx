"use client";

import { useEffect, useState } from "react";
import { store, track, type Contact } from "@/lib/funnel";

/** First name in the title, and the "schedule" event counted once per browser. */
export function BookingConfirmed() {
  const [first, setFirst] = useState("");

  useEffect(() => {
    // The calendar can redirect inside its own frame: show the page full size instead.
    if (self !== top) {
      try { top!.location.replace(location.href); return; } catch {}
    }
    const name = (new URLSearchParams(location.search).get("first_name") || (store.get<Contact>("contact")?.name || "").split(" ")[0] || "").trim();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (name && !name.includes("{{")) setFirst(name);
    if (!store.get("rendezvous_tracked")) {
      store.set("rendezvous_tracked", true);
      track("booking");
    }
  }, []);

  return <>{first ? `Merci ${first}, votre` : "Merci, votre"} rendez-vous est </>;
}
