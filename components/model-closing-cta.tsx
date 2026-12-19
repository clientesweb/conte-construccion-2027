'use client'

import type { HouseModel } from '@/lib/models'
import { modelInquiryUrl } from '@/lib/site'
import { ArrowUpRight, House } from 'lucide-react'
import { useSelection } from './selection-provider'
import { WhatsAppIcon } from './whatsapp-icon'

export function ModelClosingCta({ model }: { model: HouseModel }) {
  const { color } = useSelection()
  const inquiryUrl = modelInquiryUrl(model, color)

  return (
    <section data-mobile-cta-hide className="bg-background py-10 md:py-14">
      <div className="container-x">
        <div className="relative isolate grid gap-6 overflow-hidden rounded-pop bg-steel p-5 text-steel-foreground shadow-2xl shadow-black/15 sm:p-7 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-8 md:p-9">
          <span
            aria-hidden
            className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full bg-primary/25 blur-3xl"
          />
          <div className="relative flex min-w-0 items-start gap-4 sm:gap-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25 sm:size-14">
              <House className="size-6 sm:size-7" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 className="display text-balance text-2xl sm:text-3xl md:text-4xl">
                ¿Te gusta la {model.name}?
              </h2>
              <p className="mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-steel-muted sm:text-base">
                Contanos dónde querés instalarla y consultá por WhatsApp. Terminación elegida:{' '}
                <span className="font-semibold text-steel-foreground">{color.name}</span>.
              </p>
            </div>
          </div>
          <a
            href={inquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="eyebrow group relative inline-flex min-h-12 w-full items-center justify-between gap-4 rounded-lg bg-primary py-2 pl-5 pr-2 text-primary-foreground shadow-lg shadow-primary/20 transition-colors hover:bg-steel-foreground active:scale-[0.97] sm:min-h-14 sm:pl-6 md:w-auto md:min-w-64"
          >
            Consultar por WhatsApp
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-steel transition-transform duration-300 group-hover:scale-110">
              <WhatsAppIcon className="size-5 text-[#25D366]" />
            </span>
            <span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
        </div>
      </div>
    </section>
  )
}
