'use client'

import Image from 'next/image'
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  MODEL_TOUR_CURTAIN_COMPLETE_EVENT,
  MODEL_TOUR_CURTAIN_EVENT,
  MODEL_TOUR_OPEN_EVENT,
} from '@/lib/events'
import { DEFAULT_TOUR, type TourData } from './plan-tour'

/* ---------------------------------------------------------------------------
   Recorrido inmersivo a pantalla completa

   Estructura
   - Escenario: foto (render con arrastre para mirar) o plano con el marcador.
   - Panel: en vertical es una hoja inferior; en horizontal / escritorio es una
     columna lateral. El escenario nunca queda tapado por el panel.
   - Minimapa en la foto para saber siempre dónde estás (toca para ver el plano).

   Controles
   - Táctil: tocá un ambiente del plano, deslizá en el plano, arrastrá la foto.
   - Teclado: ← → ambientes, Shift + ← → mirar, M plano, Esc salir.
   --------------------------------------------------------------------------- */

type Pt = [number, number]
type Photo = { file: string; x: number }

const DIR = '/images/models/tour/'
const LOOK_STEP = 12
const WALK_DELAY = 500 // deja que la foto se funda al plano antes de caminar

// x = hacia dónde mira la foto al llegar (0 izquierda, 100 derecha)
const PHOTOS: Record<string, Photo> = {
  comedor: { file: 'comedor-cocina-v2', x: 15 },
  cocina: { file: 'cocina-v2', x: 70 },
  antebano: { file: 'antebano-v2', x: 43 },
  bano: { file: 'bano-v2', x: 45 },
  dormitorio: { file: 'dormitorio-v2', x: 70 },
}
const FILES = [...new Set(Object.values(PHOTOS).map((p) => p.file))]

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])
const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Ruta más corta entre dos nodos del grafo. */
function route({ nodes, edges }: TourData, from: string, to: string): Pt[] {
  const queue: [number, string[]][] = [[0, [from]]]
  const seen = new Set<string>()
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0])
    const [d, path] = queue.shift()!
    const u = path[path.length - 1]
    if (u === to) return path.map((n) => nodes[n])
    if (seen.has(u)) continue
    seen.add(u)
    for (const [a, b] of edges) {
      const v = a === u ? b : b === u ? a : null
      if (v) queue.push([d + dist(nodes[u], nodes[v]), [...path, v]])
    }
  }
  return [nodes[to]]
}

const bounds = (polys: string[]) => {
  const p = polys.join(' ').split(' ').map((s) => s.split(',').map(Number))
  const x = p.map((q) => q[0])
  const y = p.map((q) => q[1])
  return { x: Math.min(...x), y: Math.min(...y), w: Math.max(...x) - Math.min(...x), h: Math.max(...y) - Math.min(...y) }
}

/* ── piezas chicas ──────────────────────────────────────────────────────── */

const ICONS = {
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  play: 'M8 5v14l11-7z',
  close: 'M6 6l12 12M18 6L6 18',
  enterFs: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  exitFs: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
  drag: 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4',
  zoom: 'M21 21l-5-5M10 17a7 7 0 100-14 7 7 0 000 14z',
  photo: 'M4 7h4l2-2h4l2 2h4v12H4zM12 10a3 3 0 100 6 3 3 0 000-6z',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
  chevron: 'M6 9l6 6 6-6',
} as const

