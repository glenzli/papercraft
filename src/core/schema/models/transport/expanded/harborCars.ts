import type { PapercraftModelSchema, SchemaPart } from '../../../papercraftSchema'
import { paperDimensions } from '../../objects/paperDecorParts'
import { mappedPanel } from '../physicalParts'
import type { Vertex } from '../paperShapes'
import { foldedStrip } from './paperTrack'

type ProfilePoint = [z: number, y: number]
type BandSlot = 'tail' | 'rear-glass' | 'deck' | 'roof' | 'front-glass' | 'hood' | 'nose'

interface HarborCarDesign {
  id: string
  name: string
  nameEn: string
  description: string
  descriptionEn: string
  bodyHalfWidth: number
  shoulderTaper: number
  axles: readonly [number, number]
  tyreRadius: number
  roof: ProfilePoint[]
  bands: BandSlot[]
  taxiSign?: boolean
}

export const HARBOR_CAR_BELT = 8.3
export const HARBOR_CAR_ARCH_CLEARANCE = .65
export const HARBOR_CAR_INSIDE_ROOF_GLUE = 'harbor-car-inside-roof-glue'
const sill = 3.15
const wheelOverlap = 1.65
const tyreDepth = 1.65

export const HARBOR_CAR_DESIGNS: HarborCarDesign[] = [
  {
    id: 'harbor-city-hatch', name: '栖岸电动掀背车', nameEn: 'Quayside electric hatch',
    description: '短前后悬、后掀背与内收车顶，圆弧裁口露出有厚度的四只纸轮。约 1:100。',
    descriptionEn: 'A 1:100 electric hatch with short overhangs, tapered roof shoulders and layered wheels in real cut-away arches.',
    bodyHalfWidth: 8.8, shoulderTaper: .21, axles: [-12.7, 13.0], tyreRadius: 3.25,
    roof: [[-21.2, 8.3], [-20.3, 10.5], [-16.1, 14.1], [-12.8, 15], [5.6, 14.9],
      [11.9, 10.55], [18.4, 9.4], [21.2, 8.3]],
    bands: ['tail', 'rear-glass', 'roof', 'roof', 'front-glass', 'hood', 'nose'],
  },
  {
    id: 'harbor-city-estate', name: '岬湾旅行车', nameEn: 'Cape Bay estate',
    description: '低长车顶、单独后窗与长货厢侧窗，沿腰线细折收出旅行车的轮廓。约 1:100。',
    descriptionEn: 'A 1:100 long-roof estate with a separate tailgate window and long rear quarter glazing.',
    bodyHalfWidth: 9.25, shoulderTaper: .185, axles: [-15.1, 14.4], tyreRadius: 3.48,
    roof: [[-24.4, 8.3], [-24.1, 10.8], [-20.2, 15.0], [-16.7, 15.65], [6.5, 15.45],
      [12.4, 10.95], [21.7, 9.62], [24.4, 8.3]],
    bands: ['tail', 'rear-glass', 'roof', 'roof', 'front-glass', 'hood', 'nose'],
  },
  {
    id: 'harbor-city-taxi', name: '云桥出租车', nameEn: 'Yunqiao taxi',
    description: '三厢城市轿车，车顶灯箱独立折制，牌照、两侧营运号和车门涂装可随主题切换。约 1:100。',
    descriptionEn: 'A 1:100 three-box taxi with a separately folded roof light and changing door and fleet markings.',
    bodyHalfWidth: 8.9, shoulderTaper: .23, axles: [-13.8, 13.6], tyreRadius: 3.3, taxiSign: true,
    roof: [[-22.9, 8.3], [-22.2, 9.9], [-15.4, 10.6], [-9.6, 14.7], [5.5, 14.7],
      [11.05, 10.9], [20.4, 9.5], [22.9, 8.3]],
    bands: ['tail', 'deck', 'rear-glass', 'roof', 'front-glass', 'hood', 'nose'],
  },
  {
    id: 'harbor-city-van', name: '雨巷电动配送车', nameEn: 'Rain Lane delivery van',
    description: '高顶窄货车，短鼻驾驶室接圆折车肩，印有滑门导轨、货门铰链和识别带。约 1:100。',
    descriptionEn: 'A 1:100 high-roof van with rounded roof shoulders, a sliding-door track and rear cargo fittings.',
    bodyHalfWidth: 9.6, shoulderTaper: .13, axles: [-14.5, 15.3], tyreRadius: 3.48,
    roof: [[-24.8, 8.3], [-24.8, 15.5], [-22.9, 19.7], [-20.5, 20.7], [11.7, 20.5],
      [17.0, 18.8], [21.4, 11.9], [24.8, 9.45], [24.8, 8.3]],
    bands: ['tail', 'rear-glass', 'roof', 'roof', 'roof', 'front-glass', 'hood', 'nose'],
  },
]

