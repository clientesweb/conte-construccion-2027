'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react'
import type { HouseModel } from '@/lib/models'

type Props = {
  model: HouseModel
}

export function ModelGallery({ model }: Props) {
  const items = [
    { src: model.image, alt: `Vista exterior de la vivienda ${model.name}`, isPlan: false },
    ...model.gallery.map((photo) => ({ ...photo, isPlan: false })),
    ...model.plans.map((plan) => ({ ...plan, isPlan: true })),
  ]
  const [activeIndex, setActiveIndex] = useState(0)
  const [previousIndex, setPreviousIndex] = useState<number | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const touchStart = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  const activeItem = items[activeIndex]
  const previousItem = previousIndex === null ? null : items[previousIndex]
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

  return (
    <section className="relative overflow-hidden bg-steel text-steel-foreground md:h-[calc(100svh-120px)] md:min-h-[520px]">
      <div aria-hidden className="absolute inset-0 overflow-hidden md:hidden">
        <Image
          src={activeItem.src}
          alt=""
          fill
          sizes="100vw"
          className="scale-110 object-cover opacity-35 blur-2xl"
        />
      </div>

      <div
        className="relative aspect-[3/2] w-full bg-steel/30 sm:aspect-[16/10] md:absolute md:inset-0 md:aspect-auto"
      >
        {previousItem && (
          <Image
            key={`previous-${previousItem.isPlan}-${previousItem.src}`}
            src={previousItem.src}
            alt=""
            aria-hidden
            fill
            sizes="100vw"
            className={`${
              previousItem.isPlan
                ? 'bg-white object-contain p-3 sm:p-4'
                : 'object-cover object-center'
            } gallery-image-exit`}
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
          className="absolute inset-0 z-[1] block size-full cursor-zoom-in touch-pan-y"
        >
          <Image
            key={`${activeItem.isPlan}-${activeItem.src}`}
            src={activeItem.src}
            alt={activeItem.alt}
            fill
            priority
            sizes="100vw"
            onAnimationEnd={() => {
              if (previousIndex !== null) setPreviousIndex(null)
            }}
            className={`${activeItem.isPlan ? 'bg-white object-contain p-3 sm:p-4' : 'object-cover object-center'}${
              previousIndex !== null ? ' gallery-image-enter' : ''
            }`}
          />
          <span className="absolute right-3 top-3 inline-flex size-8 items-center justify-center bg-steel/60 text-steel-foreground/90 backdrop-blur-sm">
            <Maximize2 className="size-3.5" aria-hidden />
          </span>
        </button>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-steel/55 via-transparent to-steel/35 md:from-steel/75"
      />

      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Imagen anterior"
            className="absolute left-2 top-1/2 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center bg-steel/45 text-steel-foreground/90 backdrop-blur-sm transition-colors hover:bg-steel/80 hover:text-steel-foreground sm:left-4 sm:size-10 md:left-6 md:size-12"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Imagen siguiente"
            className="absolute right-2 top-1/2 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center bg-steel/45 text-steel-foreground/90 backdrop-blur-sm transition-colors hover:bg-steel/80 hover:text-steel-foreground sm:right-4 sm:size-10 md:right-6 md:size-12"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </>
      )}

      {items.length > 1 && (
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-end bg-gradient-to-t from-steel/75 via-steel/20 to-transparent px-3 pb-3 pt-12 md:bg-transparent md:px-10 md:pb-8 md:pt-0">
          <div className="flex max-w-[72vw] touch-pan-x gap-1.5 overflow-x-auto overscroll-x-contain pb-1 md:max-w-[70vw] md:gap-2">
            {items.map((item, index) => (
              <button
                key={`${item.isPlan}-${item.src}-${index}`}
                type="button"
                onClick={() => changeTo(index)}
                aria-label={`Ver ${item.isPlan ? 'plano' : 'foto'}: ${item.alt}`}
                aria-pressed={index === activeIndex}
                className={`relative size-10 shrink-0 overflow-hidden border-2 sm:size-12 md:size-20 ${
                  index === activeIndex ? 'border-primary' : 'border-steel-foreground/60'
                }`}
              >
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes="80px"
                  className={
                    item.isPlan ? 'bg-white object-contain p-1' : 'bg-steel object-contain'
                  }
                />
              </button>
            ))}
          </div>
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-label={`Imagen ampliada: ${activeItem.alt}`}
        className="fixed inset-0 m-auto h-dvh w-screen max-h-none max-w-none bg-black/95 p-4 text-white backdrop:bg-black/95"
        onCancel={(event) => {
          event.preventDefault()
          setIsOpen(false)
        }}
        onClose={() => setIsOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) setIsOpen(false)
        }}
      >
        <div className="flex h-full w-full items-center justify-center">
          <div className="relative h-[84svh] w-full max-w-7xl">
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
            className="absolute right-4 top-4 z-10 inline-flex size-12 items-center justify-center bg-steel text-steel-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
      </dialog>
    </section>
  )
}
