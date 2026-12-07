import Script from "next/script";

// The landing funnels always run the ClientX Tag Manager container (GTM-WGJ3SDLL), as the former static pages did.
// When the site already loads a GTM container through NEXT_PUBLIC_GOOGLE_TAG_ID (components/Analytics.tsx), nothing is added here.
const SITE_TAG = (process.env.NEXT_PUBLIC_GOOGLE_TAG_ID ?? "").trim();
const FUNNEL_GTM = "GTM-WGJ3SDLL";

export function FunnelTags() {
  if (SITE_TAG.startsWith("GTM-")) return null;
  return (
    <>
      <Script id="funnel-gtm" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${FUNNEL_GTM}');`}
      </Script>
      <noscript>
        <iframe src={`https://www.googletagmanager.com/ns.html?id=${FUNNEL_GTM}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} />
      </noscript>
    </>
  );
}
