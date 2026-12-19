'use client'

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { WaveCurtainClip } from './wave-curtain'

/* ---------------------------------------------------------------------------
   Preloader CONTE
   1. "Obra": el plano de una vivienda se dibuja al ritmo de la carga real
      con el contador 000 → 100.
   2. "Marca": una pared naranja sube desde abajo y el logo se levanta letra a letra.
   3. "Salida": el telón sube y deja ver el hero.
   --------------------------------------------------------------------------- */

const MIN_LOAD = 1000 // ms mínimos de la fase de obra
const MAX_WAIT = 1400 // ms máximos esperando la carga real
const LOGO_MS = 1300 // ms que dura la fase de marca antes de salir
const EXIT_MS = 650 // ms del telón subiendo (igual que en el CSS)
const REVEAL_DELAY = 200 // ms después de iniciar la salida en que arranca el hero

type Phase = 'load' | 'logo' | 'exit' | 'done'

/* Rango de progreso (inicio, duración) en el que se dibuja cada elemento */
const t = (s: number, d: number) => ({ '--s': s, '--d': d }) as CSSProperties

const LINES: { d: string; s: number; dur: number; mod?: 'soft' | 'bold' }[] = [
  { d: 'M20 290H580', s: 0, dur: 0.14, mod: 'soft' },
  { d: 'M80 66H500M80 58V74M500 58V74', s: 0.04, dur: 0.3, mod: 'soft' },
  { d: 'M80 290V192H420V290', s: 0.1, dur: 0.24 },
  { d: 'M64 192H436', s: 0.2, dur: 0.14, mod: 'bold' },
  { d: 'M200 192V108H500V192H436', s: 0.26, dur: 0.24 },
  { d: 'M188 108H512', s: 0.36, dur: 0.14, mod: 'bold' },
  { d: 'M492 192V290', s: 0.4, dur: 0.1 },
  { d: 'M190 290V222H380V290', s: 0.5, dur: 0.16 },
  { d: 'M236 130H464V172H236Z', s: 0.52, dur: 0.16 },
  { d: 'M253 222V290M317 222V290', s: 0.58, dur: 0.1 },
  { d: 'M312 130V172M388 130V172', s: 0.6, dur: 0.1 },
  { d: 'M112 290V232H150V290', s: 0.64, dur: 0.1 },
]

const WORDMARK = [
  'M191.4,410.42h-90.89c-18.47,0-33.49-15.02-33.49-33.49s15.02-33.49,33.49-33.49h90.89v24.88h-84.67c-5.26,0-9.57,3.35-9.57,8.61s4.31,8.61,9.57,8.61h84.67v24.88Z',
  'M299.53,342.49c18.47,0,33.49,15.98,33.49,34.44s-15.02,34.44-33.49,34.44h-69.85c-18.47,0-33.49-15.98-33.49-34.44s15.02-34.44,33.49-34.44h69.85ZM235.9,367.37c-5.26,0-9.57,4.31-9.57,9.57s4.31,9.57,9.57,9.57h57.41c5.26,0,9.57-4.31,9.57-9.57s-4.31-9.57-9.57-9.57h-57.41Z',
  'M338.77,343.45h30.23l66.78,38.27v-38.27h30.23v66.97h-30.23l-66.78-38.27v38.27h-30.23v-66.97Z',
  'M522.09,366.41h-48.41v-22.96h127.25v22.96h-48.6v44.01h-30.23v-44.01Z',
  'M608.6,343.45h124.38v17.22h-94.15v7.65h94.15v17.22h-94.15v7.65h94.15v17.22h-124.38v-66.97Z',
]

