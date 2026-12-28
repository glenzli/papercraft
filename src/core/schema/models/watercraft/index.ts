import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { boxPart, singleTransport } from '../transport/physicalParts'
import { panel, profilePrism, type Vertex } from '../transport/paperShapes'
import { detailedRescueLaunch } from './rescueLaunchDetail'
import { SUBSEA_MODELS } from './subsea'

type Footprint = [number, number][]

interface DeckGuide {
  outline: Footprint
  pads: { label: string; outline: Footprint }[]
}

const guides: Record<string, DeckGuide> = {}
const rectangle = (x0: number, x1: number, z0: number, z1: number): Footprint => [
  [x0, z0], [x1, z0], [x1, z1], [x0, z1]
]
const step = (text: string, textEn: string) => ({ text, textEn })

function footprintBounds(outline: Footprint) {
  const xs = outline.map(([x]) => x)
  const zs = outline.map(([, z]) => z)
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }
}

// From above with the bow up, port (+X) is on the left of the artwork.
export function deckArtworkPosition(outline: Footprint, [x, z]: [number, number]): [number, number] {
  const { x0, x1, z0, z1 } = footprintBounds(outline)
  return [(x1 - x) / (x1 - x0), (z1 - z) / (z1 - z0)]
}

function deckGuide(slot: string, outline: Footprint, pads: DeckGuide['pads']) {
  guides[slot] = { outline, pads }
}

function deckFace(id: string, slot: string, outline: Footprint, height: number, artwork = outline) {
  return panel(id, slot, outline.map(([x, z]) => [x, height, z]), outline.map(point => {
    const [u, v] = deckArtworkPosition(artwork, point)
    return [1 - u, 1 - v]
  }))
}

function sectionFootprint(outline: Footprint, joint: number, direction: -1 | 1): Footprint {
  const section: Footprint = []
  for (const [i, [x, z]] of outline.entries()) {
    const [nextX, nextZ] = outline[(i + 1) % outline.length]
    const distance = z - joint
    if (distance * direction >= 0) section.push([x, z])
    if (distance * (nextZ - joint) < 0) {
      section.push([x + (nextX - x) * (joint - z) / (nextZ - z), joint])
    }
  }
  return section
}

function longitudinalUV(outline: Footprint, x: number, start: number, end: number): [number, number] {
  const { z0, z1 } = footprintBounds(outline.filter(([edgeX]) => edgeX === x))
  const u = (z: number) => (start < end ? z - z0 : z1 - z) / (z1 - z0)
  return [u(start), u(end)]
}

type HullSection = { label: string; name: string; artwork: Footprint }

function hull(id: string, outline: Footprint, deckY: number, deckSlot: string, bottomScale: number, section?: HullSection): SchemaPart {
  const keel = outline.map(([x, z]): [number, number] => [x * bottomScale, z * bottomScale])
  const sides = outline.map(([x, z], i) => {
    const j = (i + 1) % outline.length
    const [nx, nz] = outline[j]
    const joint = section && z === 0 && nz === 0
    const broadside = section ? x === nx : Math.abs(z - nz) > 35
    const slot = joint ? 'ship-section-joint' : broadside ? 'hull_broadside' : 'hull_end'
    const [u0, u1] = section && broadside ? longitudinalUV(section.artwork, x, z, nz) : [0, 1]
    return panel(joint ? 'joint' : `wall-${i}`, slot, [
      [keel[i][0], 0, keel[i][1]], [keel[j][0], 0, keel[j][1]], [nx, deckY, nz], [x, deckY, z]
    ], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]], joint ? '拼接横板 / Joining bulkhead' : '舷侧 / Hull wall')
  })
  const half = Math.ceil(sides.length / 2)
  const label = section ? section.label + ' ' : ''
  const wrapFaces = (faces: SchemaPart['faces']) => faces
    .filter(face => face.id !== 'joint').map(face => ({ faceId: face.id }))
  const unfoldRegions = [
    { id: 'deck', name: `${label}甲板 / Deck`, faces: [{ faceId: 'deck' }] },
    { id: 'keel', name: `${label}船底 / Hull bottom`, faces: [{ faceId: 'keel' }] },
    { id: 'port', name: `${label}左舷围带 / Port wrap`, faces: wrapFaces(sides.slice(0, half)) },
    { id: 'starboard', name: `${label}右舷围带 / Starboard wrap`, faces: wrapFaces(sides.slice(half)) }
  ]
  if (section) {
    unfoldRegions.push({ id: 'joint', name: `${label}拼接横板 / Joining bulkhead`, faces: [{ faceId: 'joint' }] })
  }
  return {
    id, name: section?.name ?? '船体 / Hull',
    faces: [deckFace('deck', deckSlot, outline, deckY, section?.artwork), deckFace('keel', 'hull_keel', keel, 0), ...sides],
    unfoldRegions
  }
}

