'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  MODEL_TOUR_CURTAIN_COMPLETE_EVENT,
  MODEL_TOUR_CURTAIN_EVENT,
} from '@/lib/events'
import { WaveCurtainClip } from './wave-curtain'

type TransitionRequest = {
  href: string
  name: string
}

type TransitionState = {
  name?: string
  href?: string
  targetPath?: string
  purpose: 'route' | 'tour'
  phase: 'cover' | 'reveal'
}

const COVER_DURATION = 900
const TOUR_COVER_DURATION = 1200
const REVEAL_DURATION = 800
const FAILSAFE_DURATION = 6000

export function ModelTransitionCurtain() {
  const router = useRouter()
  const pathname = usePathname()
  const waveClipId = useId().replace(/:/g, '')
  const [transition, setTransition] = useState<TransitionState | null>(null)
  const active = useRef(false)
  const navigationTimer = useRef<number | null>(null)
  const failsafeTimer = useRef<number | null>(null)

  useEffect(() => {
    const onTransition = (event: Event) => {
      const request = (event as CustomEvent<TransitionRequest>).detail
      if (!request || active.current) return

      const target = new URL(request.href, window.location.href)
      if (target.origin !== window.location.origin) return

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        router.push(target.pathname)
        return
      }

      active.current = true
      setTransition({ ...request, targetPath: target.pathname, purpose: 'route', phase: 'cover' })
      navigationTimer.current = window.setTimeout(() => {
        router.push(target.pathname)
      }, COVER_DURATION)
      failsafeTimer.current = window.setTimeout(() => {
        setTransition((current) => (current ? { ...current, phase: 'reveal' } : null))
      }, FAILSAFE_DURATION)
    }

    const onTourCurtain = () => {
      if (active.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      active.current = true
      setTransition({ purpose: 'tour', phase: 'cover' })
      failsafeTimer.current = window.setTimeout(() => {
        window.dispatchEvent(new Event(MODEL_TOUR_CURTAIN_COMPLETE_EVENT))
        setTransition((current) =>
          current?.purpose === 'tour' ? { ...current, phase: 'reveal' } : current,
        )
      }, TOUR_COVER_DURATION)
    }

    window.addEventListener('conte:model-transition', onTransition)
    window.addEventListener(MODEL_TOUR_CURTAIN_EVENT, onTourCurtain)
    return () => {
      window.removeEventListener('conte:model-transition', onTransition)
      window.removeEventListener(MODEL_TOUR_CURTAIN_EVENT, onTourCurtain)
      if (navigationTimer.current !== null) window.clearTimeout(navigationTimer.current)
      if (failsafeTimer.current !== null) window.clearTimeout(failsafeTimer.current)
    }
  }, [router])

  useEffect(() => {
    if (
      !transition ||
      transition.purpose !== 'route' ||
      transition.phase !== 'cover' ||
      pathname !== transition.targetPath
    ) {
      return
    }

    if (failsafeTimer.current !== null) window.clearTimeout(failsafeTimer.current)
    setTransition((current) => (current ? { ...current, phase: 'reveal' } : null))
  }, [pathname, transition])

  useEffect(() => {
    if (transition?.phase !== 'reveal') return

    const timer = window.setTimeout(() => {
      active.current = false
      setTransition(null)
    }, REVEAL_DURATION)
    return () => window.clearTimeout(timer)
  }, [transition?.phase])

  if (!transition) return null

  const isTour = transition.purpose === 'tour'

  return (
    <>
      <WaveCurtainClip id={waveClipId} />
      <div
        aria-hidden={isTour || undefined}
        aria-live={isTour ? undefined : 'polite'}
        aria-label={isTour ? undefined : `Abriendo la ficha de ${transition.name}`}
        className="model-transition-curtain fixed inset-0 z-[110] grid place-items-center overflow-hidden bg-[#fc5801] text-white"
        data-phase={transition.phase}
        style={{ clipPath: `url(#${waveClipId})` }}
        role={isTour ? undefined : 'status'}
      >
        {isTour ? (
          <span className="display mx-auto max-w-[11ch] px-5 text-center text-[clamp(2rem,8vw,5rem)] leading-[0.95] tracking-tight">
            Tu próxima casa
          </span>
        ) : (
          <p className="model-transition-curtain__name display mx-auto w-full max-w-[16ch] px-5 text-center text-[clamp(3rem,12vw,8rem)] leading-[0.95]">
            {transition.name}
          </p>
        )}
      </div>
    </>
  )
}
