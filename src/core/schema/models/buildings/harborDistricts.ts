import type { SchemaPart } from '../../papercraftSchema'
import { cutPanel, type CutPoint } from '../objects/paperDecorParts'
import type { Vertex } from '../transport/paperShapes'
import { mappedPanel } from '../transport/physicalParts'
import { HARBOR_TILE, harborBuilding, harborStep } from './harborCity'
import { finishedBox } from './cityTransit'

const base = HARBOR_TILE.curbHeight

/** These footprints meet the preceding greenway and the south street at the same curb height. */
export const HARBOR_CAMPUS = {
  halfWidth: 72, teachingDepth: 144, playDepth: 144, gateDepth: 51.2,
  groveHalfWidth: 38.4, groveLength: 252.8, plazaWidth: 65.6, plazaDepth: 163.2,
  parkingDepth: 86.4,
} as const

function titledPlot(id: string, name: string, halfWidth: number, rear: number, front: number) {
  return finishedBox(id, name, [-halfWidth, halfWidth, 0, base, rear, front], { walls: 'district-urban-stone', top: id })
}

export const harborSchool = harborBuilding({
  id: 'city-harbor-primary-school', name: '绿廊小学', nameEn: 'Greenway Primary School',
  description: '横向教室翼、退台活动室、通高采光楼梯与三片屋顶光伏板接成校园。后门接铁路绿廊，前院直通操场。',
  descriptionEn: 'A classroom wing, stepped activity rooms, glazed stairwell and three rooftop solar panels connect the school greenway to its playground.',
  difficulty: 'hard', estimatedTime: '65–95 分钟',
  parts: [
    titledPlot('district-school-plan', 'A 校园地台 / Teaching plot', HARBOR_CAMPUS.halfWidth, -72, 72),
    finishedBox('district-school-classrooms', 'B 教室长翼 / Teaching wing', [-62, 16, base, 52, -50, 13],
      { walls: 'district-school-classroom', top: 'district-school-terrace' }),
    finishedBox('district-school-studio', 'C 活动室 / Activity wing', [16, 59, base, 33, -31, 31],
      { walls: ['district-school-studio', 'district-school-studio', 'district-school-studio', 'district-school-studio'], top: 'district-school-terrace' }),
    finishedBox('district-school-stairs', 'D 采光楼梯 / Glazed stairwell', [-19, 14, base, 57, 13, 26],
      { walls: 'district-school-stair-glass', top: 'district-school-stair-roof' }),
    finishedBox('district-school-canopy', 'E 悬挑门檐 / Entry canopy', [-24, 14, 21, 26, 26, 36],
      { walls: 'district-school-trim', top: 'district-school-stair-roof' }),
    ...[-44, -25, -6].map((x, i) => finishedBox(`district-school-solar-${i}`, `F${i + 1} 光伏台 / Solar panel`,
      [x - 7, x + 7, 52, 57, -37, -13], { walls: 'district-school-trim', top: 'district-school-solar' })),
  ],
  assemblySteps: [
    harborStep('闭合 A 地台和 B 教室长翼，按地台长框摆放。把 C 活动室靠紧 B 东侧，屋顶退成两个高度。',
      'Close A and B. Set the classrooms on the long footprint and fit activity wing C against the east wall of B.'),
    harborStep('D 玻璃楼梯贴住 B 面向操场的一面，E 门檐背边贴 D 正面。把三件 F 居中贴到 B 屋顶的定位框。',
      'Fit stairwell D against B on the playground side, then glue canopy E to its front. Center all three F panels on the guides on B’s roof.'),
    harborStep('北侧人行道接绿廊南端，南面铺砖与学校操场同宽。试摆后再从纸板底面跨缝粘贴。',
      'Join the north pavement to the greenway and the south court to the school grounds. Dry-fit the plot joints before bridging them from below.'),
  ],
})