function Icon({ name, className = 'size-5', filled }: { name: keyof typeof ICONS; className?: string; filled?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} shrink-0 ${filled ? 'fill-current' : ''}`}
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  )
}

/** Punto con cono de visión. Su posición y giro se escriben directo en el DOM (ver `paint`). */
const Marker = memo(function Marker({ reg, scale = 1 }: { reg: (el: SVGGElement | null) => void; scale?: number }) {
  return (
    <g ref={reg} data-scale={scale} pointerEvents="none">
      <g data-cone="">
        <path d="M0 0 L-62 -122 A137 137 0 0 1 62 -122 Z" className="fill-primary/30" />
      </g>
      <circle r={12} strokeWidth={4} className="fill-primary stroke-white" />
    </g>
  )
})

/** Todas las fotos quedan montadas para fundirse entre sí sin parpadeos. */
const PhotoLayer = memo(function PhotoLayer({
  active,
  look,
  label,
  side,
}: {
  active?: string
  look: number
  label: string
  side: boolean
}) {
  return (
    <>
      {FILES.map((file) => {
        const on = active === file
        const origin = `${on ? look : 50}% 50%`
        return (
          <Image
            key={file}
            src={`${DIR}${file}.jpg`}
            alt={on ? label : ''}
            fill
            loading="eager"
            draggable={false}
            sizes={side ? '100vw' : '250vw'}
            // object-position desplaza la foto si sobra ancho; el zoom + origen garantiza margen para mirar siempre
            style={{ objectPosition: origin, transformOrigin: origin }}
            className={`select-none object-cover transition-[opacity,transform] duration-[1200ms] ease-out motion-reduce:transition-none ${
              on ? 'scale-[1.12] opacity-100' : 'scale-[1.25] opacity-0'
            }`}
          />
        )
      })}
    </>
  )
})

const focusRing =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
const overlayBtn = `pointer-events-auto inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/20 bg-steel/75 px-3 text-sm text-steel-foreground backdrop-blur-md transition-colors hover:border-primary hover:bg-primary ${focusRing}`
const stepBtn = `inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-steel-border transition-colors hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-30 ${focusRing}`

/* ── acceso al recorrido ────────────────────────────────────────────────── */

export function PlanTour({
  tour = DEFAULT_TOUR,
  showTrigger = true,
}: {
  tour?: TourData
  showTrigger?: boolean
}) {
  const [open, setOpen] = useState(false)
  const openerRef = useRef<HTMLButtonElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const pendingOpenRef = useRef(false)

  const close = useCallback(() => {
    pendingOpenRef.current = false
    setOpen(false)
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch((error: unknown) => {
        console.error('No se pudo salir de pantalla completa.', error)
      })
    }
    const opener = returnFocusRef.current
    if (opener?.isConnected) opener.focus({ preventScroll: true })
    else openerRef.current?.focus({ preventScroll: true })
  }, [])

  const openAfterCurtain = useCallback(() => {
    if (!pendingOpenRef.current) return
    pendingOpenRef.current = false
    setOpen(true)
  }, [])

  useEffect(() => {
    window.addEventListener(MODEL_TOUR_CURTAIN_COMPLETE_EVENT, openAfterCurtain)
    return () => window.removeEventListener(MODEL_TOUR_CURTAIN_COMPLETE_EVENT, openAfterCurtain)
  }, [openAfterCurtain])

  const enter = useCallback((trigger: HTMLElement | null = openerRef.current) => {
    returnFocusRef.current = trigger
    if (prefersReducedMotion()) {
      setOpen(true)
    } else {
      pendingOpenRef.current = true
      window.dispatchEvent(new Event(MODEL_TOUR_CURTAIN_EVENT))
    }
  }, [])

  useEffect(() => {
    const openFromStickyAction = (event: Event) => {
      if (!(event instanceof CustomEvent)) return
      const trigger = event.detail instanceof HTMLElement ? event.detail : null
      enter(trigger)
    }

    window.addEventListener(MODEL_TOUR_OPEN_EVENT, openFromStickyAction)
    return () => window.removeEventListener(MODEL_TOUR_OPEN_EVENT, openFromStickyAction)
  }, [enter])

  return (
    <>
      {showTrigger && (
        <button
          ref={openerRef}
          type="button"
          onClick={(event) => enter(event.currentTarget)}
          aria-label="Iniciar recorrido virtual"
          aria-haspopup="dialog"
          className={`inline-flex min-h-12 w-full items-center gap-3 rounded-lg border border-steel-border px-4 py-2 text-steel-foreground transition-colors hover:border-primary hover:text-primary ${focusRing}`}
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
            <Icon name="play" className="size-4" filled />
          </span>
          <span className="eyebrow text-left">Recorrido virtual</span>
        </button>
      )}
      {open && createPortal(<Tour tour={tour} onClose={close} />, document.body)}
    </>
  )
}

/* ── recorrido ──────────────────────────────────────────────────────────── */

function Tour({ tour, onClose }: { tour: TourData; onClose: () => void }) {
  const last = tour.stops.length - 1
  const [pw, ph] = tour.planSize

  const [target, setTarget] = useState(1)
  const [moving, setMoving] = useState(false)
  const [manualPlan, setManualPlan] = useState(false) // el visitante eligió ver el plano
  const [zoomed, setZoomed] = useState(false) // en el plano: acercar al ambiente
  const [details, setDetails] = useState(false)
  const [look, setLook] = useState<number | null>(null) // giro elegido arrastrando
  const [hinted, setHinted] = useState(false)
  const [fs, setFs] = useState(() => !!document.fullscreenElement)
  const [screen, setScreen] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))
  const [stage, setStage] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }))

  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const markers = useRef<(SVGGElement | null)[]>([])
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([])
  const trailRef = useRef<SVGPolylineElement>(null)
  const initialStop = tour.stops[1]
  const meRef = useRef({ p: tour.nodes[initialStop.node], a: initialStop.look ?? 0 })
  const offsetRef = useRef(0)
  const inPhotoRef = useRef(false)
  const swipe = useRef<Pt | null>(null)
  const swipeHandled = useRef(false)
  const drag = useRef<{ from: number; x: number; moved: boolean } | null>(null)

  const stop = tour.stops[target]
  const photo: Photo | undefined = PHOTOS[stop.id]
  const viewPlan = manualPlan || moving || !photo
  const inPhoto = !viewPlan
  const lookX = look ?? photo?.x ?? 50

  // Layout: columna lateral en horizontal / escritorio, hoja inferior en vertical
  const side = screen.w >= 640 && screen.w >= screen.h * 1.05
  const compact = side && screen.h < 560
  const collapsible = compact || (!side && screen.h < 760)
  const vertical = side && !compact
  const canFs = typeof document !== 'undefined' && document.fullscreenEnabled

  const house = useMemo(() => bounds(tour.stops.flatMap((s) => (s.poly ? [s.poly] : []))), [tour])
  const mini = { x: house.x - 30, y: house.y - 30, w: house.w + 60, h: house.h + 60 }

  /* ── marcador (se mueve sin re-renderizar React) ────────────────────── */

  const paint = useCallback(() => {
    const { p, a } = meRef.current
    const rotation = a + offsetRef.current
    markers.current.forEach((el) => {
      if (!el) return
      el.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${el.dataset.scale ?? '1'})`)
      el.querySelector('[data-cone]')?.setAttribute('transform', `rotate(${rotation.toFixed(1)})`)
    })
  }, [])
  const regMain = useCallback(
    (el: SVGGElement | null) => {
      markers.current[0] = el
      paint()
    },
    [paint],
  )
  const regMini = useCallback(
    (el: SVGGElement | null) => {
      markers.current[1] = el
      paint()
    },
    [paint],
  )

  // El cono acompaña el giro de la foto
  useEffect(() => {
    offsetRef.current = inPhoto && photo ? (lookX - photo.x) * 0.9 : 0
    paint()
  }, [inPhoto, photo, lookX, paint])

  useEffect(() => {
    inPhotoRef.current = inPhoto
  })

  /* ── navegación ─────────────────────────────────────────────────────── */

  const go = (to: number) => {
    if (to < 1 || to > last) return
    setManualPlan(false)
    setLook(null)
    setTarget(to)
  }

  const showPlan = () => {
    setManualPlan(true)
  }

  const toggleFs = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch((error: unknown) => console.error('No se pudo salir de pantalla completa.', error))
    } else {
      document.documentElement.requestFullscreen?.()?.catch((error: unknown) => console.error('No se pudo activar pantalla completa.', error))
    }
  }

  /* ── caminata del marcador hasta el ambiente elegido ────────────────── */

  useEffect(() => {
    const s = tour.stops[target]
    const here = meRef.current.p
    const near = Object.keys(tour.nodes).reduce((a, b) => (dist(here, tour.nodes[b]) < dist(here, tour.nodes[a]) ? b : a))
    const path = route(tour, near, s.node)
    const pts = dist(here, path[0]) < 1 ? path : [here, ...path]
    const lens = [0]
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + dist(pts[i], pts[i - 1]))
    const total = lens[lens.length - 1]
    if (!total) {
      meRef.current = { p: tour.nodes[s.node], a: s.look ?? 0 }
      paint()
      return
    }
    const reduced = prefersReducedMotion()
    const dur = reduced || !total ? 0 : clamp(total / 0.18, 900, 3000)
    const delay = reduced || !total || !inPhotoRef.current ? 0 : WALK_DELAY
    const look = s.look ?? 0
    const trail = trailRef.current
    if (trail && total) {
      trail.setAttribute('points', pts.map((p) => p.join(',')).join(' '))
      trail.style.transition = 'none'
      trail.style.opacity = '1'
      trail.style.strokeDashoffset = '1'
    }

    const t0 = performance.now() + delay
    let raf = 0
    setMoving(true)

    const frame = (now: number) => {
      const k = dur ? clamp((now - t0) / dur, 0, 1) : 1
      const d = ((1 - Math.cos(Math.PI * k)) / 2) * total
      let i = 1
      while (i < lens.length - 1 && lens[i] < d) i++
      const a = pts[i - 1]
      const b = pts[i] ?? a
      const u = total ? clamp((d - lens[i - 1]) / (lens[i] - lens[i - 1] || 1), 0, 1) : 0
      const prev = meRef.current.a

      let heading: number
      if (k >= 1) {
        heading = prev + wrap(look - prev)
      } else {
        // Mira hacia donde camina y, sobre el final, va girando hacia donde mirará en el ambiente
        const travel = (Math.atan2(b[0] - a[0], a[1] - b[1]) * 180) / Math.PI
        const blend = clamp((k - 0.75) / 0.25, 0, 1)
        heading = prev + wrap(travel + wrap(look - travel) * blend - prev) * 0.16
      }

      meRef.current = { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], a: heading }
      paint()
      if (trail && total) trail.style.strokeDashoffset = String(1 - d / total)

      if (k < 1) {
        raf = requestAnimationFrame(frame)
      } else {
        if (trail) {
          trail.style.transition = 'opacity .9s ease .3s'
          trail.style.opacity = '0'
        }
        setMoving(false)
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [target, tour, paint])

  // La pista de "arrastrá" aparece un rato la primera vez y se va sola
  useEffect(() => {
    if (!inPhoto || hinted) return
    const id = window.setTimeout(() => setHinted(true), 5500)
    return () => clearTimeout(id)
  }, [inPhoto, hinted])

  /* ── ciclo de vida: medidas, foco, scroll, pantalla completa ────────── */

  useLayoutEffect(() => {
    const root = rootRef.current!
    const stageEl = stageRef.current!
    const same = (p: { w: number; h: number }, w: number, h: number) => (p.w === w && p.h === h ? p : { w, h })
    const measure = () => {
      setScreen((p) => same(p, root.clientWidth, root.clientHeight))
      setStage((p) => same(p, stageEl.clientWidth, stageEl.clientHeight))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    ro.observe(stageEl)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    rootRef.current?.focus({ preventScroll: true })
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onFs = () => setFs(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => {
      document.body.style.overflow = overflow
      document.removeEventListener('fullscreenchange', onFs)
    }
  }, [])

  // Mantiene a la vista el ambiente activo dentro de la lista
  useEffect(() => {
    itemRefs.current[target]?.scrollIntoView({
      block: 'nearest',
      inline: 'center',
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }, [target, vertical])

  /* ── cámara sobre el plano ──────────────────────────────────────────── */

  const padX = 16
  const padTop = 72
  const padBottom = 72
  const areaW = Math.max(stage.w - padX * 2, 120)
  const areaH = Math.max(stage.h - padTop - padBottom, 120)
  const fit = Math.min(areaW / house.w, areaH / house.h)
  const zoomRoom = manualPlan && zoomed && !moving && !!stop.poly
  const box = zoomRoom ? bounds([stop.poly!]) : house
  const z = zoomRoom ? Math.min(Math.min(areaW / box.w, areaH / box.h) * 0.8, fit * 2.6) : fit
  const tx = padX + areaW / 2 - (box.x + box.w / 2) * z
  const ty = padTop + areaH / 2 - (box.y + box.h / 2) * z

  /* ── piezas del panel ───────────────────────────────────────────────── */

  const items = tour.stops.slice(1).map((s, i) => {
    const n = i + 1
    const on = target === n
    return vertical ? (
      <button
        key={s.id}
        ref={(el) => {
          itemRefs.current[n] = el
        }}
        type="button"
        onClick={() => go(n)}
        aria-current={on ? 'step' : undefined}
        className={`flex min-h-12 w-full items-center gap-3 border-b border-steel-border py-2 text-left transition-colors ${focusRing} ${
          on ? 'text-steel-foreground' : 'text-steel-muted hover:text-steel-foreground'
        }`}
      >
        <span
          className={`grid size-7 shrink-0 place-items-center rounded-full border text-xs tabular-nums ${
            on ? 'border-primary bg-primary text-primary-foreground' : 'border-steel-border'
          }`}
        >
          {n}
        </span>
        <span className="flex-1 font-semibold">{s.name}</span>
        <span className="text-xs tabular-nums">{s.area}</span>
      </button>
    ) : (
      <button
        key={s.id}
        ref={(el) => {
          itemRefs.current[n] = el
        }}
        type="button"
        onClick={() => go(n)}
        aria-current={on ? 'step' : undefined}
        className={`min-h-11 shrink-0 rounded-full border px-3 text-sm transition-colors ${focusRing} ${
          on ? 'border-primary bg-primary text-primary-foreground' : 'border-steel-border hover:border-primary'
        }`}
      >
        {s.name}
      </button>
    )
  })

  const showDetails = !collapsible || details

  /* ── render ─────────────────────────────────────────────────────────── */

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Recorrido virtual"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Tab') {
          const root = rootRef.current!
          const focusable = [...root.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex="0"]')].filter(
            (el) => !el.closest('[inert]'),
          )
          if (!focusable.length) return
          const firstEl = focusable[0]
          const lastEl = focusable[focusable.length - 1]
          const current = document.activeElement
          if (e.shiftKey && (current === firstEl || current === root)) {
            e.preventDefault()
            lastEl.focus()
          } else if (!e.shiftKey && current === lastEl) {
            e.preventDefault()
            firstEl.focus()
          }
        } else if (e.key === 'Escape') {
          onClose()
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          const dir = e.key === 'ArrowRight' ? 1 : -1
          if (e.shiftKey && inPhoto) {
            setHinted(true)
            setLook(clamp(lookX + dir * LOOK_STEP, 0, 100))
          } else {
            go(target + dir)
          }
        } else if (e.key === 'm' || e.key === 'M') {
          if (viewPlan && manualPlan) go(target)
          else showPlan()
        }
      }}
      className={`fixed inset-0 z-[100] flex h-[100dvh] overflow-hidden bg-steel text-steel-foreground outline-none ${
        side ? 'flex-row' : 'flex-col'
      }`}
    >
      {/* ── Escenario ─────────────────────────────────────────────────── */}
      <div ref={stageRef} className={`relative min-h-0 min-w-0 flex-1 overflow-hidden bg-card ${side ? 'order-2' : ''}`}>
        {/* Plano */}
        <div
          aria-hidden={!viewPlan}
          inert={!viewPlan}
          className={`absolute inset-0 touch-none bg-card transition-opacity duration-[800ms] motion-reduce:transition-none ${
            viewPlan ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
          onPointerDown={(e) => {
            swipeHandled.current = false
            swipe.current = e.pointerType === 'touch' ? [e.clientX, e.clientY] : null
          }}
          onPointerUp={(e) => {
            const start = swipe.current
            swipe.current = null
            if (!start) return
            const dx = e.clientX - start[0]
            const dy = e.clientY - start[1]
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
              swipeHandled.current = true
              go(target + (dx < 0 ? 1 : -1))
              window.setTimeout(() => {
                swipeHandled.current = false
              }, 0)
            }
          }}
          onPointerCancel={() => {
            swipe.current = null
          }}
        >
          <svg
            width={pw}
            height={ph}
            viewBox={`0 0 ${pw} ${ph}`}
            role="group"
            aria-label="Plano de la vivienda"
            className="absolute left-0 top-0 max-w-none origin-top-left transition-transform duration-[1100ms] ease-out motion-reduce:transition-none"
            style={{ transform: `translate(${tx}px, ${ty}px) scale(${z})` }}
          >
            <image href={tour.planSrc} width={pw} height={ph} />
            {tour.stops.map((s, i) =>
              s.poly ? (
                <polygon
                  key={s.id}
                  points={s.poly}
                  role="button"
                  tabIndex={0}
                  aria-label={`Ir a ${s.name}`}
                  aria-current={i === target ? 'step' : undefined}
                  onClick={(e) => {
                    if (swipeHandled.current) {
                      e.preventDefault()
                      return
                    }
                    go(i)
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      go(i)
                    }
                  }}
                  strokeWidth={3}
                  strokeLinejoin="round"
                  className={`cursor-pointer fill-white outline-none transition-opacity duration-700 focus-visible:stroke-primary ${
                    i === target ? 'stroke-primary [fill-opacity:0]' : 'stroke-transparent opacity-60 hover:opacity-20'
                  }`}
                />
              ) : null,
            )}
            {/* Huella del último trayecto */}
            <polyline
              ref={trailRef}
              pathLength={1}
              fill="none"
              strokeWidth={3}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="1 2"
              pointerEvents="none"
              className="stroke-primary"
              style={{ opacity: 0 }}
            />
            <Marker reg={regMain} />
          </svg>
        </div>

        {/* Foto: arrastrá para mirar alrededor */}
        <div
          aria-hidden={!inPhoto}
          inert={!inPhoto}
          className={`absolute inset-0 touch-none select-none overflow-hidden bg-steel transition-opacity duration-[900ms] motion-reduce:transition-none ${
            inPhoto ? 'cursor-grab opacity-100 active:cursor-grabbing' : 'pointer-events-none opacity-0'
          }`}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current = { from: e.clientX, x: lookX, moved: false }
          }}
          onPointerMove={(e) => {
            const d = drag.current
            if (!d) return
            const dx = e.clientX - d.from
            if (!d.moved && Math.abs(dx) > 6) {
              d.moved = true
              setHinted(true)
            }
            if (d.moved) setLook(clamp(d.x - (dx / Math.max(stage.w, 1)) * 140, 0, 100))
          }}
          onPointerUp={() => {
            drag.current = null
          }}
          onPointerCancel={() => {
            drag.current = null
          }}
        >
          <PhotoLayer active={photo?.file} look={lookX} label={`Render de ${stop.name}`} side={side} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-steel/60 via-transparent to-steel/50" />
        </div>

        {/* Barra superior */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3 pr-[max(0.75rem,env(safe-area-inset-right))] pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div
            role="group"
            aria-label="Vista"
            className="pointer-events-auto flex overflow-hidden rounded-full border border-white/20 bg-steel/75 backdrop-blur-md"
          >
            <button
              type="button"
              aria-pressed={inPhoto}
              disabled={!photo}
              onClick={() => {
                setManualPlan(false)
                setLook(null)
              }}
              className={`inline-flex min-h-11 items-center gap-2 px-3 text-sm transition-colors disabled:opacity-40 ${focusRing} ${
                inPhoto ? 'bg-primary text-primary-foreground' : 'text-steel-foreground hover:text-primary'
              }`}
            >
              <Icon name="photo" className="size-4" />
              Foto
            </button>
            <button
              type="button"
              aria-pressed={viewPlan}
              onClick={showPlan}
              className={`inline-flex min-h-11 items-center gap-2 px-3 text-sm transition-colors ${focusRing} ${
                viewPlan ? 'bg-primary text-primary-foreground' : 'text-steel-foreground hover:text-primary'
              }`}
            >
              <Icon name="map" className="size-4" />
              Plano
            </button>
          </div>
          <div className="pointer-events-auto flex gap-2">
            {canFs && (
              <button
                type="button"
                onClick={toggleFs}
                aria-label={fs ? 'Salir de pantalla completa' : 'Pantalla completa'}
                aria-pressed={fs}
                className={`${overlayBtn} size-11 px-0`}
              >
                <Icon name={fs ? 'exitFs' : 'enterFs'} className="size-4" />
              </button>
            )}
            <button type="button" onClick={onClose} className={overlayBtn}>
              <Icon name="close" className="size-4" />
              Salir
            </button>
          </div>
        </div>

        {/* Inferior en la vista de plano: estado y zoom */}
        <div
          inert={!viewPlan}
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pr-[max(0.75rem,env(safe-area-inset-right))] transition-opacity duration-500 ${
            viewPlan ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <p
            aria-live="polite"
            className="eyebrow min-h-11 rounded-full border border-white/20 bg-steel/75 px-4 py-3 text-steel-foreground backdrop-blur-md"
          >
            {moving ? `Yendo a ${stop.name}` : stop.name}
          </p>
          {manualPlan && (
            <button type="button" aria-pressed={zoomed} onClick={() => setZoomed(!zoomed)} className={overlayBtn}>
              <Icon name="zoom" className="size-4" />
              {zoomed ? 'Toda la casa' : 'Acercar'}
            </button>
          )}
        </div>

        {/* Inferior en la vista de foto: pista y minimapa */}
        <div
          inert={!inPhoto}
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pr-[max(0.75rem,env(safe-area-inset-right))] transition-opacity duration-500 ${
            inPhoto ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <p
            aria-hidden="true"
            className={`flex min-h-11 items-center gap-2 rounded-full border border-white/20 bg-steel/75 px-4 text-sm text-steel-foreground backdrop-blur-md transition-opacity duration-700 ${
              inPhoto && !hinted ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <Icon name="drag" className="size-4" />
            Arrastrá para mirar
          </p>
          <button
            type="button"
            onClick={showPlan}
            aria-label={`Ver plano, estás en ${stop.name}`}
            style={{ aspectRatio: `${mini.w} / ${mini.h}` }}
            className={`pointer-events-auto relative block max-h-[40dvh] w-24 shrink-0 overflow-hidden rounded-2xl border border-white/50 bg-card shadow-lg transition-transform hover:-translate-y-0.5 sm:w-28 ${focusRing}`}
          >
            <svg viewBox={`${mini.x} ${mini.y} ${mini.w} ${mini.h}`} className="absolute inset-0 size-full" aria-hidden="true">
              <image href={tour.planSrc} width={pw} height={ph} />
              {stop.poly && <polygon points={stop.poly} strokeWidth={5} className="fill-primary/30 stroke-primary" />}
              <Marker reg={regMini} scale={2} />
            </svg>
          </button>
        </div>
      </div>

      {/* ── Panel ─────────────────────────────────────────────────────── */}
      <aside
        className={`relative z-10 flex min-h-0 shrink-0 flex-col bg-steel ${
          side
            ? 'order-1 w-[clamp(18rem,34vw,26rem)] border-r border-steel-border pl-[env(safe-area-inset-left)]'
            : 'max-h-[58dvh] rounded-t-[1.25rem] border-x border-t border-steel-border pb-[env(safe-area-inset-bottom)]'
        }`}
      >
        {!side && <div aria-hidden="true" className="mx-auto mt-2 h-1 w-10 rounded-full bg-primary/80" />}
        <div className="flex shrink-0 gap-1 px-4 pt-3 sm:px-6" aria-hidden="true">
          {tour.stops.slice(1).map((s, i) => (
            <span key={s.id} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i + 1 <= target ? 'bg-primary' : 'bg-steel-border'}`} />
          ))}
        </div>

        <div aria-live="polite" className="flex shrink-0 items-start justify-between gap-3 px-4 pb-2 pt-3 sm:px-6">
          <div className="min-w-0">
            <p aria-hidden="true" className="eyebrow mb-1 text-primary">
              CONTE · Recorrido virtual
            </p>
            <h3 className="display text-3xl sm:text-4xl">{stop.name}</h3>
            {stop.dims && (
              <p className="mt-1 text-sm tabular-nums text-steel-muted">
                {stop.dims}, {stop.area}
              </p>
            )}
          </div>
          {collapsible && (
            <button
              type="button"
              aria-expanded={details}
              onClick={() => setDetails(!details)}
              className={`mt-1 inline-flex min-h-11 shrink-0 items-center gap-1 pl-2 text-sm underline underline-offset-4 ${focusRing}`}
            >
              {details ? 'Ocultar' : 'Detalles'}
              <Icon name="chevron" className={`size-4 transition-transform ${details ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>

        <div className="min-h-0 flex-auto overflow-y-auto overscroll-contain px-4 sm:px-6">
          {showDetails && (
            <div>
              <p className="text-steel-muted">{stop.text}</p>
              {photo && (
                <p className="mt-4 text-xs text-steel-muted">
                  Imágenes ilustrativas; la distribución y el equipamiento pueden variar.
                </p>
              )}
            </div>
          )}
          {vertical && (
            <nav aria-label="Ambientes" className="mb-2 mt-6 border-t border-steel-border">
              {items}
            </nav>
          )}
        </div>

        {!vertical && (
          <nav aria-label="Ambientes" className="flex shrink-0 gap-2 overflow-x-auto px-4 pb-1 pt-3 [scrollbar-width:none] sm:px-6">
            {items}
          </nav>
        )}

        <div className="shrink-0 px-4 pb-4 pt-3 sm:px-6 sm:pb-6">
          <div className="flex gap-2">
            <button type="button" aria-label="Ambiente anterior" disabled={target <= 1} onClick={() => go(target - 1)} className={stepBtn}>
              <Icon name="prev" />
              <span className="eyebrow">Anterior</span>
            </button>
            <button
              type="button"
              aria-label="Ambiente siguiente"
              disabled={target >= last}
              onClick={() => go(target + 1)}
              className={`${stepBtn} border-primary bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground`}
            >
              <span className="eyebrow">Siguiente</span>
              <Icon name="next" />
            </button>
          </div>
          {vertical && (
            <p className="mt-3 hidden text-xs text-steel-muted [@media(hover:hover)]:block">
              Flechas para cambiar de ambiente, Mayús y flechas para mirar, M para el plano.
            </p>
          )}
        </div>
      </aside>
    </div>
  )
}