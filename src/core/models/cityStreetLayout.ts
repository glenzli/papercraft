import type { CityLayer, CityPlacement, CityZone } from './cityKits'
import { HARBOR_TILE } from '../schema/models/buildings/harborCity'
import { HARBOR_ROAD_TURN, roadTurnPoint } from '../schema/models/buildings/harborRoadTurn'
import { railPoint, type TrackFrame } from '../schema/models/transport/expanded/cityRail'

const {streetHalfWidth:half,length:streetLength,asphalt,roadLeft,roadRight}=HARBOR_TILE
const midLane=(roadLeft+roadRight)/2

export function at(model: string, zone: CityZone, layer: CityLayer, x: number, z: number, y = 0, rotation = 0): CityPlacement {
  return { modelId: `${model}-consist`, zone, layer, x, y, z, rotation }
}

export type Arm = 'north' | 'south' | 'east' | 'west'

export function hub(zone: CityZone, x: number, z: number, closed: readonly Arm[], model = 'city-harbor-junction') {
  const cap = half - HARBOR_TILE.closureDepth / 2
  const ends: Record<Arm, [number, number, number]> = {
    north: [midLane, -cap, Math.PI / 2], south: [midLane, cap, Math.PI / 2],
    east: [cap, -midLane, 0], west: [-cap, -midLane, 0],
  }
  return [at(model, zone, 'road', x, z), ...closed.map(arm => {
    const [dx, dz, rotation] = ends[arm]
    return at('city-harbor-curb-closure', zone, 'curb', x + dx, z + dz, asphalt, rotation)
  })]
}

const ROAD_SECTIONS = {
  street: { id: 'city-harbor-road', length: streetLength },
  link: { id: 'city-harbor-road-link', length: HARBOR_TILE.connectorLength },
  avenue: { id: 'city-harbor-avenue', length: HARBOR_TILE.avenueLength },
}

export function sections(zone: CityZone, x: number, z: number, horizontal: boolean, ...sizes: (keyof typeof ROAD_SECTIONS)[]) {
  let start = horizontal ? x : z
  return sizes.map(size => {
    const { id, length } = ROAD_SECTIONS[size]
    const center = start + length / 2
    start += length
    return horizontal ? at(id, zone, 'road', center, z, 0, Math.PI / 2) : at(id, zone, 'road', x, center)
  })
}

export function turned(frame: TrackFrame): TrackFrame {
  const [dx,dz] = roadTurnPoint(HARBOR_ROAD_TURN.angle)
  const [x, , z] = railPoint(frame,dx,0,dz)
  return {x,z,angle:frame.angle+HARBOR_ROAD_TURN.angle}
}

export function cornerPlacements(start: TrackFrame, zone: CityZone) {
  const diagonal = turned(start)
  const [middleX, , middleZ] = railPoint(diagonal,0,0,streetLength/2)
  const [endX, , endZ] = railPoint(diagonal,0,0,streetLength)
  return [
    at(HARBOR_ROAD_TURN.id,zone,'road',start.x,start.z,0,start.angle),
    at('city-harbor-road',zone,'road',middleX,middleZ,0,diagonal.angle),
    at(HARBOR_ROAD_TURN.id,zone,'road',endX,endZ,0,diagonal.angle),
  ]
}