function courtTile(id: string, name: string, rear: number, front: number) {
  const part = titledPlot(id, name, HARBOR_CAMPUS.halfWidth, rear, front)
  const top = part.faces.find(face => face.id === 'top')!
  top.slotName = 'district-school-court'
  top.uvCoords = top.vertices3D.map(([x, , z]) => [.5 + x / (2 * HARBOR_CAMPUS.halfWidth), .5 + z / HARBOR_CAMPUS.playDepth])
  return part
}

export const harborSchoolGrounds = harborBuilding({
  id: 'city-harbor-school-grounds', name: '绿廊小学 · 操场', nameEn: 'Greenway Primary playground',
  description: '两段场地拼成完整练习场，弧形跑道围绕小球场，另附分层短看台和能接南横街的校门广场。',
  descriptionEn: 'Two tiles join into a practice court and running track, with raised seating and an entrance apron that connects to South Street.',
  difficulty: 'medium', estimatedTime: '45–65 分钟',
  parts: [
    courtTile('district-school-field-north', 'A1 教学楼侧场地 / North half', -72, 0),
    courtTile('district-school-field-south', 'A2 校门侧场地 / South half', 0, 72),
    titledPlot('district-school-gate-plan', 'B 校门广场 / Gate apron', HARBOR_CAMPUS.halfWidth, 72, 72 + HARBOR_CAMPUS.gateDepth),
    finishedBox('district-school-bleachers', 'C1 看台下级 / Lower seating', [-68, -49, base, 13, -22, 24],
      { walls: 'district-urban-stone', top: 'district-school-seat' }),
    finishedBox('district-school-bleachers-upper', 'C2 看台上级 / Upper seating', [-68, -58, 13, 18, -22, 24],
      { walls: 'district-urban-stone', top: 'district-school-seat' }),
    ...[-30, 30].map((x, i) => finishedBox(`district-school-gate-${i + 1}`, `D${i + 1} 校门门柱 / Gate pier`,
      [x - 3, x + 3, base, 21, 104, 110], { walls: 'district-school-trim', top: 'district-urban-stone' })),
  ],
  assemblySteps: [
    harborStep('闭合 A1 与 A2，场地中线和跑道接缝齐平。学校贴 A1 外端，B 校门广场贴 A2 外端。',
      'Close A1 and A2. Match the center line and track lanes at their joint. Fit the classrooms to A1 and the gate apron B to A2.'),
    harborStep('C2 叠在 C1 的外侧边缘，留下一级窄踏步。看台整件沿场地左侧粘好，两根 D 门柱贴到 B 的小框。',
      'Set C2 along the outside edge of C1 to leave a lower step. Fit the seats along the left edge of the court and place both D posts on the marks on B.'),
    harborStep('校门广场最外缘接南横街的人行道，校园、操场和道路底面齐平。',
      'Butt the outside of the gate apron to South Street’s sidewalk with the tile bases flat.'),
  ],
})

export function foldedTree(id: string, x: number, z: number, y: number, height: number, broad: boolean): SchemaPart {
  const width = broad ? 9.5 : 6.8
  const origin: CutPoint[] = [[0, 0], [1.3, 0], [1.3, .34], [width * .7, .43],
    [width, .61], [width * .76, .8], [width * .35, .94], [0, 1]]
  const side = (sign: number) => {
    const panel = cutPanel(sign === 1 ? 'crown-east' : 'crown-west', broad ? 'district-grove-broad' : 'district-grove-bright',
      origin, [], ([u, v]): Vertex => [x + sign * u * .86, y + v * height, z + u * .51],
      ([u, v]) => [u / width, v], sign < 0)
    return panel
  }
  const foot = mappedPanel('root', 'district-grove-foot', [
    [x, y, z], [x + 1.3 * .86, y, z + 1.3 * .51], [x + 1.3 * .86 - 2.3, y, z + 1.3 * .51 + 3.8], [x - 2.3, y, z + 3.8],
  ])
  return { id, name: 'C 折冠树 / Folded tree', isAccessory: true, faces: [side(-1), side(1), foot] }
}

