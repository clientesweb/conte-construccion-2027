import {
  Bath,
  BadgePercent,
  Brush,
  Check,
  Cylinder,
  Droplets,
  Grid2x2,
  KeyRound,
  PaintRoller,
  PlugZap,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { Heading } from './heading'
import { SelectionInquiryLink } from './selection-inquiry-link'

const ITEMS: { icon: LucideIcon; title: string; detail: string }[] = [
  { icon: Bath, title: 'Sanitarios completos', detail: 'Ferrum o Capea, con griferías excepto la mochila del inodoro.' },
  { icon: Cylinder, title: 'Tanque tricapa', detail: '1.000 litros.' },
  { icon: Grid2x2, title: 'Vidrios colocados', detail: 'En todas las ventanas.' },
  { icon: Droplets, title: 'Cañerías de agua', detail: 'Agua fría y caliente en baño y cocina, mediante sistema de termofusión.' },
  { icon: Zap, title: 'Cañerías eléctricas', detail: 'Cañerías y bocas para la instalación eléctrica, colocadas.' },
  { icon: KeyRound, title: 'Cerraduras y picaportes', detail: 'En todas las puertas.' },
  { icon: PaintRoller, title: 'Pintura látex', detail: 'En todas las paredes interiores.' },
  { icon: Brush, title: 'Barniz para puertas', detail: 'Puertas placa interiores.' },
  { icon: PlugZap, title: 'Kit eléctrico completo', detail: 'Cables, llaves térmicas, tomacorrientes e interruptores de luz.' },
]

export function IncludedSection() {
  return (
    <section
      id="incluye"
      className="relative bg-primary py-16 text-primary-foreground md:py-28 lg:py-32"
    >
      <div
        aria-hidden
        className="hatch pointer-events-none absolute inset-x-0 top-0 h-2 text-primary-foreground/20 md:h-3"
      />

      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="flex flex-col items-start gap-5 lg:sticky lg:top-32">
            <Heading className="text-4xl sm:text-5xl lg:text-6xl">Todo esto va incluido</Heading>

            <span
              data-reveal
              className="eyebrow inline-flex items-center gap-3 bg-steel px-4 py-3 text-steel-foreground lg:hidden"
            >
              <BadgePercent className="size-4 shrink-0 text-primary" aria-hidden />
              Sin costo adicional
            </span>
          </div>
        </div>

        <ul className="grid border-t border-primary-foreground/25 sm:grid-cols-2 sm:gap-x-10 lg:col-span-8">
          {ITEMS.map(({ icon: Icon, title, detail }) => (
            <li
              key={title}
              data-reveal
              className="flex items-start gap-4 border-b border-primary-foreground/25 py-5 md:gap-5 md:py-6"
            >
              <span className="flex size-11 shrink-0 items-center justify-center bg-steel text-primary md:size-12">
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <h3 className="text-[0.95rem] font-bold uppercase leading-tight tracking-wide md:text-lg">
                  {title}
                </h3>
                <p className="mt-1 text-sm leading-snug text-primary-foreground/80 md:text-base">
                  {detail}
                </p>
              </div>
            </li>
          ))}
          <li data-reveal className="hidden items-center justify-center lg:flex">
            <span className="eyebrow inline-flex items-center gap-3 bg-steel px-4 py-3 text-steel-foreground">
              <BadgePercent className="size-4 shrink-0 text-primary" aria-hidden />
              Sin costo adicional
            </span>
          </li>
          <li
            data-reveal
            data-mobile-cta-hide
            className="flex flex-col gap-5 bg-steel p-5 text-steel-foreground sm:col-span-2 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:p-6 lg:mt-8"
          >
            <p className="flex items-start gap-3 text-lg font-bold leading-snug md:text-xl">
              <Check className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
              <span>
                Llegás a tu casa terminada,<br className="sm:hidden" /> sin sorpresas.
              </span>
            </p>
            <SelectionInquiryLink />
          </li>
        </ul>
      </div>
    </section>
  )
}
