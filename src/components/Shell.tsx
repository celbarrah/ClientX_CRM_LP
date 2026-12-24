import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { ChatWidget } from "@/components/ChatWidget";
import { copy, type Lang } from "@/lib/i18n";
import "@/app/globals.css";

// <html> and <body> shared by the French and English root layouts (app/(fr) and app/(en)).

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap", preload: false });
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://clientx.ai";

const GTM_ID = "GTM-M7BQ7HH2";
// The "gtm.js" start event is what makes the container's page view triggers fire.
const GTM_START = `window.dataLayer=window.dataLayer||[];dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`;

export function siteMetadata(lang: Lang): Metadata {
  const m = copy(lang).UI.meta;
  return {
    metadataBase: new URL(siteUrl),
    title: m.title,
    description: m.description,
    openGraph: { title: m.ogTitle, description: m.ogDescription, locale: m.locale, type: "website" },
    icons: { icon: "/favicon.png" },
  };
}

export function Shell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <html lang={lang} data-scroll-behavior="smooth" className={`${geist.variable} ${geistMono.variable} ${instrument.variable}`}>
      <head>
        {/* The only tracking tag of the site: everything else is configured inside this Tag Manager container. */}
        <script async src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
        <script dangerouslySetInnerHTML={{ __html: GTM_START }} />
      </head>
      <body>
        {children}
        <Analytics />
        <ChatWidget />
      </body>
    </html>
  );
}
