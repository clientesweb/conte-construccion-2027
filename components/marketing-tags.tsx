'use client'

import Script from 'next/script'

const enabled = process.env.NEXT_PUBLIC_ENABLE_MARKETING_TAGS === 'true'
const gtmId = process.env.NEXT_PUBLIC_GTM_ID
const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID
const validGtmId = gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId) ? gtmId : undefined
const validMetaPixelId = metaPixelId && /^\d+$/.test(metaPixelId) ? metaPixelId : undefined

export function MarketingTags() {
  if (!enabled || (!validGtmId && !validMetaPixelId)) return null

  return (
    <>
      {validGtmId && (
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${validGtmId}');`}
        </Script>
      )}
      {validMetaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}
(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${validMetaPixelId}');fbq('track','PageView');`}
        </Script>
      )}
    </>
  )
}
