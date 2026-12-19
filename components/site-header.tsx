'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronRight, Menu, X } from 'lucide-react'
import { SCROLL_TO_EVENT } from '@/lib/events'
import { MODELS } from '@/lib/models'
import { modelInquiryUrl, NAV } from '@/lib/site'
import { cn } from '@/lib/utils'
import { useSelection } from './selection-provider'
import { WhatsAppIcon } from './whatsapp-icon'

const SECTION_IDS = Array.from(
  new Set([
    ...NAV.filter((item) => item.href.startsWith('#')).map((item) => item.href.slice(1)),
    'inicio',
    'contacto',
  ]),
)

export function SiteHeader() {
  const pathname = usePathname()
  const { model, color } = useSelection()
  const sectionHref = (href: string) =>
    href.startsWith('#') ? (pathname === '/' ? href : `/${href}`) : href
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
  const [modelsOpen, setModelsOpen] = useState(false)
  const [active, setActive] = useState('')
  const toggle = useRef<HTMLButtonElement>(null)
  const inquiryUrl = modelInquiryUrl(model, color)

  useEffect(() => {
    let lastY = Math.max(0, window.scrollY)
    let ticking = false

    const update = () => {
      const y = Math.max(0, window.scrollY)
      const hideAfter = Math.max(320, window.innerHeight * 0.6)
      setScrolled(y > 24)
      if (y > hideAfter && y - lastY > 8) setHidden(true)
      else if (lastY - y > 8 || y <= hideAfter) setHidden(false)
      lastY = y
      ticking = false
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (pathname !== '/') {
      setActive('')
      return
    }

    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el),
    )
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id === 'inicio' ? '' : entry.target.id)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [pathname])

  useEffect(() => {
    if (pathname !== '/' || !window.location.hash) return

    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(window.location.hash.slice(1))
      if (!target) return
      target.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start',
      })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        setModelsOpen(false)
        toggle.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onChange = () => {
      if (desktop.matches) setOpen(false)
    }
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    setOpen(false)
    setModelsOpen(false)
  }, [pathname])

  const goTo = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false)
    setModelsOpen(false)
    if (
      !href.startsWith('#') ||
      pathname !== '/' ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return
    }

    const target = document.getElementById(href.slice(1))
    if (!target) return
    event.preventDefault()
    window.dispatchEvent(new CustomEvent(SCROLL_TO_EVENT, { detail: { target, hash: href } }))
  }

  return (
    <>
      <header
        onFocusCapture={() => setHidden(false)}
        className={cn(
          'fixed inset-x-0 top-0 z-50 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pt-[max(0.5rem,env(safe-area-inset-top))] text-steel-foreground transition-transform duration-500 md:pl-[max(1.5rem,env(safe-area-inset-left))] md:pr-[max(1.5rem,env(safe-area-inset-right))] md:pt-[max(0.75rem,env(safe-area-inset-top))]',
          hidden && !open ? '-translate-y-full' : 'translate-y-0',
        )}
      >
        <div
          className={cn(
            'relative mx-auto flex h-14 max-w-[90rem] items-center justify-between gap-4 rounded-full pl-5 pr-2 transition-[background-color,box-shadow,backdrop-filter] duration-500 md:h-16 md:pl-7',
            scrolled || open
              ? 'bg-steel/85 shadow-xl shadow-black/25 ring-1 ring-steel-border backdrop-blur-md'
              : 'bg-transparent ring-1 ring-transparent',
          )}
        >
          <Link
            href={sectionHref('#inicio')}
            prefetch={false}
            onClick={(event) => goTo(event, '#inicio')}
            aria-label="CONTE Construcción, ir al inicio"
            className="relative z-50 flex min-h-11 shrink-0 items-center"
          >
            <Image
              src="/images/conte-logo.png"
              alt="CONTE Construcción"
              width={125}
              height={25}
              priority
              className="h-6 w-auto"
            />
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => {
              const isActive = item.href.startsWith('/')
                ? pathname === item.href
                : active === item.href.slice(1)
              return (
                <Link
                  key={item.href}
                  href={sectionHref(item.href)}
                  prefetch={item.href.startsWith('/')}
                  onClick={(event) => goTo(event, item.href)}
                  aria-current={isActive ? 'location' : undefined}
                  className={cn(
                    'eyebrow rounded-full px-4 py-2.5 transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-steel-foreground/80 hover:bg-steel-foreground/10 hover:text-steel-foreground',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={inquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="eyebrow group hidden min-h-11 items-center gap-3 rounded-lg bg-primary py-1.5 pl-5 pr-1.5 text-primary-foreground transition-colors hover:bg-steel-foreground active:scale-[0.97] md:inline-flex"
            >
              Consultar
              <span className="grid size-8 place-items-center rounded-full bg-steel transition-transform duration-300 group-hover:scale-110">
                <WhatsAppIcon className="size-4 shrink-0 text-[#25D366]" />
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </span>
            </a>
            <button
              ref={toggle}
              type="button"
              onClick={() => {
                const nextOpen = !open
                setOpen(nextOpen)
                if (!nextOpen) setModelsOpen(false)
              }}
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              className={cn(
                'relative z-50 inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 transition-colors active:scale-[0.97] lg:hidden',
                open
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-steel-foreground/10 text-steel-foreground',
              )}
            >
              {open ? (
                <>
                  <X className="size-6" aria-hidden />
                  <span className="eyebrow">Cerrar</span>
                </>
              ) : (
                <>
                  <Menu className="size-6" aria-hidden />
                  <span className="eyebrow">Menú</span>
                </>
              )}
            </button>
          </div>
          <div
            id="scroll-progress"
            aria-hidden
            className="absolute inset-x-6 bottom-0 h-[2px] origin-left scale-x-0 rounded-full bg-primary md:inset-x-8"
          />
        </div>
      </header>

      <div
        id="menu-movil"
        inert={!open}
        className={cn(
          'fixed inset-0 z-40 flex flex-col overflow-y-auto overflow-x-hidden overscroll-contain bg-steel pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pb-[max(2rem,calc(env(safe-area-inset-bottom)+1rem))] pt-[calc(5.5rem+env(safe-area-inset-top))] text-steel-foreground transition-[opacity,visibility] duration-300 lg:hidden',
          open ? 'visible opacity-100' : 'invisible opacity-0',
        )}
      >
        <nav aria-label="Menú móvil" className="relative my-auto flex flex-col py-4">
          {NAV.map((item, index) => {
            const isActive = item.href.startsWith('/')
              ? pathname === item.href
              : active === item.href.slice(1)
            return (
              <Link
                key={item.href}
                href={sectionHref(item.href)}
                prefetch={item.href.startsWith('/')}
                onClick={(event) => goTo(event, item.href)}
                aria-current={isActive ? 'location' : undefined}
                style={{ transitionDelay: open ? `${index * 50 + 100}ms` : '0ms' }}
                className={cn(
                  'display flex min-h-12 min-w-0 items-center justify-between gap-4 border-b border-steel-border py-2 text-[clamp(1rem,4vw,1.35rem)] transition-all duration-500 hover:text-primary',
                  isActive && 'text-primary',
                  open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
                )}
              >
                <span className="min-w-0 flex-1 break-words">{item.label}</span>
                <span aria-hidden className={cn('shrink-0 text-[0.6em] text-primary', isActive ? 'opacity-100' : 'opacity-0')}>
                  ✦
                </span>
              </Link>
            )
          })}
        </nav>
        <section aria-labelledby="menu-modelos-title" className="relative mb-4">
          <h2 id="menu-modelos-title" className="m-0">
            <button
              type="button"
              aria-expanded={modelsOpen}
              aria-controls="menu-modelos-list"
              onClick={() => setModelsOpen((value) => !value)}
              className="group flex min-h-11 w-full items-center justify-between gap-3 border-y border-steel-border py-2 text-left"
            >
              <span className="flex items-center gap-3">
                <span aria-hidden className="h-px w-6 bg-primary" />
                <span className="eyebrow text-steel-muted">Elegí tu modelo</span>
              </span>
              <ChevronDown
                aria-hidden
                className={cn('size-4 text-primary transition-transform', modelsOpen && 'rotate-180')}
              />
            </button>
          </h2>
          {!modelsOpen ? null : (
            <nav id="menu-modelos-list" aria-label="Modelos de vivienda" className="mt-2 grid grid-cols-2 gap-2">
              {MODELS.map((item) => {
                const isActive = pathname === `/modelos/${item.id}`
                return (
                  <Link
                    key={item.id}
                    href={`/modelos/${item.id}`}
                    prefetch={false}
                    onClick={() => {
                      setOpen(false)
                      setModelsOpen(false)
                    }}
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      'group flex min-h-12 min-w-0 items-center justify-between gap-2 rounded-lg border border-steel-border bg-steel-foreground/[0.04] px-3 py-2 transition-colors hover:border-primary/60 hover:bg-primary/10',
                      isActive && 'border-primary bg-primary/10',
                    )}
                  >
                    <span className="min-w-0">
                      <span className={cn('display block truncate text-[0.7rem] leading-tight', isActive && 'text-primary')}>
                        {item.name}
                      </span>
                      <span className="mt-0.5 block truncate text-[0.6rem] text-steel-muted">
                        {item.area} m² · {item.bedrooms} dorm.
                      </span>
                    </span>
                    <ChevronRight
                      aria-hidden
                      className={cn(
                        'size-3.5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5',
                        isActive && 'translate-x-0.5',
                      )}
                    />
                  </Link>
                )
              })}
            </nav>
          )}
        </section>
        <a
          href={inquiryUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpen(false)}
          className="eyebrow group relative flex min-h-12 shrink-0 items-center justify-between gap-4 rounded-lg bg-primary py-2 pl-5 pr-2 text-primary-foreground active:scale-[0.97]"
        >
          Consultar por {model.name}
          <span className="grid size-9 place-items-center rounded-full bg-steel">
            <WhatsAppIcon className="size-4 shrink-0 text-[#25D366]" />
          </span>
          <span className="sr-only"> (se abre en una pestaña nueva)</span>
        </a>
      </div>
    </>
  )
}