function sectionalHull(id: string, outline: Footprint, deckY: number, deckSlot: string, bottomScale: number) {
  return [
    hull(`${id}-fore`, sectionFootprint(outline, 0, 1), deckY, deckSlot, bottomScale,
      { label: 'A1', name: 'A1 船首段 / Forward hull', artwork: outline }),
    hull(`${id}-aft`, sectionFootprint(outline, 0, -1), deckY, deckSlot, bottomScale,
      { label: 'A2', name: 'A2 船尾段 / Aft hull', artwork: outline }),
  ]
}

interface CabinLayout {
  separatePanels: boolean
  roofArtwork?: Footprint
  joint?: number
  wallPrefix?: string
}

function cabin(id: string, name: string, outline: Footprint, y0: number, y1: number, roofSlot: string, layout?: CabinLayout): SchemaPart {
  const faces = [
    deckFace('bottom', 'cabin_floor', outline, y0),
    deckFace('roof', roofSlot, outline, y1, layout?.roofArtwork),
    ...outline.map(([x, z], i) => {
      const [nx, nz] = outline[(i + 1) % outline.length]
      const joint = layout?.joint === z && z === nz
      const side = layout?.roofArtwork ? x === nx : Math.abs(z - nz) > Math.abs(x - nx)
      const slot = joint ? 'ship-section-joint' : `${layout?.wallPrefix ?? id}_${side ? 'side' : 'end'}`
      const [u0, u1] = layout?.roofArtwork && side ? longitudinalUV(layout.roofArtwork, x, z, nz) : [0, 1]
      return panel(joint ? 'joint' : `wall-${i}`, slot, [[x, y0, z], [nx, y0, nz], [nx, y1, nz], [x, y1, z]],
        [[u0, 0], [u1, 0], [u1, 1], [u0, 1]])
    })
  ]
  if (!layout?.separatePanels) return { id, name, faces }

  // Long cabin walls fit independently. Keeping them in a continuous wrap can split a wall diagonally.
  const panelNames: Record<string, string> = {
    bottom: '底板 / Floor', roof: '顶盖 / Roof', joint: '拼接横板 / Joining bulkhead',
  }
  const caption = name.split(' / ')[0]
  const unfoldRegions = faces.map(face => ({
    id: face.id,
    name: `${caption} · ${panelNames[face.id] ?? `舱壁 ${face.id.slice(5)} / Cabin wall`}`,
    faces: [{ faceId: face.id }],
  }))
  return { id, name, faces, unfoldRegions }
}

function assembly(input: Omit<PapercraftModelSchema, 'version' | 'category' | 'dimensions'>) {
  const vertices = input.parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
  const span = (axis: number) => Math.max(...vertices.map(v => v[axis])) - Math.min(...vertices.map(v => v[axis]))
  const schema: PapercraftModelSchema = {
    ...input, version: '2.0', category: 'watercraft',
    dimensions: { length: span(2), width: span(0), height: span(1) }
  }
  return singleTransport(schema, `${schema.id}-consist`, `${schema.id}-paper`)
}

const hullStep = step(
  '先压折两条舷侧围带，接好船首、船尾的同号接缝。再粘船底，最后闭合甲板。折舌留在船体内侧。',
  'Score both hull wraps. Join matching seams at the bow and stern, fit the flat hull bottom, and close the deck last. Keep tabs inside.'
)
const sectionalHullSteps = [
  step('先分别闭合 A1 船首段和 A2 船尾段。同段内接好两条舷侧围带、船底和甲板，印有 JOIN 的横板装在朝向船中央的一端。',
    'Close the A1 bow module and A2 stern module separately. Match the wraps, bottom and deck within each module and place the JOIN bulkhead at its midships end.'),
  step('在平桌上干拼 A1 和 A2，对齐船底、两舷和甲板。再将两个 JOIN 横板整面贴合，按住至胶水初步固定后再装上层部件。',
    'Dry-fit A1 to A2 on a flat table and align the bottom, sides and deck. Glue the two JOIN faces together across their full area and let the joint set before adding the upper parts.'),
]
const displayStep = step(
  '建议用 180–220 g/m² 卡纸。所有部件先干装对齐，待胶干后再拿起模型。成品用于干燥环境展示。',
  'Use 180–220 gsm cardstock. Dry-fit mating parts and let the glue set before handling. Display the finished model in a dry place.'
)

