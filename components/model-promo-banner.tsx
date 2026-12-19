import Image from 'next/image'
import Link from 'next/link'
import { HOME_CONTENT, getModelById } from '@/lib/models'

export function ModelPromoBanner() {
  const model = getModelById(HOME_CONTENT.promoBanner.modelId)

  return (
    <section aria-label={`Conocé la vivienda ${model.name}`} data-mobile-cta-hide>
      <Link
        href={`/modelos/${model.id}`}
        className="block overflow-hidden bg-steel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <picture>
          <source media="(max-width: 767px)" srcSet={HOME_CONTENT.promoBanner.mobileImage} />
          <Image
            src={HOME_CONTENT.promoBanner.desktopImage}
            alt={`Conocé ${model.name}: vivienda de ${model.area} m² con ${model.bedrooms} dormitorio${model.bedrooms === 1 ? '' : 's'} y ${model.bathrooms} baño${model.bathrooms === 1 ? '' : 's'}.`}
            width={1600}
            height={500}
            sizes="100vw"
            unoptimized
            className="block h-auto w-full"
          />
        </picture>
      </Link>
    </section>
  )
}
