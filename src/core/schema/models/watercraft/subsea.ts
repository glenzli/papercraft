import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { boxPart, footprintSolid, mappedPanel } from '../transport/physicalParts'
import { chamferedRing, loftFaces, profilePrism, type Vertex } from '../transport/paperShapes'

type SubseaAsset = Omit<PapercraftModelSchema, 'version' | 'category' | 'dimensions'>

function model(asset: SubseaAsset): PapercraftModelSchema {
  const points = asset.parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
  const extent = (axis: 0 | 1 | 2) => Math.max(...points.map(p => p[axis])) - Math.min(...points.map(p => p[axis]))
  return {
    ...asset, version: '2.0', category: 'watercraft',
    dimensions: { length: extent(2), width: extent(0), height: extent(1) }
  }
}

const subHullRings = [
  { z: -90, halfWidth: 8, floor: 9, roof: 25, lowerBevel: 3.5, upperBevel: 3.5 },
  { z: -70, halfWidth: 15.5, floor: 4, roof: 32, lowerBevel: 6, upperBevel: 6 },
  { z: -52, halfWidth: 22, floor: 0, roof: 37, lowerBevel: 7.5, upperBevel: 7.5 },
  { z: 46, halfWidth: 22, floor: 0, roof: 37, lowerBevel: 7.5, upperBevel: 7.5 },
  { z: 67, halfWidth: 18, floor: 2.5, roof: 33.5, lowerBevel: 6, upperBevel: 6 },
  { z: 82, halfWidth: 12, floor: 6, roof: 28.6, lowerBevel: 4.5, upperBevel: 4.5 },
  { z: 90, halfWidth: 7.8, floor: 10.5, roof: 23.8, lowerBevel: 3.2, upperBevel: 3.2 },
].map(chamferedRing)

const subHullBands = loftFaces(subHullRings, (vertices, side, band) => {
  const slot = side === 0 ? 'subsea_sub_keel' : side === 4 ? 'subsea_sub_crown'
    : (side === 2 || side === 6) && band === 2 ? 'subsea_sub_broadside' : 'subsea_sub_hull'
  const face = mappedPanel(`shell-${band}-${side}`, slot, vertices)
  if (side === 4) face.uvCoords = vertices.map(([x, , z]) => [(14.5 - x) / 29, (z + 90) / 180])
  if (side !== 0 && side !== 4) {
    face.uvCoords = vertices.map(([, y, z]) => [side < 4 ? (90 - z) / 180 : (z + 90) / 180, y / 37])
  }
  return face
})
const subHull: SchemaPart = {
  id: 'research-sub-hull', name: '分节耐压船壳 / Sectional pressure hull',
  faces: [
    mappedPanel('stern', 'subsea_sub_stern', [...subHullRings[0]].reverse()),
    ...subHullBands,
    mappedPanel('bow', 'subsea_sub_bow', subHullRings[subHullRings.length - 1])
  ],
  unfoldRegions: [
    { id: 'stern-cap', name: '尾端盖 / Stern cap', faces: [{ faceId: 'stern' }] },
    { id: 'stern-wrap', name: '尾围带 / Stern wrap', faces: subHullBands.slice(0, 8).map(f => ({ faceId: f.id })) },
    { id: 'stern-shoulder', name: '船尾过渡围带 / Stern shoulder', faces: subHullBands.slice(8, 16).map(f => ({ faceId: f.id })) },
    { id: 'barrel', name: '中央舱段 / Midships barrel', faces: subHullBands.slice(16, 24).map(f => ({ faceId: f.id })) },
    { id: 'bow', name: '圆钝船首 / Rounded bow', faces: [{ faceId: 'bow' }, ...subHullBands.slice(24).map(f => ({ faceId: f.id }))] }
  ]
}

const sailOutline = [[-5, -14], [5, -14], [8, -7], [8, 13], [4, 22], [-4, 22], [-8, 13], [-8, -7]]
const sailBase = sailOutline.map(([x, z]): Vertex => [x, 37, z])
const sailTop = sailOutline.map(([x, z]): Vertex => [x * .76, 54, z * .76 - 2])
const sailWalls = sailBase.map((point, side) => {
  const next = (side + 1) % sailBase.length
  const vertices = [sailBase[next], point, sailTop[side], sailTop[next]]
  const slot = side === 2 || side === 6 ? 'subsea_sub_sail_side' : 'subsea_sub_sail'
  const face = mappedPanel(`sail-${side}`, slot, vertices)
  if (side === 2 || side === 6) {
    face.uvCoords = vertices.map(([, y, z]) => [side === 2 ? (13 - z) / 20 : (z + 7) / 20, (y - 37) / 17])
  }
  return face
})
const subSail: SchemaPart = {
  id: 'research-sub-sail', name: '围壳 / Sail',
  faces: [
    mappedPanel('base', 'subsea_sub_keel', sailBase),
    mappedPanel('top', 'subsea_sub_sail_top', [...sailTop].reverse()),
    ...sailWalls
  ],
  unfoldRegions: [
    { id: 'base', name: '围壳底板 / Sail floor', faces: [{ faceId: 'base' }] },
    { id: 'top', name: '围壳顶板 / Sail roof', faces: [{ faceId: 'top' }] },
    { id: 'walls', name: '围壳围带 / Sail wall', faces: sailWalls.map(f => ({ faceId: f.id })) }
  ]
}

