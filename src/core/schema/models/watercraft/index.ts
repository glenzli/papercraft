import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { boxPart, singleTransport } from '../transport/physicalParts'
import { panel, profilePrism, type Vertex } from '../transport/paperShapes'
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

function deckFace(id: string, slot: string, outline: Footprint, height: number) {
  return panel(id, slot, outline.map(([x, z]) => [x, height, z]), outline.map(point => {
    const [u, v] = deckArtworkPosition(outline, point)
    return [1 - u, 1 - v]
  }))
}

function hull(id: string, outline: Footprint, deckY: number, deckSlot: string, bottomScale: number): SchemaPart {
  const keel = outline.map(([x, z]): [number, number] => [x * bottomScale, z * bottomScale])
  const sides = outline.map(([x, z], i) => {
    const j = (i + 1) % outline.length
    const [nx, nz] = outline[j]
    const slot = Math.abs(z - nz) > 35 ? 'hull_broadside' : 'hull_end'
    return panel(`wall-${i}`, slot, [
      [keel[i][0], 0, keel[i][1]], [keel[j][0], 0, keel[j][1]], [nx, deckY, nz], [x, deckY, z]
    ], [[0, 0], [1, 0], [1, 1], [0, 1]], '舷侧 / Hull wall')
  })
  const half = Math.ceil(sides.length / 2)
  return {
    id, name: '船体 / Hull',
    faces: [deckFace('deck', deckSlot, outline, deckY), deckFace('keel', 'hull_keel', keel, 0), ...sides],
    unfoldRegions: [
      { id: 'deck', name: '甲板 / Deck', faces: [{ faceId: 'deck' }] },
      { id: 'keel', name: '船底 / Hull bottom', faces: [{ faceId: 'keel' }] },
      { id: 'port', name: '左舷围带 / Port wrap', faces: sides.slice(0, half).map(face => ({ faceId: face.id })) },
      { id: 'starboard', name: '右舷围带 / Starboard wrap', faces: sides.slice(half).map(face => ({ faceId: face.id })) }
    ]
  }
}

