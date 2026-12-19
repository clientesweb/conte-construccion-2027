import { Plus } from 'lucide-react'
import type { HouseModel } from '@/lib/models'
import { SITE, whatsappUrl } from '@/lib/site'

type FaqGroup = {
  title: string
  items: string[]
}

type FaqAnswer = {
  paragraphs: string[]
  groups?: FaqGroup[]
  closing?: string
}

type FaqItem = {
  question: string
  answer: FaqAnswer
}

const FAQS: FaqItem[] = [
  {
    question: '¿Qué sistema constructivo utilizan?',
    answer: {
      paragraphs: [
        'Utilizamos un sistema de construcción en seco de categoría premium, mediante paneles preensamblados con estructura de madera de 3 × 1 pulgadas, revestimiento interior en placas de Durlock y exterior en placas OSB y fibrocemento.',
        'Nuestro sistema incorpora aberturas de aluminio línea Módena, puertas de diseño moderno y aislación térmica y acústica, brindando confort y resistencia, con una estética moderna y terminaciones de calidad.',
      ],
    },
  },
  {
    question: '¿Qué incluye el precio de la vivienda?',
    answer: {
      paragraphs: ['El precio de la vivienda incluye:'],
      groups: [
        {
          title: 'Equipamiento y terminaciones',
          items: [
            'Estructura de paneles preensamblados.',
            'Revestimientos interiores y exteriores.',
            'Aislación térmica y acústica.',
            'Cubierta de techo.',
            'Aberturas de aluminio línea Módena.',
            'Puertas de diseño moderno.',
            'Cañerías de agua fría y caliente en termofusión, instaladas dentro de las paredes.',
            'Preinstalación eléctrica mediante caños corrugados y cajas, distribuidos en paredes y cielorrasos.',
            'Revestimiento exterior Revear, con una amplia variedad de colores a elección.',
            'Cielorrasos completamente pintados.',
            'Pintura interior bonificada para su posterior aplicación por parte del cliente.',
          ],
        },
        {
          title: 'Trabajos a cargo del cliente',
          items: [
            'Ejecución de la platea de hormigón, según las especificaciones técnicas brindadas por nuestra empresa.',
            'Ejecución de desagües y conexión a la red de agua.',
            'Finalización de la instalación eléctrica.',
            'Ejecución de carpeta de nivelación.',
            'Colocación de pisos cerámicos.',
            'Aplicación de la pintura interior bonificada.',
          ],
        },
      ],
    },
  },
  {
    question: '¿Cuánto tiempo demora la entrega?',
    answer: {
      paragraphs: ['El plazo de entrega es de 25 días a partir de la firma del contrato.'],
    },
  },
  {
    question: '¿Puedo personalizar el diseño y la distribución?',
    answer: {
      paragraphs: [
        'Sí, podés personalizar el diseño y la distribución de los ambientes según tus gustos y necesidades, siempre que se respete la superficie total del modelo de vivienda elegido.',
      ],
    },
  },
  {
    question: '¿Qué tipo de platea necesito?',
    answer: {
      paragraphs: [
        'Para instalar nuestras viviendas se contempla una platea de hormigón de 8 a 10 cm de espesor, reforzada con malla SIMA de Ø 4,2 mm, sobre un terreno previamente nivelado y compactado.',
        'Una vez contratado el proyecto, te brindamos las medidas y especificaciones técnicas para realizarla correctamente. También ofrecemos el servicio de construcción de plateas de hormigón.',
      ],
    },
  },
  {
    question: '¿Realizan instalaciones en todo el país?',
    answer: {
      paragraphs: [
        'Sí, realizamos traslados e instalaciones de nuestras viviendas en todo el territorio argentino.',
      ],
    },
  },
  {
    question: '¿Qué modalidades de pago ofrecen?',
    answer: {
      paragraphs: ['El pago se distribuye en tres etapas:'],
      groups: [
        {
          title: 'Etapas de pago',
          items: [
            '5% para reservar la vivienda, en concepto de seña.',
            '15% al firmar el contrato, completando un anticipo inicial del 20%.',
            '80% restante al momento de la instalación.',
          ],
        },
      ],
      closing: 'Con solo el 5% del valor total de la vivienda podés dar el primer paso hacia tu casa propia.',
    },
  },
  {
    question: '¿Qué garantía tienen las viviendas?',
    answer: {
      paragraphs: [
        'Consultanos por el plazo y el alcance de la garantía aplicables a tu vivienda; te compartimos las condiciones vigentes para tu proyecto antes de avanzar con la contratación.',
      ],
    },
  },
  {
    question: '¿Qué tipo de aislación térmica y acústica poseen?',
    answer: {
      paragraphs: [
        'Las paredes exteriores incorporan lana de vidrio con doble aluminio y membrana Wichi. En el techo se utiliza membrana Wichi con poliespuma. Esta solución está diseñada para brindar confort térmico y acústico durante todo el año.',
      ],
    },
  },
  {
    question: '¿Qué trabajos quedan a cargo del cliente?',
    answer: {
      paragraphs: ['Quedan a cargo del cliente los siguientes trabajos:'],
      groups: [
        {
          title: 'Preparación y terminaciones',
          items: [
            'Ejecución de la platea de hormigón, según las especificaciones técnicas brindadas por nuestra empresa.',
            'Ejecución de desagües y conexión a la red de agua.',
            'Finalización de la instalación eléctrica.',
            'Ejecución de carpeta de nivelación.',
            'Colocación de pisos cerámicos.',
            'Aplicación de la pintura interior bonificada.',
          ],
        },
      ],
    },
  },
]

