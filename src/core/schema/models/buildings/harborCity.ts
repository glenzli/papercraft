import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import { frontProfile } from '../objects/solids'
import { foldedStrip } from '../transport/expanded/paperTrack'
import { DISTRICT_DECK, DISTRICT_STREET, districtRailViaduct } from './cityDistrictKit'
import { finishedBox } from './cityTransit'

const { halfWidth, roadLeft, roadRight, asphalt, curbHeight, length } = DISTRICT_STREET
export const HARBOR_TILE = {
  streetHalfWidth: halfWidth, length, roadLeft, roadRight, asphalt, curbHeight,
  connectorLength: 2 * halfWidth, avenueLength: DISTRICT_DECK.length, closureDepth: halfWidth + roadLeft,
  parkDepth: 115.2, quayEdge: -10, waterEdge: halfWidth + 8, waterLevel: 3.5, towerDepth: 92, hallDepth: length,
} as const

export const harborStep = (text: string, textEn: string) => ({ text, textEn })

export function harborBuilding(input: Omit<PapercraftModelSchema, 'version' | 'category' | 'dimensions' | 'recommendedAge'>): PapercraftModelSchema {
  return { ...input, version: '2.0', category: 'building', recommendedAge: '11+', dimensions: paperDimensions(input.parts) }
}

type RoadInfo = Pick<PapercraftModelSchema, 'id' | 'name' | 'nameEn' | 'description' | 'descriptionEn'>

function roadTile(info: RoadInfo, depth: number, surface: string) {
  return harborBuilding({
    ...info, difficulty: 'easy', estimatedTime: '25–40 分钟',
    parts: [
      finishedBox(`${info.id}-asphalt`, 'A 沥青车道 / Asphalt lanes',
        [roadLeft, roadRight, 0, asphalt, -depth / 2, depth / 2], { walls: 'harbor-mineral', top: surface }),
      finishedBox(`${info.id}-west`, 'B 窄人行道 / Narrow sidewalk',
        [-halfWidth, roadLeft, 0, curbHeight, -depth / 2, depth / 2], { walls: 'harbor-mineral', top: 'harbor-pavers' }),
      finishedBox(`${info.id}-east`, 'C 宽人行道 / Wide sidewalk',
        [roadRight, halfWidth, 0, curbHeight, -depth / 2, depth / 2], { walls: 'harbor-mineral', top: 'harbor-pavers' }),
    ],
    assemblySteps: [
      harborStep('沿折线闭合 A、B、C，再把底面放平粘合。两侧人行道比沥青高 2.2 毫米。',
        'Score and close A, B and C, then glue them side by side on a flat surface. The sidewalks stand 2.2 mm above the asphalt.'),
      harborStep('让宽窄两侧与邻段对应，端面靠紧后对齐路沿和车道。可从底面跨缝贴纸条固定。',
        'Match the wide and narrow sides to the neighboring tile, then butt the ends and line up the curbs and lanes. Paper strips underneath can hold the joint.'),
    ],
  })
}

export const harborRoad = roadTile({
  id: 'city-harbor-road', name: '港城街道 · 直段', nameEn: 'Harbor City street · Straight',
  description: '144 毫米的普通街段，和公交站、嵌轨街同宽同高。',
  descriptionEn: 'A 144 mm street tile aligned to the bus stop and inset tram street.',
}, length, 'harbor-road-lanes')

export const harborConnector = roadTile({
  id: 'city-harbor-road-link', name: '港城街道 · 行人横道', nameEn: 'Harbor City street · Pedestrian crossing',
  description: '108.8 毫米长的短街段，带行人过街线，可连接两个较近的街口。',
  descriptionEn: 'A 108.8 mm short street with a pedestrian crossing for closely spaced junctions.',
}, HARBOR_TILE.connectorLength, 'harbor-road-crossing')

export const harborAvenue = roadTile({
  id: 'city-harbor-avenue', name: '港城街道 · 长街', nameEn: 'Harbor City street · Avenue',
  description: '230.4 毫米的贯通街段，带路侧停车标线，接口与普通街段一致。',
  descriptionEn: 'A 230.4 mm through street with parking markings and standard street interfaces.',
}, HARBOR_TILE.avenueLength, 'harbor-road-avenue')

