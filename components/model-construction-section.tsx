import {
  Brush,
  Grid2x2,
  Home,
  Layers,
  PaintRoller,
  Palette,
  Ruler,
  Thermometer,
  Truck,
  type LucideIcon,
} from 'lucide-react'
import { SHARED_CONSTRUCTION_DETAILS } from '@/lib/model-details'
import type { HouseModel } from '@/lib/models'
import { SITE, whatsappUrl } from '@/lib/site'
import { Heading } from './heading'

const ICONS: Record<(typeof SHARED_CONSTRUCTION_DETAILS)[number]['title'], LucideIcon> = {
  Estructura: Home,
  'Aislación termoacústica': Thermometer,
  'Revestimiento exterior': Layers,
  'Terminaciones interiores': PaintRoller,
  Aberturas: Grid2x2,
  Techos: Ruler,
  Cielorrasos: Brush,
  'Diseño personalizado': Palette,
}

export function ModelConstructionSection({ model }: { model: HouseModel }) {
  const freightInquiryUrl = whatsappUrl(
    `Hola ${SITE.name}, quiero consultar el costo del flete para el modelo ${model.name} (${model.area} m²) y mi ciudad o localidad.`,
  )

  return (
    <section
      id="caracteristicas"
      aria-label="Características de construcción"
      className="scroll-mt-24 bg-background py-14 text-foreground md:py-20"
    >
      <div className="container-x">
        <div className="max-w-none">
          <Heading className="mt-2 text-balance text-[clamp(1.2rem,6.2vw,2.25rem)] leading-[1.05] sm:text-5xl lg:text-4xl xl:text-5xl">
            Características de tu vivienda
          </Heading>
          <p className="mt-5 max-w-[62ch] text-pretty leading-relaxed text-muted-foreground sm:text-lg">
            Conocé los materiales y soluciones que componen cada modelo, desde la estructura hasta las
            terminaciones interiores y exteriores.
          </p>
        </div>

        <ul className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {SHARED_CONSTRUCTION_DETAILS.map((feature) => {
            const Icon = ICONS[feature.title]

            return (
              <li
                key={feature.title}
                className="card-pop rounded-pop border border-border bg-card p-4 shadow-lg shadow-black/5 sm:p-6"
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary sm:size-12">
                    <Icon className="size-5 sm:size-6" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-bold leading-snug sm:text-lg">{feature.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:mt-2">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </li>
            )
          })}
          <li className="card-pop rounded-pop border border-primary/25 bg-steel p-4 text-steel-foreground shadow-lg shadow-black/10 sm:p-6">
            <div className="flex items-start gap-3 sm:gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground sm:size-12">
                <Truck className="size-5 sm:size-6" aria-hidden />
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-bold leading-snug sm:text-lg">Costo de flete</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-steel-muted sm:mt-2">
                  Al valor de la vivienda tenés que sumar el costo del flete, que varía dependiendo
                  de la ciudad o localidad en la que se instale tu casa.
                </p>
                <a
                  href={freightInquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="eyebrow mt-3 inline-flex min-h-9 items-center text-primary underline decoration-primary/50 underline-offset-4 transition-colors hover:decoration-primary"
                >
                  ¡Consultanos!
                  <span className="sr-only"> (se abre en una pestaña nueva)</span>
                </a>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </section>
  )
}
