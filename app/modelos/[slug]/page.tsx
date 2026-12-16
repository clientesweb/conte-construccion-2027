import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { DeliverySection } from '@/components/delivery-section'
import { IncludedSection } from '@/components/included-section'
import { MobileCta } from '@/components/mobile-cta'
import { ModelGallery } from '@/components/model-gallery'
import { ModelOptions } from '@/components/model-options'
import { RelatedModels } from '@/components/related-models'
import { SelectionProvider } from '@/components/selection-provider'
import { ScrollMotion } from '@/components/scroll-motion'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { SystemSection } from '@/components/system-section'
import { MODELS } from '@/lib/models'
import { SITE } from '@/lib/site'

type ModelPageProps = {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return MODELS.map((model) => ({ slug: model.id }))
}

export async function generateMetadata({ params }: ModelPageProps): Promise<Metadata> {
  const { slug } = await params
  const model = MODELS.find((item) => item.id === slug)

  if (!model) return { title: 'Vivienda no encontrada' }

  const description = `${model.name}: ${model.bedrooms} dormitorio${model.bedrooms === 1 ? '' : 's'}, ${model.bathrooms} baño${model.bathrooms === 1 ? '' : 's'}, ${model.area} m². Entrega estimada en ${model.deliveryDays} días.`
  const title = `${model.name} | ${SITE.name}`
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
          url: model.image,
          alt: `Vivienda modelo ${model.name} de ${model.area} metros cuadrados`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [model.image],
    },
  }
}

export default async function ModelDetailsPage({ params }: ModelPageProps) {
  const { slug } = await params
  const model = MODELS.find((item) => item.id === slug)

  if (!model) notFound()

  return (
    <SelectionProvider initialModelId={model.id}>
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

        <ModelGallery model={model} />

        <section className="bg-background py-12 md:py-16">
          <div className="container-x">
            <div className="grid border border-border bg-card lg:grid-cols-12">
              <div className="p-6 md:p-8 lg:col-span-8">
                <h1 className="display text-4xl sm:text-5xl">{model.name}</h1>

                <dl className="mt-6 grid grid-cols-2 gap-5 border-y border-border py-5 sm:grid-cols-4">
                  <ModelSpec label="Dormitorios" value={String(model.bedrooms)} />
                  <ModelSpec label="Baños" value={String(model.bathrooms)} />
                  <ModelSpec label="Superficie" value={`${model.area} m²`} />
                  <ModelSpec label="Entrega" value={`${model.deliveryDays} días`} />
                </dl>
              </div>

              <div className="flex flex-col justify-between gap-8 bg-steel p-6 text-steel-foreground md:p-8 lg:col-span-4">
                <ModelOptions model={model} />
              </div>
            </div>
          </div>
        </section>

        <IncludedSection />
        <SystemSection />
        <DeliverySection />
        <RelatedModels model={model} />
      </main>
      <SiteFooter homePrefix="/" />
      <MobileCta />
      <ScrollMotion />
    </SelectionProvider>
  )
}

function ModelSpec({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="eyebrow text-muted-foreground">{label}</dt>
      <dd className="display mt-2 text-2xl sm:text-3xl">{value}</dd>
    </div>
  )
}