export const harborNorthGrove = harborBuilding({
  id: 'city-harbor-north-grove', name: '北街梧桐公园', nameEn: 'North Street plane-tree park',
  description: '沿高架布置的大面积林荫公园，两段铺地围住高低错落的折冠树、林间窄道和长座。',
  descriptionEn: 'A long public park along the railway, with two ground sections, alternating folded trees, paths and seats.',
  difficulty: 'medium', estimatedTime: '55–80 分钟',
  parts: [
    titledPlot('district-grove-north', 'A1 北林地 / North grove plot', HARBOR_CAMPUS.groveHalfWidth, -126.4, 17.6),
    titledPlot('district-grove-south', 'A2 南林地 / South grove plot', HARBOR_CAMPUS.groveHalfWidth, 17.6, 126.4),
    ...[-73, -9, 63].map((z, i) => finishedBox(`district-grove-bed-${i + 1}`, `B${i + 1} 树池 / Tree bed`,
      [-23, 10, base, 13, z - 23, z + 23], { walls: 'district-urban-stone', top: 'district-park-planting' })),
    ...[-73, -9, 63].flatMap((z, i) => [
      foldedTree(`district-grove-tree-${2*i+1}`, -11, z - 8, 13, 23 + 3 * i, true),
      foldedTree(`district-grove-tree-${2*i+2}`, 1, z + 9, 13, 16 + 2 * i, false),
    ]),
    ...[-35, 36, 91].map((z, i) => finishedBox(`district-grove-seat-${i + 1}`, `D${i + 1} 林间长座 / Grove bench`,
      [22, 30, base, 13, z - 10, z + 10], { walls: 'district-urban-stone', top: 'district-urban-wood' })),
  ],
  assemblySteps: [
    harborStep('闭合 A1 和 A2，让两段铺地的通行线对齐。B 树池依序贴入三个框，保留靠街一侧的步行带。',
      'Close A1 and A2 with their paving aligned. Fit the three B planting beds in order and leave the street-side path clear.'),
    harborStep('顺着树冠外缘裁 C，把两片树冠从竖脊折开，胶脚贴到树池面。较高的树靠高架，矮树朝步道。',
      'Cut the C crowns and fold each pair open along the vertical spine. Glue the roots to the beds, taller trees by the railway and shorter ones by the path.'),
    harborStep('把 D 座椅放在铺装框内。北端接北横街，南端接站前步行广场。',
      'Fit the D seats to the paving marks. Join the north end to North Street and the south end to the station plaza.'),
  ],
})

export const harborStationPlaza = harborBuilding({
  id: 'city-harbor-station-plaza', name: '云桥站前慢行广场', nameEn: 'Yunqiao station forecourt',
  description: '车站与公交街之间的连续铺装，人行线绕过低花池与自行车架，也可接北街梧桐公园。',
  descriptionEn: 'A continuous walking forecourt between the station and bus street, with a low planter and bicycle stands.',
  difficulty: 'medium', estimatedTime: '25–40 分钟',
  parts: [
    titledPlot('district-plaza-walk', 'A 步行铺装 / Forecourt paving', HARBOR_CAMPUS.plazaWidth / 2, -81.6, 81.6),
    finishedBox('district-plaza-planter', 'B 站前花池 / Forecourt planter',
      [-22, -7, base, 15, -62, -19], { walls: 'district-urban-stone', top: 'district-park-planting' }),
    finishedBox('district-plaza-seat', 'C 等候座 / Waiting bench', [-18, -9, base, 13, 20, 51],
      { walls: 'district-urban-stone', top: 'district-urban-wood' }),
    ...[46, 57, 68].map((z, i) => finishedBox(`district-plaza-bike-${i}`, `D${i+1} 自行车止架 / Cycle stand`,
      [14, 21, base, 13, z - 3, z + 3], { walls: 'district-school-trim' })),
  ],
  assemblySteps: [
    harborStep('闭合 A 铺地。花池、长座和三个车架分别对应同形的地面框。',
      'Close paving A and fit the planter, seat and three stands on their matching outlines.'),
    harborStep('步行道的一边紧贴站厅，另一边对公交街人行道，北端续接公园。',
      'Butt one long side to the concourse and the other to the bus sidewalk, with the park at the north end.'),
  ],
})