function cabin(id: string, name: string, outline: Footprint, y0: number, y1: number, roofSlot: string): SchemaPart {
  return {
    id, name,
    faces: [
      deckFace('bottom', 'cabin_floor', outline, y0),
      deckFace('roof', roofSlot, outline, y1),
      ...outline.map(([x, z], i) => {
        const [nx, nz] = outline[(i + 1) % outline.length]
        const slot = Math.abs(z - nz) > Math.abs(x - nx) ? `${id}_side` : `${id}_end`
        return panel(`wall-${i}`, slot, [[x, y0, z], [nx, y0, nz], [nx, y1, nz], [x, y1, z]],
          [[0, 0], [1, 0], [1, 1], [0, 1]])
      })
    ]
  }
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
const mastFoot = rectangle(-4, 4, -4, 4)
const sailCabin = rectangle(-11, 11, -38, -14)
deckGuide('sail_deck', sailOutline, [{ label: 'MAST', outline: mastFoot }, { label: 'CABIN', outline: sailCabin }])

function sail(id: string, name: string, rootZ: number, lower: number, upper: number, tipY: number, tipZ: number): SchemaPart {
  const rootBottom: Vertex = [0, lower, rootZ]
  const rootTop: Vertex = [0, upper, rootZ]
  const tip: Vertex = [0, tipY, tipZ]
  const flangeX = rootZ > 0 ? -4 : 4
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
    boxPart('sailboat-mast', '方形桅杆 / Square mast', -4, 4, 15, 94, -4, 4, 'sail_mast'),
    sail('main-sail', '后主帆 / Aft mainsail', -4, 34, 88, 34, -46),
    sail('fore-sail', '前帆 / Jib', 4, 27, 77, 21, 48)
  ],
  assemblySteps: [
    hullStep,
    step('把舱盖贴 CABIN 框，闭合方桅后把 8×8 mm 桅脚垂直贴 MAST 框。等待固定后再装帆。',
      'Glue the hatch at CABIN. Close the square mast and set its 8 × 8 mm foot upright at MAST. Let the joint set before mounting sails.'),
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
  ['cabin_floor', 'rescue_bulkhead', 'rescue_windshield', 'rescue_roof', 'rescue_bulkhead'])
rescueCabin.faces[0].slotName = 'rescue_cabin_side'
rescueCabin.faces[1].slotName = 'rescue_cabin_side'
// Give the beacon guide the same physical deck projection as the other rooftops.
const roofIndex = rescueCabin.faces.findIndex(face => face.slotName === 'rescue_roof')
rescueCabin.faces[roofIndex] = deckFace(rescueCabin.faces[roofIndex].id, 'rescue_roof', rectangle(-14, 14, -13, 12), 36)
const rescueLaunch = assembly({
  id: 'coast-rescue-launch', name: '海岸救援艇', nameEn: 'Coast rescue launch', difficulty: 'easy',
  recommendedAge: '10+', estimatedTime: '30–50 分钟',
  description: '尖船首和斜风挡驾驶舱，带独立的顶置警灯及留给救援人员的后甲板。',
  descriptionEn: 'Pointed hull, sloped pilothouse, separate roof beacon, and an open aft rescue deck.',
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

const ferryOutline: Footprint = [
  [-18, -66], [18, -66], [26, -53], [26, 53], [18, 66], [-18, 66], [-26, 53], [-26, -53]
]
const lowerFerry = rectangle(-20, 20, -49, 49)
const upperFerry = rectangle(-16, 16, -34, 38)
deckGuide('ferry_deck', ferryOutline, [{ label: 'LOWER', outline: lowerFerry }])
deckGuide('ferry_walkway', lowerFerry, [{ label: 'UPPER', outline: upperFerry }])
const harborFerry = assembly({
  id: 'harbor-ferry', name: '双层港湾渡轮', nameEn: 'Double-deck harbor ferry', difficulty: 'medium',
  recommendedAge: '12+', estimatedTime: '45–65 分钟',
  description: '宽体短途渡轮，带两层独立客舱和可见的上层环形外走道。',
  descriptionEn: 'Broad passenger ferry with two separate cabin decks and a visible open walkway around the upper cabin.',
  parts: [
    hull('ferry-hull', ferryOutline, 16, 'ferry_deck', 0.86),
    cabin('ferry-lower', '下层长客舱 / Lower saloon', lowerFerry, 16, 34, 'ferry_walkway'),
    cabin('ferry-upper', '上层短客舱 / Upper saloon', upperFerry, 34, 52, 'ferry_roof')
  ],
  assemblySteps: [
    hullStep,
    step('先完成较长的下层客舱，再完成较短的上层客舱。下层客舱的底面贴 LOWER 框，带 UPPER 标记的一面朝上。',
      'Build the longer lower cabin and the shorter upper cabin. Fit the lower floor over LOWER, keeping the roof with the UPPER guide facing up.'),
    step('把上层客舱底面贴 UPPER 框，四周的木纹区域留作外走道。上下两层胶干后再拿起船体。',
      'Glue the upper cabin floor on UPPER, leaving the surrounding timber walkway visible. Let both deck joints set before lifting the ferry.'),
    displayStep
  ]
})

const cargoOutline: Footprint = [
  [-16, -75], [16, -75], [23, -62], [23, 38], [15, 61],
  [5, 76], [-5, 76], [-15, 61], [-23, 38], [-23, -62]
]
const bridgeBase = rectangle(-18, 18, -61, -34)
const cargoStackBase = rectangle(-6, 6, -57, -47)
const cargoLoads = [
  { label: 'A', x0: -17, x1: -1, z0: -25, z1: 6, height: 15 },
  { label: 'B', x0: 1, x1: 17, z0: -25, z1: 6, height: 15 },
  { label: 'C', x0: -17, x1: -1, z0: 10, z1: 39, height: 12 },
  { label: 'D', x0: 1, x1: 17, z0: 10, z1: 39, height: 12 }
]
deckGuide('cargo_deck', cargoOutline, [
  { label: 'BRIDGE', outline: bridgeBase },
  ...cargoLoads.map(({ label, x0, x1, z0, z1 }) => ({ label, outline: rectangle(x0, x1, z0, z1) }))
])
deckGuide('cargo_bridge_roof', bridgeBase, [{ label: 'STACK', outline: cargoStackBase }])

const feederShip = assembly({
  id: 'feeder-container-ship', name: '支线集装箱船', nameEn: 'Feeder container ship', difficulty: 'medium',
  recommendedAge: '12+', estimatedTime: '60–80 分钟',
  description: '长艏、尾置驾驶楼和短烟囱，四个独立立体集装箱贴入甲板框位。',
  descriptionEn: 'Long bow, aft bridge and short funnel, with four built cargo containers for outlined deck bays.',
  parts: [
    hull('cargo-hull', cargoOutline, 21, 'cargo_deck', 0.82),
    cabin('cargo-bridge', '船尾驾驶楼 / Aft bridge', bridgeBase, 21, 49, 'cargo_bridge_roof'),
    boxPart('cargo-stack', '短烟囱 / Short stack', -6, 6, 49, 62, -57, -47, 'cargo_stack'),
    ...cargoLoads.map(({ label, x0, x1, z0, z1, height }) =>
      boxPart(`container-${label.toLowerCase()}`, `集装箱 ${label} / Container ${label}`, x0, x1, 21, 21 + height, z0, z1, `cargo_box_${label}`))
  ],
  assemblySteps: [
    hullStep,
    step('闭合驾驶楼和烟囱。驾驶楼底面贴船尾的 BRIDGE 框，短烟囱底面贴楼顶 STACK 框。',
      'Close the aft bridge and stack. Glue the bridge floor at BRIDGE aft, then glue the short stack base at STACK on the roof.'),
    step('分别闭合四只箱体，按纸片名称中的 A–D 配对甲板框号。先试装，确认相邻集装箱之间留有间隙，再把每只箱体的底面粘在甲板上。',
      'Close each of the four containers. Match A–D in each piece caption to the deck bays. Check that each gap stays clear and glue the container floors to the deck.'),
    displayStep
  ]
})

const researchOutline: Footprint = [
  [-19, -119], [19, -119], [31, -101], [31, 58], [24, 87], [0, 123],
  [-24, 87], [-31, 58], [-31, -101]
]
const researchLab: Footprint = [[-22, -15], [22, -15], [22, 50], [16, 65], [-16, 65], [-22, 50]]
const researchBridge = rectangle(-15, 15, 22, 57)
const researchFunnel = rectangle(-12, -4, -7, 9)
const researchMast = rectangle(-5, 5, 28, 40)
const researchSonar = rectangle(-11, 11, -62, -44)
const aftFeet = [-1, 1].map(side => rectangle(side * 19 - 4, side * 19 + 4, -96, -84))
deckGuide('research_deck', researchOutline, [
  { label: 'LAB', outline: researchLab },
  { label: 'SONAR', outline: researchSonar },
  ...aftFeet.map(outline => ({ label: 'A', outline }))
])
deckGuide('research_lab_roof', researchLab, [{ label: 'BRIDGE', outline: researchBridge }, { label: 'VENT', outline: researchFunnel }])
deckGuide('research_bridge_roof', researchBridge, [{ label: 'MAST', outline: researchMast }])

function researchCraneLeg(sign: number): SchemaPart {
  const x = sign * 19
  const suffix = sign < 0 ? 'left' : 'right'
  const part = boxPart(`research-crane-${suffix}`, `斜臂支柱 / ${sign < 0 ? 'Left' : 'Right'} crane leg`, x - 4, x + 4, 25, 63, -96, -84, 'research_crane')
  for (const face of part.faces) face.vertices3D = face.vertices3D.map(([x, y, z]) => [x - sign * (y - 25) * 9 / 38, y, z])
  return part
}

const researchShip = assembly({
  id: 'ocean-research-vessel', name: '远洋科考船', nameEn: 'Ocean research vessel', difficulty: 'hard',
  recommendedAge: '14+', estimatedTime: '120–160 分钟',
  description: '242 毫米船体，分层实验舱与驾驶楼、仪器桅杆、独立声呐设备和船尾 A 形吊架。',
  descriptionEn: '242 mm hull with a tiered laboratory and bridge, instrument mast, separate sonar package and aft A-frame crane.',
  parts: [
    hull('research-hull', researchOutline, 25, 'research_deck', .83),
    cabin('research-lab', '实验舱 / Laboratory deck', researchLab, 25, 49, 'research_lab_roof'),
    cabin('research-bridge', '驾驶楼 / Bridge', researchBridge, 49, 67, 'research_bridge_roof'),
    boxPart('research-vent', '实验舱排气塔 / Laboratory vent', -12, -4, 49, 66, -7, 9, 'research_vent'),
    boxPart('research-mast', '仪器桅杆 / Instrument mast', -5, 5, 67, 86, 28, 40, 'research_mast'),
    boxPart('research-radar', '雷达横杆 / Radar bar', -16, 16, 86, 91, 29, 38, 'research_radar'),
    cabin('research-sonar', '声呐设备 / Sonar package', researchSonar, 25, 41, 'research_sonar_roof'),
    researchCraneLeg(-1), researchCraneLeg(1),
    boxPart('research-crane-beam', 'A 形吊架顶梁 / A-frame crossbeam', -15, 15, 63, 70, -96, -84, 'research_crane')
  ],
  assemblySteps: [
    hullStep,
    step('按 LAB、BRIDGE、VENT 的标记从下往上安装实验舱、驾驶楼和排气塔。驾驶楼的窗带与船首方向一致。',
      'Fit the lab, bridge and vent at their labelled positions, beginning with the lab. Point the bridge window band toward the bow.'),
    step('桅杆粘到驾驶楼顶面，雷达横杆贴合桅杆顶部。声呐设备独立围合后安装在后甲板 SONAR 区。',
      'Glue the mast to the bridge roof and centre the radar bar on its top. Build the sonar package separately and fit it over the aft SONAR guide.'),
    step('先把吊架左右斜臂底面贴到船尾两个 A 标记，斜臂上端向彼此倾斜。两臂顶端同高后，再把横梁压实在两臂之间。',
      'Fit both crane legs to the aft A guides with their tops leaning toward one another. Check that the tops are level and glue the beam across them.'),
    displayStep
  ]
})

const linerOutline: Footprint = [
  [-21, -123], [21, -123], [34, -102], [34, 55], [26, 88], [0, 129],
  [-26, 88], [-34, 55], [-34, -102]
]
const linerPromenade: Footprint = [[-27, -91], [27, -91], [27, 61], [21, 77], [-21, 77], [-27, 61]]
const linerCabins = rectangle(-19, 19, -74, 66)
const linerSunDeck = rectangle(-16, 16, -32, 33)
const linerBridge: Footprint = [[-17, 43], [17, 43], [17, 57], [11, 65], [-11, 65], [-17, 57]]
const linerPool = rectangle(-12, 12, -67, -43)
const linerStack = rectangle(-8, 8, -18, 2)
const lifeBoats = [-1, 1].flatMap(side => [-57, -17].map((z, index) => {
  const x = side * 23
  const outline: Footprint = [[x - 3.5, z - 12], [x + 3.5, z - 12], [x + 3.5, z + 9],
    [x + 2.5, z + 14], [x - 2.5, z + 14], [x - 3.5, z + 9]]
  return { id: `liner-boat-${side < 0 ? 'p' : 's'}${index + 1}`, outline }
}))
deckGuide('liner_deck', linerOutline, [{ label: 'PROMENADE', outline: linerPromenade }])
deckGuide('liner_promenade_roof', linerPromenade, [
  { label: 'CABINS', outline: linerCabins }, ...lifeBoats.map(({ outline }, i) => ({ label: `B${i + 1}`, outline }))
])
deckGuide('liner_cabins_roof', linerCabins, [
  { label: 'SUN DECK', outline: linerSunDeck }, { label: 'BRIDGE', outline: linerBridge }, { label: 'POOL', outline: linerPool },
])
deckGuide('liner_sun_roof', linerSunDeck, [{ label: 'STACK', outline: linerStack }])

const oceanLiner = assembly({
  id: 'ocean-cruise-liner', name: '多层远洋邮轮', nameEn: 'Multi-deck ocean cruise liner', difficulty: 'hard',
  recommendedAge: '14+', estimatedTime: '135–175 分钟',
  description: '252 毫米修长船体，连续客窗、三层走道与上层船桥，带四艘立体救生艇及露天泳池甲板。',
  descriptionEn: '252 mm slender hull with continuous cabin windows, three deck tiers, a forward bridge, four lifeboats and a pool terrace.',
  parts: [
    hull('liner-hull', linerOutline, 27, 'liner_deck', .88),
    cabin('liner-promenade', '环形步道与下层客舱 / Promenade and lower cabins', linerPromenade, 27, 48, 'liner_promenade_roof'),
    cabin('liner-cabins', '上层客舱 / Upper staterooms', linerCabins, 48, 65, 'liner_cabins_roof'),
    cabin('liner-sun', '阳光甲板 / Sun deck', linerSunDeck, 65, 78, 'liner_sun_roof'),
    cabin('liner-bridge', '前部船桥 / Forward bridge', linerBridge, 65, 79, 'liner_bridge_roof'),
    ...lifeBoats.map(({ id, outline }, i) => cabin(id, `救生艇 B${i + 1} / Lifeboat B${i + 1}`, outline, 48, 56, 'liner_boat_roof')),
    boxPart('liner-pool', '泳池台 / Pool terrace', -12, 12, 65, 71, -67, -43, 'liner_pool'),
    boxPart('liner-funnel', '双色烟囱 / Two-tone funnel', -8, 8, 78, 96, -18, 2, 'liner_stack')
  ],
  assemblySteps: [
    hullStep,
    step('船体闭合后，把下层步道舱与上层客舱按 PROMENADE 和 CABINS 顺序贴上，保持两边露出的走道等宽。',
      'After closing the hull, add the promenade and staterooms in order at PROMENADE and CABINS. Keep both exposed walkways even.'),
    step('船桥安装在前方 BRIDGE 框，船窗朝船首。阳光甲板和泳池按照各自框线贴在上层客舱顶面，再把双色烟囱放在 STACK 位置。',
      'Place the bridge at BRIDGE with its windows facing forward. Fit the sun deck and pool onto their marked areas and place the funnel over STACK.'),
    step('四艘救生艇分别闭合，按 B1 至 B4 贴左右舷的小矩形。细端统一朝向船首，船艇内侧留出一点走道。',
      'Close the four lifeboats separately. Match B1 through B4 along the sides and keep their slimmer ends toward the bow. Leave the walkway open.'),
    displayStep
  ]
})

export const WATERCRAFT_DECK_GUIDES: Readonly<Record<string, DeckGuide>> = guides
export const WATERCRAFT_CONSISTS = [
  ...SUBSEA_MODELS.map(schema => singleTransport(schema, `${schema.id}-consist`, `${schema.id}-paper`)),
  researchShip, oceanLiner, harborTug, daySailer, rescueLaunch, harborFerry, feederShip,
]