export const METRO_ROAD = {
  avenue: { id:'city-jihai-road', length:176, slot:'jihai-road-markings' },
  approach: { id:'city-jihai-approach', length:208, slot:'jihai-approach-markings' },
} as const
export const metroRoad = roadTile({
  id:METRO_ROAD.avenue.id, name:'霁海街道 · 主路直段', nameEn:'Jihai streets · Boulevard',
  description:'176 毫米直街，两片接成一个街坊的宽度，端口兼容港城双向车道。',
  descriptionEn:'A 176 mm straight. Two tiles fill a full block and the ends match Harbor City’s street profile.',
}, METRO_ROAD.avenue.length, METRO_ROAD.avenue.slot)
export const metroApproach = roadTile({
  id:METRO_ROAD.approach.id, name:'霁海街道 · 斜街引道', nameEn:'Jihai streets · Diagonal approach',
  description:'208 毫米的长接段，接入外环路的 45° 弯段。',
  descriptionEn:'A 208 mm approach between the outer loop and its 45° curves.',
}, METRO_ROAD.approach.length, METRO_ROAD.approach.slot)

const capWidth = (roadRight - roadLeft) / 2
const capHeight = curbHeight - asphalt
const capDepth = HARBOR_TILE.closureDepth
export const harborCurbClosure = harborBuilding({
  id: 'city-harbor-curb-closure', name: '港城街道 · 街角封板', nameEn: 'Harbor City street · Curb closure',
  description: '盖住闲置的路口支臂，保持人行道连贯。可把十字路口改成丁字路口或转角。',
  descriptionEn: 'Cover an unused junction arm to join its sidewalks and form a T-junction or corner.',
  difficulty: 'easy', estimatedTime: '10–15 分钟',
  parts: [
    foldedStrip('harbor-curb-closure', 'A 街角封板 / Curb cover', -capWidth, capWidth,
      [[-capDepth / 2 + 3, 0], [-capDepth / 2, 0], [-capDepth / 2, capHeight],
        [capDepth / 2, capHeight], [capDepth / 2, 0], [capDepth / 2 - 3, 0]],
      ['harbor-mineral', 'harbor-mineral', 'harbor-closure-pavers', 'harbor-mineral', 'harbor-mineral']),
  ],
  assemblySteps: [
    harborStep('压准两条矮立边和两翼贴脚。把贴脚内折，铺装面朝上放在不通车的路口支臂上。',
      'Score the two short walls and feet. Fold the feet inward and set the paving face up on the closed branch.'),
    harborStep('让外缘与路口纸板边齐平。两头对应相邻街角，人行道从封板连续经过。',
      'Keep the outer edge flush with the junction boundary. Match both ends to the adjacent corners to carry the sidewalk through.'),
  ],
})

function intersectionAsphalt(id: string, name: string, x0: number, x1: number, z0: number, z1: number) {
  const part = finishedBox(`harbor-junction-${id}`, name, [x0, x1, 0, asphalt, z0, z1],
    { walls: 'harbor-mineral', top: 'harbor-junction-plan' })
  const top = part.faces.find(face => face.id === 'top')!
  top.uvCoords = top.vertices3D.map(([x, , z]) => [.5 + x / (2 * halfWidth), .5 + z / (2 * halfWidth)])
  return part
}

export const harborJunction = harborBuilding({
  id: 'city-harbor-junction', name: '港城街道 · 十字路口', nameEn: 'Harbor City street · Intersection',
  description: '四向接路、带斑马线和凸起街角的标准路口。',
  descriptionEn: 'A standard four-way junction with zebra crossings and raised corner islands.',
  difficulty: 'medium', estimatedTime: '35–50 分钟',
  parts: [
    intersectionAsphalt('center', 'A1 中央车道 / Central lanes', -halfWidth, halfWidth, -roadRight, -roadLeft),
    intersectionAsphalt('north', 'A2 北侧车道 / North lanes', roadLeft, roadRight, -halfWidth, -roadRight),
    intersectionAsphalt('south', 'A3 南侧车道 / South lanes', roadLeft, roadRight, -roadLeft, halfWidth),
    ...[[-halfWidth, roadLeft], [roadRight, halfWidth]].flatMap(([x0, x1], col) =>
      [[-halfWidth, -roadRight], [-roadLeft, halfWidth]].map(([z0, z1], row) =>
        finishedBox(`harbor-junction-island-${2 * col + row + 1}`, `B${2 * col + row + 1} 街角 / Corner curb`,
          [x0, x1, 0, curbHeight, z0, z1], { walls: 'harbor-mineral', top: 'harbor-corner-pavers' }))),
  ],
  assemblySteps: [
    harborStep('闭合 A1 中央车道、A2 和 A3 两条支臂，让斑马线与外侧车道同向。把四块 B 街角贴进空出的四角，所有底面齐平。',
      'Close central lanes A1 and arms A2 and A3. Align their crosswalks with the incoming lanes. Fit the B curbs into the four empty corners with all bottoms flush.'),
    harborStep('铺设直段时对齐路面和四个开口，再用纸条从底部跨过接缝。准备改布局时可直接对齐摆放。',
      'Align the roads and the four openings. Strips of paper can bridge the seams from below. Leave the modules loose for rearranging.'),
  ],
})