export const harborRainGarden = harborBuilding({
  id: 'city-harbor-rain-garden', name: '潮汐雨水花园', nameEn: 'Tide rain garden',
  description: '沿滨水街布置的窄桥、浅色雨水渠与分层种植带。步行线从两端接码头步道。',
  descriptionEn: 'A quayside rain garden with two narrow footbridges, a pale rain channel and raised planting beds.',
  difficulty: 'medium', estimatedTime: '45–65 分钟',
  parts: [
    titledPlot('district-rain-plan', 'A 雨水庭院 / Rain garden plot', HARBOR_TILE.streetHalfWidth, -72, 72),
    finishedBox('district-rain-bank-west', 'B1 西岸种植床 / West bank', [-28,-7,base,13,-52,52],
      { walls: 'district-urban-stone', top: 'district-park-planting' }),
    finishedBox('district-rain-bank-east', 'B2 东岸种植床 / East bank', [16,36,base,13,-52,52],
      { walls: 'district-urban-stone', top: 'district-park-planting' }),
    ...[-29, 28].map((z, i) => finishedBox(`district-rain-crossing-${i + 1}`, `C${i + 1} 窄桥 / Garden footbridge`,
      [-17, 26, 13, 18, z - 6, z + 6], { walls: 'district-urban-stone', top: 'district-urban-wood' })),
    ...[-57, 56].map((z, i) => foldedTree(`district-rain-tree-${i+1}`, 39, z, base, 20, i === 0)),
  ],
  assemblySteps: [
    harborStep('闭合 A 地台，只沿浅水渠两侧粘 B，不盖住中间水纹。',
      'Close plot A and set both B beds along the sides of the rain channel, keeping the center water marks visible.'),
    harborStep('把 C 窄桥跨在两床上，压紧两端，渠面保持低于桥面。两株树的胶脚贴在外侧地面。',
      'Bridge the two planting beds with C and press both ends flat. The water stays below the crossings. Glue both folded trees to the outer paving.'),
  ],
})

export const harborParking = harborBuilding({
  id: 'city-harbor-parking-court', name: '滨水停车小院', nameEn: 'Waterfront parking court',
  description: '四处按 1:100 车辆排好的停车位，含一处充电车位、平齐通道和低矮分隔花台。',
  descriptionEn: 'Four 1:100 parking bays, including one charging bay, with a level aisle and a low planted divider.',
  difficulty: 'easy', estimatedTime: '25–40 分钟',
  parts: [
    titledPlot('district-parking-plan', 'A 停车地台 / Parking lot', HARBOR_TILE.streetHalfWidth,
      -HARBOR_CAMPUS.parkingDepth / 2, HARBOR_CAMPUS.parkingDepth / 2),
    finishedBox('district-parking-divider', 'B 低花台 / Low curb planter', [-36, 33, base, 13, 32, 39],
      { walls: 'district-urban-stone', top: 'district-park-planting' }),
    finishedBox('district-parking-charger', 'C 充电桩 / Charger', [43, 49, base, 23, 28, 34],
      { walls: 'district-school-trim' }),
  ],
  assemblySteps: [
    harborStep('按 100% 合起 A 地台。B 花台放到车位后侧的浅色框，C 充电桩对准右侧充电位。',
      'Print at 100% and close plot A. Set planter B on the pale guide behind the bays and fit charge point C at the marked bay.'),
    harborStep('宽边对接滨水街，铺装走道和街道的人行道齐平。',
      'Face the wide access edge toward the waterfront street and align the court with the sidewalk.'),
  ],
})

export const HARBOR_DISTRICT_BUILDINGS = [
  harborSchool, harborSchoolGrounds, harborNorthGrove, harborStationPlaza, harborRainGarden, harborParking,
]