const tugOutline: Footprint = [
  [-16, -56], [16, -56], [25, -43], [25, 29], [17, 49],
  [8, 57], [-8, 57], [-17, 49], [-25, 29], [-25, -43]
]
const tugCabin = rectangle(-15, 15, -5, 26)
const tugStack = rectangle(-7, 7, 0, 13)
deckGuide('tug_deck', tugOutline, [{ label: 'CABIN', outline: tugCabin }])
deckGuide('tug_roof', tugCabin, [{ label: 'STACK', outline: tugStack }])
const harborTug = assembly({
  id: 'harbor-tug', name: '港口拖轮', nameEn: 'Harbor tug', difficulty: 'easy',
  recommendedAge: '10+', estimatedTime: '35–55 分钟',
  description: '钝船首、低矮船体、独立驾驶室和高烟囱，保留宽阔的船尾拖带作业甲板。',
  descriptionEn: 'Blunt bow, separate wheelhouse, tall stack, and an open aft towing deck.',
  parts: [
    hull('tug-hull', tugOutline, 20, 'tug_deck', 0.8),
    cabin('tug-wheelhouse', '驾驶室 / Wheelhouse', tugCabin, 20, 44, 'tug_roof'),
    boxPart('tug-stack', '拖轮烟囱 / Tug stack', -7, 7, 44, 62, 0, 13, 'tug_stack')
  ],
  assemblySteps: [
    hullStep,
    step('先折成驾驶室和烟囱。驾驶室底面贴甲板 CABIN 框，烟囱底面贴驾驶室顶的 STACK 框。船尾的拖缆纹样留在外面。',
      'Close the wheelhouse and stack. Match the wheelhouse floor to CABIN on the deck, then glue the stack base over STACK on the roof. Leave the aft tow marking exposed.'),
    displayStep
  ]
})

const sailOutline: Footprint = [
  [-13, -52], [13, -52], [21, -35], [22, 6], [16, 34], [0, 62],
  [-16, 34], [-22, 6], [-21, -35]
]
const mastHalfWidth = 3
const mastFoot = rectangle(-mastHalfWidth,mastHalfWidth,-mastHalfWidth,mastHalfWidth)
const sailCabin = rectangle(-11, 11, -38, -14)
deckGuide('sail_deck', sailOutline, [{ label: 'MAST', outline: mastFoot }, { label: 'CABIN', outline: sailCabin }])

function sail(id: string, name: string, rootZ: number, lower: number, upper: number, tipY: number, tipZ: number): SchemaPart {
  const rootBottom: Vertex = [0, lower, rootZ]
  const rootTop: Vertex = [0, upper, rootZ]
  const tip: Vertex = [0, tipY, tipZ]
  const flangeX = rootZ > 0 ? -mastHalfWidth : mastHalfWidth
  const rootU = rootZ > 0 ? 0 : 1
  return {
    id, name, isAccessory: true,
    faces: [
      panel('canvas', id, [rootBottom, rootTop, tip], [[rootU, (lower - tipY) / (upper - tipY)], [rootU, 1], [1 - rootU, 0]], name),
      panel('flange', 'mast_glue', [rootTop, rootBottom, [flangeX, lower, rootZ], [flangeX, upper, rootZ]],
        [[0, 1], [0, 0], [1, 0], [1, 1]], '帆根安装翼 / Sail flange')
    ]
  }
}

const daySailer = assembly({
  id: 'day-sailer', name: '双帆小艇', nameEn: 'Day sailer', difficulty: 'medium',
  recommendedAge: '12+', estimatedTime: '45–65 分钟',
  description: '狭长艇身有独立舱盖、方形纸桅和两张带折翼的三角帆。',
  descriptionEn: 'Slender hull with a cabin hatch, square paper mast and two triangular sails with real mounting flanges.',
  parts: [
    hull('sailboat-hull', sailOutline, 15, 'sail_deck', 0.73),
    boxPart('sailboat-hatch', '舱盖 / Cabin hatch', -11, 11, 15, 26, -38, -14, 'sail_hatch'),
    boxPart('sailboat-mast', '细方桅 / Slender mast',-mastHalfWidth,mastHalfWidth,15,94,-mastHalfWidth,mastHalfWidth,'sail_mast'),
    sail('main-sail', '后主帆 / Aft mainsail', -mastHalfWidth,34,88,34,-46),
    sail('fore-sail', '前帆 / Jib', mastHalfWidth,27,77,21,48)
  ],
  assemblySteps: [
    hullStep,
    step('把舱盖贴 CABIN 框，闭合方桅后把 6×6 mm 桅脚垂直贴 MAST 框。等待固定后再装帆。',
      'Glue the hatch at CABIN. Close the square mast and set its 6 × 6 mm foot upright at MAST. Let the joint set before mounting sails.'),
    step('两张帆的长条安装翼均折 90°。后主帆的安装翼贴桅杆后面左半侧，前帆贴桅杆前面右半侧。前帆粘贴上缘距桅顶 17 mm，后主帆距桅顶 6 mm。',
      'Fold the long sail flanges 90°. Mount the mainsail on the port half of the aft mast face and the jib on the starboard half of the forward face. Set their top edges 6 mm and 17 mm below the masthead, respectively.'),
    step('帆面为单面印刷。可把同形余纸贴到背面补强，让桅边折线露出。',
      'The sails print on one side. Reinforce their backs with matching offcuts, leaving the mast folds clear.'),
    displayStep
  ]
})