const SUBTITLE = [
  'M246.85,446.91c0-6.5,6.1-10.51,11.68-10.51,4.45,0,7.69,1.62,10,3.5l-1.99,2.99c-1.94-1.51-4.33-2.96-7.84-2.96-3.73,0-7.29,2.68-7.29,7.07s3.56,7.04,7.27,7.04c3.5,0,6.01-1.48,8.01-3.02l2.25,2.59c-1.31,1.51-5.01,3.87-10.29,3.87s-11.8-3.62-11.8-10.57Z',
  'M284.9,457.51c-6.07,0-12.54-3.59-12.54-10.49s6.47-10.6,12.54-10.6,12.48,3.79,12.48,10.66-6.47,10.43-12.48,10.43ZM284.9,439.93c-4.93,0-8.21,3.13-8.21,7.15s3.28,6.92,8.21,6.92,8.15-2.99,8.15-6.92-3.28-7.15-8.15-7.15Z',
  'M307.49,444.37v12.59h-4.53v-19.97h2.68l13.65,12v-12h4.47v19.97h-2.02l-14.25-12.59Z',
  'M339.58,457.25c-3.62,0-5.98-.8-9.43-2.71l1.42-3.19c3.28,1.57,5.61,2.48,7.61,2.48,2.48,0,6.07-.74,6.07-2.96,0-1.79-2.88-2.22-6.35-2.57-4.19-.43-9.03-1.08-9.03-5.7,0-5.01,6.13-6.13,9.89-6.13,3.39,0,6.44.83,9.37,2.54l-1.31,2.91c-2.54-1.34-5.5-2.05-8.06-2.05-4.07,0-5.44,1.37-5.44,2.57,0,2.02,4.42,2.08,5.87,2.22,4.05.34,9.6,1.03,9.6,6.21s-6.18,6.38-10.2,6.38Z',
  'M367.45,456.97h-4.59l-.06-16.7h-8.63v-3.28h21.94v3.28h-8.66v16.7Z',
  'M390.1,449.05h-3.87l-.06,7.92h-4.56v-19.97h11.71c4.76,0,8.15,2.39,8.15,5.84,0,3.19-3.02,5.64-6.61,6.04l.34.11,6.01,7.64v.34h-4.59s-4.62-5.81-6.53-7.92ZM393.49,440.33h-7.27v5.24l6.92.06c2.56,0,4.07-1.25,4.07-2.74s-1.14-2.56-3.73-2.56Z',
  'M412.78,436.99v10.09c0,5.04,2.56,6.5,6.13,6.5,3.36,0,5.96-2.02,5.96-6.64l-.03-9.94h4.53v9.75c0,6.5-3.96,10.54-10.46,10.54s-10.69-4.05-10.63-10.26l.03-10.03h4.47Z',
  'M434.5,446.91c0-6.5,6.1-10.51,11.68-10.51,4.45,0,7.69,1.62,10,3.5l-1.99,2.99c-1.94-1.51-4.33-2.96-7.84-2.96-3.73,0-7.29,2.68-7.29,7.07s3.56,7.04,7.27,7.04c3.5,0,6.01-1.48,8.01-3.02l2.25,2.59c-1.31,1.51-5.01,3.87-10.29,3.87s-11.8-3.62-11.8-10.57Z',
  'M461.03,446.91c0-6.5,6.1-10.51,11.68-10.51,4.45,0,7.69,1.62,10,3.5l-1.99,2.99c-1.94-1.51-4.33-2.96-7.84-2.96-3.73,0-7.29,2.68-7.29,7.07s3.56,7.04,7.27,7.04c3.5,0,6.01-1.48,8.01-3.02l2.25,2.59c-1.31,1.51-5.01,3.87-10.29,3.87s-11.8-3.62-11.8-10.57Z',
  'M489.55,436.99h4.47v19.97h-4.47v-19.97Z',
  'M513,457.51c-6.07,0-12.54-3.59-12.54-10.49s6.47-10.6,12.54-10.6,12.48,3.79,12.48,10.66-6.47,10.43-12.48,10.43ZM513,439.93c-4.93,0-8.21,3.13-8.21,7.15s3.28,6.92,8.21,6.92,8.15-2.99,8.15-6.92-3.28-7.15-8.15-7.15ZM513.92,435.05h-2.62l4.13-4.59h4.62l.2.23-6.33,4.36Z',
  'M535.6,444.37v12.59h-4.53v-19.97h2.68l13.65,12v-12h4.47v19.97h-2.02l-14.25-12.59Z',
]

