import {
  BadgeCheck,
  Cog,
  Factory,
  FileCheck2,
  House,
  MapPin,
  MessageCircle,
  PenTool,
  Ruler,
  Sparkles,
  Truck,
  type LucideIcon,
} from 'lucide-react'
import { FeaturedModelsCarousel } from './featured-models-carousel'

type Step = {
  icon: LucideIcon
  accent: LucideIcon
  tone: string
  title: string
  text: string
}

const STEPS: Step[] = [
  {
    icon: MessageCircle,
    accent: Sparkles,
    tone: 'bg-primary/10 text-primary',
    title: 'Contactanos',
    text: 'Contanos tu proyecto y recibí asesoramiento personalizado.',
  },
  {
    icon: Ruler,
    accent: PenTool,
    tone: 'bg-sun text-foreground',
    title: 'Diseñá tu vivienda',
    text: 'Elegí tu modelo, distribución y terminaciones.',
  },
  {
    icon: FileCheck2,
    accent: BadgeCheck,
    tone: 'bg-sky/60 text-foreground',
    title: 'Concretá tu proyecto',
    text: 'Definimos el presupuesto, la forma de pago y formalizamos la contratación.',
  },
  {
    icon: MapPin,
    accent: Ruler,
    tone: 'bg-leaf/60 text-foreground',
    title: 'Prepará tu terreno',
    text: 'Te brindamos las indicaciones técnicas para realizar la platea.',
  },
  {
    icon: Factory,
    accent: Cog,
    tone: 'bg-primary/10 text-primary',
    title: 'Fabricamos tu vivienda',
    text: 'Comenzamos la fabricación con nuestro sistema constructivo premium.',
  },
  {
    icon: Truck,
    accent: House,
    tone: 'bg-sun text-foreground',
    title: 'Instalación y entrega',
    text: 'Trasladamos, instalamos y entregamos tu vivienda según lo acordado.',
  },
]

export function HowItWorks() {
  return (
    <section
      id="como-funciona"
      aria-labelledby="how-it-works-title"
      className="container-x scroll-mt-24 py-14 md:py-20"
    >
      <div data-reveal className="max-w-none">
        <h2
          id="how-it-works-title"
          className="display mt-3 text-balance text-4xl md:text-[clamp(2.25rem,3.55vw,3.2rem)]"
        >
          Tu casa propia, en 6 simples pasos
        </h2>
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">
          Vos soñás, nosotros lo hacemos realidad.
        </p>
      </div>

      <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-5">
        {STEPS.map(({ icon: Icon, accent: Accent, tone, title, text }) => (
          <li
            key={title}
            data-reveal
            className="group relative isolate flex min-w-0 items-start gap-3 overflow-hidden rounded-pop border border-border bg-card p-4 text-card-foreground shadow-lg shadow-black/5 transition-[box-shadow,border-color,transform] duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl sm:gap-4 sm:p-5"
          >
            <span
              data-line="x"
              aria-hidden
              className="absolute inset-x-0 top-0 h-1 origin-left bg-primary"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-primary/5 transition-transform duration-500 group-hover:scale-125"
            />
            <span
              className={`relative grid size-12 shrink-0 place-items-center rounded-2xl border border-foreground/10 shadow-sm transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-105 sm:size-14 ${tone}`}
            >
              <span
                aria-hidden
                className="absolute inset-1.5 rounded-xl border border-current/10"
              />
              <Icon
                className="relative size-6 transition-transform duration-500 group-hover:-translate-y-0.5 sm:size-7"
                strokeWidth={1.8}
                aria-hidden
              />
              <span
                aria-hidden
                className="absolute -bottom-1.5 -right-1.5 grid size-7 place-items-center rounded-xl border-2 border-card bg-primary text-primary-foreground shadow-md transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
              >
                <Accent className="size-3.5" strokeWidth={2.2} />
              </span>
            </span>
            <div className="relative flex min-w-0 flex-1 flex-col gap-2">
              <h3 className="text-lg font-bold leading-tight sm:text-xl">{title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{text}</p>
            </div>
          </li>
        ))}
      </ol>

      <FeaturedModelsCarousel />
    </section>
  )
}