const rescueOutline: Footprint = [
  [-21, -62], [21, -62], [25, -47], [25, 22], [15, 49],
  [0, 69], [-15, 49], [-25, 22], [-25, -47]
]
const rescueCabinBase = rectangle(-14, 14, -13, 29)
const beaconBase = rectangle(-7, 7, -3, 3)
deckGuide('rescue_deck', rescueOutline, [{ label: 'CABIN', outline: rescueCabinBase }])
deckGuide('rescue_roof', rectangle(-14, 14, -13, 12), [{ label: 'BEACON', outline: beaconBase }])
const rescueCabin = profilePrism('rescue-cabin', '斜风挡驾驶舱 / Sloped pilothouse', 14,
  [[-13, 16], [29, 16], [29, 22], [12, 36], [-13, 36]],
  ['cabin_floor', 'rescue_bow_panel', 'rescue_windshield', 'rescue_roof', 'rescue_aft_door'])
rescueCabin.faces[0].slotName = 'rescue_cabin_starboard'
rescueCabin.faces[1].slotName = 'rescue_cabin_port'
// Give the beacon guide the same physical deck projection as the other rooftops.
const roofIndex = rescueCabin.faces.findIndex(face => face.slotName === 'rescue_roof')
rescueCabin.faces[roofIndex] = deckFace(rescueCabin.faces[roofIndex].id, 'rescue_roof', rectangle(-14, 14, -13, 12), 36)
const rescueLaunch = assembly({
  id: 'coast-rescue-launch', name: '海岸救援艇 · 入门版', nameEn: 'Coast rescue launch · Beginner edition', difficulty: 'easy',
  recommendedAge: '10+', estimatedTime: '30–50 分钟',
  description: '三件式小艇，带斜风挡、顶置警灯和印有防滑条、作业边线的后甲板。',
  descriptionEn: 'A three-piece launch with sloped glazing, a roof beacon, and printed tread and safety lines on the open work deck.',
  parts: [
    hull('rescue-hull', rescueOutline, 16, 'rescue_deck', 0.78),
    rescueCabin,
    boxPart('rescue-beacon', '顶置警灯 / Roof beacon', -7, 7, 36, 42, -3, 3, 'rescue_beacon')
  ],
  assemblySteps: [
    hullStep,
    step('压折驾驶舱前侧斜风挡，并沿编号闭合。水平方向的大底面贴 CABIN 框，斜窗朝向尖船首，露出船尾的救援区域。',
      'Score the sloped windshield and close the cabin along the numbered seams. Glue its broad floor on CABIN, with the windshield facing the pointed bow and the rescue area left open.'),
    step('用最宽的 14×6 mm 底面把警灯贴到驾驶舱顶的 BEACON 框。',
      'Glue the beacon by its broad 14 × 6 mm base at BEACON on the roof.'),
    displayStep
  ]
})

// Earlier .papercraft packages still address the original artwork slots.
const originalFerryOutline: Footprint = [
  [-18, -66], [18, -66], [26, -53], [26, 53], [18, 66], [-18, 66], [-26, 53], [-26, -53]
]
const originalLowerFerry = rectangle(-20, 20, -49, 49)
deckGuide('ferry_deck', originalFerryOutline, [{ label: 'LOWER', outline: originalLowerFerry }])
deckGuide('ferry_walkway', originalLowerFerry, [{ label: 'UPPER', outline: rectangle(-16, 16, -34, 38) }])

