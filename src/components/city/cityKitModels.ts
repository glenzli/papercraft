import { cityKitCounts, cityPartInPlace, type CityKit, type CityPlacement } from '../../core/models/cityKits'
import { buildTrainConsistCars, CONSIST_REGISTRY, type ConsistCarItem } from '../../core/models/consistManager'
import type { TrainModelConsist } from '../../core/schema/consistSchema'
import { HARBOR_CURVE_ROAD, harborBendOutline } from '../../core/schema/models/buildings/harborCurveRoad'
import { HARBOR_ROAD_TURN, roadTurnOutline } from '../../core/schema/models/buildings/harborRoadTurn'
import { JIHAI_LANDMARKS, JIHAI_PLOTS, MOONLAKE_SHORE } from '../../core/schema/models/buildings/jihaiLandmarks'
import { JIHAI_NEIGHBORHOOD_TILES } from '../../core/schema/models/buildings/jihaiNeighborhoods'
import { QUAY_WORKS } from '../../core/schema/models/buildings/constructionWorks'
import { INKSTONE } from '../../core/schema/models/buildings/inkstonePark'
import { PRECISION_TILES } from '../../core/schema/models/buildings/precisionWorks'
import { STRINGBAY } from '../../core/schema/models/buildings/stringbayMonorail'
import { TINGWAN } from '../../core/schema/models/buildings/tingwanAirport'
import { SUSPENDED_MONORAIL } from '../../core/schema/models/transport/expanded/suspendedMonorail'
import { CITY_TRACK, curveBedOutline } from '../../core/schema/models/transport/expanded/cityRail'
import { TextureBaker } from '../../texture/textureBaker'
import { PRESET_THEMES } from '../../texture/presetThemes'
import type { Locale } from '../../i18n'
import type { PaperPlacement } from '../viewport3d/Scene3D'

export interface CityPrintModel {
  code: string
  count: number
  model: TrainModelConsist
  liveryId?: string
}

interface CityBakedModel extends CityPrintModel {
  cars: ConsistCarItem[]
  baker: TextureBaker
}

type Point = [number, number]
export interface CityPlanSite {
  position: CityPlacement
  outline: Point[]
  roadway?: Point[]
  water?: Point[]
  buildings?: Point[][]
  tramRails?: [Point, Point][]
  guideway?: Point[]
  taxiLines?: Point[][]
  code: string
}

export function cityPrintModels(kit: CityKit): CityPrintModel[] {
  return [...cityKitCounts(kit)].map(([id, count], index) => {
    const model = CONSIST_REGISTRY.find(model => model.id === id)
    if (!model) throw new Error(`Missing built-in city module ${id}`)
    return { code: String(index + 1).padStart(2, '0'), count, model, liveryId: kit.liveries?.[model.id] }
  })
}

