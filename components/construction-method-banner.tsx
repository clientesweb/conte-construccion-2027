import Image from 'next/image'
import Link from 'next/link'

export function ConstructionMethodBanner() {
  return (
    <section aria-label="Conocé nuestro método constructivo" data-mobile-cta-hide>
      <Link
        href="/metodo-constructivo"
        aria-label="Descubrí nuestro método constructivo y las capas de nuestros paneles"
        className="block overflow-hidden bg-steel focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Image
          src="/images/banners/method-construction-mobile.png"
          alt=""
          width={768}
          height={1039}
          sizes="100vw"
          className="block h-auto w-full md:hidden"
        />
        <Image
          src="/images/banners/method-construction-desktop.png"
          alt=""
          width={2048}
          height={768}
          sizes="100vw"
          className="hidden h-auto w-full md:block"
        />
      </Link>
    </section>
  )
}
