'use client'

import { modelInquiryUrl } from '@/lib/site'
import { cn } from '@/lib/utils'
import { useSelection } from './selection-provider'
import { WhatsAppIcon } from './whatsapp-icon'

export function SelectionInquiryLink({
  label,
  className,
}: {
  label?: string
  className?: string
}) {
  const { model, color } = useSelection()
  const href = modelInquiryUrl(model, color)

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'eyebrow group inline-flex min-h-14 shrink-0 items-center justify-between gap-6 rounded-lg bg-primary px-6 py-5 text-primary-foreground transition-colors hover:bg-steel-foreground active:scale-[0.98]',
        className,
      )}
    >
      <span>{label ?? `Consultar por ${model.name}`}</span>
      <WhatsAppIcon className="size-5 shrink-0 text-[#25D366]" />
    </a>
  )
}