const ferryOutline: Footprint = [
  [-16, -109], [16, -109], [26, -89], [26, 81], [20, 101], [10, 113],
  [-10, 113], [-20, 101], [-26, 81], [-26, -89]
]
const lowerFerry: Footprint = [
  [-14, -82], [14, -82], [20, -70], [20, 72], [12, 85],
  [-12, 85], [-20, 72], [-20, -70]
]
const upperFerry: Footprint = [
  [-12, -55], [12, -55], [15, -47], [15, 49], [9, 61],
  [-9, 61], [-15, 49], [-15, -47]
]
deckGuide('ferry-long-deck', ferryOutline, [{ label: 'LOWER', outline: lowerFerry }])
deckGuide('ferry-long-walkway', lowerFerry, [{ label: 'UPPER', outline: upperFerry }])
const harborFerry = assembly({
  id: 'harbor-ferry', name: '双层港湾渡轮', nameEn: 'Double-deck harbor ferry', difficulty: 'medium',
  recommendedAge: '12+', estimatedTime: '60–85 分钟',
  description: '222 毫米船体，双层长窗客舱前后留有露天甲板，上层客舱外围是一圈开放走道。',
  descriptionEn: '222 mm harbor ferry with twin long-window saloons, open decks fore and aft, and an exposed walkway around the upper saloon.',
  parts: [
    hull('ferry-hull', ferryOutline, 15, 'ferry-long-deck', 0.86),
    cabin('ferry-long-lower', '下层长客舱 / Lower saloon', lowerFerry, 15, 32, 'ferry-long-walkway'),
    cabin('ferry-long-upper', '上层短客舱 / Upper saloon', upperFerry, 32, 48, 'ferry_roof')
  ],
  assemblySteps: [
    hullStep,
    step('先完成较长的下层客舱，再完成较短的上层客舱。把下层舱底面贴在 LOWER 框，较窄的一端朝船首，带 UPPER 标记的一面朝上。',
      'Build the longer lower saloon and the shorter upper saloon. Fit the lower floor over LOWER with the narrower end forward and the UPPER guide facing up.'),
    step('把上层客舱按 UPPER 框粘好，沿舱房四周留出一圈外走道。两层胶干后再拿起船体。',
      'Fit the upper saloon to the UPPER outline and leave the walkway exposed on all sides. Let both deck joints set before lifting the ferry.'),
    displayStep
  ]
})

const originalCargoOutline: Footprint = [
  [-16, -75], [16, -75], [23, -62], [23, 38], [15, 61],
  [5, 76], [-5, 76], [-15, 61], [-23, 38], [-23, -62]
]
const originalBridge = rectangle(-18, 18, -61, -34)
const originalCargoLoads = [
  { label: 'A', x0: -17, x1: -1, z0: -25, z1: 6, height: 15 },
  { label: 'B', x0: 1, x1: 17, z0: -25, z1: 6, height: 15 },
  { label: 'C', x0: -17, x1: -1, z0: 10, z1: 39, height: 12 },
  { label: 'D', x0: 1, x1: 17, z0: 10, z1: 39, height: 12 }
]
deckGuide('cargo_deck', originalCargoOutline, [
  { label: 'BRIDGE', outline: originalBridge },
  ...originalCargoLoads.map(({ label, x0, x1, z0, z1 }) => ({ label, outline: rectangle(x0, x1, z0, z1) }))
])
deckGuide('cargo_bridge_roof', originalBridge, [{ label: 'STACK', outline: rectangle(-6, 6, -57, -47) }])

const cargoOutline: Footprint = [
  [-16, -144], [16, -144], [23, -126], [23, 90], [17, 116], [8, 138], [0, 148],
  [-8, 138], [-17, 116], [-23, 90], [-23, -126]
]
const bridgeBase = rectangle(-18, 18, -121, -94)
const cargoStackBase = rectangle(-6, 6, -117, -107)
const containerLabels = 'ABCDEFGH'
const containerPaints = ['C', 'A', 'B', 'D', 'A', 'C', 'D', 'B']
const cargoLoads = [[-83, -45], [-40, -2], [3, 41], [46, 84]].flatMap(([z0, z1], row) =>
  [[-17, -1], [1, 17]].map(([x0, x1], column) => {
    const index = row * 2 + column
    return { label: containerLabels[index], slot: `cargo_box_${containerPaints[index]}`, x0, x1, z0, z1, height: row < 2 ? 15 : 12 }
  }))
deckGuide('cargo-long-deck', cargoOutline, [
  { label: 'BRIDGE', outline: bridgeBase },
  ...cargoLoads.map(({ label, x0, x1, z0, z1 }) => ({ label, outline: rectangle(x0, x1, z0, z1) }))
])
deckGuide('cargo-long-bridge-roof', bridgeBase, [{ label: 'STACK', outline: cargoStackBase }])

