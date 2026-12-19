import Image from 'next/image'
import Link from 'next/link'

const WALL_LAYERS = [
  {
    name: 'Placa de yeso Durlock de 9 mm',
    detail:
      'Revestimiento interior que proporciona una superficie uniforme para su posterior terminación.',
  },
  {
    name: 'Estructura de madera y lana de vidrio',
    detail:
      'Tirantería de 3 × 1 pulgadas con aislación térmica y acústica entre montantes.',
  },
  {
    name: 'Placa OSB',
    detail: 'Tablero de madera estructural que contribuye a la rigidez del panel.',
  },
  {
    name: 'Membrana hidrófuga Wichi',
    detail: 'Barrera de protección frente al ingreso de agua, permeable al vapor.',
  },
  {
    name: 'Fibrocemento Eternit de 6 mm',
    detail: 'Placa cementicia destinada al revestimiento exterior.',
  },
  {
    name: 'Revestimiento texturado',
    detail: 'Terminación exterior con textura decorativa y color a elección del cliente.',
  },
]

const SYSTEM_DETAILS = [
  {
    title: '3. Aislación térmica y acústica',
    description:
      'Incorporamos materiales aislantes tanto en paredes como en techos, con el objetivo de reducir la transmisión de temperaturas exteriores y favorecer el confort acústico de los ambientes. Las paredes cuentan con lana de vidrio y la cubierta incorpora membrana Wichi y poliespuma.',
    image: 'lana-de-vidrio.png',
    imageAlt: 'Lana de vidrio colocada entre tirantes de madera.',
  },
  {
    title: '5. Cielorrasos',
    description:
      'Cielorrasos de madera machihembrada de primera calidad, completamente pintados, con una altura interior libre de 2,60 m, favoreciendo la amplitud visual de los ambientes.',
  },
  {
    title: '6. Aberturas línea Módena',
    description:
      'Ventanas corredizas de aluminio línea Módena de 1,20 × 1,50 m, con vidrios incluidos, combinando funcionalidad, iluminación natural y estética moderna.',
  },
  {
    title: '8. Terminaciones exteriores personalizadas',
    description:
      'Revestimiento exterior texturado aplicado sobre placas de fibrocemento, con una amplia variedad de colores disponibles para que cada cliente pueda personalizar su vivienda.',
    image: 'paleta-revestimientos.png',
    imageAlt: 'Muestrario de colores para revestimiento texturado.',
  },
  {
    title: '9. Instalaciones y equipamiento',
    description:
      'Provisión de materiales para instalaciones eléctricas y sanitarias, cañerías de agua fría y caliente, tanque de agua tricapa y equipamiento complementario, según las condiciones de cada modelo.',
  },
  {
    title: '10. Fabricación y montaje',
    description:
      'Fabricamos nuestros paneles de manera preensamblada para optimizar los tiempos de ejecución. Posteriormente, realizamos el montaje de la vivienda sobre una platea de hormigón previamente preparada conforme a los requerimientos del proyecto.',
  },
  {
    title: '11. Modalidad de entrega',
    description:
      'Nuestras viviendas se comercializan bajo la modalidad de obra gris, con las características constructivas, terminaciones y equipamiento especificados en cada propuesta comercial.',
  },
]

export function SystemSection() {
  return (
    <>
      <section className="bg-steel text-steel-foreground">
        <div className="container-x grid gap-8 py-10 sm:py-14 md:grid-cols-12 md:items-center md:gap-10">
          <h1 className="display text-[clamp(2.25rem,5vw,4rem)] leading-tight md:col-span-4">
            Nuestro sistema
          </h1>
          <div className="relative aspect-[4/3] overflow-hidden rounded-pop md:col-span-8">
            <Image
              src="/images/sistema-paneles.png"
              alt="Paneles de vivienda"
              fill
              priority
              sizes="(min-width: 768px) 67vw, 100vw"
              quality={80}
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section id="estructura" className="scroll-mt-20 bg-background py-12 text-foreground md:py-16">
        <div className="container-x">
          <div className="max-w-3xl" data-reveal>
            <h2 className="display text-[clamp(1.75rem,5vw,3rem)] leading-tight">
              1. Estructura de las viviendas
            </h2>
            <p className="mt-4 text-pretty leading-relaxed text-muted-foreground sm:text-lg">
              Paneles preensamblados fabricados con tirantería de madera de 3 × 1 pulgadas
              (76,2 × 25,4 mm de sección nominal)
            </p>
          </div>
        </div>
      </section>

      <section id="paredes" className="scroll-mt-20 bg-cream py-12 text-foreground md:py-16">
        <div className="container-x">
          <div className="max-w-3xl" data-reveal>
            <h2 className="display text-[clamp(1.75rem,5vw,3rem)] leading-tight">
              2. Composición de nuestras paredes
            </h2>
            <p className="mt-4 text-pretty leading-relaxed text-muted-foreground sm:text-lg">
              Cada pared está conformada por diferentes capas de materiales que cumplen funciones
              específicas de estructura, protección, aislación y terminación.
            </p>
          </div>

          <figure data-reveal className="mt-7">
            <Image
              src="/images/sistema-panel-cerramiento.png"
              alt="Esquema del panel de cerramiento"
              width={1536}
              height={1024}
              sizes="(min-width: 1280px) 90vw, 100vw"
              quality={80}
              className="h-auto w-full"
            />
          </figure>

          <ol className="mt-7 grid gap-x-8 md:grid-cols-2">
            {WALL_LAYERS.map((layer, index) => (
              <li
                key={layer.name}
                data-reveal
                className="grid grid-cols-[2rem_1fr] gap-x-3 border-t border-border py-5"
              >
                <span className="eyebrow pt-0.5 text-primary">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-sm font-bold leading-snug sm:text-base">{layer.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {layer.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-background py-12 text-foreground md:py-16">
        <div className="container-x grid gap-x-10 gap-y-8 md:grid-cols-2">
          {SYSTEM_DETAILS.map((detail) => (
            <article key={detail.title} data-reveal className="border-t border-border pt-5">
              <h2 className="display text-2xl leading-tight sm:text-3xl">{detail.title}</h2>
              <p className="mt-3 text-pretty leading-relaxed text-muted-foreground sm:text-base">
                {detail.description}
              </p>
              {detail.image === 'lana-de-vidrio.png' && (
                <Image
                  src="/images/lana-de-vidrio.png"
                  alt={detail.imageAlt}
                  width={1320}
                  height={990}
                  sizes="(min-width: 768px) 45vw, 100vw"
                  className="mt-5 h-auto w-full"
                />
              )}
              {detail.image === 'paleta-revestimientos.png' && (
                <Image
                  src="/images/paleta-revestimientos.png"
                  alt={detail.imageAlt}
                  width={900}
                  height={1596}
                  sizes="(min-width: 768px) 30vw, 100vw"
                  className="mt-5 h-auto w-full max-w-sm"
                />
              )}
            </article>
          ))}
        </div>

        <div className="container-x mt-10 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end">
          <Link
            href="/#modelos"
            className="eyebrow inline-flex min-h-12 items-center justify-center rounded-lg border border-border px-6 transition-colors hover:border-primary hover:text-primary"
          >
            Ver modelos
          </Link>
          <Link
            href="/contacto"
            className="eyebrow inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-6 text-primary-foreground transition-colors hover:bg-steel hover:text-steel-foreground"
          >
            Contactar a un asesor
          </Link>
        </div>
      </section>
    </>
  )
}
