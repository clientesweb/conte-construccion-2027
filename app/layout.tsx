import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Archivo } from 'next/font/google'
import { ModelTransitionCurtain } from '@/components/model-transition-curtain'
import { MarketingTags } from '@/components/marketing-tags'
import { Preloader } from '@/components/preloader'
import { SITE } from '@/lib/site'
import { HOME_CONTENT, getModelById } from '@/lib/models'
import './globals.css'

const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap',
})

const pageTitle = 'Viviendas modernas en Córdoba y Argentina | CONTE Construcción'
const pageDescription =
  'Conocé las viviendas modernas y minimalistas de CONTE Construcción. Diseños con paneles preensamblados, aislación termoacústica y terminaciones personalizables, con proyectos en Córdoba y distintos puntos de Argentina.'
const socialImage = getModelById(HOME_CONTENT.socialImageModelId).image

const companySchema = {
  '@context': 'https://schema.org',
  '@type': 'HomeAndConstructionBusiness',
  name: SITE.name,
  url: SITE.url,
  logo: `${SITE.url}/icon-512.png`,
  image: `${SITE.url}${socialImage}`,
  description: pageDescription,
  telephone: SITE.phone,
  email: SITE.email,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Av. Monseñor P. Cabrera 3068 (B° Alto San Martín)',
    addressLocality: 'Córdoba',
    addressRegion: 'Córdoba',
    addressCountry: 'AR',
  },
  sameAs: [SITE.instagram],
  areaServed: [
    { '@type': 'City', name: 'Córdoba' },
    { '@type': 'Country', name: 'Argentina' },
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: SITE.phone,
    email: SITE.email,
    contactType: 'sales',
    availableLanguage: 'Spanish',
    url: `${SITE.url}/contacto`,
  },
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: pageTitle,
    template: '%s | CONTE Construcción',
  },
  description: pageDescription,
  applicationName: 'CONTE Construcción',
  keywords: [
    'viviendas modernas en Córdoba',
    'casas prefabricadas en Córdoba',
    'viviendas industrializadas en Argentina',
    'casas minimalistas en Argentina',
    'construcción en seco',
    'paneles preensamblados',
    'Viviendas Tu Casa',
    'CONTE Construcción',
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  publisher: SITE.name,
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    locale: 'es_AR',
    type: 'website',
    url: SITE.url,
    siteName: SITE.name,
    images: [
      {
        url: socialImage,
        width: 1280,
        height: 800,
        alt: 'Vivienda moderna modelo Modena de CONTE Construcción',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: pageDescription,
    images: [socialImage],
  },
}

export const viewport: Viewport = {
  themeColor: '#fc5801',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

const motionScript = `(function(d,w){var h=d.documentElement;var r=w.matchMedia('(prefers-reduced-motion: reduce)').matches;if(!r){h.classList.add('motion')}var s=false;try{s=w.sessionStorage.getItem('conte:preloaded')==='1'}catch(e){}var f=w.location.search.indexOf('preload')>-1;if(!r&&(!s||f)){h.classList.add('preloading');setTimeout(function(){if(h.classList.contains('preloading')){h.classList.add('preload-reveal');h.classList.remove('preloading');w.dispatchEvent(new Event('conte:preloader-reveal'));w.dispatchEvent(new Event('conte:preloader-complete'))}},5500)}})(document,window)`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="es-AR"
      className={`${archivo.variable} bg-background`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(companySchema).replace(/</g, '\\u003c'),
          }}
        />
      </head>
      <body>
        <Preloader />
        <ModelTransitionCurtain />
        {children}
        <MarketingTags />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