export function cityPlanSites(kit: CityKit, models: CityPrintModel[]): CityPlanSite[] {
  return kit.placements.map(position => {
    const { code, model } = models.find(entry => entry.model.id === position.modelId)!
    const schema = model.carDefinitions.head.schema
    const cos = Math.cos(position.rotation), sin = Math.sin(position.rotation)
    const inPlace = ([x, z]: Point): Point => [position.x + x * cos + z * sin, position.z - x * sin + z * cos]
    if (schema.id === HARBOR_CURVE_ROAD.id) {
      return { position, code, outline: harborBendOutline().map(inPlace), roadway: harborBendOutline(true).map(inPlace) }
    }
    if (schema.id === HARBOR_ROAD_TURN.id) {
      return { position, code, outline: roadTurnOutline().map(inPlace), roadway: roadTurnOutline(true).map(inPlace) }
    }
    if (schema.id === CITY_TRACK.curveId) {
      return { position, code, outline: curveBedOutline().map(inPlace) }
    }
    const landmarkPlot=JIHAI_PLOTS[schema.id]
    if (landmarkPlot) return {
      position,code,outline:landmarkPlot.outline.map(inPlace),
      water:schema.id===JIHAI_LANDMARKS.park ? MOONLAKE_SHORE.map(inPlace) : undefined,
    }
    if (JIHAI_NEIGHBORHOOD_TILES[schema.id] || schema.id in PRECISION_TILES || schema.id===QUAY_WORKS.site ||
      schema.id===TINGWAN.terminal || schema.id===TINGWAN.pier || schema.id===INKSTONE.ridge || schema.id===INKSTONE.falls || schema.id===INKSTONE.valley) {
      const {width,length:depth}=schema.dimensions
      const isWorksite=schema.id===QUAY_WORKS.site
      const centerX=isWorksite ? -QUAY_WORKS.yardWidth/2 : 0
      const outline: Point[]=[[centerX-width/2,-depth/2],[centerX+width/2,-depth/2],[centerX+width/2,depth/2],[centerX-width/2,depth/2]]
      const buildings=schema.parts.flatMap(part=>{
        const vertices=part.faces.flatMap(face=>face.vertices3D)
        const floor=vertices.filter(([,y])=>y===0)
        const groundFeature=isWorksite && /^chuanlu-(slab-0$|pit-edge-|fence-|gate-ramp$|formwork-bundle$|material-stack$)/.test(part.id)
        if (!floor.length || (!groundFeature && vertices.every(([,y])=>y<20))) return []
        const x=floor.map(([x])=>x), z=floor.map(([, ,z])=>z)
        const left=Math.min(...x),right=Math.max(...x),rear=Math.min(...z),front=Math.max(...z)
        const footprint: Point[]=[[left,rear],[right,rear],[right,front],[left,front]]
        return [footprint.map(inPlace)]
      })
      return { position,code,outline:outline.map(inPlace),buildings,
        taxiLines:schema.id===TINGWAN.terminal ? [-TINGWAN.span+6,TINGWAN.span+6].map(z=>[[-264,z],[-222,z]].map(([x,y])=>inPlace([x,y]))) : undefined }
    }
    const parts = schema.parts.filter(part => cityPartInPlace(part.id, model.id))
    // The 2D plan marks the crane's foundation. The 3D scene shows its reach.
    const footing = schema.id === QUAY_WORKS.crane ? 'chuanlu-crane-footing'
      : schema.id === 'city-jihai-gantry-yard' ? 'jihai-gantry-yard' : undefined
    const footprint = footing ? parts.filter(part => part.id === footing) : parts
    const points = footprint
      .flatMap(part => part.faces.flatMap(face => face.vertices3D))
    const x = points.map(([x]) => x)
    const z = points.map(([, , z]) => z)
    const left = Math.min(...x), right = Math.max(...x), rear = Math.min(...z), front = Math.max(...z)
    const rectangle: Point[] = [[left, rear], [right, rear], [right, front], [left, front]]
    const outline = rectangle.map(inPlace)
    const tramRails = position.layer === 'road' ? parts.flatMap(part => part.faces
      .filter(face => face.slotName === 'district-rail-head').map(face=>{
        const [a,b,c,d]=face.vertices3D
        const mid = (p: typeof a, q: typeof a) => inPlace([(p[0]+q[0])/2,(p[2]+q[2])/2])
        return [mid(a,d),mid(b,c)] as [Point,Point]
      })) : undefined
    const guideway = [STRINGBAY.track,STRINGBAY.station,SUSPENDED_MONORAIL.id].some(id=>id===schema.id) ?
      [inPlace([0,-STRINGBAY.span/2]),inPlace([0,STRINGBAY.span/2])] : undefined
    const taxiLines = (schema.id===TINGWAN.straight || schema.id===TINGWAN.junction) ? [
      [inPlace([0,-TINGWAN.span/2]),inPlace([0,TINGWAN.span/2])],
      ...(schema.id===TINGWAN.junction ? [[inPlace([-TINGWAN.span/2,6]),inPlace([TINGWAN.span/2,6])]] : []),
    ] : undefined
    return { position, outline, code, tramRails, guideway, taxiLines }
  })
}

export function cityPlanBounds(sites: CityPlanSite[]) {
  const points = sites.flatMap(site => site.outline)
  const left = Math.min(...points.map(([x]) => x))
  const right = Math.max(...points.map(([x]) => x))
  const rear = Math.min(...points.map(([, z]) => z))
  const front = Math.max(...points.map(([, z]) => z))
  return { left, right, rear, front, width: right - left, depth: front - rear }
}

export function cityModuleName({ model }: CityPrintModel, isZh: boolean) {
  return isZh ? model.name : (model.nameEn || model.name)
}

/** The assembled preview and PDF package share the same stock geometry and artwork. */
export function bakeCityModule(entry: CityPrintModel, locale: Locale): CityBakedModel {
  const { model } = entry
  const theme = PRESET_THEMES.find(theme => theme.id === (entry.liveryId ?? model.defaultThemeId))
  if (!theme) throw new Error(`Missing stock finish for city module ${model.id}`)
  const cars = buildTrainConsistCars(model, 0, locale)
  const surfaceSlots = new Set(cars.flatMap(car =>
    car.modelData.paperModel?.surfaces.flatMap(surface => surface.triangles.map(triangle => triangle.textureSlot)) ?? []
  ))
  const baker = new TextureBaker()
  baker.bake({ category: model.category, theme, consistId: model.id, surfaceSlots,
    customText: { enabled: false, kidName: '', trainNumber: '', destination: '' } })
  return { ...entry, cars, baker }
}

export function cityPreviewModels(kit: CityKit, models: CityBakedModel[]) {
  const cars: ConsistCarItem[] = []
  const placements: PaperPlacement[] = []
  for (const position of kit.placements) {
    const { cars: sources, baker } = models.find(entry => entry.model.id === position.modelId)!
    const source = sources[0]
    const { paperModel } = source.modelData
    if (!paperModel || sources.length !== 1) throw new Error(`City module must have one paper model: ${position.modelId}`)
    const surfaces = paperModel.surfaces.filter(surface => cityPartInPlace(surface.id, position.modelId))
    cars.push({
      ...source, carIndex: cars.length,
      modelData: { ...source.modelData, paperModel: { ...paperModel, surfaces } },
    })
    placements.push({ ...position, baker })
  }
  return { cars, placements }
}
