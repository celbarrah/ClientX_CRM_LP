import type { Metadata } from "next";
import { FxHeader, OrderPage } from "@/components/funnel/FunnelParts";

export const metadata: Metadata = { title: "Plan de croissance 2027 | ClientX" };
export default function Page() {
  return (
    <>
      <FxHeader funnel="pay"><span className="small">Paiement sécurisé par <span className="pz"><img src="/fx/img/payzone.svg" alt="Payzone" /></span></span></FxHeader>
      <OrderPage />
    </>
  );
}
