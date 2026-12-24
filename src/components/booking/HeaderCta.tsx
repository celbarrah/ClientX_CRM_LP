"use client";

import { usePathname } from "next/navigation";
import { Button } from "@/components/ui";
import { BOOKING_PATH } from "./shared";

/** Not on the thank-you page: the appointment is already booked there. */
export function HeaderCta() {
  if (usePathname()?.endsWith("/merci")) return null;
  return <Button href={BOOKING_PATH + "#calendrier"} className="whitespace-nowrap max-sm:pl-4 max-sm:text-[13px]">Réserver</Button>;
}
