import type { Metadata } from "next";
import { UK_HOME, UkHome } from "@/components/UkHome";

export const metadata: Metadata = {
  title: UK_HOME.fr.title,
  description: UK_HOME.fr.description,
  alternates: { canonical: "/", languages: { fr: "/", en: "/en" } },
};

export default function Home() {
  return <UkHome lang="fr" />;
}
