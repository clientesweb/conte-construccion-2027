'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { SCROLL_TO_EVENT } from '@/lib/events'
import { modelInquiryUrl, NAV } from '@/lib/site'
import { cn } from '@/lib/utils'
import { useSelection } from './selection-provider'
import { WhatsAppIcon } from './whatsapp-icon'

const SECTION_IDS = Array.from(new Set([...NAV.map((item) => item.href.slice(1)), 'inicio', 'contacto']))

export function SiteHeader() {
  const pathname = usePathname()
  const { model, color } = useSelection()
  const sectionHref = (href: string) => (pathname === '/' ? href : `/${href}`)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false)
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

  useEffect(() => setOpen(false), [pathname])

  const goTo = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setOpen(false)
    if (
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
          'fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] text-steel-foreground transition-[transform,background-color,border-color] duration-500',
          hidden && !open ? '-translate-y-full' : 'translate-y-0',
          scrolled || open
            ? 'border-b border-steel-border bg-steel/90 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent',
        )}
      >
        <div className="container-x flex h-16 items-center justify-between gap-6 md:h-[72px]">
          <a
            href={sectionHref('#inicio')}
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
          </a>

          <nav aria-label="Principal" className="hidden items-center gap-8 lg:flex">
            {NAV.map((item) => {
              const isActive = active === item.href.slice(1)
              return (
                <a
                  key={item.href}
                  href={sectionHref(item.href)}
                  aria-current={isActive ? 'location' : undefined}
                  className={cn(
                    'eyebrow relative py-2 transition-colors hover:text-primary',
                    isActive ? 'text-primary' : 'text-steel-foreground/80',
                  )}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href={inquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="eyebrow hidden items-center gap-2 bg-primary px-5 py-3.5 text-primary-foreground transition-colors hover:bg-steel-foreground active:scale-[0.98] md:inline-flex"
            >
              Consultar
              <WhatsAppIcon className="size-5 shrink-0 text-[#25D366]" />
            </a>
            <button
              ref={toggle}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="menu-movil"
              aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
              className="relative z-50 -mr-2 inline-flex h-11 min-w-11 items-center justify-center gap-2 px-2 lg:hidden"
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
        </div>
        <div
          id="scroll-progress"
          aria-hidden
          className="absolute bottom-[-1px] left-0 h-[2px] w-full origin-left scale-x-0 bg-primary"
        />
      </header>

      <div
        id="menu-movil"
        inert={!open}
        className={cn(
          'fixed inset-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-steel pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] pb-[max(2rem,calc(env(safe-area-inset-bottom)+1rem))] pt-[calc(5.5rem+env(safe-area-inset-top))] text-steel-foreground transition-[opacity,visibility] duration-300 lg:hidden',
          open ? 'visible opacity-100' : 'invisible opacity-0',
        )}
      >
        <nav aria-label="Menú móvil" className="my-auto flex flex-col py-4">
          {NAV.map((item, index) => {
            const isActive = active === item.href.slice(1)
            return (
              <a
                key={item.href}
                href={sectionHref(item.href)}
                onClick={(event) => goTo(event, item.href)}
                aria-current={isActive ? 'location' : undefined}
                style={{ transitionDelay: open ? `${index * 50 + 100}ms` : '0ms' }}
                className={cn(
                  'display flex min-h-14 items-baseline border-b border-steel-border py-3 text-[clamp(1.5rem,6svh,2.5rem)] transition-all duration-500 hover:text-primary',
                  isActive && 'text-primary',
                  open ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0',
                )}
              >
                {item.label}
              </a>
            )
          })}
        </nav>
        <a
          href={inquiryUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpen(false)}
          className="eyebrow flex min-h-14 shrink-0 items-center justify-between bg-primary px-6 py-5 text-primary-foreground active:scale-[0.98]"
        >
          Consultar por {model.name}
          <WhatsAppIcon className="size-5 shrink-0 text-[#25D366]" />
        </a>
      </div>
    </>
  )
}
