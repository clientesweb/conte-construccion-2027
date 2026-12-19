import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import {
  Bath,
  BedDouble,
  CalendarDays,
  ChevronRight,
  Ruler,
} from 'lucide-react'
import { Band } from '@/components/flow'
import { ConstructionMethodBanner } from '@/components/construction-method-banner'
import { FaqSection } from '@/components/faq-section'
import { MobileCta } from '@/components/mobile-cta'
import { ModelGallery } from '@/components/model-gallery'
import { ModelOptions } from '@/components/model-options'
import { ModelBenefitsSection } from '@/components/model-benefits-section'
import { ModelClosingCta } from '@/components/model-closing-cta'
import { RelatedModels } from '@/components/related-models'
import { SelectionProvider } from '@/components/selection-provider'
import { ScrollMotion } from '@/components/scroll-motion'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { formatPrice, MODELS } from '@/lib/models'
import { SITE } from '@/lib/site'

type ModelPageProps = {
  params: Promise<{ slug: string }>
}

// Slugs desconocidos devuelven 404 sin renderizar.
export const dynamicParams = false

export function generateStaticParams() {
  return MODELS.map((model) => ({ slug: model.id }))
}

export async function generateMetadata({ params }: ModelPageProps): Promise<Metadata> {
  const { slug } = await params
  const model = MODELS.find((item) => item.id === slug)

  if (!model) return { title: 'Vivienda no encontrada' }

  const description = `${model.name}: ${model.area} m², ${model.bedrooms} dormitorio${model.bedrooms === 1 ? '' : 's'}, ${model.bathrooms} baño${model.bathrooms === 1 ? '' : 's'} y entrega estimada en ${model.deliveryDays} días. Precio desde ${formatPrice(model.price, model.currency)}.`
  const title = `${model.name} | ${SITE.name}`
  const image = new URL(model.image, SITE.url).toString()
  return {
    title: model.name,
    description,
    keywords: [
      model.name,
      `${model.name} ${model.area} m²`,
      'viviendas modernas en Córdoba',
      'casas prefabricadas en Argentina',
    ],
    alternates: {
      canonical: `/modelos/${model.id}`,
    },
    openGraph: {
      title,
      description,
      url: `${SITE.url}/modelos/${model.id}`,
      siteName: SITE.name,
      locale: 'es_AR',
      type: 'website',
      images: [
        {
          url: image,
          alt: `Vivienda modelo ${model.name} de ${model.area} metros cuadrados`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  }
}

export default async function ModelDetailsPage({ params }: ModelPageProps) {
  const { slug } = await params
  const model = MODELS.find((item) => item.id === slug)

  if (!model) notFound()

  const url = `${SITE.url}/modelos/${model.id}`
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Product',
        name: model.name,
        description: model.marketingDescription,
        image: new URL(model.image, SITE.url).toString(),
        url,
        brand: { '@type': 'Brand', name: SITE.name },
        offers: {
          '@type': 'Offer',
          price: model.price,
          priceCurrency: model.currency,
          availability: 'https://schema.org/InStock',
          url,
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: SITE.url },
          { '@type': 'ListItem', position: 2, name: 'Viviendas', item: `${SITE.url}/#modelos` },
          { '@type': 'ListItem', position: 3, name: model.name, item: url },
        ],
      },
    ],
  }

  return (
    <SelectionProvider initialModelId={model.id}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <SiteHeader />
      <main>
        <div aria-hidden className="h-16 bg-steel md:h-[72px]" />
        <nav
          aria-label="Migas de pan"
          className="border-b border-steel-border bg-steel text-steel-foreground"
        >
          <ol className="container-x flex h-11 items-center gap-2 text-sm">
            <li>
              <Link href="/" className="text-steel-muted transition-colors hover:text-primary">
                Inicio
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3 text-steel-muted" />
            </li>
            <li>
              <Link href="/#modelos" className="text-steel-muted transition-colors hover:text-primary">
                Viviendas
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="size-3 text-steel-muted" />
            </li>
            <li aria-current="page" className="font-medium">
              {model.name}
            </li>
          </ol>
        </nav>

        <section className="relative bg-background text-foreground tone-cream pb-10 pt-0 md:pb-16">
          <div className="container-x">
            <div className="grid items-start gap-5 lg:grid-cols-12 lg:gap-6">
              <div className="min-w-0 lg:col-span-8">
                <ModelGallery model={model} />
                <div className="mt-5 sm:mt-6">
                  <p className="eyebrow mb-3 text-primary">Características principales</p>
                  <dl className="grid grid-cols-2 gap-2.5 sm:gap-3">
                    <ModelSpec
                      icon={<Ruler className="size-5" aria-hidden />}
                      label="Superficie"
                      value={`${model.area} m²`}
                    />
                    <ModelSpec
                      icon={<BedDouble className="size-5" aria-hidden />}
                      label={model.bedrooms === 1 ? 'Dormitorio' : 'Dormitorios'}
                      value={String(model.bedrooms)}
                    />
                    <ModelSpec
                      icon={<Bath className="size-5" aria-hidden />}
                      label={model.bathrooms === 1 ? 'Baño' : 'Baños'}
                      value={String(model.bathrooms)}
                    />
                    <ModelSpec
                      icon={<CalendarDays className="size-5" aria-hidden />}
                      label="Entrega estimada"
                      value={`${model.deliveryDays} días`}
                    />
                  </dl>
                </div>
              </div>

              <aside
                aria-label={`Resumen y consulta de ${model.name}`}
                data-mobile-cta-hide
                className="z-20 min-w-0 lg:sticky lg:top-24 lg:col-span-4 lg:self-start"
              >
                <div className="card-pop overflow-hidden rounded-pop border border-border bg-card shadow-xl shadow-black/10">
                  <div className="p-5 sm:p-6">
                    <p className="eyebrow text-primary">Modelo de vivienda</p>
                    <h1 className="display mt-2 text-[clamp(1.875rem,11vw,2.25rem)] sm:text-5xl">
                      {model.name}
                    </h1>
                    <div className="mt-2 flex items-start gap-3">
                      <p className="min-w-0 flex-1 text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {model.marketingDescription}
                        {' '}
                        <Link
                          href="#caracteristicas"
                          className="inline text-xs font-semibold text-primary underline decoration-primary/50 underline-offset-4 transition-colors hover:decoration-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:text-sm"
                        >
                          Ver más
                        </Link>
                      </p>
                    </div>

                  </div>

                  <div className="flex flex-col gap-5 bg-steel p-5 text-steel-foreground sm:p-6">
                    <ModelOptions model={model} />
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <Band tone="cream" curve="wave">
          <ModelBenefitsSection model={model} />
        </Band>

        <ConstructionMethodBanner />

        <FaqSection model={model} />
        <ModelClosingCta model={model} />
        <RelatedModels model={model} />
      </main>
      <SiteFooter homePrefix="/" />
      <MobileCta />
      <ScrollMotion />
    </SelectionProvider>
  )
}

function ModelSpec({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-2xl bg-muted/70 p-2.5 sm:gap-3 sm:p-3">
      <dt className="sr-only">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1 sm:gap-3">
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary sm:size-10 sm:rounded-xl"
        >
          {icon}
        </span>
        <span className="flex min-w-0 flex-col-reverse gap-1">
          <span
            aria-hidden
            className="line-clamp-2 text-[0.65rem] leading-tight text-muted-foreground sm:text-xs"
          >
            {label}
          </span>
          <span className="display whitespace-nowrap text-[clamp(0.875rem,4.5vw,1rem)] leading-none sm:text-lg">
            {value}
          </span>
        </span>
      </dd>
    </div>
  )
}