const tailHalfWidth = (z: number) => 8 + (z + 90) * 7.5 / 20
const tailRoof = (z: number) => 25 + (z + 90) * 7 / 20

function subTailplane(sign: 1 | -1): SchemaPart {
  const y = 17
  const aft = -88
  const fore = -72
  const aftRoot: Vertex = [sign * tailHalfWidth(aft), y, aft]
  const foreRoot: Vertex = [sign * tailHalfWidth(fore), y, fore]
  const wing: Vertex[] = [aftRoot, [sign * 26, y, -88], [sign * 28, y, -84], [sign * 26, y, -78], foreRoot]
  const tab: Vertex[] = [foreRoot, aftRoot, [aftRoot[0], y + 4.5, aft], [foreRoot[0], y + 4.5, fore]]
  return {
    id: sign < 0 ? 'research-sub-left-plane' : 'research-sub-right-plane',
    name: sign < 0 ? '左尾水平舵 / Port tailplane' : '右尾水平舵 / Starboard tailplane',
    isAccessory: true,
    faces: [
      mappedPanel('plane', 'subsea_sub_planes', sign < 0 ? wing : wing.reverse()),
      mappedPanel('mount', 'subsea_sub_tab', sign < 0 ? tab : tab.reverse())
    ]
  }
}

const dorsalAft: Vertex = [0, tailRoof(-87), -87]
const dorsalFore: Vertex = [0, tailRoof(-72), -72]
const dorsalFin: SchemaPart = {
  id: 'research-sub-rudder', name: '竖直尾舵 / Vertical rudder', isAccessory: true,
  faces: [
    mappedPanel('rudder', 'subsea_sub_rudder', [dorsalAft, dorsalFore, [0, 42, -80], [0, 46, -85]]),
    mappedPanel('mount', 'subsea_sub_tab', [dorsalFore, dorsalAft, [4.7, dorsalAft[1], dorsalAft[2]], [4.7, dorsalFore[1], dorsalFore[2]]])
  ]
}

const researchSubmarine = model({
  id: 'research-submarine', name: '科考潜艇', nameEn: 'Research submarine', difficulty: 'medium',
  recommendedAge: '12+', estimatedTime: '70–100 分钟',
  description: '细长分节船壳、低轮廓围壳、观测桅和三片独立尾舵，船腹自带平直搁置面。',
  descriptionEn: 'Long sectional hull, low sail, observation mast, three fixed tail surfaces, and an integral flat keel.',
  parts: [
    subHull, subSail,
    boxPart('research-sub-observer', '观测桅 / Observation mast', -3, 3, 54, 60, -5, 0, 'subsea_sub_mast'),
    subTailplane(-1), subTailplane(1), dorsalFin
  ],
  assemblySteps: [
    { text: '先合拢中央舱段。将两道船尾围带分别围合，按编号连接并封上尾端盖，再把船尾和船首接到中央舱段。折舌留在壳内，中央平腹面朝下。', textEn: 'Close the midships barrel. Close and join the two stern wraps by seam number and fit the end cap. Attach the stern and bow to the barrel. Keep the tabs inside and set the hull down on its flat keel.' },
    { text: '先围合围壳，再封底与顶。把平底贴到中央船壳顶的围壳定位框，窄且斜的一端朝船首。观测桅粘在围壳顶面的小框内。', textEn: 'Wrap the sail wall and close it with its floor and roof. Glue the floor at the crown outline with the sloped end forward. Fit the observation mast at the small roof mark.' },
    { text: '把左右水平舵的贴翼折向艇尾两侧，较宽的舵面向外伸，左右保持齐平。竖尾舵的贴翼贴斜尾顶中心。所有舵片均固定。', textEn: 'Fold the tailplane flanges against the tapered stern walls. Keep the two planes level and outward. Glue the rudder flange along the centre of the sloped tail crown.' }
  ]
})

