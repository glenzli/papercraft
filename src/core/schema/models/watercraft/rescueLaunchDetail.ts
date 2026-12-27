import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import { frontProfile, ringSolid } from '../objects/solids'
import { boxPart, mappedPanel } from '../transport/physicalParts'
import { profilePrism, type Vertex } from '../transport/paperShapes'

export const DETAILED_RESCUE_LAUNCH_ID = 'coast-rescue-launch-detailed'

type Plan = [x: number, z: number][]
type Mount = { label: string; outline: Plan }

const deckHeight = 21
const roofHeight = 46
const deckOutline: Plan = [
  [-19, -92], [-24, -80], [-27, -59], [-27, 30], [-24, 50], [-17, 74], [-9, 91],
  [0, 102], [9, 91], [17, 74], [24, 50], [27, 30], [27, -59], [24, -80], [19, -92],
]
const cabinOutline: Plan = [
  [-13, -25], [-17, -16], [-17, 35], [-12, 52],
  [12, 52], [17, 35], [17, -16], [13, -25],
]
const rectangle = (x0: number, x1: number, z0: number, z1: number): Plan => [
  [x0, z0], [x1, z0], [x1, z1], [x0, z1],
]
const roofOutline: Plan = cabinOutline.map(([x, z]) => [.8 * x, .8 * z - 5])
const railAft = -82
const railFore = -35
const railX = 22
const lightAft = 6
const lightFore = 13
const mastAft = -21
const mastFore = -10
const lockerSpecs = [
  { label: 'B1', x0: -16, x1: -7, z0: -43, z1: -31 },
  { label: 'B2', x0: 7, x1: 16, z0: -43, z1: -31 },
]

function projectAbove(outline: Plan, [x, z]: CutPoint): CutPoint {
  const xs = outline.map(([value]) => value)
  const zs = outline.map(([, value]) => value)
  return [(Math.max(...xs) - x) / (Math.max(...xs) - Math.min(...xs)),
    (Math.max(...zs) - z) / (Math.max(...zs) - Math.min(...zs))]
}

function artworkMounts(outline: Plan, mounts: Mount[]) {
  return mounts.map(({ label, outline: footprint }) => ({
    label, outline: footprint.map(point => projectAbove(outline, point)),
  }))
}

const railMounts = ([-1, 1] as const).map((side, i) => ({
  label: `R${i + 1}`,
  outline: side < 0 ? rectangle(-railX, -railX + 4, railAft, railFore)
    : rectangle(railX - 4, railX, railAft, railFore),
}))

export const RESCUE_DETAIL_MARKS = {
  deck: artworkMounts(deckOutline, [
    { label: 'CABIN', outline: cabinOutline },
    ...railMounts,
    ...lockerSpecs.map(({ label, x0, x1, z0, z1 }) => ({ label, outline: rectangle(x0, x1, z0, z1) })),
  ]),
  roof: artworkMounts(roofOutline, [
    { label: 'LIGHT', outline: rectangle(-11, 11, lightAft, lightFore) },
    { label: 'MAST', outline: rectangle(-4.5, 4.5, mastAft, mastFore) },
  ]),
}

function mapRoof(part: SchemaPart, outline: Plan) {
  const face = part.faces.find(item => item.id === 'end')!
  face.uvCoords = face.vertices3D.map(([x, , z]) => {
    const [u, v] = projectAbove(outline, [x, z])
    return [u, 1 - v]
  })
}

function ring(outline: Plan, y: number, scale = 1): Vertex[] {
  return outline.map(([x, z]) => [x * scale, y, z * scale])
}

const hull = ringSolid('rescue-detail-hull', 'A 双折角船体 / Double-chine hull', [
  ring(deckOutline, 0, .84), ring(deckOutline, 8, .925), ring(deckOutline, deckHeight),
], {
  start: 'rescue-detail-keel', end: 'rescue-detail-deck',
  bands: ['rescue-detail-lower-hull', 'rescue-detail-upper-hull'],
})
mapRoof(hull, deckOutline)
const hullBands = [0, 1].flatMap(band => {
  const faces = hull.faces.filter(face => face.id.startsWith(`band-${band}-`))
  if (band === 1) {
    faces.forEach((face, index) => {
      const [x0, z0] = deckOutline[index]
      const [x1, z1] = deckOutline[(index + 1) % deckOutline.length]
      if (x0 === x1 && Math.abs(z1 - z0) > 60) face.slotName = 'rescue-detail-broadside'
    })
  }
  const height = band === 0 ? { zh: '下舷', en: 'Lower' } : { zh: '上舷', en: 'Upper' }
  return [
    { id: `port-${band}`, name: `A 左${height.zh}围带 / ${height.en} port wrap`, faces: faces.slice(0, 7).map(face => ({ faceId: face.id })) },
    { id: `starboard-${band}`, name: `A 右${height.zh}围带 / ${height.en} starboard wrap`, faces: faces.slice(7).map(face => ({ faceId: face.id })) },
  ]
})
hull.unfoldRegions = [
  { id: 'keel', name: 'A 船底 / Hull bottom', faces: [{ faceId: 'start' }] },
  { id: 'deck', name: 'A 主甲板 / Main deck', faces: [{ faceId: 'end' }] },
  ...hullBands,
]

