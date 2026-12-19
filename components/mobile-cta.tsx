'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, Play } from 'lucide-react'
import { formatPrice } from '@/lib/models'
import { cn } from '@/lib/utils'
import { MODEL_TOUR_OPEN_EVENT } from '@/lib/events'
import { modelInquiryUrl } from '@/lib/site'
import { useSelection } from './selection-provider'
import { WhatsAppIcon } from './whatsapp-icon'

export function MobileCta() {
  const pathname = usePathname()
  const { model, color } = useSelection()
  const [includedReached, setIncludedReached] = useState(false)
  const [homePageReached, setHomePageReached] = useState(false)
  const [modelPageReached, setModelPageReached] = useState(false)
  const [ctaSuppressed, setCtaSuppressed] = useState(false)
  const isHomePage = pathname === '/'
  const isModelPage = pathname.startsWith('/modelos/')
  const hasTour = isModelPage && model.id === 'modena'
  const inquiryUrl = modelInquiryUrl(model, color)

  useEffect(() => {
    setCtaSuppressed(false)
    const included = document.getElementById('incluye')
    let frame = 0
    const updateVisibility = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        setHomePageReached(window.scrollY > window.innerHeight * 0.15)
        setIncludedReached(
          included !== null && included.getBoundingClientRect().top <= window.innerHeight * 0.75,
        )
        setModelPageReached(window.scrollY > window.innerHeight * 0.45)
      })
    }
    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    window.addEventListener('resize', updateVisibility)

    const suppressedTargets: Element[] = []
    const contact = document.getElementById('contacto')
    if (contact) suppressedTargets.push(contact)
    document
      .querySelectorAll('[data-mobile-cta-hide]')
      .forEach((target) => suppressedTargets.push(target))

    const visibleTargets = new Set<Element>()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visibleTargets.add(entry.target)
          else visibleTargets.delete(entry.target)
        })
        setCtaSuppressed(visibleTargets.size > 0)
      },
      { threshold: 0.1 },
    )
    suppressedTargets.forEach((target) => observer.observe(target))

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', updateVisibility)
      window.removeEventListener('resize', updateVisibility)
      observer.disconnect()
    }
  }, [pathname])

  const visible =
    (isHomePage
      ? homePageReached
      : isModelPage
        ? modelPageReached
        : includedReached) && !ctaSuppressed

  const ctaLink = (className: string) => (
    <a
      href={inquiryUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'eyebrow group inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-primary py-1 pl-5 pr-1 text-primary-foreground transition-transform active:scale-[0.97]',
        className,
      )}
    >
      Consultar
      <span className="grid size-10 place-items-center rounded-full bg-steel transition-transform duration-300 group-hover:scale-110">
        <WhatsAppIcon className="size-5 shrink-0 text-[#25D366]" />
      </span>
      <span className="sr-only"> (se abre en una pestaña nueva)</span>
    </a>
  )

  const summary = (
    <div className="min-w-0 flex-1">
      <p className="eyebrow truncate text-steel-muted">Modelo {model.name}</p>
      <p
        className="display truncate text-[clamp(0.85rem,4vw,1.125rem)] leading-tight"
        style={{ fontStretch: '110%' }}
      >
        {formatPrice(model.price, model.currency)}
      </p>
    </div>
  )

  return (
    <div
      inert={!visible}
      className={cn(
        'fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-pop bg-steel/90 p-2.5 text-steel-foreground shadow-2xl shadow-black/40 ring-1 ring-steel-border backdrop-blur-md transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] lg:hidden',
        visible ? 'translate-y-0' : 'translate-y-[calc(100%+2rem)]',
      )}
    >
      <div className={cn(isHomePage ? 'w-full' : 'flex items-center gap-2 pl-3')}>
        {isHomePage ? (
          <a
            href={inquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="eyebrow group inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-lg bg-primary py-1 pl-4 pr-1 text-primary-foreground transition-transform active:scale-[0.97]"
          >
            <span className="inline-flex items-center gap-2.5">
              <WhatsAppIcon className="size-5 shrink-0 text-[#25D366]" />
              Hablá con un asesor
            </span>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-steel text-steel-foreground transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight className="size-4" aria-hidden />
            </span>
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
        ) : (
          <>
            {summary}
            {hasTour && (
              <button
                type="button"
                aria-label="Recorrer la vivienda"
                onClick={(event) =>
                  window.dispatchEvent(
                    new CustomEvent(MODEL_TOUR_OPEN_EVENT, { detail: event.currentTarget }),
                  )
                }
                className="grid size-11 shrink-0 place-items-center rounded-full border border-steel-foreground/30 text-steel-foreground transition-colors active:scale-[0.97] active:bg-steel-foreground/10"
              >
                <Play className="size-4 fill-current" aria-hidden />
              </button>
            )}
            {ctaLink('shrink-0')}
          </>
        )}
      </div>
    </div>
  )
}
