import { SITE, whatsappUrl } from '@/lib/site'

export function CustomProjectCta() {
  const inquiryUrl = whatsappUrl(
    `Hola ${SITE.name}, quiero cotizar un proyecto a medida o compartir mi plano.`,
  )

  return (
    <section data-mobile-cta-hide className="container-x py-10 md:py-16">
      <div
        data-reveal
        className="tone-orange relative overflow-hidden rounded-pop bg-background px-6 py-10 text-center text-foreground sm:px-10 sm:py-14 md:px-16 md:py-20"
      >
        <p className="eyebrow">Proyecto a medida</p>
        <h2 className="display mx-auto mt-3 max-w-4xl text-[clamp(1.25rem,8vw,2.25rem)] md:text-6xl">
          ¿Tenés tu plano o una idea?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base font-medium sm:text-lg">
          Diseñamos y cotizamos tu casa a medida.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
          <a
            href={inquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-14 items-center justify-center rounded-lg bg-primary px-7 text-base font-bold text-primary-foreground transition-transform hover:scale-[1.03] active:scale-95 sm:px-8"
          >
            Cotizar mi proyecto
          </a>
          <a
            href="#modelos"
            className="inline-flex min-h-14 items-center justify-center rounded-lg border-2 border-foreground/40 px-7 text-base font-bold text-foreground transition-colors hover:bg-foreground/10 sm:px-8"
          >
            Ver modelos
          </a>
        </div>
      </div>
    </section>
  )
}
