'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import { getModelImageForFinish, type HouseModel } from '@/lib/models'
import { useSelection } from './selection-provider'

type Props = {
  model: HouseModel
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'
const navButton =
  'inline-flex size-10 items-center justify-center rounded-full bg-steel/55 text-steel-foreground backdrop-blur-sm transition-colors hover:bg-steel active:scale-95 md:size-11'

export function ModelGallery({ model }: Props) {
  const { color } = useSelection()
  const finishImage = model.finishImages?.[color.id]
  const items = [
    {
      src: getModelImageForFinish(model, color.id),
      alt: `Vista exterior de la vivienda ${model.name}${finishImage ? ` con terminación ${color.name}` : ''}`,
      isPlan: false,
    },
    ...model.gallery.map((photo) => ({ ...photo, isPlan: false })),
    ...model.plans.map((plan) => ({ ...plan, isPlan: true })),
  ]
  const [activeIndex, setActiveIndex] = useState(0)
  const [previousIndex, setPreviousIndex] = useState<number | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const thumbsRef = useRef<HTMLDivElement>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  const activeItem = items[activeIndex]
  const previousItem = previousIndex === null ? null : items[previousIndex]
  const hasMany = items.length > 1

  const changeTo = (nextIndex: number) => {
    if (nextIndex === activeIndex) return
    setPreviousIndex(activeIndex)
    setActiveIndex(nextIndex)
  }

  const step = (direction: -1 | 1) => {
    changeTo((activeIndex + direction + items.length) % items.length)
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) dialog.showModal()
    else if (!isOpen && dialog.open) dialog.close()
  }, [isOpen])

  useEffect(() => {
    setActiveIndex(0)
    setPreviousIndex(null)
  }, [color.id, model.id])

  useEffect(() => {
    const strip = thumbsRef.current
    const thumb = strip?.children[activeIndex]
    if (!strip || !(thumb instanceof HTMLElement)) return

    strip.scrollTo({
      left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }, [activeIndex])

  const imageClass = (isPlan: boolean, main = false) =>
    isPlan
      ? 'bg-white object-contain p-3 sm:p-5'
      : main
        ? 'bg-transparent object-cover object-center'
        : 'object-cover object-center'

  return (
    <div
      role="group"
      aria-roledescription="carrusel"
      aria-label={`Galería de ${model.name}`}
      className="model-gallery-fullbleed"
      onKeyDown={(event) => {
        if (!hasMany || isOpen) return
        if (event.key === 'ArrowLeft') {
          event.preventDefault()
          step(-1)
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault()
          step(1)
        }
      }}
    >
      <div className="relative aspect-video overflow-visible bg-transparent sm:aspect-[3/2] sm:overflow-hidden sm:rounded-pop sm:bg-steel lg:aspect-[16/10]">
        {previousItem && (
          <Image
            key={`previous-${previousItem.isPlan}-${previousItem.src}`}
            src={previousItem.src}
            alt=""
            aria-hidden
            fill
            sizes="(min-width: 1024px) 66vw, 100vw"
            className={`${imageClass(previousItem.isPlan, true)} gallery-image-exit`}
          />
        )}

        <button
          type="button"
          onTouchStart={(event) => {
            const touch = event.touches[0]
            touchStart.current = { x: touch.clientX, y: touch.clientY }
            swiped.current = false
          }}
          onTouchEnd={(event) => {
            const start = touchStart.current
            const touch = event.changedTouches[0]
            touchStart.current = null
            if (!start || !touch) return

            const deltaX = touch.clientX - start.x
            const deltaY = touch.clientY - start.y
            if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
              swiped.current = true
              step(deltaX < 0 ? 1 : -1)
            }
          }}
          onTouchCancel={() => {
            touchStart.current = null
          }}
          onClick={() => {
            if (swiped.current) {
              swiped.current = false
              return
            }
            setIsOpen(true)
          }}
          aria-label={`Abrir imagen ampliada: ${activeItem.alt}`}
          aria-haspopup="dialog"
          className={`absolute inset-0 z-[1] block size-full cursor-zoom-in touch-pan-y ${focusRing}`}
        >
          <Image
            key={`${activeItem.isPlan}-${activeItem.src}`}
            src={activeItem.src}
            alt={activeItem.alt}
            fill
            priority
            loading="eager"
            sizes="(min-width: 1024px) 66vw, 100vw"
            onAnimationEnd={() => {
              if (previousIndex !== null) setPreviousIndex(null)
            }}
            className={`${imageClass(activeItem.isPlan, true)}${
              previousIndex !== null ? ' gallery-image-enter' : ''
            }`}
          />
        </button>

        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-t from-steel/55 to-transparent"
        />

        <span
          aria-hidden
          className="pointer-events-none absolute right-3 top-3 z-[2] inline-flex size-9 items-center justify-center rounded-full bg-steel/55 text-steel-foreground backdrop-blur-sm"
        >
          <Maximize2 className="size-4" />
        </span>

        {hasMany && (
          <div
            ref={thumbsRef}
            aria-label="Elegir imagen de la galería"
            className="absolute bottom-2 left-2 z-[3] mx-auto flex w-fit max-w-[calc(100%-1rem)] touch-pan-x snap-x gap-1 overflow-x-auto overscroll-x-contain rounded-lg border border-white/30 bg-steel/80 p-1 shadow-lg backdrop-blur-sm [scrollbar-width:none]"
          >
            {items.map((item, index) => {
              const active = index === activeIndex
              return (
                <button
                  key={`${item.isPlan}-${item.src}-${index}`}
                  type="button"
                  onClick={() => changeTo(index)}
                  aria-label={`Ver ${item.isPlan ? 'plano' : 'foto'}: ${item.alt}`}
                  aria-pressed={active}
                  className={`relative h-10 w-14 shrink-0 snap-start overflow-hidden rounded-md transition-opacity sm:h-12 sm:w-16 ${
                    active
                      ? 'ring-2 ring-primary ring-offset-2 ring-offset-steel'
                      : 'opacity-75 hover:opacity-100'
                  } ${focusRing}`}
                >
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    sizes="80px"
                    className={item.isPlan ? 'bg-white object-contain p-1' : 'bg-steel object-cover'}
                  />
                  {item.isPlan && (
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 bg-steel/80 py-0.5 text-center text-[10px] font-medium text-steel-foreground"
                    >
                      Plano
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-label={`Imagen ampliada: ${activeItem.alt}`}
        className="fixed inset-0 m-auto h-dvh w-screen max-h-none max-w-none bg-black/95 p-4 text-white backdrop:bg-black/95"
        onCancel={() => setIsOpen(false)}
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            setIsOpen(false)
            return
          }
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            step(-1)
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            step(1)
          }
        }}
      >
        <div className="flex h-full w-full items-center justify-center">
          <div className="relative h-[80svh] w-full max-w-7xl">
            <Image
              src={activeItem.src}
              alt={activeItem.alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>

          <button
            type="button"
            autoFocus
            onClick={() => setIsOpen(false)}
            aria-label="Cerrar imagen ampliada"
            className={`absolute right-4 top-4 z-10 inline-flex size-12 items-center justify-center rounded-full bg-steel text-steel-foreground transition-colors hover:bg-primary hover:text-primary-foreground ${focusRing}`}
          >
            <X className="size-5" aria-hidden />
          </button>

          {hasMany && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Imagen anterior"
                className={`absolute left-3 top-1/2 z-10 -translate-y-1/2 sm:left-6 ${navButton} ${focusRing}`}
              >
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Imagen siguiente"
                className={`absolute right-3 top-1/2 z-10 -translate-y-1/2 sm:right-6 ${navButton} ${focusRing}`}
              >
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </>
          )}
        </div>
      </dialog>
    </div>
  )
}