function sideUV(vertex: Vertex, sign: number, design: HarborCarDesign): [number, number] {
  const rear = design.roof[0][0]
  const length = design.roof.at(-1)![0] - rear
  const u = (vertex[2] - rear) / length
  return [sign > 0 ? 1 - u : u, vertex[1] / Math.max(...design.roof.map(([, y]) => y))]
}

function wheelArch(z: number, tyreRadius: number): ProfilePoint[] {
  const radius = tyreRadius + HARBOR_CAR_ARCH_CLEARANCE
  const angle = Math.asin((sill - tyreRadius) / radius)
  return Array.from({ length: 11 }, (_, i) => {
    const t = Math.PI - angle - (Math.PI - 2 * angle) * i / 10
    return [z + radius * Math.cos(t), i === 0 || i === 10 ? sill : tyreRadius + radius * Math.sin(t)]
  })
}

function shellParts(design: HarborCarDesign): SchemaPart[] {
  const rear = design.roof[0][0]
  const front = design.roof.at(-1)![0]
  const half = design.bodyHalfWidth
  const upper = ([z, y]: ProfilePoint, sign: number): Vertex =>
    [sign * (half - (y - HARBOR_CAR_BELT) * design.shoulderTaper), y, z]
  const sillProfile: ProfilePoint[] = [[rear, sill], ...design.axles.flatMap(z => wheelArch(z, design.tyreRadius)),
    [front, sill], [front, HARBOR_CAR_BELT], [rear, HARBOR_CAR_BELT]]
  const shoulders = [-1, 1].map((sign): SchemaPart => {
    const slot = sign < 0 ? 'harbor-car-left' : 'harbor-car-right'
    const lower = sillProfile.map(([z, y]): Vertex => [sign * half, y, z])
    const glass = design.roof.map(point => upper(point, sign))
    if (sign < 0) glass.reverse()
    else lower.reverse()
    const sides = [lower, glass].map((vertices, i) => {
      const face = mappedPanel(i ? `${slot}-shoulder` : `${slot}-sill`, slot, vertices)
      face.uvCoords = vertices.map(vertex => sideUV(vertex, sign, design))
      return face
    })
    // Three well-separated glue wings close the top skin without gluing every short bend.
    const wingBands = design.id === 'harbor-city-van' ? [0, 4, 6] : [1, 3, 5]
    const tabs = wingBands.map(i => {
      const a = upper(design.roof[i], sign), b = upper(design.roof[i + 1], sign)
      const inward = ([x, y, z]: Vertex): Vertex => [x - sign * 3.3, y, z]
      const vertices = [a, b, inward(b), inward(a)]
      if (sign < 0) vertices.reverse()
      return mappedPanel(`shoulder-tab-${i}`, HARBOR_CAR_INSIDE_ROOF_GLUE, vertices)
    })
    return { id: `${slot}-panel`, name: sign < 0 ? 'B1 左侧圆拱 / Left side' : 'B2 右侧圆拱 / Right side',
      isAccessory: true, faces: [...sides, ...tabs] }
  })
  const topFaces = design.bands.map((slot, i) => {
    const a = design.roof[i], b = design.roof[i + 1]
    const face = mappedPanel(`body-band-${i}`, `harbor-car-${slot}`, [upper(a,1), upper(a,-1), upper(b,-1), upper(b,1)])
    const hasVerticalArt = slot === 'tail' || slot.endsWith('-glass') || slot === 'nose'
    // Paint each slope upright. The hood and roof instead use front-to-back plan coordinates.
    if (hasVerticalArt) {
      const frontFacing = (a[0] + b[0]) / 2 > 0
      const high = Math.max(a[1], b[1])
      const low = Math.min(a[1], b[1])
      face.uvCoords = face.vertices3D.map(([x, y]) => [.5 + (frontFacing ? x : -x) / (2 * half), (y - low) / (high - low)])
    } else face.uvCoords = [[1,0],[0,0],[0,1],[1,1]]
    return face
  })
  const endFaces = [rear, front].map((z, i) => {
    const vertices: Vertex[] = [[-half, sill, z], [half, sill, z], [half, HARBOR_CAR_BELT, z], [-half, HARBOR_CAR_BELT, z]]
    if (!i) vertices.reverse()
    const face = mappedPanel(i ? 'bumper-front' : 'bumper-rear', i ? 'harbor-car-front' : 'harbor-car-rear', vertices)
    face.uvCoords = vertices.map(([x, y]) => [.5 + (i ? x : -x) / (2 * half), (y - sill) / (HARBOR_CAR_BELT - sill)])
    return face
  })
  return [{ id: 'harbor-car-shell', name: 'A 车头、车顶与车尾连带 / Continuous body skin',
    isAccessory: true, faces: [...topFaces, ...endFaces] }, ...shoulders]
}

