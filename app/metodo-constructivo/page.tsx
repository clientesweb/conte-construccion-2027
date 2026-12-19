import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { ScrollMotion } from '@/components/scroll-motion'
import { SelectionProvider } from '@/components/selection-provider'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { SITE } from '@/lib/site'
import { HOME_CONTENT, getModelById } from '@/lib/models'
import { SystemSection } from '@/components/system-section'

const description =
  'Conocé cómo fabricamos los paneles preensamblados, los materiales de cada vivienda y el sistema de construcción en seco de CONTE.'
const socialImage = getModelById(HOME_CONTENT.socialImageModelId).image

export const metadata: Metadata = {
  title: 'Método constructivo',
  description,
  alternates: {
    canonical: '/metodo-constructivo',
  },
  openGraph: {
    title: `Método constructivo | ${SITE.name}`,
    description,
    url: `${SITE.url}/metodo-constructivo`,
    siteName: SITE.name,
    locale: 'es_AR',
    type: 'website',
    images: [{ url: socialImage, alt: `Viviendas de ${SITE.name}` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `Método constructivo | ${SITE.name}`,
    description,
    images: [socialImage],
  },
}

export default function ConstructionMethodPage() {
  return (
    <SelectionProvider restoreModel>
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
            <li aria-current="page" className="font-medium">
              Método constructivo
            </li>
          </ol>
        </nav>

        <SystemSection />
      </main>
      <SiteFooter homePrefix="/" />
      <ScrollMotion />
    </SelectionProvider>
  )
}
