import type { Metadata } from "next";
import { FxHeader, PaymentThanks } from "@/components/funnel/FunnelParts";

export const metadata: Metadata = { title: "Paiement confirmé | ClientX" };
export default function Page() { return <><FxHeader funnel="pay" /><PaymentThanks /></>; }