function wheelTop(radius: number) {
  return radius + Math.sqrt(radius * radius - wheelOverlap * wheelOverlap)
}

function chassis(design: HarborCarDesign): SchemaPart {
  const rear = design.roof[0][0], front = design.roof.at(-1)![0]
  const height = wheelTop(design.tyreRadius)
  const half = design.bodyHalfWidth - 3.05
  const top = mappedPanel('floor', 'harbor-car-chassis', [[half, height, rear], [-half, height, rear], [-half, height, front], [half, height, front]])
  const ends = [rear, front].map((z, i) => {
    const vertices: Vertex[] = [[-half, height, z], [half, height, z], [half, HARBOR_CAR_BELT - .12, z], [-half, HARBOR_CAR_BELT - .12, z]]
    if (i) vertices.reverse()
    return mappedPanel(`mount-${i}`, 'harbor-car-mount', vertices)
  })
  return { id: 'harbor-car-floor', name: 'C 贯通底板 / Chassis spine', isAccessory: true, faces: [top, ...ends] }
}

function roundedWheel(radius: number, x: number, z: number): Vertex[] {
  const upper = Math.acos(wheelOverlap / radius)
  const angles = [Math.PI - upper, Math.PI, Math.PI * 1.12, Math.PI * 1.25, Math.PI * 1.40,
    Math.PI * 1.46, Math.PI * 1.54, Math.PI * 1.60, Math.PI * 1.75, Math.PI * 1.88, Math.PI * 2, Math.PI * 2 + upper]
  return angles.map((angle, i) => [x,
    i === 5 || i === 6 ? 0 : radius + radius * Math.sin(angle),
    z + radius * Math.cos(angle),
  ])
}

function axleUnit(design: HarborCarDesign, z: number, front: boolean): SchemaPart {
  const { tyreRadius: radius } = design
  const top = wheelTop(radius)
  const outer = design.bodyHalfWidth - .12
  const roof = mappedPanel('bridge', 'harbor-car-axle', [
    [outer, top, z-wheelOverlap], [-outer, top, z-wheelOverlap],
    [-outer, top, z+wheelOverlap], [outer, top, z+wheelOverlap],
  ])
  const wheels = [-1, 1].flatMap(sign => {
    const rim = roundedWheel(radius, sign * outer, z)
    const inner = roundedWheel(radius, sign * (outer - tyreDepth), z)
    const disc = (name: string, curve: Vertex[], reverse: boolean, slot: string) => {
      const face = mappedPanel(name, slot, reverse ? [...curve].reverse() : curve)
      face.uvCoords = face.vertices3D.map(([, y, wheelZ]) => [.5 + (wheelZ - z) / (2 * radius), y / (2 * radius)])
      return face
    }
    const foot = [rim[5], rim[6], inner[6], inner[5]]
    if (sign < 0) foot.reverse()
    const prefix = sign < 0 ? 'left' : 'right'
    return [
      disc(`${prefix}-rim`, rim, sign > 0, 'harbor-car-wheel'),
      mappedPanel(`${prefix}-tread`, 'harbor-car-tyre', foot),
      disc(`${prefix}-inner`, inner, sign < 0, 'harbor-car-tyre'),
    ]
  })
  return {
    id: `harbor-car-axle-${front ? 'f' : 'r'}`,
    name: front ? 'D1 前轮折架 / Front axle unit' : 'D2 后轮折架 / Rear axle unit',
    faces: [roof, ...wheels], isAccessory: true,
  }
}

