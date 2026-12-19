import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight, House } from 'lucide-react'
import { MODELS, formatPrice, type HouseModel } from '@/lib/models'
import { Heading } from './heading'

export function RelatedModels({ model }: { model: HouseModel }) {
  const suggestions = MODELS.filter((item) => item.id !== model.id)
    .sort((a, b) => Math.abs(a.area - model.area) - Math.abs(b.area - model.area))
    .slice(0, 3)

  return (
    <section
      aria-labelledby="related-models-heading"
      className="relative isolate overflow-hidden bg-cream pb-36 pt-14 md:py-20 lg:py-24"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-clip">
        <div className="blob absolute -right-24 top-8 size-72 bg-primary/10 md:size-96" />
        <div className="blob absolute -left-28 bottom-16 size-64 bg-sun/50 md:size-80" />
      </div>
      <div className="container-x">
        <Heading
          as="h2"
          className="relative max-w-5xl text-balance text-[clamp(1.5rem,8vw,3rem)] sm:text-5xl lg:text-4xl xl:text-[clamp(2.25rem,3.25vw,3rem)]"
          id="related-models-heading"
        >
          Otros modelos que podrían interesarte
        </Heading>

        <div className="relative mt-8 grid gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-3 lg:gap-5">
          {suggestions.map((item) => (
            <Link
              key={item.id}
              href={`/modelos/${item.id}`}
              aria-label={`Ver detalles de ${item.name}`}
              className="card-pop group overflow-hidden rounded-pop border border-border bg-card shadow-lg shadow-black/5 transition-[box-shadow,border-color,transform] duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="relative block aspect-[16/10] overflow-hidden bg-steel">
                <Image
                  src={item.image}
                  alt={`Render de la vivienda ${item.name}`}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-steel/45 via-transparent to-transparent" />
                <span className="eyebrow absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-steel/75 px-3 py-2 text-steel-foreground backdrop-blur-md sm:left-4 sm:top-4">
                  <House className="size-3.5 text-primary" aria-hidden />
                  {item.deliveryDays} días
                </span>
              </span>

              <span className="block p-4 sm:p-5">
                <span className="flex items-center justify-between gap-4">
                  <span className="display text-2xl">{item.name}</span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <ArrowUpRight
                      className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </span>
                <span className="mt-2 block min-h-10 text-sm leading-relaxed text-muted-foreground">
                  {item.tagline}
                </span>
                <span className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border pt-4">
                  <span className="text-sm text-muted-foreground">
                    {item.area} m² · {item.bedrooms} dormitorio{item.bedrooms === 1 ? '' : 's'}
                  </span>
                  <span className="display text-base text-primary sm:text-lg">
                    {formatPrice(item.price, item.currency)}
                  </span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
