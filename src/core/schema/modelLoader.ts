import type { PapercraftModelSchema } from './papercraftSchema'
import type { PapercraftModelData } from '../types'
import { compilePaperModel } from './compilePaperModel'

// Schema assets are immutable. Both viewers and the exporter reuse this compiled model.
const compiled = new WeakMap<PapercraftModelSchema,PapercraftModelData>()

export function loadPapercraftFromSchema(schema:PapercraftModelSchema):PapercraftModelData {
  const cached=compiled.get(schema)
  if(cached)return cached
  const paperModel=compilePaperModel(schema)
  const model:PapercraftModelData={
    id:schema.id,name:schema.name,category:schema.category==='aircraft'?'aircraft':schema.category==='bus'?'bus':schema.category==='vehicle'?'vehicle':'train',description:schema.description,
    difficulty:schema.difficulty==='easy'?'beginner':schema.difficulty==='medium'?'intermediate':'advanced',
    recommendedAge:schema.recommendedAge,estimatedTime:schema.estimatedTime,partsCount:paperModel.parts.length,dimensions:schema.dimensions,paperModel,
    generateUnfoldedParts:()=>paperModel.parts
  }
  compiled.set(schema,model)
  return model
}
