import {
  Bath,
  Brush,
  ChevronDown,
  Cylinder,
  Droplets,
  Gift,
  Grid2x2,
  KeyRound,
  PaintRoller,
  PlugZap,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import { Heading } from './heading'
import { SelectionInquiryLink } from './selection-inquiry-link'
import { IncludedMotion } from './included-motion'

type Item = { icon: LucideIcon; title: string; detail: string }
type Group = { icon: LucideIcon; title: string; tone: string; items: Item[] }

const GROUPS: Group[] = [
  {
    icon: Droplets,
    title: 'Agua y baño',
    tone: 'bg-sky text-foreground',
    items: [
      { icon: Bath, title: 'Sanitarios completos', detail: 'Ferrum o Capea, con griferías excepto la mochila del inodoro.' },
      { icon: Cylinder, title: 'Tanque tricapa', detail: '1.000 litros.' },
      { icon: Droplets, title: 'Cañerías de agua', detail: 'Agua fría y caliente en baño y cocina, mediante sistema de termofusión.' },
    ],
  },
  {
    icon: Zap,
    title: 'Electricidad',
    tone: 'bg-sun text-foreground',
    items: [
      { icon: Zap, title: 'Cañerías eléctricas', detail: 'Cañerías y bocas para la instalación eléctrica, colocadas.' },
      { icon: PlugZap, title: 'Kit eléctrico completo', detail: 'Cables, llaves térmicas, tomacorrientes e interruptores de luz.' },
    ],
  },
  {
    icon: PaintRoller,
    title: 'Terminaciones',
    tone: 'bg-leaf text-foreground',
    items: [
      { icon: Grid2x2, title: 'Vidrios colocados', detail: 'En todas las ventanas.' },
      { icon: KeyRound, title: 'Cerraduras y picaportes', detail: 'En todas las puertas.' },
      { icon: PaintRoller, title: 'Pintura látex', detail: 'En todas las paredes interiores.' },
      { icon: Brush, title: 'Barniz para puertas', detail: 'Puertas placa interiores.' },
    ],
  },
]

const ITEMS: Item[] = GROUPS.flatMap((g) => g.items)

function CheckBadge() {
  return (
    <span
      data-check
      className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground sm:size-8"
    >
      <svg viewBox="0 0 24 24" className="size-4 sm:size-[1.1rem]" fill="none" aria-hidden>
        <path
          data-check-path
          d="M5 12.5l4.5 4.5L19 7.5"
          pathLength={1}
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="sr-only">Incluido</span>
    </span>
  )
}

function Finish({ progress = false }: { progress?: boolean }) {
  return (
    <div
      data-mobile-cta-hide
      className="rounded-pop bg-steel p-3 text-steel-foreground shadow-2xl shadow-black/20 sm:p-4"
    >
      <SelectionInquiryLink className="w-full max-w-none justify-center px-5 py-3" />

      {progress && (
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/15" aria-hidden>
          <div data-incluye-progress className="h-full origin-left rounded-full bg-primary" />
        </div>
      )}
    </div>
  )
}

export function IncludedSection({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <article
        id="incluye"
        className="min-w-0 scroll-mt-16 rounded-pop border border-primary/20 bg-card p-3 shadow-lg shadow-black/5 sm:p-4 md:scroll-mt-[80px] lg:p-6"
      >
        <div className="flex flex-col items-start gap-2 lg:flex-row lg:justify-between">
          <div>
            <h2
              className="display text-[clamp(0.75rem,3.8vw,1.5rem)] sm:text-2xl"
              style={{ fontStretch: '112%' }}
            >
              Bonificaciones incluidas
            </h2>
            <p className="mt-1 hidden text-xs text-muted-foreground lg:block">
              Equipamiento incluido en el precio publicado.
            </p>
          </div>
          <span className="eyebrow inline-flex items-center gap-1 rounded-full bg-primary px-2 py-1 text-[0.55rem] text-primary-foreground sm:text-xs lg:gap-1.5 lg:px-3 lg:py-2">
            <Gift className="size-3 shrink-0 lg:size-4" aria-hidden />
            100% bonificado
          </span>
        </div>

        <ul className="mt-4 divide-y divide-border">
          {ITEMS.map(({ icon: Icon, title, detail }) => (
            <li key={title} className="py-2 first:pt-0 last:pb-0 lg:py-3">
              <details className="group lg:hidden">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-1 text-[0.7rem] font-bold leading-snug focus-visible:outline-2 focus-visible:outline-primary">
                  <span>{title}</span>
                  <ChevronDown
                    className="mt-0.5 size-3 shrink-0 transition-transform group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <p className="mt-1.5 text-[0.7rem] leading-relaxed text-muted-foreground">
                  {detail}
                </p>
              </details>

              <div className="hidden min-w-0 items-start gap-3 lg:flex">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-sun/60 text-foreground">
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold leading-snug sm:text-base">{title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    {detail}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div data-mobile-cta-hide className="mt-5 border-t border-border pt-4">
          <SelectionInquiryLink
            label="Consultar"
            className="min-h-10 w-full justify-center gap-1 px-1 py-2 text-[0.65rem] lg:min-h-14 lg:justify-between lg:gap-6 lg:px-4 lg:py-3 lg:text-xs"
          />
        </div>
      </article>
    )
  }

  return (
    <section
      id="incluye"
      data-mobile-cta-hide
      className="relative scroll-mt-16 bg-background py-16 text-foreground md:scroll-mt-[80px] md:py-24 lg:py-32"
    >
      <IncludedMotion />

      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-clip">
        <div className="blob absolute -right-24 top-10 size-72 bg-primary/15 md:size-[28rem]" />
        <div className="blob absolute -left-28 bottom-24 size-64 bg-leaf/30 md:size-96" />
      </div>

      <div className="container-x relative">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14 xl:gap-20">
          {/* Columna izquierda: queda fija en desktop mientras se recorre la lista */}
          <div className="min-w-0 lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Heading
                className="text-left text-[clamp(1.25rem,7vw,2.25rem)] sm:text-6xl lg:text-4xl xl:text-5xl"
                stretch={108}
              >
                Equipamiento incluido en tu vivienda
              </Heading>

              <p data-reveal className="mt-5 max-w-md text-muted-foreground sm:text-lg">
                Más equipamiento. Mayor valor. Sin costo adicional.
              </p>

              <p data-reveal className="mt-6">
                <span className="display inline-flex max-w-full -rotate-2 items-center gap-3 rounded-full bg-primary px-4 py-3 text-[clamp(1.125rem,6vw,1.875rem)] text-primary-foreground shadow-xl shadow-primary/30 sm:px-8 sm:py-4 sm:text-4xl">
                  <Gift className="size-[0.9em] shrink-0" aria-hidden />
                  <span className="min-w-0">
                    <span data-count="100" data-suffix="%">100%</span> bonificado
                  </span>
                </span>
              </p>

              <div data-reveal className="mt-10 hidden lg:block">
                <Finish progress />
              </div>
            </div>
          </div>

          {/* Columna derecha: grupos de equipamiento */}
          <div id="incluye-lista" className="flex min-w-0 flex-col gap-4 sm:gap-5 lg:col-span-7">
            {GROUPS.map(({ icon: GroupIcon, title, tone, items }) => (
              <article
                key={title}
                data-reveal
                className="overflow-hidden rounded-pop bg-card shadow-lg shadow-black/5"
              >
                <header className={`flex items-center gap-3 px-5 py-3.5 sm:px-6 sm:py-4 ${tone}`}>
                  <GroupIcon className="size-5 shrink-0 sm:size-6" aria-hidden />
                  <h3 className="display text-lg sm:text-2xl" style={{ fontStretch: '112%' }}>
                    {title}
                  </h3>
                </header>

                <ul className="divide-y divide-border">
                  {items.map(({ icon: Icon, title: itemTitle, detail }) => (
                    <li
                      key={itemTitle}
                      data-incluye-row
                      className="flex items-center gap-3 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5"
                    >
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted text-foreground sm:size-12">
                        <Icon className="size-5 sm:size-6" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-[0.95rem] font-bold leading-snug sm:text-lg">{itemTitle}</h4>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {detail}
                        </p>
                      </div>
                      <CheckBadge />
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>

        {/* Cierre en mobile / tablet */}
        <div data-reveal className="mt-6 lg:hidden">
          <Finish />
        </div>
      </div>
    </section>
  )
}