const cabin = ringSolid('rescue-detail-pilothouse', 'C 斜窗驾驶舱 / Raked pilothouse', [
  ring(cabinOutline, deckHeight), ring(cabinOutline, 29, .96), ring(roofOutline, roofHeight),
], {
  start: 'rescue-detail-floor', end: 'rescue-detail-cabin-roof',
  bands: ['rescue-detail-cabin-sill', 'rescue-detail-cabin-glass'],
}, {
  start: 'C 舱底 / Pilothouse floor', end: 'C 舱顶 / Pilothouse roof',
  bands: ['C 驾驶舱下围带 / Pilothouse sill', 'C 斜窗围带 / Glazing wrap'],
})
mapRoof(cabin, roofOutline)
for (const [i, face] of cabin.faces.filter(item => item.id.startsWith('band-1-')).entries()) {
  if (i === 1 || i === 5) face.slotName = 'rescue-detail-cabin-side-glass'
  if (i === 7) face.slotName = 'rescue-detail-cabin-door'
}

function rail(side: -1 | 1, label: string): SchemaPart {
  const outline: CutPoint[] = [
    [railAft, 0], [railFore, 0], [railFore, 8], [-39, 12], [-78, 12], [railAft, 8],
  ]
  const openings = [[-77, -66], [-63, -52], [-49, -40]].map(([z0, z1]): CutPoint[] => [
    [z0, 3], [z0, 8.5], [z1, 8.5], [z1, 3],
  ])
  const x = side * railX
  const openingPanel = cutPanel('rail', 'rescue-detail-rail', outline, openings,
    ([z, y]) => [x, deckHeight + y, z], ([z, y]) => [(z - railAft) / (railFore - railAft), y / 12], side > 0)
  const flange = mappedPanel('foot', 'rescue-detail-floor', [
    [x, deckHeight, railFore], [x, deckHeight, railAft],
    [x - side * 4, deckHeight, railAft], [x - side * 4, deckHeight, railFore],
  ])
  return {
    id: `rescue-detail-rail-${label.toLowerCase()}`,
    name: `${label} 镂空护栏 / Cutwork guardrail`,
    faces: [openingPanel, flange],
    isAccessory: true,
  }
}

const beacon = frontProfile('rescue-detail-light', 'LIGHT 折角警灯 / Bevelled light bar', [
  [-11, roofHeight], [11, roofHeight], [8.5, 53], [-8.5, 53],
], lightAft, lightFore, {
  back: 'rescue-detail-light-lens', front: 'rescue-detail-light-lens',
  walls: ['rescue-detail-floor', 'rescue-detail-light-lens', 'rescue-detail-light-top', 'rescue-detail-light-lens'],
})
const mast = profilePrism('rescue-detail-mast', 'MAST 雷达桅 / Radar mast', 4.5, [
  [mastAft, roofHeight], [mastFore, roofHeight], [mastFore, 52], [-14, 59], [mastAft, 59],
])
for (const face of mast.faces) face.slotName = 'rescue-detail-mast'

const parts = [
  hull, cabin, rail(-1, 'R1'), rail(1, 'R2'), beacon, mast,
  ...lockerSpecs.map(({ label, x0, x1, z0, z1 }) => {
    const locker = boxPart(`rescue-detail-locker-${label.toLowerCase()}`, `${label} 救援器材箱 / Rescue locker`,
      x0, x1, deckHeight, deckHeight + 8, z0, z1, 'rescue-detail-locker')
    locker.faces.find(face => face.id === 'top')!.slotName = 'rescue-detail-locker-lid'
    return locker
  }),
]

export const detailedRescueLaunch: PapercraftModelSchema = {
  version: '2.0', id: DETAILED_RESCUE_LAUNCH_ID, category: 'watercraft', difficulty: 'hard',
  name: '海岸救援艇 · 精细版', nameEn: 'Coast rescue launch · Detail edition',
  recommendedAge: '13+', estimatedTime: '95–135 分钟',
  description: '194 毫米双折角船体，带独立斜窗驾驶舱、折角警灯、雷达桅和有镂空护栏的后作业甲板。',
  descriptionEn: 'A 194 mm double-chine hull, raked pilothouse, bevelled light bar, radar mast and an open aft working deck with cutwork guardrails.',
  dimensions: paperDimensions(parts),
  parts,
  assemblySteps: [
    { text: '先折好 A 的上下舷围带，按编号接合船首和船尾。由下往上粘船底、下舷、上舷，最后接主甲板。平底贴桌，尖头朝船首。',
      textEn: 'Score A’s upper and lower wraps and match the bow and stern seams by number. Build from the flat bottom through the two chine levels, then fit the main deck.' },
    { text: '分别闭合 C 驾驶舱的下围带和斜窗围带，再装底板和顶盖。把舱底粘到 CABIN 框，斜风挡朝船首，门朝后甲板。',
      textEn: 'Close C’s sill and sloping window wraps, then fit its floor and roof. Match its floor to CABIN, with the windscreen forward and the door toward the working deck.' },
    { text: 'R1、R2 先裁开各自三个内窗，再沿外缘裁切。栏脚折 90°，只将胶脚贴到对应框，保持栏杆向内侧的甲板空间和船尾登乘口畅通。',
      textEn: 'Cut the three openings in each rail before cutting its outline. Fold the feet to 90° and glue the feet into R1 and R2. Keep the working deck and stern access clear.' },
    { text: '把两只器材箱按 B1、B2 贴到后甲板两侧。围合 LIGHT 警灯和 MAST 雷达桅，把各自底面贴到驾驶舱顶的同名框。',
      textEn: 'Fit the equipment lockers to B1 and B2 on the aft deck. Close the light bar and radar mast and fit them to their roof marks.' },
    { text: '建议用 180–220 g/m² 卡纸。船体干装时先校平甲板，护栏用少量胶，待干透后再拿起模型。成品供干燥环境展示。',
      textEn: 'Use 180–220 gsm cardstock. Dry-fit the deck flat and use a light coat of glue on the rail feet. Let the assembly set before handling and display it in a dry place.' },
  ],
}
