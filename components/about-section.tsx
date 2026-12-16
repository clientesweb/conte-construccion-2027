import Image from 'next/image'
import { Heading } from './heading'
import { SelectionInquiryLink } from './selection-inquiry-link'

const STORY = [
  'CONTE CONSTRUCCIÓN nace como la evolución de una trayectoria familiar iniciada en el año 2010, junto a José Alberto Conte, a través de nuestra empresa familiar Viviendas Tu Casa.',
  'Con más de 15 años de experiencia en el sector, hemos construido y entregado viviendas en distintos puntos del país, consolidando nuestra trayectoria sobre la base de la responsabilidad, la calidad constructiva y la confianza de nuestros clientes.',
  'Actualmente, bajo la dirección de Fernando Conte, iniciamos una nueva etapa empresarial, especializada en el desarrollo de viviendas de estilo moderno y minimalista, incorporando materiales de primera calidad, nuevas tecnologías constructivas y terminaciones de categoría superior.',
  'Contamos con un equipo de profesionales que asesora, acompaña y supervisa cada proyecto, desde la elección del diseño hasta el montaje de la vivienda.',
  'Nuestro objetivo es ofrecer soluciones habitacionales innovadoras, funcionales y personalizadas, combinando experiencia, diseño, confort y calidad constructiva.',
]

export function AboutSection() {
  return (
    <section id="nosotros" className="relative bg-background py-20 md:py-28 lg:py-32">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-20">
        <div data-reveal className="lg:col-span-5">
          <div className="relative aspect-[5/4] overflow-hidden bg-steel sm:aspect-[16/10] lg:aspect-[4/5]">
            <div data-parallax="7" className="absolute inset-x-0 -top-[10%] h-[120%]">
              <Image
                src="/images/models/modena-1.jpg"
                alt="Vista exterior de la vivienda modelo Modena"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                quality={75}
                className="object-cover object-[35%_50%]"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <Heading className="text-4xl sm:text-5xl lg:text-6xl">Construyendo el futuro con innovación</Heading>

          <div className="mt-7 max-w-2xl space-y-4 md:mt-8">
            {STORY.map((paragraph) => (
              <p
                key={paragraph}
                data-reveal
                className="text-pretty text-base leading-relaxed text-muted-foreground md:text-lg"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div data-reveal data-mobile-cta-hide className="mt-8">
            <SelectionInquiryLink label="Hablemos de tu proyecto" />
          </div>
        </div>
      </div>
    </section>
  )
}
