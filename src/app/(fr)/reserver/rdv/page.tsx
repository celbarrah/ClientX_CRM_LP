import type { Metadata } from "next";
import { CalendarPage, FxHeader } from "@/components/funnel/FunnelParts";

export const metadata: Metadata = { title: "Choisissez votre créneau | ClientX" };
export default function Page() { return <><FxHeader funnel="rdv" /><CalendarPage funnel="rdv" /></>; }
