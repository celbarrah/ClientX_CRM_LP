import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATEGORIES, SITE_URL } from "@/lib/site-content";
import { SitePage, jsonLd } from "@/components/site/Page";
import { ServiceLayout } from "@/components/site/ServicePage";
import { clonePage } from "@/lib/clone";

export const dynamicParams = false;
export const generateStaticParams = () => CATEGORIES.flatMap((c) => c.services.map((s) => ({ category: c.slug, service: s.slug })));

type P = { params: Promise<{ category: string; service: string }> };
const find = async (params: P["params"]) => {
  const { category, service } = await params;
  const c = CATEGORIES.find((x) => x.slug === category);
  const s = c?.services.find((x) => x.slug === service);
  return c && s ? { c, s } : null;
};

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const f = await find(params);
  if (!f) return {};
  return {
    title: `${f.s.title} | ${f.c.title} | ClientX`,
    description: f.s.lead || f.c.blurb,
    alternates: { canonical: `/${f.c.slug}/${f.s.slug}` },
    openGraph: { title: f.s.title, description: f.s.lead, type: "website" },
  };
}

export default async function ServicePage({ params }: P) {
  const f = await find(params);
  if (!f) notFound();
  const { c, s } = f;
  return (
    <SitePage>
      {jsonLd({
        "@context": "https://schema.org", "@type": "Service", name: s.title, description: s.lead, provider: { "@type": "Organization", name: "ClientX", url: SITE_URL },
        url: `${SITE_URL}/${c.slug}/${s.slug}`,
      })}
      <ServiceLayout cat={c} service={s} index={c.services.indexOf(s)} sections={clonePage(`${c.slug}/${s.slug}`) ?? []} />
    </SitePage>
  );
}
