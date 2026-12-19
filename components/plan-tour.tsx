'use client'

import Image from 'next/image'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { DEFAULT_MODEL_ID, getModelById } from '@/lib/models'

/* ---------------------------------------------------------------------------
   Recorrido virtual por el plano
   - Arranca en la fachada; "Recorrer" mete al visitante a la casa.
   - Un punto con cono de visión camina por el plano (ruta más corta entre
     ambientes) y se detiene en cada uno mientras el panel cuenta qué hay.
   - También se puede tocar cualquier ambiente del plano o del stepper.
   Todas las coordenadas están en píxeles del plano original (1248 × 832).
   --------------------------------------------------------------------------- */

type Pt = [number, number]

export type TourStop = {
  id: string
  name: string
  /** nodo del grafo donde se detiene el marcador */
  node: string
  dims?: string
  area?: string
  text: string
  /** polígono del ambiente sobre el plano (puntos "x,y x,y ...") */
  poly?: string
  /** hacia dónde mira el cono al llegar: 0 = arriba, 90 = derecha */
  look?: number
}

export type TourData = {
  facadeSrc: string
  planSrc: string
  planSize: [number, number]
  nodes: Record<string, Pt>
  edges: [string, string][]
  stops: TourStop[] // el índice 0 es siempre la fachada
}

export const DEFAULT_TOUR: TourData = {
  facadeSrc: getModelById(DEFAULT_MODEL_ID).image,
  planSrc: getModelById(DEFAULT_MODEL_ID).plans[0].src,
  planSize: [1248, 832],
  nodes: {
    entrada: [470, 722],
    hall1: [560, 668],
    hall2: [625, 610],
    hall3: [622, 510],
    comedor: [560, 472],
    cocinaA: [680, 505],
    cocina: [722, 565],
    core: [640, 470],
    ante0: [545, 425],
    ante1: [518, 372],
    antebano: [518, 345],
    banoPuerta: [516, 300],
    bano1: [505, 245],
    bano: [490, 150],
    puerta2: [598, 352],
    dorm1: [655, 352],
    dormitorio: [715, 338],
  },
  edges: [
    ['entrada', 'hall1'],
    ['hall1', 'hall2'],
    ['hall2', 'hall3'],
    ['hall3', 'comedor'],
    ['hall3', 'cocinaA'],
    ['cocinaA', 'cocina'],
    ['comedor', 'core'],
    ['cocina', 'core'],
    ['core', 'ante0'],
    ['comedor', 'ante0'],
    ['ante0', 'ante1'],
    ['ante1', 'antebano'],
    ['antebano', 'banoPuerta'],
    ['banoPuerta', 'bano1'],
    ['bano1', 'bano'],
    ['antebano', 'puerta2'],
    ['puerta2', 'dorm1'],
    ['dorm1', 'dormitorio'],
  ],
  stops: [
    {
      id: 'fachada',
      name: 'Fachada',
      node: 'entrada',
      text: 'Volumen compacto con cubierta plana de hormigón, revoque blanco texturado, carpintería blanca y puerta de ingreso oscura. Entrá y recorré cada ambiente.',
    },
    {
      id: 'comedor',
      name: 'Comedor',
      node: 'comedor',
      dims: '3,43 × 2,30 m',
      area: '7,9 m²',
      text: 'Se entra directo al espacio social. La mesa para cuatro personas queda integrada al resto del ambiente, con luz natural desde la ventana lateral.',
      poly: '416,408 630,408 630,728 416,728',
      look: 90,
    },
    {
      id: 'cocina',
      name: 'Cocina',
      node: 'cocina',
      dims: '3,43 × 2,30 m',
      area: '7,9 m²',
      text: 'Cocina abierta al comedor, con mesada continua sobre el lateral, bacha doble, anafe y lugar para la heladera.',
      poly: '630,408 845,408 845,728 630,728',
      look: 90,
    },
    {
      id: 'antebano',
      name: 'Antebaño',
      node: 'antebano',
      dims: '1,00 × 1,90 m',
      area: '1,9 m²',
      text: 'Distribuidor entre el espacio social, el baño y el dormitorio, con el lavatorio a la vista.',
      poly: '416,300 594,300 594,399 416,399',
      look: 270,
    },
    {
      id: 'bano',
      name: 'Baño',
      node: 'bano',
      dims: '2,05 × 1,40 m',
      area: '2,9 m²',
      text: 'Inodoro y bidet, además de ducha con mampara y ventana al exterior para ventilación natural.',
      poly: '416,109 541,109 541,296 416,296',
      look: 0,
    },
    {
      id: 'dormitorio',
      name: 'Dormitorio',
      node: 'dormitorio',
      dims: '3,15 × 3,10 m',
      area: '9,8 m²',
      text: 'Ambiente privado con lugar para cama matrimonial, dos mesas de luz y placard, además de una ventana al exterior.',
      poly: '557,109 845,109 845,397 602,397 602,296 557,296',
      look: 0,
    },
  ],
}