const feederShip = assembly({
  id: 'feeder-container-ship', name: '支线集装箱船', nameEn: 'Feeder container ship', difficulty: 'medium',
  recommendedAge: '12+', estimatedTime: '95–130 分钟',
  description: '292 毫米船体由船首和船尾两段拼成。中部四排货位装八只立体集装箱，驾驶楼和烟囱集中在船尾。',
  descriptionEn: '292 mm two-section hull with eight separate containers in four rows amidships, an aft bridge and a short funnel.',
  parts: [
    ...sectionalHull('cargo-hull', cargoOutline, 21, 'cargo-long-deck', 0.82),
    cabin('cargo-bridge', '船尾驾驶楼 / Aft bridge', bridgeBase, 21, 49, 'cargo-long-bridge-roof'),
    boxPart('cargo-stack', '短烟囱 / Short stack', -6, 6, 49, 62, -117, -107, 'cargo_stack'),
    ...cargoLoads.map(({ label, slot, x0, x1, z0, z1, height }) =>
      boxPart(`container-${label.toLowerCase()}`, `集装箱 ${label} / Container ${label}`, x0, x1, 21, 21 + height, z0, z1, slot))
  ],
  assemblySteps: [
    ...sectionalHullSteps,
    step('闭合驾驶楼和烟囱。驾驶楼底面贴船尾的 BRIDGE 框，短烟囱底面贴楼顶 STACK 框。',
      'Close the aft bridge and stack. Glue the bridge floor at BRIDGE aft, then glue the short stack base at STACK on the roof.'),
    step('分别闭合八只箱体，按纸片名称中的 A–H 配对甲板框号。先干装四排箱体，确认左右和前后留缝，再把每只箱体的底面粘在对应框内。',
      'Close all eight containers and match A–H in the piece captions to the deck bays. Dry-fit the four rows with even gaps, then glue each floor into its guide.'),
    displayStep
  ]
})

const originalResearchOutline: Footprint = [
  [-19, -119], [19, -119], [31, -101], [31, 58], [24, 87], [0, 123],
  [-24, 87], [-31, 58], [-31, -101]
]
const originalResearchLab: Footprint = [[-22, -15], [22, -15], [22, 50], [16, 65], [-16, 65], [-22, 50]]
const originalResearchBridge = rectangle(-15, 15, 22, 57)
deckGuide('research_deck', originalResearchOutline, [
  { label: 'LAB', outline: originalResearchLab },
  { label: 'SONAR', outline: rectangle(-11, 11, -62, -44) },
  ...[-1, 1].map(side => ({ label: 'A', outline: rectangle(side * 19 - 4, side * 19 + 4, -96, -84) }))
])
deckGuide('research_lab_roof', originalResearchLab, [
  { label: 'BRIDGE', outline: originalResearchBridge }, { label: 'VENT', outline: rectangle(-12, -4, -7, 9) },
])
deckGuide('research_bridge_roof', originalResearchBridge, [{ label: 'MAST', outline: rectangle(-5, 5, 28, 40) }])

const researchOutline: Footprint = [
  [-19, -156], [19, -156], [31, -134], [31, 80], [24, 111], [14, 138], [0, 162],
  [-14, 138], [-24, 111], [-31, 80], [-31, -134]
]
const researchLab: Footprint = [[-22, -9], [22, -9], [22, 71], [16, 87], [-16, 87], [-22, 71]]
const researchBridge = rectangle(-15, 15, 44, 79)
const researchFunnel = rectangle(-12, -4, -2, 14)
const researchSonar = rectangle(-11, 11, -86, -66)
const craneAft = -133, craneFore = -121
const aftFeet = [-1, 1].map(side => rectangle(side * 19 - 4, side * 19 + 4, craneAft, craneFore))
deckGuide('research-long-deck', researchOutline, [
  { label: 'LAB', outline: researchLab },
  { label: 'SONAR', outline: researchSonar },
  ...aftFeet.map(outline => ({ label: 'A', outline }))
])
deckGuide('research-long-lab-roof', researchLab, [{ label: 'BRIDGE', outline: researchBridge }, { label: 'VENT', outline: researchFunnel }])

function researchCraneLeg(sign: number): SchemaPart {
  const x = sign * 19
  const suffix = sign < 0 ? 'left' : 'right'
  const part = boxPart(`research-crane-${suffix}`, `斜臂支柱 / ${sign < 0 ? 'Left' : 'Right'} crane leg`, x - 4, x + 4, 25, 63, craneAft, craneFore, 'research_crane')
  for (const face of part.faces) face.vertices3D = face.vertices3D.map(([x, y, z]) => [x - sign * (y - 25) * 9 / 38, y, z])
  return part
}