export const HARBOR_RAIL_CROSSING = {
  roadOffset: 38.4, supports: [-80, 102.4], supportHalfDepth: 8,
  mountSlot: 'harbor-rail-crossing-mounts',
} as const

function crossingParts(): SchemaPart[] {
  const { supports, supportHalfDepth, mountSlot } = HARBOR_RAIL_CROSSING
  return districtRailViaduct.parts.map((part, index) => {
    if (index === 0) {
      return { ...part, faces: part.faces.map(face => face.id === 'bottom' ? { ...face, slotName: mountSlot } : face) }
    }
    if (index !== 1 && index !== 2) return part
    const vertices = part.faces.flatMap(face => face.vertices3D)
    const z0 = Math.min(...vertices.map(vertex => vertex[2]))
    const z1 = Math.max(...vertices.map(vertex => vertex[2]))
    return {
      ...part,
      faces: part.faces.map(face => ({
        ...face, vertices2D: [],
        vertices3D: face.vertices3D.map(([x, y, z]) => [x, y,
          supports[index - 1] + (2 * (z - z0) / (z1 - z0) - 1) * supportHalfDepth]),
      })),
    }
  })
}

const overpassParts = crossingParts()
export const harborRailOverpass: PapercraftModelSchema = {
  ...districtRailViaduct,
  id: 'city-harbor-rail-overpass',
  name: '北街跨线铁路桥',
  nameEn: 'North Street railway overpass',
  description: '双线梁沿用云桥立体纸轨，两座桥墩让出北横街的车道和人行道。',
  descriptionEn: 'The Yunqiao twin-track deck carried across North Street with both sidewalks clear.',
  parts: overpassParts,
  dimensions: paperDimensions(overpassParts),
  assemblySteps: [
    ...districtRailViaduct.assemblySteps!.slice(0, 2),
    harborStep('桥底的道路框朝向北横街。让整片 108.8 毫米路板通过两墩之间，高架接入云桥原有双线跨。',
      'Face the road guide underneath the span toward North Street. Pass the full 108.8 mm street between the piers and join the two tracks to the existing viaduct.'),
    ...districtRailViaduct.assemblySteps!.slice(2),
  ],
}

export const harborOffice = harborBuilding({
  id: 'city-harbor-office', name: '潮汐大厦', nameEn: 'Tide House',
  description: '暖石架空檐口、金属竖肋和两次错退的办公楼，塔顶留出观景露台。',
  descriptionEn: 'A stepped office tower with warm stone, vertical metal fins and a rooftop terrace.',
  difficulty: 'hard', estimatedTime: '75–105 分钟',
  parts: [
    finishedBox('harbor-office-plot', 'A 街面地台 / Paved plot',
      [-halfWidth, halfWidth, 0, curbHeight, -46, 46], { walls: 'harbor-mineral', top: 'harbor-office-plot' }),
    finishedBox('harbor-office-plinth', 'B 裙楼 / Podium', [-42, 42, curbHeight, 30, -35, 29],
      { walls: ['harbor-podium', 'harbor-podium', 'harbor-podium-door', 'harbor-podium'], top: 'harbor-podium-roof' }),
    finishedBox('harbor-office-tower', 'C 主塔 / Tower', [-32, 25, 30, 119, -30, 18],
      { walls: 'harbor-tower', top: 'harbor-tower-roof' }),
    finishedBox('harbor-office-crown', 'D 退台顶层 / Setback crown', [-25, 13, 119, 146, -26, 6],
      { walls: 'harbor-crown', top: 'harbor-standing-seam' }),
    finishedBox('harbor-office-awning', 'E 门厅雨檐 / Lobby canopy', [-19, 19, 22, 26, 29, 37],
      { walls: 'harbor-trim', top: 'harbor-standing-seam' }),
  ],
  assemblySteps: [
    harborStep('闭合 A 地台及 B 裙楼，把入口朝向地台上较宽的一边，B 的四角贴齐地台定位框。',
      'Close A and B. Face the lobby toward the wider forecourt. Match all four podium corners to the marks on A.'),
    harborStep('把 C 主塔方正闭合后贴在裙楼上。D 顶层贴在 C 的定位框内，露台留在两次退台的正面和右侧。',
      'Square and close tower C and fit it to the podium. Set D inside its roof outline, leaving the front and right-hand terraces exposed.'),
    harborStep('E 雨檐贴在 B 正墙的门厅上方，压紧背面接缝。独立陈列或和 108.8 毫米街板组合。',
      'Glue canopy E above the podium doors and press its rear joint. Display the tower alone or beside the 108.8 mm street tiles.'),
  ],
})

