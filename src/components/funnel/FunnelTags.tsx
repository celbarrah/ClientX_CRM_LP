import Script from "next/script";

// The landing funnels always run the ClientX funnel Tag Manager container (GTM-WGJ3SDLL), on every funnel page including the thank-you pages,
// exactly as the former static pages did: Meta, Google Ads and LinkedIn are configured inside that container.
// components/Analytics.tsx switches the site container and the site Meta pixels off on these routes.
const FUNNEL_GTM = "GTM-WGJ3SDLL";

export function FunnelTags() {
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
