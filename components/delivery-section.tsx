import Image from 'next/image'
import { Check, Hammer, Home, Minus } from 'lucide-react'
import { SelectionInquiryLink } from './selection-inquiry-link'

const STEPS = [
  { title: 'Elegí tu modelo', detail: 'Encontrá la distribución que mejor se adapta a vos.' },
  { title: 'Personalizá el color', detail: 'El revestimiento exterior, en el color que elijas.' },
  { title: 'Fabricamos los paneles', detail: 'Los preensamblamos en fábrica antes de llevarlos al terreno.' },
  { title: 'Montamos tu casa', detail: 'Nuestro equipo monta los paneles en tu terreno.' },
]

const DELIVERED = [
  'Cerrada, con vidrios colocados',
  'Revestimiento exterior a tu gusto',
  'Aislación termoacústica PREMIUM',
  'Cubierta de chapa aluminizada',
  'Cielorrasos pintados',
  'Contramarcos instalados',
  'Puerta principal y puertas placa',
]

const CLIENT_TASKS = [
  'Instalación del tanque',
  'Desagües cloacales',
  'Contrapiso y cerámicos',
  'Colocación de sanitarios y griferías',
  'Mesada y alacena',
  'Instalación del kit eléctrico',
  'Aplicación de pintura interior',
]

export function DeliverySection() {
  return (
    <section id="entrega" className="relative bg-secondary py-20 md:py-28 lg:py-32">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 data-reveal className="display text-4xl sm:text-5xl lg:text-6xl">
              Cuatro pasos{' '}
              <span className="box-decoration-clone bg-primary px-2 py-1 text-primary-foreground">
                hasta tu casa
              </span>
            </h2>

            <ol className="relative mt-12 flex flex-col gap-9 md:mt-14">
              <span aria-hidden className="absolute bottom-2 left-[1.0625rem] top-2 w-px bg-border">
                <span data-line="y" className="absolute inset-0 origin-top bg-primary" />
              </span>
              {STEPS.map((step, index) => (
                <li key={step.title} data-reveal className="relative grid grid-cols-[2.25rem_1fr] items-center gap-5">
                  <span className="relative z-10 flex size-9 items-center justify-center bg-foreground text-sm font-bold text-background">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-xl font-bold uppercase tracking-wide md:text-2xl">{step.title}</h3>
                    <p className="text-muted-foreground">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div data-reveal className="relative lg:col-span-5">
            <div className="relative aspect-[5/4] overflow-hidden bg-steel sm:aspect-[16/10] lg:sticky lg:top-28 lg:aspect-[4/5]">
              <div data-parallax="7" className="absolute inset-x-0 -top-[10%] h-[120%]">
                <Image
                  src="/images/montaje.png"
                  alt="Montaje en obra de los paneles preensamblados sobre la base de hormigón"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  quality={75}
                  className="object-cover"
                />
              </div>
              <div className="absolute bottom-4 left-4 z-10 inline-flex max-w-[calc(100%-2rem)] items-center gap-2 bg-primary px-3 py-2.5 text-primary-foreground shadow-lg sm:bottom-5 sm:left-5 sm:px-4">
                <Check className="size-4 shrink-0" aria-hidden />
                <span className="eyebrow text-xs">Instalamos en todo el país</span>
              </div>
            </div>
          </div>
        </div>

        <div data-reveal className="mt-16 max-w-2xl md:mt-24">
          <h3 className="display text-3xl sm:text-4xl">Cada detalle, claro desde el inicio.</h3>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-2 lg:gap-6">
          <div
            data-reveal
            className="relative overflow-hidden border border-steel-border bg-steel text-steel-foreground"
          >
            <div aria-hidden className="hatch h-2 text-steel-foreground/15 md:h-3" />
            <div className="p-5 md:p-8">
              <div className="flex items-center gap-4">
                <span className="flex size-12 shrink-0 items-center justify-center bg-primary text-primary-foreground">
                  <Home className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="eyebrow text-steel-muted">Incluido</p>
                  <h3 className="display text-2xl md:text-3xl" style={{ fontStretch: '112%' }}>
                    Te la entregamos
                  </h3>
                </div>
              </div>
              <ul className="mt-6 grid gap-x-6 xl:grid-cols-2">
                {DELIVERED.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 border-t border-steel-border py-3.5"
                  >
                    <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    <span className="text-sm leading-snug md:text-base">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div data-reveal className="border border-border bg-card p-5 md:p-8">
            <div className="flex items-center gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center bg-secondary text-primary">
                <Hammer className="size-5" aria-hidden />
              </span>
              <div>
                <p className="eyebrow text-muted-foreground">En tu terreno</p>
                <h3 className="display text-2xl md:text-3xl" style={{ fontStretch: '112%' }}>
                  A cargo del cliente
                </h3>
              </div>
            </div>
            <ul className="mt-6 grid gap-x-6 xl:grid-cols-2">
              {CLIENT_TASKS.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 border-t border-border py-3.5"
                >
                  <Minus className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                  <span className="text-sm leading-snug text-muted-foreground md:text-base">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          data-reveal
          data-mobile-cta-hide
          className="relative mt-6 flex flex-col gap-5 overflow-hidden bg-steel p-5 text-steel-foreground sm:flex-row sm:items-center sm:justify-between md:p-6"
        >
          <div aria-hidden className="hatch pointer-events-none absolute inset-x-0 top-0 h-2 text-steel-foreground/15" />
          <p className="relative text-lg font-semibold">
            ¿Querés consultar cómo se entrega tu modelo?
          </p>
          <SelectionInquiryLink label="Consultar por WhatsApp" className="relative" />
        </div>
      </div>
    </section>
  )
}
