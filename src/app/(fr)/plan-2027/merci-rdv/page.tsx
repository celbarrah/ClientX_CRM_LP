import type { Metadata } from "next";
import { BookingThanks, FxHeader } from "@/components/funnel/FunnelParts";

export const metadata: Metadata = { title: "Rendez-vous confirmé | ClientX" };
export default function Page() { return <><FxHeader funnel="pay" /><BookingThanks funnel="pay" /></>; }
