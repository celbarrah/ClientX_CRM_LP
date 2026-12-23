import Script from "next/script";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import "./brief.css";

// The brief keeps its own Tag Manager container (events step1…step6), as on site.clientx.ai.
const GTM = "GTM-PRBW7BMZ";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Script id="gtm-brief" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');`}
      </Script>
      <Header home={false} lang="fr" />
      {children}
      <Footer lang="fr" />
    </>
  );
}