const researchShip = assembly({
  id: 'ocean-research-vessel', name: '远洋科考船', nameEn: 'Ocean research vessel', difficulty: 'hard',
  recommendedAge: '14+', estimatedTime: '145–190 分钟',
  description: '318 毫米两段式船体。实验舱与驾驶楼靠前，宽敞后甲板留给独立声呐设备与船尾 A 形吊架。',
  descriptionEn: '318 mm two-section hull with a forward lab and bridge, open aft work deck, separate sonar package and stern A-frame crane.',
  parts: [
    ...sectionalHull('research-hull', researchOutline, 25, 'research-long-deck', .83),
    cabin('research-lab', '实验舱 / Laboratory deck', researchLab, 25, 49, 'research-long-lab-roof'),
    cabin('research-bridge', '驾驶楼 / Bridge', researchBridge, 49, 67, 'research_bridge_roof'),
    boxPart('research-vent', '实验舱排气塔 / Laboratory vent', -12, -4, 49, 66, -2, 14, 'research_vent'),
    boxPart('research-mast', '仪器桅杆 / Instrument mast', -5, 5, 67, 86, 50, 62, 'research_mast'),
    boxPart('research-radar', '雷达横杆 / Radar bar', -16, 16, 86, 91, 51, 60, 'research_radar'),
    cabin('research-sonar', '声呐设备 / Sonar package', researchSonar, 25, 41, 'research_sonar_roof'),
    researchCraneLeg(-1), researchCraneLeg(1),
    boxPart('research-crane-beam', 'A 形吊架顶梁 / A-frame crossbeam', -15, 15, 63, 70, craneAft, craneFore, 'research_crane')
  ],
  assemblySteps: [
    ...sectionalHullSteps,
    step('按 LAB、BRIDGE、VENT 的标记从下往上安装实验舱、驾驶楼和排气塔。驾驶楼的窗带与船首方向一致。',
      'Fit the lab, bridge and vent at their labelled positions, beginning with the lab. Point the bridge window band toward the bow.'),
    step('桅杆粘到驾驶楼顶面，雷达横杆贴合桅杆顶部。声呐设备独立围合后安装在后甲板 SONAR 区。',
      'Glue the mast to the bridge roof and centre the radar bar on its top. Build the sonar package separately and fit it over the aft SONAR guide.'),
    step('先把吊架左右斜臂底面贴到船尾两个 A 标记，斜臂上端向彼此倾斜。两臂顶端同高后，再把横梁压实在两臂之间。',
      'Fit both crane legs to the aft A guides with their tops leaning toward one another. Check that the tops are level and glue the beam across them.'),
    displayStep
  ]
})

const originalLinerOutline: Footprint = [
  [-21, -123], [21, -123], [34, -102], [34, 55], [26, 88], [0, 129],
  [-26, 88], [-34, 55], [-34, -102]
]
const originalPromenade: Footprint = [[-27, -91], [27, -91], [27, 61], [21, 77], [-21, 77], [-27, 61]]
const originalLinerCabins = rectangle(-19, 19, -74, 66)
const originalLinerSun = rectangle(-16, 16, -32, 33)
const originalLinerBridge: Footprint = [[-17, 43], [17, 43], [17, 57], [11, 65], [-11, 65], [-17, 57]]

function lifeboats(centerX: number, stations: number[]) {
  return [-1, 1].flatMap(side => stations.map((z, index) => {
    const x = side * centerX
    const outline: Footprint = [[x - 3.5, z - 12], [x + 3.5, z - 12], [x + 3.5, z + 9],
      [x + 2.5, z + 14], [x - 2.5, z + 14], [x - 3.5, z + 9]]
    return { id: `liner-boat-${side < 0 ? 'p' : 's'}${index + 1}`, outline }
  }))
}

deckGuide('liner_deck', originalLinerOutline, [{ label: 'PROMENADE', outline: originalPromenade }])
deckGuide('liner_promenade_roof', originalPromenade, [
  { label: 'CABINS', outline: originalLinerCabins },
  ...lifeboats(23, [-57, -17]).map(({ outline }, i) => ({ label: `B${i + 1}`, outline }))
])
deckGuide('liner_cabins_roof', originalLinerCabins, [
  { label: 'SUN DECK', outline: originalLinerSun }, { label: 'BRIDGE', outline: originalLinerBridge },
  { label: 'POOL', outline: rectangle(-12, 12, -67, -43) },
])
deckGuide('liner_sun_roof', originalLinerSun, [{ label: 'STACK', outline: rectangle(-8, 8, -18, 2) }])

const linerOutline: Footprint = [
  [-22, -208], [22, -208], [29, -196], [34, -175], [34, 114], [30, 145], [21, 176], [10, 199], [0, 212],
  [-10, 199], [-21, 176], [-30, 145], [-34, 114], [-34, -175], [-29, -196]
]
const linerPromenade: Footprint = [
  [-22, -165], [22, -165], [28, -150], [28, 129], [22, 151],
  [-22, 151], [-28, 129], [-28, -150]
]
const linerCabins = rectangle(-19, 19, -116, 108)
const linerSunDeck = rectangle(-16, 16, -43, 54)
const linerBridge: Footprint = [[-17, 87], [17, 87], [17, 99], [11, 107], [-11, 107], [-17, 99]]
const linerPool = rectangle(-12, 12, -108, -79)
const linerStack = rectangle(-8, 8, -26, -8)
const linerLifeboats = lifeboats(24, [-123, -60, 63])
deckGuide('liner-long-deck', linerOutline, [{ label: 'PROMENADE', outline: linerPromenade }])
deckGuide('liner-long-promenade-roof', linerPromenade, [
  { label: 'CABINS', outline: linerCabins }, ...linerLifeboats.map(({ outline }, i) => ({ label: `B${i + 1}`, outline }))
])
deckGuide('liner-long-cabins-roof', linerCabins, [
  { label: 'SUN DECK', outline: linerSunDeck }, { label: 'BRIDGE', outline: linerBridge }, { label: 'POOL', outline: linerPool },
])
deckGuide('liner-long-sun-roof', linerSunDeck, [{ label: 'STACK', outline: linerStack }])

