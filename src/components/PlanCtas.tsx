import { Button } from "@/components/ui";
import type { Lang } from "@/lib/lang";

export const PLAN_SITE_URL = "/plan-site";

const T = { fr: ["Réservez votre rendez-vous", "Mon plan site"], en: ["Book your appointment", "My website plan"] } as const;

/** The two offers, shown together wherever the site asks the visitor to act. */
export function PlanCtas({ dark = false, lang = "fr", full = false }: { dark?: boolean; lang?: Lang; full?: boolean }) {
  const [plan, site] = T[lang];
  const wide = full ? "w-full " : "";
  return (
    <>
      <Button href="/rendez-vous" variant={dark ? "brand" : "dark"} size="lg" className={wide}>{plan}</Button>
      <Button href={PLAN_SITE_URL} variant={dark ? "light" : "ghost"} size="lg" className={wide + (dark ? "!bg-white/10 !text-white hover:!bg-white/15" : "")}>{site}</Button>
    </>
  );
}
