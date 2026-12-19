'use client'

import Image from 'next/image'
import Link from 'next/link'
import { developerInquiryUrl, NAV, SITE } from '@/lib/site'

const linkClass =
  'eyebrow inline-flex min-h-9 items-center gap-2 text-steel-muted transition-colors hover:text-primary'

export function SiteFooter({ homePrefix = '' }: { homePrefix?: string }) {
  const developmentUrl = developerInquiryUrl()
  const homeHref = `${homePrefix}#inicio`

  return (
    <footer
      data-mobile-cta-hide
      className="relative overflow-hidden bg-steel pb-[max(2rem,env(safe-area-inset-bottom))] text-steel-foreground"
    >
      <div aria-hidden className="hatch h-2 text-steel-foreground/10 md:h-3" />
      <div aria-hidden className="pointer-events-none absolute -right-32 top-12 size-80 rounded-full bg-primary/10 blur-3xl" />

      <div className="container-x relative">
        <div className="grid gap-6 py-8 md:grid-cols-2 md:items-center lg:grid-cols-12">
          <div className="flex flex-col gap-2 md:col-span-1 lg:col-span-4">
            {homeHref.startsWith('#') ? (
              <a
                href={homeHref}
                aria-label="CONTE Construcción, volver al inicio"
                className="inline-flex min-h-9 items-center self-start"
              >
                <Image
                  src="/images/conte-logo.png"
                  alt="CONTE Construcción"
                  width={200}
                  height={40}
                  className="h-8 w-auto md:h-10"
                />
              </a>
            ) : (
              <Link
                href={homeHref}
                prefetch={false}
                aria-label="CONTE Construcción, volver al inicio"
                className="inline-flex min-h-9 items-center self-start"
              >
                <Image
                  src="/images/conte-logo.png"
                  alt="CONTE Construcción"
                  width={200}
                  height={40}
                  className="h-8 w-auto md:h-10"
                />
              </Link>
            )}
          </div>

          <nav
            aria-label="Pie de página"
            className="flex flex-wrap gap-x-5 gap-y-1 border-t border-steel-border pt-3 md:col-span-1 md:border-0 md:pt-0 lg:col-span-8 lg:items-center lg:justify-end"
          >
            {NAV.map((item) => {
              const href = item.href.startsWith('#') ? `${homePrefix}${item.href}` : item.href
              return href.startsWith('#') ? (
                <a key={item.href} href={href} className={linkClass}>
                  {item.label}
                </a>
              ) : (
                <Link key={item.href} href={href} prefetch={false} className={linkClass}>
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-steel-border py-4 sm:flex-row sm:items-center sm:justify-between">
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
