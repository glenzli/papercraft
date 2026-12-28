import type { PapercraftModelSchema, SchemaPart } from '../../../papercraftSchema'
import { CITY_TRANSIT } from '../../buildings/cityTransit'
import { paperDimensions } from '../../objects/paperDecorParts'
import type { Vertex } from '../paperShapes'
import { CITY_RAIL } from './cityRail'

export const CITY_SCALE_FACTOR = CITY_TRANSIT.scale / CITY_RAIL.streetScale

/** Recut the original parts to the district scale before placing them on A4. */
export function districtEdition(source: PapercraftModelSchema, description: string, descriptionEn: string): PapercraftModelSchema {
  const scale = ([x,y,z]: Vertex): Vertex => [x*CITY_SCALE_FACTOR,y*CITY_SCALE_FACTOR,z*CITY_SCALE_FACTOR]
  const parts: SchemaPart[] = source.parts.map(part=>({...part,faces:part.faces.map(face=>{
    const vertices3D=face.vertices3D.map(scale)
    const axes=[0,1,2] as const
    const normal=axes.find(axis=>vertices3D.every(point=>point[axis]===vertices3D[0][axis]))
    const [u,v]=axes.filter(axis=>axis!==normal)
    // A long, rectangular deck must enter the A4 packer along its sides, not its diagonal.
    const points=normal===undefined ? [] : vertices3D.map(point=>[point[u],point[v]] as [number,number])
    const vertices2D=points.some(([x,y])=>points.some(([u,v])=>Math.hypot(x-u,y-v)>249)) ? points : []
    return {...face,vertices3D,vertices2D,cuts3D:face.cuts3D?.map(([a,b])=>[scale(a),scale(b)])}
  })}))
  return {...source,id:`${source.id}-district`,name:`${source.name} · 拼城版`,nameEn:`${source.nameEn} · District scale`,
    description,descriptionEn,dimensions:paperDimensions(parts),parts,
    assemblySteps:source.assemblySteps?.map(({text,textEn})=>({text:text.replace('68 毫米','108.8 毫米'),
      textEn:textEn.replace('68 mm','108.8 mm')})),
  }
}
