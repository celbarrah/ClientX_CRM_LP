"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";

/** "Réserver maintenant", fixed at the bottom while the calendar is out of view. */
export function StickyBook() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const calendar = document.getElementById("calendrier");
    if (!calendar) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { rootMargin: "0px 0px -160px 0px" });
    io.observe(calendar);
    return () => io.disconnect();
  }, []);

  if (!show) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white/90 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
        <p className="text-sm max-sm:hidden"><b className="font-semibold">Votre plan de croissance 2027</b><span className="text-muted"> · 1 h en visio avec un consultant</span></p>
        <Button href="#calendrier" variant="brand" size="lg" className="max-sm:w-full max-sm:justify-between">Réserver maintenant</Button>
      </div>
    </div>
  );
}
