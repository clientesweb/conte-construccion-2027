import Image from 'next/image'
import {
  Compass,
  House,
  Ruler,
  Sparkles,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Heading } from './heading'
import { HOME_CONTENT, getModelById } from '@/lib/models'

type Milestone = {
  period: string
  icon: LucideIcon
  title: string
  text: string
}

const STORY: Milestone[] = [
  {
    period: '2010',
    icon: House,
    title: 'Una historia familiar',
    text: 'Junto a José Alberto Conte, comenzamos este camino a través de nuestra empresa familiar Viviendas Tu Casa.',
  },
  {
    period: 'Más de 15 años',
    icon: Ruler,
    title: 'Experiencia que construye confianza',
    text: 'Construimos y entregamos viviendas en distintos puntos del país, sobre la base de la responsabilidad, la calidad constructiva y la confianza de nuestros clientes.',
  },
  {
    period: 'Hoy',
    icon: Sparkles,
    title: 'Una nueva etapa para CONTE',
    text: 'Bajo la dirección de Fernando Conte, nos especializamos en viviendas modernas y minimalistas, con materiales de primera calidad, nuevas tecnologías y terminaciones superiores.',
  },
  {
    period: 'En cada proyecto',
    icon: Users,
    title: 'Acompañamiento de principio a fin',
    text: 'Nuestro equipo de profesionales asesora, acompaña y supervisa cada proyecto, desde la elección del diseño hasta el montaje de la vivienda.',
  },
  {
    period: 'Nuestra visión',
    icon: Compass,
    title: 'Construir mejor para el futuro',
    text: 'Buscamos ofrecer soluciones habitacionales innovadoras, funcionales y personalizadas, combinando experiencia, diseño, confort y calidad constructiva.',
  },
]

export function AboutSection() {
  const aboutModel = getModelById(HOME_CONTENT.about.imageModelId)

  return (
    <section
      id="nosotros"
      aria-label="Sobre nosotros"
      className="relative scroll-mt-16 overflow-hidden bg-background py-16 md:scroll-mt-[80px] md:py-24 lg:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute -right-32 top-20 size-80 rounded-full bg-primary/10 blur-3xl" />

      <div className="container-x relative">
        <div
          data-reveal
          className="mb-10 md:mb-14"
        >
          <Heading className="max-w-none text-balance text-[clamp(1.25rem,7.8vw,3rem)] leading-[1.05] sm:text-5xl lg:text-[clamp(2rem,3.15vw,2.875rem)]">
            {HOME_CONTENT.about.heading}
          </Heading>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-14">
          <div data-reveal className="min-w-0 lg:sticky lg:top-24 lg:col-span-5 lg:self-start">
            <div className="group relative aspect-[4/3] overflow-hidden rounded-pop bg-steel shadow-2xl shadow-black/10 sm:aspect-[16/10] lg:aspect-[4/5]">
              <div data-parallax="5" className="absolute inset-x-0 -top-[8%] h-[116%]">
                <Image
                  src={aboutModel.image}
                  alt={HOME_CONTENT.about.imageAlt.replace('{name}', aboutModel.name)}
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  quality={80}
                  className="object-cover object-[35%_50%] transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-steel via-steel/10 to-transparent"
              />
              <div className="absolute inset-x-5 bottom-5 text-steel-foreground sm:inset-x-7 sm:bottom-7">
                <span className="eyebrow inline-flex rounded-full bg-primary px-3 py-1.5 text-primary-foreground">
                  {HOME_CONTENT.about.badge}
                </span>
                <p className="display mt-3 max-w-[16ch] text-2xl leading-tight sm:text-3xl">
                  {HOME_CONTENT.about.statement}
                </p>
              </div>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <div className="relative">
              <span
                aria-hidden
                className="absolute bottom-[2.625rem] left-4 top-[2.625rem] w-px bg-border sm:left-[1.375rem]"
              />
              <span
                data-line="y"
                aria-hidden
                className="absolute bottom-[2.625rem] left-4 top-[2.625rem] w-px origin-top bg-primary sm:left-[1.375rem]"
              />

              <ol
                aria-label="Línea de tiempo de CONTE Construcción"
                className="relative flex flex-col gap-4 pl-8 sm:gap-5 sm:pl-16"
              >
                {STORY.map(({ period, icon: Icon, title, text }) => (
                  <li key={period} data-reveal className="group relative">
                    <span className="absolute -left-8 top-5 z-10 grid size-8 place-items-center rounded-xl border-4 border-background bg-primary text-primary-foreground shadow-lg shadow-primary/25 transition-transform duration-300 group-hover:rotate-[-8deg] group-hover:scale-110 sm:-left-16 sm:size-11 sm:rounded-2xl">
                      <Icon className="size-4 sm:size-5" strokeWidth={1.8} aria-hidden />
                    </span>
                    <article className="relative overflow-hidden rounded-pop border border-border bg-card p-3 text-card-foreground shadow-lg shadow-black/5 transition-[box-shadow,border-color,transform] duration-300 group-hover:-translate-y-1 group-hover:border-primary/40 group-hover:shadow-xl sm:p-6">
                      <p className="eyebrow mb-3 inline-flex rounded-full bg-sun/70 px-3 py-1 text-[0.65rem] text-foreground sm:text-xs">
                        {period}
                      </p>
                      <h3 className="display text-[clamp(0.8rem,4.2vw,1.125rem)] leading-tight sm:text-2xl">{title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {text}
                      </p>
                    </article>
                  </li>
                ))}
              </ol>
            </div>

          </div>
        </div>

      </div>
    </section>
  )
}