export const harborLibrary = harborBuilding({
  id: 'city-harbor-library', name: '潮汐图书馆', nameEn: 'Tide Library',
  description: '两折铜陶屋顶下是一排通高阅览窗，正面有低檐、石阶和长座。',
  descriptionEn: 'Two folded terracotta roof peaks span full-height reading-room windows, a low canopy and a stone forecourt.',
  difficulty: 'hard', estimatedTime: '65–90 分钟',
  parts: [
    finishedBox('harbor-library-plot', 'A 临街广场 / Forecourt',
      [-halfWidth, halfWidth, 0, curbHeight, -length / 2, length / 2], { walls: 'harbor-mineral', top: 'harbor-library-plot' }),
    frontProfile('harbor-library-shell', 'B 阅览厅与折顶 / Reading hall and folded roof',
      [[-44, curbHeight], [44, curbHeight], [44, 39], [23, 55], [3, 42], [-16, 55], [-44, 39]],
      -43, 34, { front: 'harbor-library-front', back: 'harbor-library-back',
        walls: ['harbor-mineral', 'harbor-library-side', 'harbor-terracotta-seam', 'harbor-terracotta-seam',
          'harbor-terracotta-seam', 'harbor-terracotta-seam', 'harbor-library-side'] }),
    finishedBox('harbor-library-canopy', 'C 低檐 / Entry canopy', [-39, 39, 27, 31, 34, 47],
      { walls: 'harbor-trim', top: 'harbor-standing-seam' }),
    finishedBox('harbor-library-step', 'D 门阶 / Entrance step', [-20, 20, curbHeight, 12, 34, 48],
      { walls: 'harbor-mineral', top: 'harbor-pavers' }),
    ...[-33, 33].map((x, i) => finishedBox(`harbor-library-bench-${i + 1}`, `E${i + 1} 长座 / Bench`,
      [x - 9, x + 9, curbHeight, 12, 53, 59], { walls: 'harbor-trim', top: 'harbor-slat' })),
  ],
  assemblySteps: [
    harborStep('闭合 A 广场。在 B 上先压准四片斜屋面的折线，再逐段闭合前后墙和室内底面。',
      'Close the plaza A. Score the four sloping faces of B before joining the front and back walls and closing the floor.'),
    harborStep('阅览厅玻璃正面与广场长边上的座椅定位框同向，按 B 框粘好。C 后侧与正墙贴合，D 石阶贴在入口脚下。',
      'Face the reading-room glazing toward the bench marks. Set B on its footprint, fit canopy C against the front wall and set step D below the doors.'),
    harborStep('把两张 E 长座贴在广场框内，木纹朝上。广场两端可齐边接其他港城地台。',
      'Fit both E benches to the forecourt with the slats facing up. The plot ends meet the other Harbor City tiles.'),
  ],
})

const { quayEdge, waterEdge, waterLevel } = HARBOR_TILE

function quayStrip(landing: boolean) {
  const right = landing ? quayEdge + 15 : waterEdge
  const bottom = landing ? waterLevel : 0
  const top = landing ? 7.5 : waterLevel
  const depth = landing ? 50 : length
  const profile: [number, number][] = [[quayEdge, bottom], [quayEdge, top], [right, top], [right, bottom]]
  const slots = landing ? ['harbor-trim', 'harbor-slat', 'harbor-trim'] : ['harbor-water-edge', 'harbor-water', 'harbor-water-edge']
  if (landing) {
    profile.unshift([quayEdge + 3, bottom])
    profile.push([right - 3, bottom])
    slots.unshift('harbor-trim')
    slots.push('harbor-trim')
  }
  const part = foldedStrip(landing ? 'harbor-quay-landing' : 'harbor-quay-water',
    landing ? 'C 木靠台 / Timber landing' : 'B 水面 / Water tile', -depth / 2, depth / 2, profile, slots)
  const face = part.faces[landing ? 2 : 1]
  face.uvCoords = face.vertices3D.map(([x, , z]) => [(x - quayEdge) / (right - quayEdge), .5 + z / depth])
  return part
}