// Offset the promenade join from the hull join so the deck above bridges the hull seam.
const promenadeLayout: CabinLayout = {
  joint: 22, roofArtwork: linerPromenade, wallPrefix: 'liner-long-promenade', separatePanels: true,
}

const oceanLiner = assembly({
  id: 'ocean-cruise-liner', name: '多层远洋邮轮', nameEn: 'Multi-deck ocean cruise liner', difficulty: 'hard',
  recommendedAge: '14+', estimatedTime: '180–235 分钟',
  description: '420 毫米两段式船体，分段步道与船体错缝拼接。连续客窗、三层走道、六艘救生艇和露天泳池。',
  descriptionEn: '420 mm two-section hull with an offset promenade joint, continuous cabin windows, three deck tiers, six lifeboats and a pool terrace.',
  parts: [
    ...sectionalHull('liner-hull', linerOutline, 27, 'liner-long-deck', .88),
    cabin('liner-promenade-fore', 'P1 前步道舱 / Forward promenade', sectionFootprint(linerPromenade, 22, 1),
      27, 48, 'liner-long-promenade-roof', promenadeLayout),
    cabin('liner-promenade-aft', 'P2 后步道舱 / Aft promenade', sectionFootprint(linerPromenade, 22, -1),
      27, 48, 'liner-long-promenade-roof', promenadeLayout),
    cabin('liner-long-cabins', '上层客舱 / Upper staterooms', linerCabins, 48, 65, 'liner-long-cabins-roof', { separatePanels: true }),
    cabin('liner-sun', '阳光甲板 / Sun deck', linerSunDeck, 65, 78, 'liner-long-sun-roof'),
    cabin('liner-bridge', '前部船桥 / Forward bridge', linerBridge, 65, 79, 'liner_bridge_roof'),
    ...linerLifeboats.map(({ id, outline }, i) => cabin(id, `救生艇 B${i + 1} / Lifeboat B${i + 1}`, outline, 48, 56, 'liner_boat_roof')),
    boxPart('liner-pool', '泳池台 / Pool terrace', -12, 12, 65, 71, -108, -79, 'liner_pool'),
    boxPart('liner-funnel', '双色烟囱 / Two-tone funnel', -8, 8, 78, 96, -26, -8, 'liner_stack')
  ],
  assemblySteps: [
    ...sectionalHullSteps,
    step('分别闭合 P1 前步道舱和 P2 后步道舱，再把两张 JOIN 横板贴合。整条步道舱贴入 PROMENADE 框，它的拼缝比船体拼缝更靠前。上层客舱随后贴到 CABINS 框。',
      'Close P1 and P2 and join their JOIN bulkheads. Fit the whole promenade into PROMENADE so that its joint sits forward of the hull splice. Fit the upper staterooms into CABINS.'),
    step('船桥安装在前方 BRIDGE 框，船窗朝船首。阳光甲板和泳池按照各自框线贴在上层客舱顶面，再把双色烟囱放在 STACK 位置。',
      'Place the bridge at BRIDGE with its windows facing forward. Fit the sun deck and pool onto their marked areas and place the funnel over STACK.'),
    step('六艘救生艇分别闭合，按 B1 至 B6 贴左右舷的小矩形。细端统一朝向船首，船艇内侧留出走道。',
      'Close the six lifeboats separately and match B1 through B6 along the sides. Point the slimmer ends forward and leave the walkway open.'),
    displayStep
  ]
})

export const WATERCRAFT_DECK_GUIDES: Readonly<Record<string, DeckGuide>> = guides
export const WATERCRAFT_CONSISTS = [
  ...SUBSEA_MODELS.map(schema => singleTransport(schema, `${schema.id}-consist`, `${schema.id}-paper`)),
  researchShip, oceanLiner, harborTug, daySailer, rescueLaunch,
  singleTransport(detailedRescueLaunch, `${detailedRescueLaunch.id}-consist`, `${detailedRescueLaunch.id}-paper`),
  harborFerry, feederShip,
]
