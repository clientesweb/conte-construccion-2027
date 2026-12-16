import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { MODELS, formatPrice, type HouseModel } from '@/lib/models'

export function RelatedModels({ model }: { model: HouseModel }) {
  const suggestions = MODELS.filter((item) => item.id !== model.id)
    .sort((a, b) => Math.abs(a.area - model.area) - Math.abs(b.area - model.area))
    .slice(0, 3)

  return (
    <section
      aria-labelledby="related-models-heading"
      className="relative bg-background pb-36 pt-20 md:py-28 lg:py-32"
    >
      <div className="container-x">
        <h2 id="related-models-heading" className="display max-w-3xl text-4xl sm:text-5xl">
          Otros modelos que podrían interesarte
        </h2>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {suggestions.map((item) => (
            <Link
              key={item.id}
              href={`/modelos/${item.id}`}
              aria-label={`Ver detalles de ${item.name}`}
              className="group border border-border bg-card transition-colors hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="relative block aspect-[16/10] overflow-hidden bg-steel">
                <Image
                  src={item.image}
                  alt={`Render de la vivienda ${item.name}`}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </span>

              <span className="block p-5">
                <span className="flex items-center justify-between gap-4">
                  <span className="display text-2xl">{item.name}</span>
                  <ArrowUpRight
                    className="size-5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
                <span className="mt-2 block text-sm text-muted-foreground">{item.tagline}</span>
                <span className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                  <span className="text-sm text-muted-foreground">
                    {item.area} m² · {item.bedrooms} dormitorio{item.bedrooms === 1 ? '' : 's'}
                  </span>
                  <span className="font-semibold">{formatPrice(item.price, item.currency)}</span>
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