function rovSkid(sign: 1 | -1) {
  const part = profilePrism(sign < 0 ? 'rov-port-skid' : 'rov-starboard-skid',
    sign < 0 ? '左侧滑橇 / Port skid' : '右侧滑橇 / Starboard skid', 4,
    [[-37, 4], [-31, 0], [32, 0], [40, 4.5], [35, 7], [-32, 7]],
    Array<string>(6).fill('subsea_rov_skid'))
  for (const face of part.faces) {
    face.vertices3D = face.vertices3D.map(([x, y, z]) => [x + sign * 28.5, y, z])
    face.slotName = 'subsea_rov_skid'
  }
  return part
}

const frameOuter = [[-32, 7], [34, 7], [33, 25], [22, 43], [-22, 43], [-33, 25]]
const frameInner = [[-26, 13], [27, 13], [26, 24], [18.5, 36.8], [-18.5, 36.8], [-26, 24]]
const frameX = 30.5

function rovFrame(sign: 1 | -1): SchemaPart {
  const x = sign * frameX
  const rim = frameOuter.map(([z, y]): Vertex => [x, y, z])
  const opening = frameInner.map(([z, y]): Vertex => [x, y, z])
  const walls = rim.map((point, index) => {
    const next = (index + 1) % rim.length
    const corners = [point, rim[next], opening[next], opening[index]]
    if (sign === 1) corners.reverse()
    const wall = mappedPanel(`guard-${index}`, 'subsea_rov_frame', corners)
    wall.uvCoords = corners.map(([, y, z]) => [(z + 33) / 67, (y - 7) / 36])
    return wall
  })
  const foot: Vertex[] = [rim[1], rim[0], [sign * 25.5, 7, -32], [sign * 25.5, 7, 34]]
  return {
    id: sign < 0 ? 'rov-frame-left' : 'rov-frame-right',
    name: sign < 0 ? '左开口外框 / Port open cage' : '右开口外框 / Starboard open cage',
    isAccessory: true,
    faces: [...walls, mappedPanel('mount', 'subsea_rov_tab', sign < 0 ? foot : foot.reverse())]
  }
}

function rovBrace(z: number): SchemaPart {
  const a = z - 3.7
  const b = z + 3.7
  const name = z < 0 ? '后框上横带 / Aft upper brace' : '前框上横带 / Forward upper brace'
  return {
    id: z < 0 ? 'rov-top-aft' : 'rov-top-front', name, isAccessory: true,
    faces: [
      mappedPanel('beam', 'subsea_rov_top_beam', [[-frameX, 43, a], [-frameX, 43, b], [frameX, 43, b], [frameX, 43, a]]),
      mappedPanel('left-tab', 'subsea_rov_tab', [[-frameX, 43, b], [-frameX, 43, a], [-frameX, 37.3, a], [-frameX, 37.3, b]]),
      mappedPanel('right-tab', 'subsea_rov_tab', [[frameX, 43, a], [frameX, 43, b], [frameX, 37.3, b], [frameX, 37.3, a]])
    ]
  }
}

const rovPodRings = [
  { z: -28, halfWidth: 14.5, floor: 13, roof: 31, lowerBevel: 3.8, upperBevel: 4 },
  { z: -18, halfWidth: 18, floor: 13, roof: 35, lowerBevel: 4.5, upperBevel: 4.5 },
  { z: 14, halfWidth: 18, floor: 13, roof: 35, lowerBevel: 4.5, upperBevel: 4.5 },
  { z: 27, halfWidth: 15.5, floor: 13, roof: 31.5, lowerBevel: 3.8, upperBevel: 3.8 }
].map(chamferedRing)
const rovPodWalls = loftFaces(rovPodRings, (vertices, side, band) => mappedPanel(
  `wall-${band}-${side}`, side === 0 ? 'subsea_rov_skid' : side === 4 ? 'subsea_rov_pod_roof' : 'subsea_rov_pod_side',
  vertices
))
const rovPod: SchemaPart = {
  id: 'rov-equipment', name: '密封设备舱 / Sealed equipment pod',
  faces: [
    mappedPanel('rear', 'subsea_rov_pod_back', [...rovPodRings[0]].reverse()),
    ...rovPodWalls,
    mappedPanel('front', 'subsea_rov_observation', rovPodRings[rovPodRings.length - 1])
  ],
  unfoldRegions: [
    { id: 'pod', name: '设备舱围壳 / Equipment shell', faces: rovPodWalls.map(face => ({ faceId: face.id })) },
    { id: 'front', name: '观察窗面板 / Observation faceplate', faces: [{ faceId: 'front' }] },
    { id: 'rear', name: '设备舱后板 / Aft plate', faces: [{ faceId: 'rear' }] }
  ]
}

const float = footprintSolid('rov-buoyancy', '浮力顶箱 / Buoyancy pack',
  [[-9, -16], [9, -16], [13, -11], [13, 6], [9, 12], [-9, 12], [-13, 6], [-13, -11]],
  35, 41, 'subsea_rov_buoyancy')
