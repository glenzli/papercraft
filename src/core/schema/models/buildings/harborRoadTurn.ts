import { foldedStreetSlab } from './harborCurveRoad'
import { HARBOR_TILE, harborBuilding, harborStep } from './harborCity'

type Point = [x: number, z: number]
export const HARBOR_ROAD_TURN = {
  id: 'city-harbor-diagonal-turn', angle: Math.PI / 4,
  radius: HARBOR_TILE.streetHalfWidth + HARBOR_TILE.length * (1-Math.SQRT1_2),
  slot: 'harbor-diagonal-plan',
} as const
const { angle, radius, slot } = HARBOR_ROAD_TURN
const { streetHalfWidth: half, roadLeft, roadRight, asphalt, curbHeight } = HARBOR_TILE

export function roadTurnPoint(turn: number, offset = 0): Point {
  return [radius - (radius - offset) * Math.cos(turn), (radius - offset) * Math.sin(turn)]
}

export function roadTurnEdge(offset: number): Point[] {
  return Array.from({ length: 13 }, (_, i) => roadTurnPoint(i * angle / 12, offset))
}

export function roadTurnOutline(lanes = false): Point[] {
  return [...roadTurnEdge(lanes ? roadLeft : -half), ...roadTurnEdge(lanes ? roadRight : half).reverse()]
}

const [, depth] = roadTurnPoint(angle, -half)
const [right] = roadTurnPoint(angle, half)
const width = right + half
export const ROAD_TURN_ART_SIZE = { width, depth }
export const roadTurnUV = ([x, z]: Point): Point => [(x + half) / width, z / depth]

export const harborRoadTurn = harborBuilding({
  id: HARBOR_ROAD_TURN.id, name: '港城街道 · 45° 斜向接段', nameEn: 'Harbor City street · 45° connector',
  description: '双向车道沿圆弧转向 45°，两端保留 108.8 毫米路板接口，可在两段之间插入斜向直街。',
  descriptionEn: 'A 45° street curve with standard 108.8 mm ends. Insert a straight between two curves to make a diagonal street.',
  difficulty: 'medium', estimatedTime: '25–40 分钟',
  parts: [
    foldedStreetSlab('diagonal-roadbed', 'A 弯道地台 / Curved street deck', roadTurnEdge(-half), roadTurnEdge(half), 0, asphalt, slot, roadTurnUV),
    foldedStreetSlab('diagonal-sidewalk-west', 'B 外侧人行道 / Outer sidewalk', roadTurnEdge(-half), roadTurnEdge(roadLeft), asphalt, curbHeight, slot, roadTurnUV),
    foldedStreetSlab('diagonal-sidewalk-east', 'C 内侧人行道 / Inner sidewalk', roadTurnEdge(roadRight), roadTurnEdge(half), asphalt, curbHeight, slot, roadTurnUV),
  ],
  assemblySteps: [
    harborStep('原尺寸打印。裁出三块弧面，压折边缘立面和短胶脚。先让 A 的底边贴平，再把 B、C 贴在弧形车道两侧。',
      'Print at actual size. Cut the three curved pieces and score the aprons and feet. Set A flat and glue B and C on either side of its lanes.'),
    harborStep('端面贴紧现有路板，让宽窄两侧人行道各自对齐。弧段转过 45°，可接斜向直街，也可继续接同向弧段。',
      'Butt the end against a standard road and match the widths of the two sidewalks. The curve turns 45°. Follow it with a diagonal straight or another curve.'),
  ],
})
