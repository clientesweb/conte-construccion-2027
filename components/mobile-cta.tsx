'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Play } from 'lucide-react'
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
  const [modelPageReached, setModelPageReached] = useState(false)
  const [ctaSuppressed, setCtaSuppressed] = useState(false)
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

  const visible = (isModelPage ? modelPageReached : includedReached) && !ctaSuppressed

  return (
    <div
      inert={!visible}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 border-t border-steel-border bg-steel/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 text-steel-foreground backdrop-blur-md transition-transform duration-500 lg:hidden',
        visible ? 'translate-y-0' : 'translate-y-full',
      )}
    >
      {isModelPage ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-4">
            <p className="eyebrow truncate text-steel-muted">Modelo {model.name}</p>
            <p className="truncate font-semibold">{formatPrice(model.price, model.currency)}</p>
          </div>
          <div className={cn('grid gap-2', hasTour ? 'grid-cols-2' : 'grid-cols-1')}>
            {hasTour && (
              <button
                type="button"
                onClick={(event) =>
                  window.dispatchEvent(
                    new CustomEvent(MODEL_TOUR_OPEN_EVENT, { detail: event.currentTarget }),
                  )
                }
                className="eyebrow inline-flex min-h-12 items-center justify-center gap-2 border border-steel-border px-3 py-3 text-steel-foreground"
              >
                <Play className="size-4 fill-current" aria-hidden />
                Recorrer
              </button>
            )}
            <a
              href={inquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="eyebrow inline-flex min-h-12 items-center justify-center gap-2 bg-primary px-3 py-3 text-primary-foreground"
            >
              Consultar
              <WhatsAppIcon className="size-5 shrink-0 text-[#25D366]" />
            </a>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="eyebrow truncate text-steel-muted">Modelo {model.name}</p>
            <p className="truncate font-semibold">{formatPrice(model.price, model.currency)}</p>
          </div>
          <a
            href={inquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="eyebrow inline-flex min-h-12 shrink-0 items-center gap-2 bg-primary px-5 py-3 text-primary-foreground"
          >
            Consultar
            <WhatsAppIcon className="size-5 shrink-0 text-[#25D366]" />
          </a>
        </div>
      )}
    </div>
  )
}