const DWELL = 3400 // ms que se queda en cada ambiente durante el recorrido automático

/* ── utilidades ─────────────────────────────────────────────────────────── */

const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])

/** Ruta más corta entre dos nodos (Dijkstra sobre un grafo chiquito). */
function route(nodes: Record<string, Pt>, edges: [string, string][], a: string, b: string): Pt[] {
  if (a === b) return [nodes[a]]
  const adj: Record<string, string[]> = {}
  edges.forEach(([u, v]) => {
    ;(adj[u] ??= []).push(v)
    ;(adj[v] ??= []).push(u)
  })
  const d: Record<string, number> = { [a]: 0 }
  const prev: Record<string, string> = {}
  const todo = new Set(Object.keys(nodes))
  while (todo.size) {
    let u = ''
    let best = Infinity
    todo.forEach((n) => {
      if ((d[n] ?? Infinity) < best) {
        best = d[n]
        u = n
      }
    })
    if (!u || u === b) break
    todo.delete(u)
    for (const v of adj[u] ?? []) {
      const alt = best + dist(nodes[u], nodes[v])
      if (alt < (d[v] ?? Infinity)) {
        d[v] = alt
        prev[v] = u
      }
    }
  }
  const out: Pt[] = []
  for (let n: string | undefined = b; n; n = prev[n]) out.unshift(nodes[n])
  return out
}

const place = (el: SVGGElement, [x, y]: Pt) =>
  el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)

function camera(poly: string, width: number, height: number) {
  const points = poly.split(' ').map((point) => point.split(',').map(Number))
  const xs = points.map(([x]) => x)
  const ys = points.map(([, y]) => y)
  const x0 = Math.min(...xs)
  const x1 = Math.max(...xs)
  const y0 = Math.min(...ys)
  const y1 = Math.max(...ys)
  const zoom = Math.min(2.1, 0.7 * Math.min(width / (x1 - x0), height / (y1 - y0)))
  const x = (0.5 - ((x0 + x1) / 2 / width)) * zoom * 100
  const y = (0.5 - ((y0 + y1) / 2 / height)) * zoom * 100

  return `translate(${x}%, ${y}%) scale(${zoom})`
}

function DwellBar({ duration }: { duration: number }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const animation = ref.current?.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration, fill: 'forwards' },
    )
    return () => animation?.cancel()
  }, [duration])

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-primary"
    />
  )
}

/* ── iconos ─────────────────────────────────────────────────────────────── */

const Icon = ({ d, className = 'size-4' }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true">
    <path d={d} />
  </svg>
)

/* ── componente ─────────────────────────────────────────────────────────── */

