'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { formatPrice, HOME_CONTENT, getModelById } from '@/lib/models'
import { SITE, whatsappUrl } from '@/lib/site'

export function ModenaVideoBanner() {
  const [activeSpecIndex, setActiveSpecIndex] = useState(0)
  const [reducedMotion, setReducedMotion] = useState(true)
  const [videoVisible, setVideoVisible] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const model = getModelById(HOME_CONTENT.videoModelId)

  const inquiryUrl = whatsappUrl(
    `Hola ${SITE.name}, quiero consultar por el modelo ${model.name} (${model.area} m²).`,
  )
  const specs = [
    { label: 'Superficie', value: `${model.area} m²` },
    { label: 'Dormitorios', value: String(model.bedrooms) },
    { label: 'Baños', value: String(model.bathrooms) },
    { label: 'Entrega estimada', value: `${model.deliveryDays} días` },
  ]

  const updateActiveSpec = (video: HTMLVideoElement) => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return

    const progress = Math.min(video.currentTime / video.duration, 0.999)
    setActiveSpecIndex(Math.floor(progress * specs.length))
  }

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(preference.matches)
    updatePreference()
    preference.addEventListener('change', updatePreference)
    return () => preference.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setVideoVisible(entry.isIntersecting)
      },
      { threshold: 0.1 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const playVideo = () => {
      void video.play().catch((error: unknown) => {
        if (
          error instanceof DOMException &&
          (error.name === 'NotAllowedError' || error.name === 'AbortError')
        ) {
          return
        }
        console.error('No se pudo reproducir el video de Modena.', error)
      })
    }

    if (reducedMotion || !videoVisible || document.hidden) {
      video.pause()
      return
    }

    playVideo()
    const syncVisibility = () => {
      if (document.hidden) video.pause()
      else if (!reducedMotion && videoVisible) playVideo()
    }
    document.addEventListener('visibilitychange', syncVisibility)
    return () => document.removeEventListener('visibilitychange', syncVisibility)
  }, [reducedMotion, videoVisible])

  return (
    <section
      aria-labelledby="modena-video-title"
      data-mobile-cta-hide
      className="bg-cream py-0 md:py-14"
    >
      <div className="mx-auto max-w-[90rem] md:px-10 xl:px-16">
        <div className="grid overflow-hidden bg-steel text-steel-foreground shadow-xl shadow-black/10 md:grid-cols-12 md:rounded-pop">
          <div className="relative flex items-center justify-center p-0 md:col-span-5 md:self-start xl:col-span-4">
            <video
              ref={videoRef}
              aria-label={`Video del modelo ${model.name}`}
              muted
              loop
              playsInline
              preload="none"
              poster={model.image}
              onTimeUpdate={(event) => updateActiveSpec(event.currentTarget)}
              onSeeked={(event) => updateActiveSpec(event.currentTarget)}
              className="aspect-[9/16] h-auto w-full object-cover"
            >
              <source src="/videos/modena-anuncio.mp4" type="video/mp4" />
              Tu navegador no admite la reproducción de video.
            </video>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 bottom-16 z-10 flex justify-center md:hidden"
            >
              {reducedMotion ? (
                <div className="grid w-full max-w-xs grid-cols-2 gap-2">
                  {specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="modena-promo-static-item text-center text-white"
                    >
                      <p className="eyebrow text-[0.6rem] text-primary">{spec.label}</p>
                      <p className="display mt-1 text-lg leading-none">{spec.value}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  key={activeSpecIndex}
                  className="modena-promo-tag w-full max-w-xs text-center text-white"
                >
                  <p className="eyebrow text-xs text-primary">{specs[activeSpecIndex].label}</p>
                  <p className="display mt-1 text-[clamp(2rem,10vw,3rem)] leading-none">
                    {specs[activeSpecIndex].value}
                  </p>
                  <span aria-hidden className="mx-auto mt-3 block h-1 w-10 rounded-full bg-primary" />
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center p-5 sm:p-8 md:col-span-7 lg:p-10 xl:col-span-8">
            <h2 id="modena-video-title" className="display text-4xl leading-none sm:text-5xl lg:text-6xl">
              {model.name}
            </h2>

            <div className="mt-5 rounded-lg bg-primary p-4 text-primary-foreground sm:p-5">
              <p className="eyebrow">Precio desde</p>
              <p className="display mt-1 text-3xl sm:text-4xl">
                {formatPrice(model.price, model.currency)}
              </p>
            </div>

            <dl className="sr-only mt-4 md:not-sr-only md:grid md:grid-cols-2 md:gap-3">
              {specs.map((spec) => (
                <div key={spec.label} className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
                  <dt className="eyebrow text-xs text-steel-muted">{spec.label}</dt>
                  <dd className="display mt-1 text-xl sm:text-2xl">{spec.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <Link
                href={`/modelos/${model.id}`}
                className="eyebrow inline-flex min-h-12 items-center justify-center rounded-lg border border-white/20 px-5 transition-colors hover:border-primary hover:text-primary"
              >
                Ver modelo
              </Link>
              <a
                href={inquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="eyebrow inline-flex min-h-12 items-center justify-center rounded-lg bg-primary px-5 text-primary-foreground transition-colors hover:bg-steel-foreground hover:text-steel"
              >
                Contactar a un asesor
                <span className="sr-only"> (se abre en una pestaña nueva)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
