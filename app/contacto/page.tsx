import type { Metadata } from 'next'
import { ArrowUpRight, Camera, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { ContactInquiryForm } from '@/components/contact-inquiry-form'
import { SelectionProvider } from '@/components/selection-provider'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { SITE } from '@/lib/site'
import { HOME_CONTENT, getModelById } from '@/lib/models'

const description =
  'Teléfono, email, dirección, Instagram y WhatsApp de CONTE Construcción en Córdoba, Argentina.'
const socialImage = getModelById(HOME_CONTENT.socialImageModelId).image

export const metadata: Metadata = {
  title: 'Contacto',
  description,
  alternates: {
    canonical: '/contacto',
  },
  openGraph: {
    title: `Contacto | ${SITE.name}`,
    description,
    url: `${SITE.url}/contacto`,
    siteName: SITE.name,
    locale: 'es_AR',
    type: 'website',
    images: [
      {
        url: socialImage,
        alt: `Vivienda de ${SITE.name}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Contacto | ${SITE.name}`,
    description,
    images: [socialImage],
  },
}

const contactDetails = [
  {
    label: 'Teléfono',
    value: SITE.phoneDisplay,
    href: `tel:${SITE.phone}`,
    icon: Phone,
  },
  {
    label: 'Email',
    value: SITE.email,
    href: `mailto:${SITE.email}`,
    icon: Mail,
  },
  {
    label: 'Dirección',
    value: SITE.address,
    icon: MapPin,
  },
  {
    label: 'Instagram',
    value: SITE.instagramDisplay,
    href: SITE.instagram,
    external: true,
    icon: Camera,
  },
  {
    label: 'WhatsApp',
    value: '351 666 9950',
    href: `https://wa.me/${SITE.whatsapp}`,
    external: true,
    icon: MessageCircle,
  },
] as const

export default function ContactPage() {
  return (
    <SelectionProvider restoreModel>
      <SiteHeader />
      <main className="min-h-screen bg-cream text-steel">
        <div aria-hidden className="h-16 bg-steel md:h-[72px]" />
        <section
          aria-labelledby="contact-title"
          className="container-x py-12 sm:py-16 md:py-20"
        >
          <p className="eyebrow text-primary">{SITE.name}</p>
          <h1 id="contact-title" className="display mt-3 text-4xl sm:text-5xl md:text-6xl">
            Contacto
          </h1>

          <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-8">
            <ContactInquiryForm />
            <dl
              aria-label="Datos de contacto"
              className="grid content-start gap-3 sm:grid-cols-2 sm:gap-4"
            >
              {contactDetails.map((detail) => {
                const Icon = detail.icon
                return (
                  <div
                    key={detail.label}
                    className={`flex min-h-28 min-w-0 items-start gap-3 rounded-xl border border-steel/10 bg-white p-4 sm:p-5 ${detail.label === 'Dirección' ? 'sm:col-span-2' : ''}`}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
                      <Icon aria-hidden className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <dt className="eyebrow text-xs text-steel/55">{detail.label}</dt>
                      <dd className="mt-2 break-words text-base leading-relaxed text-steel">
                        {'href' in detail ? (
                          <a
                            href={detail.href}
                            target={'external' in detail && detail.external ? '_blank' : undefined}
                            rel={'external' in detail && detail.external ? 'noopener noreferrer' : undefined}
                            className="inline-flex min-w-0 items-center gap-1 transition-colors hover:text-primary"
                          >
                            <span className="min-w-0 break-all">{detail.value}</span>
                            {'external' in detail && detail.external ? (
                              <ArrowUpRight aria-hidden className="size-4 shrink-0 text-primary" />
                            ) : null}
                          </a>
                        ) : (
                          <address className="not-italic">{detail.value}</address>
                        )}
                      </dd>
                    </div>
                  </div>
                )
              })}
            </dl>
          </div>
        </section>
      </main>
      <SiteFooter homePrefix="/" />
    </SelectionProvider>
  )
}