const MODEL_FAQ_QUESTIONS = new Set([
  '¿Qué incluye el precio de la vivienda?',
  '¿Cuánto tiempo demora la entrega?',
  '¿Qué tipo de platea necesito?',
  '¿Realizan instalaciones en todo el país?',
  '¿Qué modalidades de pago ofrecen?',
])

export function FaqSection({ model }: { model?: HouseModel } = {}) {
  const faqs = model
    ? FAQS.filter(({ question }) => MODEL_FAQ_QUESTIONS.has(question)).map((item) => {
        if (item.question !== '¿Cuánto tiempo demora la entrega?') return item
        return {
          ...item,
          question: `¿Cuándo se entrega el modelo ${model.name}?`,
          answer: {
            paragraphs: [
              `El plazo estimado de entrega del modelo ${model.name} es de ${model.deliveryDays} días desde la firma del contrato.`,
            ],
          },
        }
      })
    : FAQS

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: [
          ...answer.paragraphs,
          ...(answer.groups ?? []).flatMap(({ title, items }) => [title, ...items]),
          ...(answer.closing ? [answer.closing] : []),
        ].join(' '),
      },
    })),
  }

  const questionUrl = whatsappUrl(
    model
      ? `Hola ${SITE.name}, me interesa el modelo ${model.name} (${model.area} m²) y quisiera resolver algunas dudas.`
      : `Hola ${SITE.name}, tengo una consulta sobre las viviendas.`,
  )

  return (
    <section
      id={model ? `preguntas-${model.id}` : 'preguntas'}
      className="container-x scroll-mt-24 py-14 md:py-20"
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div data-reveal>
          <p className="eyebrow text-muted-foreground">Preguntas frecuentes</p>
          <h2 className={`display mt-3 ${model ? 'text-3xl sm:text-4xl md:text-5xl' : 'text-4xl md:text-6xl'}`}>
            {model ? `Resolvamos tus dudas sobre ${model.name}` : 'Lo que conviene saber antes de empezar'}
          </h2>
          <p className="mt-4 max-w-md text-muted-foreground">
            {model
              ? 'Conocé qué incluye, cómo se entrega y qué necesitás para avanzar.'
              : '¿Te quedó otra duda? Escribinos y la conversamos.'}
          </p>
          <a
            href={questionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-7 font-bold text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95"
          >
            {model ? `Consultar por ${model.name}` : 'Hacer una consulta'}
          </a>
        </div>

        <div data-reveal className="divide-y divide-border border-y border-border">
          {faqs.map(({ question, answer }) => (
            <details key={question} className="group py-1">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-left text-base font-bold sm:text-lg [&::-webkit-details-marker]:hidden">
                {question}
                <Plus
                  className="size-6 shrink-0 text-primary transition-transform duration-300 group-open:rotate-45"
                  aria-hidden
                />
              </summary>
              <div className="max-w-2xl space-y-4 pb-5 leading-relaxed text-muted-foreground">
                {answer.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {answer.groups?.map(({ title, items }) => (
                  <div key={title}>
                    <h3 className="mb-2 text-sm font-bold text-foreground">{title}</h3>
                    <ul className="list-disc space-y-1.5 pl-5">
                      {items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
                {answer.closing && (
                  <p className="font-semibold text-foreground">{answer.closing}</p>
                )}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