float.faces[0].slotName = 'subsea_rov_tab'
float.faces[1].slotName = 'subsea_rov_buoyancy_top'

function rovLamp(sign: 1 | -1) {
  const x = sign * 11.75
  const part = boxPart(sign < 0 ? 'rov-left-lamp' : 'rov-right-lamp', sign < 0 ? '左灯 / Port lamp' : '右灯 / Starboard lamp',
    x - 3.5, x + 3.5, 22, 27.6, 27, 33, 'subsea_rov_lamp_case')
  part.faces.find(face => face.id === 'wall-2')!.slotName = 'subsea_rov_lamp_glass'
  part.faces.find(face => face.id === 'wall-0')!.slotName = 'subsea_rov_tab'
  return part
}

const rovArm = profilePrism('rov-arm', '折臂 / Fixed manipulator arm', 3.3,
  [[27, 17.2], [42, 14], [51, 8], [56, 8], [56, 15], [51, 15], [44, 22], [27, 23.4]],
  Array<string>(8).fill('subsea_rov_arm_edge'))
for (const face of rovArm.faces) {
  face.vertices3D = face.vertices3D.map(([x, y, z]) => [x + 11.3, y, z])
  if (face.id === 'left' || face.id === 'right') face.slotName = 'subsea_rov_arm_side'
  if (face.id === 'edge-7') face.slotName = 'subsea_rov_tab'
}

const clawY = 13.5
const rovClaw: SchemaPart = {
  id: 'rov-claw', name: '敞口双指钳 / Open two-finger claw', isAccessory: true,
  faces: [
    mappedPanel('jaw', 'subsea_rov_jaw', [
      [8, clawY, 56], [4.7, clawY, 61.8], [4.9, clawY, 68], [7.6, clawY, 68], [7.6, clawY, 63],
      [14.8, clawY, 63], [14.8, clawY, 68], [17.5, clawY, 68], [18, clawY, 61.8], [14.6, clawY, 56]
    ]),
    mappedPanel('mount', 'subsea_rov_tab', [[8, clawY, 56], [14.6, clawY, 56], [14.6, 9, 56], [8, 9, 56]])
  ]
}

const deepSeaRov = model({
  id: 'deep-sea-rov', name: '深海遥控探测器', nameEn: 'Deep-sea observation ROV', difficulty: 'hard',
  recommendedAge: '14+', estimatedTime: '90–125 分钟',
  description: '开口护框、观察窗和两盏实物灯盒，车头带固定折臂和双指钳，双滑橇直接落地。',
  descriptionEn: 'An open protective frame with an observation viewport, two separate lamps, a fixed two-finger manipulator and two resting skids.',
  parts: [
    rovPod, rovSkid(-1), rovSkid(1),
    boxPart('rov-aft-crossbar', '后滑橇横梁 / Aft skid beam', -31.5, 31.5, 7, 13, -30, -22, 'subsea_rov_skid'),
    boxPart('rov-front-crossbar', '前滑橇横梁 / Forward skid beam', -31.5, 31.5, 7, 13, 22, 30, 'subsea_rov_skid'),
    rovFrame(-1), rovFrame(1), rovBrace(-16), rovBrace(16), float, rovLamp(-1), rovLamp(1), rovArm, rovClaw
  ],
  assemblySteps: [
    { text: '先合拢两条滑橇，把前后横梁平贴在滑橇上。两条长平底同时落地，前方留给机械臂。', textEn: 'Close both skids and bridge them with the two lower crossbars. Set both long flat bottoms on the table and leave the front free for the manipulator.' },
    { text: '沿闭合内轮廓剪去两块外框的中间窗口。把下贴翼折入，贴在滑橇外侧上表面，再用两条顶带固定框距。', textEn: 'Cut out the inner window of each frame. Fold its bottom flange inward onto the skid top near the outside edge. Fit both upper braces to hold the frame spacing.' },
    { text: '把设备舱平放在两根底部横梁上，圆形观察窗朝前。浮力顶箱贴舱顶，两盏灯沿前板左右的色框安装。', textEn: 'Rest the equipment pod on its two lower beams with the round viewport forward. Add the buoyancy pack to the pod roof and fit both lights at the marks on the front plate.' },
    { text: '把固定机械臂的宽端贴到观察窗右下方。将双指钳折翼贴到臂尖平面，开口朝前。留出两指之间的空隙。', textEn: 'Attach the broad end of the fixed arm low and to the right of the viewport. Fold the claw tab onto the flat tip, keeping the space between its fingers open.' }
  ]
})

export const SUBSEA_MODELS = [researchSubmarine, deepSeaRov]
