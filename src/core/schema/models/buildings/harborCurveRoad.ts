import type { SchemaPart } from '../../papercraftSchema'
import { mappedPanel } from '../transport/physicalParts'
import { HARBOR_TILE, harborBuilding, harborStep } from './harborCity'

type Point = [x: number, z: number]

const { streetHalfWidth, length: straightLength, roadLeft, roadRight, asphalt, curbHeight } = HARBOR_TILE
const shift = 48
export const HARBOR_CURVE_ROAD = {
  id: 'city-harbor-bend',
  halfLength: straightLength,
  shift,
  textureWidth: 2 * streetHalfWidth + shift,
  planSlots: ['harbor-bend-north-plan', 'harbor-bend-south-plan'],
} as const
const { halfLength } = HARBOR_CURVE_ROAD

// The cosine keeps both end sections square to the same street axis.
export function harborBendPoint(z: number, offset: number): Point {
  if (Math.abs(z) === halfLength) return [offset, z]
  const angle = Math.PI * z / halfLength
  const center = -shift * (1 + Math.cos(angle)) / 2
  const slope = Math.PI * shift * Math.sin(angle) / (2 * halfLength)
  const normal = Math.hypot(1, slope)
  return [center + offset / normal, z - offset * slope / normal]
}

const halfStations = 12
const stations = Array.from({ length: 2 * halfStations + 1 }, (_, i) => (i / halfStations - 1) * halfLength)
export function harborBendEdge(offset: number, side?: 0 | 1): Point[] {
  const samples = side === 0 ? stations.slice(0, halfStations + 1) : side === 1 ? stations.slice(halfStations) : stations
  return samples.map(z => harborBendPoint(z, offset))
}

export function harborBendOutline(streetOnly = false): Point[] {
  const left = harborBendEdge(streetOnly ? roadLeft : -streetHalfWidth)
  const right = streetOnly ? harborBendEdge(roadRight) : [[streetHalfWidth, -halfLength], [streetHalfWidth, halfLength]] as Point[]
  return [...left, ...right.reverse()]
}

const textureLeft = -streetHalfWidth - shift
export function harborBendUV([x, z]: Point, side: 0 | 1): Point {
  return [(x - textureLeft) / HARBOR_CURVE_ROAD.textureWidth, (z + (side === 0 ? halfLength : 0)) / halfLength]
}

export function foldedStreetSlab(id: string, name: string, near: Point[], far: Point[], base: number, height: number,
  slot: string, uv: (point: Point) => Point): SchemaPart {
  const outline = [...near, ...[...far].reverse()]
  const top = mappedPanel('top', slot, outline.map(([x, z]) => [x, height, z]))
  top.uvCoords = outline.map(uv)
  const folds = outline.flatMap(([x, z], i) => {
    const [nextX, nextZ] = outline[(i + 1) % outline.length]
    const length = Math.hypot(nextX - x, nextZ - z)
    const dx = (nextX - x) / length, dz = (nextZ - z) / length
    const inset = Math.min(length / 8, .46)
    const foot = 4.2
    const leftX = x + dx * inset, leftZ = z + dz * inset
    const rightX = nextX - dx * inset, rightZ = nextZ - dz * inset
    return [
      mappedPanel(`wall-${i}`, 'harbor-mineral', [
        [x, height, z], [leftX, base, leftZ], [rightX, base, rightZ], [nextX, height, nextZ],
      ]),
      mappedPanel(`foot-${i}`, 'harbor-mineral', [
        [leftX, base, leftZ],
        [leftX + dz * foot + dx * inset, base, leftZ - dx * foot + dz * inset],
        [rightX + dz * foot - dx * inset, base, rightZ - dx * foot - dz * inset],
        [rightX, base, rightZ],
      ]),
    ]
  })
  return { id, name, faces: [top, ...folds], isAccessory: true }
}

function halfBend(side: 0 | 1) {
  const prefix = side === 0 ? 'N' : 'S'
  const outer = harborBendEdge(-streetHalfWidth, side)
  const left = harborBendEdge(roadLeft, side)
  const right = harborBendEdge(roadRight, side)
  const inner: Point[] = [[streetHalfWidth, outer[0][1]], [streetHalfWidth, outer.at(-1)![1]]]
  const uv = (point: Point) => harborBendUV(point, side)
  const slot = HARBOR_CURVE_ROAD.planSlots[side]
  return [
    foldedStreetSlab(`bend-${prefix}-lanes`, `${prefix}1 路基与车道 / Street deck`, outer, inner, 0, asphalt, slot, uv),
    foldedStreetSlab(`bend-${prefix}-outside`, `${prefix}2 窄人行道 / Outer sidewalk`, outer, left, asphalt, curbHeight, slot, uv),
    foldedStreetSlab(`bend-${prefix}-plaza`, `${prefix}3 广场人行道 / Inner sidewalk`, right, inner, asphalt, curbHeight, slot, uv),
  ]
}

export const harborCurveRoad = harborBuilding({
  id: HARBOR_CURVE_ROAD.id,
  name: '港城街道 · 西南缓弯',
  nameEn: 'Harbor City street · Southwest bend',
  description: '两端与 108.8 毫米直段齐口，车道向外缓弯，弯内铺出可接体育馆的宽人行道。两半拼成长 288 毫米。',
  descriptionEn: 'A gentle 288 mm bend with square 108.8 mm ends and a wider inner sidewalk beside the sports hall.',
  difficulty: 'medium', estimatedTime: '40–55 分钟',
  parts: [...halfBend(0), ...halfBend(1)],
  assemblySteps: [
    harborStep('按 A4 原尺寸打印。分别裁出 N1–N3 和 S1–S3 的弧形顶面，沿红蓝折线折起立边。将胶舌贴在背面，压平每一半的底面。',
      'Print at actual size. Cut the curved tops of N1–N3 and S1–S3 and score the walls. Glue the tabs underneath and keep every base flat.'),
    harborStep('先将 1 折成路基。把 2 和 3 的短贴脚朝里折，分别粘在路基两侧。让端面齐平，弯曲的路沿与车道白线平行。',
      'Fold 1 into a raised street deck. Tuck in the short feet of sidewalks 2 and 3 and glue them on the deck, one on each side. Align the ends and follow the white edge markings.'),
    harborStep('把 N、S 两半偏向同一侧的端面拼在一起，让中线和弧形路缘连贯。剩余两个端口可接同规格直段或十字路口，弯内的直边靠体育馆。',
      'Butt the matching off-center ends of N and S together and align the markings and curbs. The two remaining ends connect to standard straight tiles or intersections. Set the sports hall against the straight inner edge.'),
  ],
})
