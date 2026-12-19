import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Tone = 'paper' | 'cream' | 'ink' | 'orange'
type Curve = 'wave' | 'arc' | 'tilt'

const CURVES: Record<Curve, string> = {
  wave: 'M0 70 C240 130 480 10 720 55 S1200 110 1440 40 V120 H0 Z',
  arc: 'M0 120 Q720 -50 1440 120 Z',
  tilt: 'M0 120 L1440 24 V120 H0 Z',
}

const TONE_CLASSES: Record<Tone, string> = {
  paper: 'tone-paper',
  cream: 'tone-cream',
  ink: 'tone-ink',
  orange: 'tone-orange',
}

export function Band({
  tone = 'paper',
  curve = 'wave',
  className,
  children,
}: {
  tone?: Tone
  curve?: Curve
  className?: string
  children: ReactNode
}) {
  return (
    <div className={cn('relative bg-background text-foreground', TONE_CLASSES[tone], className)}>
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-[calc(100%-1px)] left-0 z-10 block h-10 w-full fill-background md:h-24"
      >
        <path d={CURVES[curve]} />
      </svg>
      {children}
    </div>
  )
}

export function Ribbon({ items }: { items: string[] }) {
  const loopItems = [...items, ...items]

  return (
    <div
      aria-hidden="true"
      className="relative z-20 -my-5 w-full overflow-clip py-2 md:-my-7 md:py-3"
    >
      <div className="-ml-[5%] w-[110%] -rotate-2 bg-primary py-3 text-primary-foreground shadow-xl md:py-4">
        <div className="marquee-track display whitespace-nowrap text-xl md:text-3xl">
          {loopItems.map((item, index) => (
            <span key={`${index}-${item}`} className="flex items-center gap-6 px-6">
              {item}
              <span className="text-2xl">✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Sticker({
  children,
  className,
  rotate = -8,
}: {
  children: ReactNode
  className?: string
  rotate?: number
}) {
  const style = { '--r': `${rotate}deg`, rotate: `${rotate}deg` } as CSSProperties

  return (
    <div
      style={style}
      className={cn(
        'sticker bob eyebrow absolute z-20 grid size-24 place-items-center rounded-full bg-sun p-3 text-center text-foreground md:size-32',
        className,
      )}
    >
      {children}
    </div>
  )
}
