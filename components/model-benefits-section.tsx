import type { HouseModel } from '@/lib/models'
import { IncludedSection } from './included-section'
import { ModelConstructionSection } from './model-construction-section'

export function ModelBenefitsSection({ model }: { model: HouseModel }) {
  return (
    <>
      <ModelConstructionSection model={model} />
      <IncludedSection />
    </>
  )
}
