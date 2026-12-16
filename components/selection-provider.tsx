'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import {
  COLORS,
  DEFAULT_FINISH_COLOR_ID,
  DEFAULT_MODEL_ID,
  MODELS,
  type FinishColor,
  type HouseModel,
} from '@/lib/models'

const STORAGE_KEY = 'conte:selection'

function isStoredSelection(value: unknown): value is { modelId?: string; colorId?: string } {
  if (typeof value !== 'object' || value === null) return false
  const selection = value as Record<string, unknown>
  return (
    (selection.modelId === undefined || typeof selection.modelId === 'string') &&
    (selection.colorId === undefined || typeof selection.colorId === 'string')
  )
}

type Selection = {
  model: HouseModel
  color: FinishColor
  setModelId: (id: string) => void
  setColorId: (id: string) => void
}

const SelectionContext = createContext<Selection | null>(null)

export function SelectionProvider({
  children,
  initialModelId = DEFAULT_MODEL_ID,
  restoreModel = false,
}: {
  children: React.ReactNode
  initialModelId?: string
  restoreModel?: boolean
}) {
  const [modelId, setModelId] = useState(initialModelId)
  const [colorId, setColorId] = useState(DEFAULT_FINISH_COLOR_ID)
  const [restored, setRestored] = useState(false)

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed: unknown = JSON.parse(stored)
        if (isStoredSelection(parsed)) {
          const storedModel = MODELS.find((model) => model.id === parsed.modelId)
          const storedColor = COLORS.find((color) => color.id === parsed.colorId)
          if (restoreModel && storedModel) setModelId(storedModel.id)
          if (storedColor) setColorId(storedColor.id)
        }
      }
    } catch (error) {
      console.warn('No se pudo restaurar la selección guardada.', error)
    } finally {
      setRestored(true)
    }
  }, [restoreModel])

  useEffect(() => {
    if (!restored) return
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ modelId, colorId }))
    } catch (error) {
      console.warn('No se pudo guardar la selección de vivienda.', error)
    }
  }, [modelId, colorId, restored])

  const value = useMemo<Selection>(
    () => ({
      model: MODELS.find((m) => m.id === modelId) ?? MODELS[0],
      color:
        COLORS.find((c) => c.id === colorId) ??
        COLORS.find((c) => c.id === DEFAULT_FINISH_COLOR_ID) ??
        COLORS[0],
      setModelId,
      setColorId,
    }),
    [modelId, colorId],
  )

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>
}

export function useSelection() {
  const ctx = useContext(SelectionContext)
  if (!ctx) throw new Error('useSelection debe usarse dentro de SelectionProvider')
  return ctx
}