export const harborQuay = harborBuilding({
  id: 'city-harbor-quay', name: '港城滨水步道', nameEn: 'Harbor promenade',
  description: '带驳岸高差的重复水岸段。石铺步道、木靠台与深浅错开的水线组成河湾。',
  descriptionEn: 'A repeatable waterfront with a raised stone promenade, timber landing and offset water lines.',
  difficulty: 'medium', estimatedTime: '40–55 分钟',
  parts: [
    finishedBox('harbor-quay-land', 'A 滨水步道 / Stone promenade',
      [-halfWidth, HARBOR_TILE.quayEdge, 0, curbHeight, -length / 2, length / 2],
      { walls: 'harbor-quay-wall', top: 'harbor-quay-pavers' }),
    quayStrip(false), quayStrip(true),
    ...[-40, 40].map((z, i) => finishedBox(`harbor-quay-seat-${i + 1}`, `D${i + 1} 临水坐凳 / Waterside seat`,
      [-23, -17, curbHeight, 12, z - 10, z + 10], { walls: 'harbor-trim', top: 'harbor-slat' })),
  ],
  assemblySteps: [
    harborStep('闭合 A。把 B 水面的两条侧边向下折成直角，然后与 A 的驳岸平摆贴合。石步道比水面高 4.5 毫米。',
      'Close A. Fold B’s two sides down square and glue the flat edge beside the quay wall. The promenade stands 4.5 mm above the water.'),
    harborStep('C 的两条短贴脚内折，木台粘在水面短框内，内侧抵住驳岸。把 D1、D2 贴到步道两端的细框。',
      'Fold C’s short feet inward and fit the landing to the water mark, up against the quay wall. Set D1 and D2 on the marks at either end of the promenade.'),
    harborStep('每段同向摆放，让驳岸、步道与水面一一对齐，再与图书馆等地台齐边拼接。',
      'Keep the same orientation as you repeat the tile, aligning the wall, paving and water, then butt it to plots such as Tide Library.'),
  ],
})

const parkHalfDepth = HARBOR_TILE.parkDepth / 2

function parkGround(id: string, slot: string) {
  return finishedBox(`harbor-${id}-plot`, 'A 广场地台 / Paved plot',
    [-halfWidth, halfWidth, 0, curbHeight, -parkHalfDepth, parkHalfDepth], { walls: 'harbor-mineral', top: slot })
}

const shadeRear = -32, shadeFront = 16
const shadeBays = [[-40, 27], [-17, 40], [17, 40], [40, 27]]

function pleatedCanopy(): SchemaPart {
  return {
    id: 'harbor-pleated-canopy', name: 'B 镂空折棚 / Cutwork canopy', isAccessory: true,
    faces: shadeBays.slice(0, -1).map(([x0, y0], i) => {
      const [x1, y1] = shadeBays[i + 1]
      const outline: CutPoint[] = [[x0, shadeRear], [x1, shadeRear], [x1, shadeFront], [x0, shadeFront]]
      const openings = i === 1 ? [] : [-26, -11, 4].map((z): CutPoint[] =>
        [[x0 + 5, z], [x0 + 5, z + 6], [x1 - 5, z + 6], [x1 - 5, z]])
      return cutPanel(`roof-${i}`, 'harbor-shade-roof', outline, openings,
        ([x, z]) => [x, y0 + (y1 - y0) * (x - x0) / (x1 - x0), z],
        ([x, z]) => [(x - x0) / (x1 - x0), (z - shadeRear) / (shadeFront - shadeRear)], true)
    }),
  }
}

