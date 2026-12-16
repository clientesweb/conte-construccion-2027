'use client'

import Image from 'next/image'
import { developerInquiryUrl, NAV, SITE } from '@/lib/site'

const linkClass =
  'eyebrow inline-flex min-h-9 items-center gap-2 text-steel-muted transition-colors hover:text-primary'

export function SiteFooter({ homePrefix = '' }: { homePrefix?: string }) {
  const developmentUrl = developerInquiryUrl()

  return (
    <footer
      data-mobile-cta-hide
      className="relative bg-steel pb-[max(2rem,env(safe-area-inset-bottom))] text-steel-foreground"
    >
      <div aria-hidden className="hatch h-2 text-steel-foreground/10 md:h-3" />

      <div className="container-x py-8 md:py-12">
        <div className="grid gap-6 md:grid-cols-2 md:items-center lg:grid-cols-12">
          <div className="flex flex-col gap-2 md:col-span-1 lg:col-span-4">
            <a
              href={`${homePrefix}#inicio`}
              aria-label="CONTE Construcción, volver al inicio"
              className="inline-flex min-h-9 items-center self-start"
            >
              <Image
                src="/images/conte-logo.png"
                alt="CONTE Construcción"
                width={125}
                height={25}
                className="h-6 w-auto"
              />
            </a>
            <p className="max-w-xs text-sm text-steel-muted">Viviendas modernas y minimalistas.</p>
          </div>

          <nav
            aria-label="Pie de página"
            className="flex flex-wrap gap-x-5 gap-y-1 border-t border-steel-border pt-3 md:col-span-1 md:border-0 md:pt-0 lg:col-span-8 lg:items-center lg:justify-end"
          >
            {NAV.map((item) => (
              <a key={item.href} href={`${homePrefix}${item.href}`} className={linkClass}>
                {item.label}
              </a>
            ))}
            <a href={`${homePrefix}#contacto`} className={linkClass}>
              Contacto
            </a>
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-steel-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-steel-muted">
            © {SITE.year} {SITE.name}.
          </p>
          <a
            href={developmentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-steel-muted transition-colors hover:text-primary"
          >
            Desarrollado por <span className="font-semibold text-steel-foreground">Duality Domain</span>
          </a>
        </div>
      </div>
    </footer>
  )
}