export function Preloader() {
  const [phase, setPhase] = useState<Phase>('load')
  const waveClipId = useId().replace(/:/g, '')
  const rootRef = useRef<HTMLDivElement>(null)
  const valueRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const html = document.documentElement
    const root = rootRef.current
    // El script inline del <head> decide si hay preloader (sesión nueva, sin reduced-motion)
    if (!root || !html.classList.contains('preloading')) {
      setPhase('done')
      return
    }
    window.scrollTo(0, 0)

    let raf = 0
    let ready = false
    let shown = 0
    const timers: number[] = []
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms))
    }

    // Carga real: documento + imágenes + tipografías
    const loaded = new Promise<void>((res) => {
      if (document.readyState === 'complete') res()
      else window.addEventListener('load', () => res(), { once: true })
    })
    Promise.all([loaded, document.fonts?.ready]).then(() => {
      ready = true
    })

    const paint = (v: number) => {
      const n = Math.round(v)
      if (valueRef.current) valueRef.current.textContent = String(n).padStart(3, '0')
      root.style.setProperty('--p', (v / 100).toFixed(4))
    }

    const finish = () => {
      setPhase('logo')
      later(() => {
        setPhase('exit')
        later(() => {
          html.classList.add('preload-reveal')
          window.dispatchEvent(new Event('conte:preloader-reveal'))
        }, REVEAL_DELAY)
        later(() => {
          html.classList.remove('preloading')
          try {
            sessionStorage.setItem('conte:preloaded', '1')
          } catch {}
          setPhase('done')
          window.dispatchEvent(new Event('conte:preloader-complete'))
        }, EXIT_MS)
      }, LOGO_MS)
    }

    const t0 = performance.now()
    let prev = t0
    const tick = (now: number) => {
      const dt = Math.max(0, now - prev)
      prev = now
      const el = Math.max(0, now - t0)
      const k = Math.min(el / MIN_LOAD, 1)
      const eased = -(Math.cos(Math.PI * k) - 1) / 2 // sinusoidal: sin tramos veloces
      const cap = ready || el > MAX_WAIT ? 100 : 92
      const target = Math.min(eased * 100, cap)
      shown += (target - shown) * (1 - Math.exp(-dt / 160))
      if (k === 1 && cap === 100 && shown > 99.4) shown = 100
      paint(shown)
      if (shown >= 100) finish()
      else raf = requestAnimationFrame(tick)
    }
    paint(0)
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
    }
  }, [])

  if (phase === 'done') return null

  return (
    <>
      <WaveCurtainClip id={waveClipId} />
      <div
        ref={rootRef}
        className="preloader fixed inset-0 z-[100] overflow-hidden bg-steel text-steel-foreground"
        data-phase={phase}
        style={phase === 'exit' ? { clipPath: `url(#${waveClipId})` } : undefined}
        role="status"
        aria-label="Cargando CONTE Construcción"
      >
        {/* ── Fase 1: obra ─────────────────────────────── */}
        <div className="pl-stage absolute inset-0" aria-hidden="true">
          <div className="pl-grid absolute inset-0" />

          <div className="container-x relative flex h-full flex-col pt-6 pb-8 md:pb-10">
            <div className="grid flex-1 place-items-center">
              <svg
                viewBox="0 20 600 300"
                className="pl-house w-[min(92vw,58rem)] max-h-[46vh]"
                fill="none"
              >
              <defs>
                <pattern
                  id="pl-hatch"
                  width="8"
                  height="8"
                  patternUnits="userSpaceOnUse"
                  patternTransform="rotate(-45)"
                >
                  <line x1="0" y1="0" x2="0" y2="8" stroke="rgb(255 255 255 / 0.4)" strokeWidth="1" />
                </pattern>
                <linearGradient id="pl-glow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fc5801" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#fc5801" stopOpacity="0.4" />
                </linearGradient>
              </defs>

              {/* rellenos (debajo de las líneas) */}
              <rect className="pl-fill" style={t(0.1, 0.25)} x="20" y="290" width="560" height="16" fill="url(#pl-hatch)" />
              <rect className="pl-fill" style={t(0.55, 0.25)} x="80" y="192" width="340" height="98" fill="rgb(255 255 255 / 0.05)" />
              <rect className="pl-fill" style={t(0.55, 0.25)} x="200" y="108" width="300" height="84" fill="rgb(255 255 255 / 0.05)" />
              <rect className="pl-fill" style={t(0.8, 0.18)} x="236" y="130" width="228" height="42" fill="url(#pl-glow)" />
              <rect className="pl-fill" style={t(0.84, 0.15)} x="190" y="222" width="190" height="68" fill="url(#pl-glow)" />
              <rect className="pl-fill" style={t(0.74, 0.14)} x="112" y="232" width="38" height="58" fill="#fc5801" />

              {/* líneas que se dibujan con el progreso */}
              {LINES.map((l) => (
                <path
                  key={l.d}
                  d={l.d}
                  pathLength={1}
                  className={`pl-line${l.mod ? ` pl-line--${l.mod}` : ''}`}
                  style={t(l.s, l.dur)}
                />
              ))}

              <text className="pl-dim-label pl-fill" style={t(0.25, 0.15)} x="290" y="50" textAnchor="middle">
                12,40 m
              </text>
              </svg>
            </div>

            <div className="flex items-end">
              <div className="display flex items-end text-[clamp(4.5rem,17vw,13rem)] leading-[0.8]">
                <span ref={valueRef} className="tabular-nums">
                  000
                </span>
                <span className="mb-[0.06em] ml-[0.06em] text-[0.26em] text-[#fc5801]">%</span>
              </div>
            </div>
          </div>

          <div className="absolute inset-x-0 bottom-0 h-[3px] bg-steel-border">
            <div className="pl-bar h-full origin-left bg-[#fc5801]" />
          </div>
        </div>

        {/* ── Fase 2: marca ────────────────────────────── */}
        <div className="pl-wall absolute inset-0" aria-hidden="true" />
        <div className="pl-logo absolute inset-0 grid place-items-center" aria-hidden="true">
          <div className="pl-logo-inner">
            <svg viewBox="60 336 680 130" className="w-[min(78vw,46rem)]" fill="#fff">
              <defs>
                <clipPath id="pl-clip-word">
                  <rect x="50" y="336" width="700" height="80" />
                </clipPath>
                <clipPath id="pl-clip-sub">
                  <rect x="200" y="424" width="400" height="40" />
                </clipPath>
              </defs>
              <g className="pl-letters" clipPath="url(#pl-clip-word)">
                {WORDMARK.map((d, i) => (
                  <path key={i} d={d} style={{ '--i': i } as CSSProperties} />
                ))}
              </g>
              <g className="pl-sub" clipPath="url(#pl-clip-sub)">
                {SUBTITLE.map((d, i) => (
                  <path key={i} d={d} style={{ '--i': i } as CSSProperties} />
                ))}
              </g>
            </svg>
          </div>
        </div>
      </div>
    </>
  )
}