export const harborCanopySquare = harborBuilding({
  id: 'city-harbor-canopy-square', name: '折荫广场', nameEn: 'Folded Canopy Square',
  description: '三片折棚带六处真实裁孔，四根方柱遮住电车街末端的开放广场，低矮花池沿一侧布置。',
  descriptionEn: 'A folded canopy with six cut-through skylights shades the tram plaza, with four square posts and low planters along one edge.',
  difficulty: 'hard', estimatedTime: '55–80 分钟',
  parts: [
    parkGround('canopy-square', 'harbor-shade-plot'), pleatedCanopy(),
    ...[-12, 12].flatMap((x, i) => [-24, 8].map((z, j) =>
      finishedBox(`harbor-shade-column-${2 * i + j + 1}`, `C${2 * i + j + 1} 棚柱 / Column`,
        [x - 2.5, x + 2.5, curbHeight, 40, z - 2.5, z + 2.5], { walls: 'harbor-shade-column', top: 'harbor-mineral' }))),
    ...[-25, 18].map((z, i) => finishedBox(`harbor-shade-planter-${i + 1}`, `D${i + 1} 窄花池 / Planter`,
      [38, 48, curbHeight, 14, z - 15, z + 15], { walls: 'harbor-shade-planter', top: 'harbor-garden-planting' })),
    finishedBox('harbor-shade-seat', 'E 靠背长座 / Plaza seat',
      [-24, 24, curbHeight, 13, 26, 33], { walls: 'harbor-trim', top: 'harbor-slat' }),
  ],
  assemblySteps: [
    harborStep('闭合 A 地台。先裁 B 的六个长孔，再沿外围剪下。两条长折线向下折，中间一条保持平整。',
      'Close A. Cut the six openings in B before releasing its outline. Fold the two outer panels down, keeping the middle panel flat.'),
    harborStep('将四根 C 棚柱立在 A 的定位框。棚顶的中间平面托在四柱顶端，宽边朝向广场两侧。',
      'Set the four C columns on their marks. Seat the flat center of B on all four tops, with the sloping panels projecting sideways.'),
    harborStep('D1、D2 花池沿右边石铺带摆放，E 长座放到棚前。折棚下留出通行空间。',
      'Fit both D planters along the right-side paving strip and place E in front of the canopy. Leave the sheltered space clear.'),
  ],
})

const terraceSection: CutPoint[] = [[-35, 8], [28, 8], [28, 13], [12, 13], [12, 18], [-5, 18],
  [-5, 23], [-21, 23], [-21, 28], [-35, 28]]

export const harborTerraceGarden = harborBuilding({
  id: 'city-harbor-terrace-garden', name: '滨水阶梯花园', nameEn: 'Waterfront Terrace Garden',
  description: '四级观水坐阶面向驳岸，薄木座面和两排海岸草花池围出低矮开敞的河岸花园。',
  descriptionEn: 'Four low waterfront terraces face the quay, with timber seating and two beds of coastal grasses.',
  difficulty: 'medium', estimatedTime: '50–70 分钟',
  parts: [
    parkGround('terrace-garden', 'harbor-terrace-plot'),
    frontProfile('harbor-terrace-steps', 'B 四级观水坐阶 / Terraced seating',
      terraceSection, -34, 34, { front: 'harbor-terrace-end', back: 'harbor-terrace-end',
        walls: terraceSection.map((_, i) => i % 2 ? 'harbor-terrace-riser' : i ? 'harbor-terrace-tread' : 'harbor-mineral') }),
    ...[-44, 44].map((z, i) => finishedBox(`harbor-terrace-planter-${i + 1}`, `C${i + 1} 海岸草花池 / Coastal planting bed`,
      [-38, 24, curbHeight, 15, z - 6, z + 6], { walls: 'harbor-shade-planter', top: 'harbor-garden-planting' })),
  ],
  assemblySteps: [
    harborStep('闭合 A 地台。把 B 的四级台阶依序压折，木纹面朝上，沿编号闭合两端的阶梯侧板与底板。',
      'Close A. Score all four levels of B with the timber faces up, then close the stepped ends and floor by their seam numbers.'),
    harborStep('将 B 粘到地台中央的长框，最低一级朝向水面。把两张 C 花池放到台阶的前后端。',
      'Fit B to the long guide on the plot, with the lowest level toward the water. Fit the two C planters at the ends of the seating.'),
    harborStep('地台东边的窄铺装带接滨水步道，留出一条连续的岸边步行线。',
      'Butt the east edge of the plot to the promenade, leaving a continuous path beside the seating.'),
  ],
})

export const HARBOR_CITY_BUILDINGS = [harborRoad, harborConnector, harborAvenue, metroRoad, metroApproach, harborCurbClosure, harborJunction, harborRailOverpass, harborOffice, harborLibrary, harborQuay, harborCanopySquare, harborTerraceGarden]
