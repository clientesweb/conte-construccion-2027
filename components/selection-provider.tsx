'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  DEFAULT_FINISH_COLOR_ID,
  DEFAULT_MODEL_ID,
  MODELS,
  getColorsForModel,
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
  const initialModel = MODELS.find((model) => model.id === initialModelId) ?? MODELS[0]
  const [modelId, setModelId] = useState(initialModelId)
  const [colorId, setColorId] = useState(() => {
    const initialColors = getColorsForModel(initialModel)
    return (
      initialColors.find((color) => color.id === DEFAULT_FINISH_COLOR_ID)?.id ??
      initialColors[0].id
    )
  })
  const [restored, setRestored] = useState(false)

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed: unknown = JSON.parse(stored)
        if (isStoredSelection(parsed)) {
          const storedModel = MODELS.find((model) => model.id === parsed.modelId)
          const selectionModel = restoreModel && storedModel ? storedModel : initialModel
          const availableColors = getColorsForModel(selectionModel)
          const storedColor = availableColors.find((color) => color.id === parsed.colorId)
          if (restoreModel && storedModel) setModelId(storedModel.id)
          setColorId(storedColor?.id ?? availableColors[0].id)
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

  const updateModelId = useCallback((id: string) => {
    const nextModel = MODELS.find((model) => model.id === id)
    if (!nextModel) throw new Error(`Unknown house model "${id}".`)

    const availableColors = getColorsForModel(nextModel)
    setModelId(nextModel.id)
    setColorId((currentColorId) =>
      availableColors.some((color) => color.id === currentColorId)
        ? currentColorId
        : availableColors[0].id,
    )
  }, [])

  const value = useMemo<Selection>(
    () => {
      const model = MODELS.find((item) => item.id === modelId) ?? MODELS[0]
      const availableColors = getColorsForModel(model)
      return {
        model,
        color: availableColors.find((item) => item.id === colorId) ?? availableColors[0],
        setModelId: updateModelId,
        setColorId,
      }
    },
    [modelId, colorId, updateModelId],
  )

  return <SelectionContext.Provider value={value}>{children}</SelectionContext.Provider>
}

export function useSelection() {
  const ctx = useContext(SelectionContext)
  if (!ctx) throw new Error('useSelection debe usarse dentro de SelectionProvider')
  return ctx
}