function wheelWell(design: HarborCarDesign, z: number, front: boolean) {
  const floor = wheelTop(design.tyreRadius)
  const half = design.bodyHalfWidth - .29
  const depth = design.tyreRadius + .66
  return foldedStrip(`harbor-car-liner-${front ? 'f' : 'r'}`,
    front ? 'E1 前轮拱内衬 / Front wheel-well liner' : 'E2 后轮拱内衬 / Rear wheel-well liner',
    z - depth, z + depth, [[half, floor + 2.65], [half, floor], [-half, floor], [-half, floor + 2.65]],
    ['harbor-car-tyre', 'harbor-car-axle', 'harbor-car-tyre'])
}

function taxiRoofSign() {
  const y = 14.7
  return foldedStrip('harbor-taxi-sign', 'F 出租灯箱 / Taxi roof light', -1.35, 1.35,
    [[-1.1, y], [-3.4, y], [-2.7, y + 1.8], [2.7, y + 1.8], [3.4, y], [1.1, y]],
    [HARBOR_CAR_INSIDE_ROOF_GLUE, 'harbor-car-sign', 'harbor-car-sign', 'harbor-car-sign', HARBOR_CAR_INSIDE_ROOF_GLUE])
}

function carModel(design: HarborCarDesign): PapercraftModelSchema {
  const parts = [...shellParts(design), chassis(design),
    axleUnit(design, design.axles[1], true), axleUnit(design, design.axles[0], false),
    wheelWell(design, design.axles[1], true), wheelWell(design, design.axles[0], false)]
  if (design.taxiSign) parts.push(taxiRoofSign())
  return {
    version: '2.0', id: design.id, name: design.name, nameEn: design.nameEn, category: 'car', difficulty: 'medium',
    recommendedAge: '12+', estimatedTime: '30–45 分钟', description: design.description, descriptionEn: design.descriptionEn,
    dimensions: paperDimensions(parts), parts,
    assemblySteps: [
      { text: '用 A4 原尺寸打印。依序压折 A 的斜风挡、车顶和尾窗。裁出 B1、B2 两侧圆拱，沿肩线压折，把三处宽胶翼向内收，依次贴到 A 背面。',
        textEn: 'Print at actual size. Score the sloping glass, roof and tail on A. Cut the arches on B1 and B2, score both shoulders and fold all three wide wings inward. Glue them behind A.' },
      { text: '把 C 两端胶脚向上折，贴在前后保险杠内壁，底板压平。D1、D2 的四个圆轮面向下折，沿窄的触地折线将内轮片收向轮内侧，印有轮盘的一面朝外。',
        textEn: 'Fold the ends of C up against the inside of the bumpers. Fold the four outer wheel discs of D1 and D2 down. Tuck the inner discs inward along the flat tread and face the printed rims out.' },
      { text: '把 E1、E2 的两侧向上折，将内衬贴在 D1、D2 的平桥端面上，形成深色轮井。将前后轮架放进对应轮拱，平桥接触底板，四轮在桌面齐平后固定。',
        textEn: 'Fold both sides of E1 and E2 up and glue the dark liners to D1 and D2. Seat both axle units in their arches with their bridges against the chassis. Align all four treads on a flat surface before gluing.' },
      ...(design.taxiSign ? [{ text: 'F 灯箱向内折两条胶脚，贴到平车顶的中央框内。', textEn: 'Tuck the two feet of light F inward and glue them to the center roof mark.' }] : []),
    ],
  }
}

export const HARBOR_CARS = HARBOR_CAR_DESIGNS.map(carModel)
