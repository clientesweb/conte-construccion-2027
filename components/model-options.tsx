'use client'

import { Check } from 'lucide-react'
import { formatPrice, type HouseModel } from '@/lib/models'
import { modelInquiryUrl } from '@/lib/site'
import { FinishColorPicker } from './finish-color-picker'
import { PlanTour } from './plan-tour-fullscreen'
import { useSelection } from './selection-provider'
import { WhatsAppIcon } from './whatsapp-icon'

export function ModelOptions({ model }: { model: HouseModel }) {
  const { color, setColorId } = useSelection()
  const inquiryUrl = modelInquiryUrl(model, color)

  return (
    <>
      <div>
        <p className="flex items-center gap-3 text-sm font-medium">
          <Check
            className="size-6 shrink-0 rounded-full bg-primary p-1 text-primary-foreground"
            aria-hidden
          />
          <span>Instalamos en todo el país</span>
        </p>
      </div>

      <div>
        <p id="model-colors-label" className="eyebrow text-steel-muted">
          Terminación exterior · {color.name}
        </p>
        <div className="mt-3">
          <FinishColorPicker
            colorId={color.id}
            onSelect={setColorId}
            tone="steel"
            labelledBy="model-colors-label"
          />
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <p className="flex items-baseline justify-between gap-4">
          <span className="text-sm text-steel-muted">Desde</span>
          <span className="display text-2xl">{formatPrice(model.price, model.currency)}</span>
        </p>
        <a
          id="consulta-modelo"
          href={inquiryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="eyebrow inline-flex min-h-14 items-center justify-between gap-6 bg-primary px-6 py-5 text-primary-foreground transition-colors hover:bg-steel-foreground"
        >
          Consultar modelo
          <WhatsAppIcon className="size-5 shrink-0 text-[#25D366]" />
        </a>
        {model.id === 'modena' && <PlanTour />}
      </div>
    </>
  )
}