export function PlanTour({ tour = DEFAULT_TOUR }: { tour?: TourData }) {
  const uid = useId().replace(/:/g, '')
  const last = tour.stops.length - 1
  const [pw, ph] = tour.planSize

  const [active, setActive] = useState(0) // parada en la que está parado
  const [target, setTarget] = useState(0) // parada a la que va (para el stepper)
  const [traveling, setTraveling] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [settled, setSettled] = useState(false)
  const [zoomOn, setZoomOn] = useState(true)
  const [hover, setHover] = useState<number | null>(null)

  const sectionRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const swipe = useRef<[number, number] | null>(null)
  const swipeHandled = useRef(false)
  const posRef = useRef<Pt>(tour.nodes.entrada)
  const activeRef = useRef(0)
  const nodeRef = useRef('entrada')
  const angRef = useRef(0)
  const rafRef = useRef(0)
  const reduced = useRef(false)
  const markerRef = useRef<SVGGElement>(null)
  const coneRef = useRef<SVGGElement>(null)
  const legRef = useRef<SVGPolylineElement>(null)

  useEffect(() => {
    reduced.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setSettled(true)
    return () => cancelAnimationFrame(rafRef.current)
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) setPlaying(false)
    })
    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const list = listRef.current
    const item = list?.children[target] as HTMLElement | undefined
    if (!list || !item) return

    list.scrollTo({
      left: item.offsetLeft - (list.clientWidth - item.clientWidth) / 2,
      behavior: reduced.current ? 'auto' : 'smooth',
    })
  }, [target])

  const travel = useCallback(
    (to: number) => {
      cancelAnimationFrame(rafRef.current)
      const stop = tour.stops[to]
      const marker = markerRef.current
      const cone = coneRef.current
      const leg = legRef.current
      setTarget(to)
      if (!stop || !marker || !cone || !leg) return

      // Volver a la fachada: el marcador se reubica tras la foto
      if (to === 0) {
        place(marker, tour.nodes.entrada)
        posRef.current = tour.nodes.entrada
        nodeRef.current = 'entrada'
        activeRef.current = 0
        leg.style.opacity = '0'
        leg.style.strokeDashoffset = '1'
        setTraveling(false)
        setActive(0)
        return
      }

      const here = posRef.current
      const nodeNames = Object.keys(tour.nodes)
      const nearest = nodeNames.reduce((current, candidate) =>
        dist(here, tour.nodes[candidate]) < dist(here, tour.nodes[current]) ? candidate : current,
      )
      const path = route(tour.nodes, tour.edges, nearest, stop.node)
      const pts = dist(here, path[0]) < 1 ? path : [here, ...path]
      const lens = [0]
      pts.forEach((p, i) => {
        if (i) lens.push(lens[i - 1] + dist(p, pts[i - 1]))
      })
      const L = lens[lens.length - 1]

      const arrive = () => {
        nodeRef.current = stop.node
        angRef.current += wrap((stop.look ?? 0) - angRef.current)
        cone.style.transition = 'transform .9s cubic-bezier(.22,1,.36,1)'
        cone.style.transform = `rotate(${angRef.current}deg)`
        leg.style.transition = 'opacity .9s ease .3s'
        leg.style.opacity = '0'
        activeRef.current = to
        setTraveling(false)
        setActive(to)
      }

      setTraveling(true)
      if (pts.length < 2 || L === 0) {
        arrive()
        return
      }

      const fromPhoto = activeRef.current === 0
      const dur = reduced.current ? 0 : Math.min(3600, Math.max(1300, L / 0.15))
      const delay = reduced.current ? 0 : fromPhoto ? 850 : 0 // deja que la foto se funda al plano

      leg.setAttribute('points', pts.map((p) => p.join(',')).join(' '))
      leg.style.transition = 'none'
      leg.style.opacity = '1'
      leg.style.strokeDashoffset = '1'
      cone.style.transition = 'none'

      const t0 = performance.now() + delay
      const frame = (now: number) => {
        const k = dur === 0 ? 1 : Math.min(Math.max((now - t0) / dur, 0), 1)
        const e = -(Math.cos(Math.PI * k) - 1) / 2 // arranque y frenada suaves
        const d = e * L
        let i = 1
        while (i < lens.length - 1 && lens[i] < d) i++
        const [x0, y0] = pts[i - 1]
        const [x1, y1] = pts[i]
        const seg = lens[i] - lens[i - 1] || 1
        const u = Math.min(Math.max((d - lens[i - 1]) / seg, 0), 1)
        posRef.current = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u]
        place(marker, posRef.current)

        if (k > 0) {
          const heading = (Math.atan2(x1 - x0, -(y1 - y0)) * 180) / Math.PI
          angRef.current += wrap(heading - angRef.current) * 0.16
          cone.style.transform = `rotate(${angRef.current}deg)`
        }
        leg.style.strokeDashoffset = String(1 - d / L)

        if (k < 1) rafRef.current = requestAnimationFrame(frame)
        else arrive()
      }
      rafRef.current = requestAnimationFrame(frame)
    },
    [tour],
  )

  // Recorrido automático: se queda un rato en cada ambiente y pasa al siguiente
  useEffect(() => {
    if (!playing || traveling) return
    if (active >= last) {
      setPlaying(false)
      return
    }
    const id = window.setTimeout(() => travel(active + 1), active === 0 ? 300 : DWELL)
    return () => clearTimeout(id)
  }, [playing, traveling, active, last, travel])

  const manual = (to: number) => {
    if (to === target || to < 0 || to > last) return
    setHover(null)
    setPlaying(false)
    travel(to)
  }
  const onPlay = () => {
    if (playing) return setPlaying(false)
    if (active >= last) travel(0)
    setPlaying(true)
  }

  const stop = tour.stops[active]
  const showPhoto = active === 0 && !traveling
  const playLabel = playing ? 'Pausar' : active === 0 ? 'Iniciar recorrido' : active >= last ? 'Repetir' : 'Continuar'
  const start = tour.nodes.entrada
  const hoveredStop = hover === null ? null : tour.stops[hover]
  const view =
    showPhoto || !zoomOn
      ? 'none'
      : traveling || !stop.poly
        ? 'scale(1.1)'
        : camera(stop.poly, pw, ph)
  const controls = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => manual(target - 1)}
        disabled={target === 0}
        aria-label="Ambiente anterior"
        className="grid size-12 shrink-0 place-items-center border border-steel-border transition-colors hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-30"
      >
        <Icon d="M15 5l-7 7 7 7" />
      </button>
      <button
        type="button"
        onClick={onPlay}
        className="eyebrow flex h-12 flex-1 items-center justify-center gap-2.5 bg-primary px-4 text-primary-foreground transition-transform hover:-translate-y-0.5"
      >
        {playing ? (
          <Icon d="M8 5v14M16 5v14" className="size-3.5" />
        ) : (
          <Icon d="M8 5v14l11-7z" className="size-3.5 fill-current" />
        )}
        {playLabel}
      </button>
      <button
        type="button"
        onClick={() => manual(target + 1)}
        disabled={target >= last}
        aria-label="Ambiente siguiente"
        className="grid size-12 shrink-0 place-items-center border border-steel-border transition-colors hover:border-primary hover:text-primary disabled:pointer-events-none disabled:opacity-30"
      >
        <Icon d="M9 5l7 7-7 7" />
      </button>
    </div>
  )

  return (
    <section ref={sectionRef} id="recorrido" className="relative py-20 md:py-28">
      <div className="container-x">
        <div className="mb-10 max-w-3xl md:mb-14">
          <p className="eyebrow text-primary">Recorrido virtual</p>
          <h2 className="display mt-4 text-[clamp(2rem,5vw,4rem)]">Entrá y recorré la vivienda</h2>
          <p className="mt-5 max-w-xl text-muted-foreground">
            Tocá un ambiente del plano para ir directo, o deslizá y usá las flechas para avanzar paso a paso.
          </p>
        </div>

        <div
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') manual(target + 1)
            else if (event.key === 'ArrowLeft') manual(target - 1)
            else return
            event.preventDefault()
          }}
          className="grid items-stretch border border-border lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_26rem]"
        >
          {/* ── Escenario + stepper ─────────────────────────── */}
          <div className="min-w-0">
            <div
              className="relative aspect-square touch-pan-y select-none overflow-hidden bg-card sm:aspect-[3/2]"
              onPointerDown={(event) => {
                swipeHandled.current = false
                swipe.current =
                  event.pointerType === 'touch' ? [event.clientX, event.clientY] : null
              }}
              onPointerUp={(event) => {
                const startPoint = swipe.current
                swipe.current = null
                if (!startPoint || showPhoto) return

                const dx = event.clientX - startPoint[0]
                const dy = event.clientY - startPoint[1]
                if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
                  swipeHandled.current = true
                  manual(target + (dx < 0 ? 1 : -1))
                  window.setTimeout(() => {
                    swipeHandled.current = false
                  }, 0)
                }
              }}
              onPointerCancel={() => {
                swipe.current = null
              }}
            >
              {/* Plano con marcador */}
              <div
                aria-hidden={showPhoto}
                inert={showPhoto}
                className={`absolute inset-x-0 top-1/2 aspect-[3/2] -translate-y-1/2 transition-opacity duration-[900ms] motion-reduce:transition-none ${
                  showPhoto ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <div
                  className="absolute inset-0 transition-transform duration-[900ms] ease-out motion-reduce:transition-none"
                  style={{ transform: view }}
                >
                  <Image
                    src={tour.planSrc}
                    alt="Plano de planta: comedor, cocina, antebaño, baño y dormitorio"
                    fill
                    sizes="(min-width: 1024px) 66vw, 100vw"
                    className="object-contain mix-blend-multiply"
                  />
                  <svg
                    viewBox={`0 0 ${pw} ${ph}`}
                    className="absolute inset-0 size-full"
                    role="group"
                    aria-label="Ambientes del plano"
                  >
                  <defs>
                    <radialGradient id={`${uid}-cone`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="135">
                      <stop offset="0" style={{ stopColor: 'var(--primary)', stopOpacity: 0.65 }} />
                      <stop offset="1" style={{ stopColor: 'var(--primary)', stopOpacity: 0 }} />
                    </radialGradient>
                  </defs>

                  {/* Ambientes: se aclaran los que no están activos */}
                  {tour.stops.map((s, i) =>
                    s.poly ? (
                      <polygon
                        key={s.id}
                        points={s.poly}
                        role="button"
                        tabIndex={showPhoto ? -1 : 0}
                        aria-label={`Ir a ${s.name}`}
                        onClick={(event) => {
                          if (swipeHandled.current) {
                            event.preventDefault()
                            return
                          }
                          manual(i)
                        }}
                        onPointerEnter={(event) => {
                          if (event.pointerType === 'mouse') setHover(i)
                        }}
                        onPointerLeave={() => setHover(null)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            manual(i)
                          }
                        }}
                        className={`fill-white stroke-transparent outline-none transition-opacity duration-700 focus-visible:stroke-primary focus-visible:stroke-[4] ${
                          active === i ? 'opacity-0' : 'cursor-pointer opacity-60 hover:opacity-20'
                        }`}
                      />
                    ) : null,
                  )}

                  {/* Contorno del ambiente actual */}
                  {stop.poly && (
                    <polygon
                      key={stop.id}
                      points={stop.poly}
                      fill="none"
                      strokeWidth={3}
                      strokeLinejoin="round"
                      pointerEvents="none"
                      className="stroke-primary animate-in fade-in duration-700"
                    />
                  )}

                  {/* Huella del último trayecto */}
                  <polyline
                    ref={legRef}
                    pathLength={1}
                    fill="none"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeDasharray="1 2"
                    strokeDashoffset={1}
                    pointerEvents="none"
                    className="stroke-primary"
                    style={{ opacity: 0 }}
                  />

                  {/* Marcador con cono de visión */}
                  <g ref={markerRef} transform={`translate(${start[0]} ${start[1]})`} pointerEvents="none">
                    <g ref={coneRef} style={{ transform: 'rotate(0deg)' }}>
                      <path d="M0 0 L-62 -122 A137 137 0 0 1 62 -122 Z" fill={`url(#${uid}-cone)`} />
                    </g>
                    <circle r={22} className="origin-center animate-ping fill-primary/30 [transform-box:fill-box]" />
                    <circle r={12} strokeWidth={4} className="fill-primary stroke-white" />
                  </g>
                  </svg>
                </div>

                {!showPhoto && (
                  <>
                    <p className="eyebrow pointer-events-none absolute left-3 top-3 bg-card/90 px-3 py-2 text-foreground md:left-5 md:top-5">
                      {hoveredStop && hover !== active
                        ? `Ir a ${hoveredStop.name}${hoveredStop.area ? `, ${hoveredStop.area}` : ''}`
                        : traveling
                          ? `Yendo a ${tour.stops[target].name}`
                          : stop.name}
                    </p>
                    <button
                      type="button"
                      onClick={() => setZoomOn((zoomed) => !zoomed)}
                      aria-pressed={zoomOn}
                      className="eyebrow absolute bottom-3 right-3 min-h-11 border border-border bg-card px-4 text-foreground hover:border-primary md:bottom-5 md:right-5"
                    >
                      {zoomOn ? 'Ver plano completo' : 'Acercar al ambiente'}
                    </button>
                  </>
                )}
              </div>

              {/* Foto de la fachada */}
              <div
                className={`absolute inset-0 transition-opacity duration-[900ms] motion-reduce:transition-none ${
                  showPhoto ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
                aria-hidden={!showPhoto}
              >
                <Image
                  src={tour.facadeSrc}
                  alt="Fachada de la vivienda"
                  fill
                  sizes="(min-width: 1024px) 66vw, 100vw"
                  className={`object-cover transition-transform duration-[9000ms] ease-out motion-reduce:transition-none ${
                    settled ? 'scale-100' : 'scale-[1.08]'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-steel/75 via-steel/10 to-transparent" />
                <button
                  type="button"
                  onClick={onPlay}
                  tabIndex={showPhoto ? 0 : -1}
                  className="group absolute bottom-5 left-5 flex items-center gap-3 bg-primary py-3 pl-4 pr-5 text-primary-foreground transition-transform hover:-translate-y-0.5 md:bottom-8 md:left-8"
                >
                  <span className="relative grid size-8 place-items-center bg-steel text-primary">
                    <span className="absolute inset-0 animate-ping bg-steel/40 motion-reduce:animate-none" />
                    <Icon d="M8 5v14l11-7z" className="relative size-3.5 fill-current" />
                  </span>
                  <span className="eyebrow">Recorrer la vivienda</span>
                </button>
              </div>
              {playing && !traveling && active > 0 && (
                <DwellBar key={active} duration={DWELL} />
              )}
            </div>

            {!showPhoto && (
              <div className="bg-steel p-3 text-steel-foreground lg:hidden">{controls}</div>
            )}

            {/* Stepper */}
            <ol
              ref={listRef}
              aria-label="Ambientes del recorrido"
              className="flex snap-x overflow-x-auto border-t border-border"
            >
              {tour.stops.map((s, i) => (
                <li key={s.id} className="min-w-[7.5rem] flex-1 snap-center">
                  <button
                    type="button"
                    onClick={() => manual(i)}
                    aria-current={target === i ? 'step' : undefined}
                    className="group block w-full px-4 pb-4 pt-0 text-left"
                  >
                    <span className="block h-[3px] w-full bg-border">
                      <span
                        className={`block h-full origin-left bg-primary transition-transform duration-700 ${
                          i <= target ? 'scale-x-100' : 'scale-x-0'
                        }`}
                      />
                    </span>
                    <span
                      className={`eyebrow mt-3 block transition-colors ${
                        target === i ? 'text-foreground' : 'text-muted-foreground group-hover:text-foreground'
                      }`}
                    >
                      {s.name}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">{s.area ?? 'Exterior'}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          {/* ── Panel ─────────────────────────────────────── */}
          <aside className="flex flex-col justify-between gap-8 bg-steel p-6 text-steel-foreground md:p-8">
            <div
              aria-live={playing ? 'off' : 'polite'}
              key={active}
              className="animate-in fade-in slide-in-from-bottom-3 duration-700 motion-reduce:animate-none"
            >
              <p className="eyebrow text-primary">{active === 0 ? 'Vista exterior' : 'Ambiente'}</p>
              <h3 className="display mt-3 text-[clamp(2rem,3.4vw,3rem)]">{stop.name}</h3>

              {stop.dims && (
                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-steel-border pt-5">
                  <div>
                    <dt className="eyebrow text-steel-muted">Medidas</dt>
                    <dd className="mt-1.5 text-lg font-bold tabular-nums">{stop.dims}</dd>
                  </div>
                  <div>
                    <dt className="eyebrow text-steel-muted">Superficie</dt>
                    <dd className="mt-1.5 text-lg font-bold tabular-nums">{stop.area}</dd>
                  </div>
                </dl>
              )}

              <p className="mt-6 text-steel-muted">{stop.text}</p>
            </div>

            <div className="hidden lg:block">{controls}</div>
          </aside>
        </div>
      </div>
    </section>
  )
}
