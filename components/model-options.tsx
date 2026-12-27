'use client'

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
        <p className="eyebrow text-steel-muted">Precio desde</p>
        <p className="display mt-1 text-[clamp(2rem,7vw,2.75rem)] leading-none">
          {formatPrice(model.price, model.currency)}
        </p>
      </div>

      <div className="border-t border-steel-border pt-5">
        <div className="flex items-baseline justify-between gap-3">
          <p id="model-colors-label" className="text-sm text-steel-muted">
            Terminación exterior
          </p>
          <span className="text-sm font-semibold">{color.name}</span>
        </div>
        <div className="mt-4">
          <FinishColorPicker
            colorId={color.id}
            onSelect={setColorId}
            size="large"
            tone="steel"
            labelledBy="model-colors-label"
            model={model}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <a
          id="consulta-modelo"
          href={inquiryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="eyebrow group inline-flex min-h-12 items-center justify-between gap-4 rounded-lg bg-primary py-2 pl-5 pr-2 text-primary-foreground transition-colors hover:bg-steel-foreground active:scale-[0.97]"
        >
          Consultar por WhatsApp
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-steel transition-transform duration-300 group-hover:scale-110">
            <WhatsAppIcon className="size-5 text-[#25D366]" />
          </span>
        </a>
        {model.id === 'modena' && <PlanTour />}
      </div>
    </>
  )
}
