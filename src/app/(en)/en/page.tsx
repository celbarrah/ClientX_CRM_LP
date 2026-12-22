import type { Metadata } from "next";
import { UK_HOME, UkHome } from "@/components/UkHome";

export const metadata: Metadata = {
  title: UK_HOME.en.title,
  description: UK_HOME.en.description,
  alternates: { canonical: "/en", languages: { fr: "/", en: "/en" } },
};

export default function Home() {
  return <UkHome lang="en" />;
}
