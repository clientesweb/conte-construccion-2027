'use client'

import { ChevronDown, ChevronUp } from 'lucide-react'
import { useId, useState } from 'react'
import { COLORS, getColorsForModel, type HouseModel } from '@/lib/models'
import { cn } from '@/lib/utils'

const INITIAL_COLOR_COUNT = 5

export function FinishColorPicker({
  colorId,
  onSelect,
  size = 'small',
  tone = 'default',
  labelledBy,
  model,
}: {
  colorId: string
  onSelect: (id: string) => void
  size?: 'small' | 'large'
  tone?: 'default' | 'steel'
  labelledBy?: string
  model?: Pick<HouseModel, 'availableColorIds'>
}) {
  const [showAll, setShowAll] = useState(false)
  const optionsId = useId()
  const colors = model ? getColorsForModel(model) : COLORS
  const selectedColor = colors.find((color) => color.id === colorId)
  const initialColors = colors.slice(0, INITIAL_COLOR_COUNT)
  const visibleColors = showAll
    ? colors
    : selectedColor && !initialColors.some((color) => color.id === colorId)
      ? [...initialColors.slice(0, INITIAL_COLOR_COUNT - 1), selectedColor]
      : initialColors

  return (
    <div>
      <div
        id={optionsId}
        role="radiogroup"
        aria-label={labelledBy ? undefined : 'Elegir terminación exterior'}
        aria-labelledby={labelledBy}
        className="flex w-full min-w-0 flex-wrap gap-2.5"
      >
        {visibleColors.map((color) => (
          <button
            key={color.id}
            type="button"
            role="radio"
            aria-checked={color.id === colorId}
            aria-label={color.name}
            title={color.name}
            onClick={() => onSelect(color.id)}
            style={{ backgroundColor: color.hex }}
            className={cn(
              'shrink-0 border transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
              size === 'large' ? 'size-11' : 'size-9',
              tone === 'steel' ? 'border-steel-foreground/30' : 'border-foreground/20',
              color.id === colorId && 'outline-2 outline-offset-2 outline-primary',
            )}
          />
        ))}
      </div>
      <button
        type="button"
        aria-expanded={showAll}
        aria-controls={optionsId}
        onClick={() => setShowAll((expanded) => !expanded)}
        className={cn(
          'mt-3 inline-flex min-h-9 items-center gap-1 text-xs font-medium transition-colors hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
          tone === 'steel' ? 'text-steel-muted' : 'text-muted-foreground',
        )}
      >
        {showAll ? 'Ver menos' : 'Ver más colores'}
        {showAll ? (
          <ChevronUp className="size-4" aria-hidden />
        ) : (
          <ChevronDown className="size-4" aria-hidden />
        )}
      </button>
    </div>
  )
}
