import type { PapercraftModelSchema } from '../../papercraftSchema'
import { boxPart, footprintSolid } from '../transport/physicalParts'
import { circularRings, frontProfile, paintedBox, ringSolid } from './solids'

type Point = [number, number]

export const CLAW_SEAT = { x: -5.5, z: 7.5 }
export const CONTROL_SEATS = { stick: [-12, 36] as Point, button: [13, 36] as Point }
export const CAPSULE_SEATS = [
  { id: 'sage', x: -12, z: -8, radius: 9.5, top: 62 },
  { id: 'stone', x: 12, z: 9, radius: 8, top: 59 }
] as const
export const CLAW_CABINET = {
  width: 78, depth: 60, baseTop: 39, roofBottom: 147, height: 160, postWidth: 5.5,
  stageWidth: 62, stageDepth: 42, stageTop: 44, controlWidth: 58, controlDepth: 12
} as const
export const CLAW_STAGE_FOOTPRINT: Point[] = [[-25, -21], [25, -21], [31, -15], [31, 15], [25, 21], [-25, 21], [-31, 15], [-31, -15]]
export const CLAW_RAIL_MOUNT = { width: 58, rear: 3, front: 12 }

const { width, depth, baseTop, roofBottom, height, postWidth, stageWidth, stageDepth, stageTop: prizeY } = CLAW_CABINET
const halfWidth = width / 2
const halfDepth = depth / 2
const cabinet = frontProfile('claw-cabinet-base', '机柜下箱 / Cabinet base',
  [[-35, 0], [35, 0], [halfWidth, 5], [halfWidth, baseTop], [-halfWidth, baseTop], [-halfWidth, 5]], -halfDepth, halfDepth,
  { front: 'boutique-base-front', back: 'boutique-service',
    walls: ['boutique-frame', 'boutique-base-edge', 'boutique-base-edge', 'boutique-bay-floor', 'boutique-base-edge', 'boutique-base-edge'] })
const bayFloor = cabinet.faces.find(face => face.slotName === 'boutique-bay-floor')!
bayFloor.uvCoords = bayFloor.vertices3D.map(([x, , z]) => [.5 + x / width, .5 - z / depth])

const marquee = frontProfile('claw-marquee', '窄幅顶箱 / Slim top housing',
  [[-halfWidth, roofBottom], [halfWidth, roofBottom], [halfWidth, 154], [36, height], [-36, height], [-halfWidth, 154]], -halfDepth, halfDepth,
  { front: 'boutique-marquee', back: 'boutique-base-edge',
    walls: ['boutique-roof-interior', 'boutique-roof-edge', 'boutique-roof-edge', 'boutique-roof-top', 'boutique-roof-edge', 'boutique-roof-edge'] })
const roofInterior = marquee.faces.find(face => face.slotName === 'boutique-roof-interior')!
roofInterior.uvCoords = roofInterior.vertices3D.map(([x, , z]) => [.5 + x / width, .5 + z / depth])

const postX = halfWidth - postWidth
const postZ = halfDepth - postWidth
const windowPosts = ([-1, 1] as const).flatMap(sign => (['front', 'rear'] as const).map(end => {
  const side = sign === -1 ? 'left' : 'right'
  return boxPart(`claw-${end}-post-${side}`,
    `${sign === -1 ? '左' : '右'}${end === 'front' ? '前' : '后'}立柱 / ${end} ${side} post`,
    sign === -1 ? -halfWidth : postX, sign === -1 ? -postX : halfWidth, baseTop, roofBottom,
    end === 'front' ? postZ : -halfDepth, end === 'front' ? halfDepth : -postZ, 'boutique-frame')
}))
const windowFrame = [
  paintedBox('claw-rear-wall', '浅色舱后板 / Matte rear panel', [-postX, baseTop, -halfDepth], [postX, roofBottom, -postZ], {
    bottom: 'boutique-base-edge', top: 'boutique-base-edge',
    walls: ['boutique-service', 'boutique-base-edge', 'boutique-backdrop', 'boutique-base-edge']
  }),
  ...windowPosts,
  boxPart('claw-window-sill', '展示窗下横梁 / Low window sill', -postX, postX, baseTop, 45, postZ, halfDepth, 'boutique-frame')
]

const controlDeck = footprintSolid('claw-control-deck', '薄型操作台 / Slim control fascia',
  [[-29, 30], [29, 30], [29, 37], [25, 42], [-25, 42], [-29, 37]], 33, baseTop, 'boutique-control-edge')
const controlTop = controlDeck.faces.find(face => face.id === 'top')!
controlTop.slotName = 'boutique-control-top'
controlTop.uvCoords = controlTop.vertices3D.map(([x, , z]) => [.5 + x / CLAW_CABINET.controlWidth, (42 - z) / CLAW_CABINET.controlDepth])

const stage = footprintSolid('claw-prize-stage', '胶囊陈列底台 / Capsule stage',
  CLAW_STAGE_FOOTPRINT, baseTop, prizeY, 'boutique-stage-side')
const stageTop = stage.faces.find(face => face.id === 'top')!
stageTop.slotName = 'boutique-stage-top'
stageTop.uvCoords = stageTop.vertices3D.map(([x, , z]) => [.5 + x / stageWidth, .5 - z / stageDepth])
stage.unfoldRegions = [
  { id: 'top', name: '陈列台面 / Stage top', faces: [{ faceId: 'top' }] },
  { id: 'bottom', name: '底台下盖 / Stage bottom', faces: [{ faceId: 'bottom' }] },
  { id: 'sides', name: '底台围带 / Stage band', faces: stage.faces.filter(f => f.id.startsWith('wall-')).map(f => ({ faceId: f.id })) }
]

const [stickX, stickZ] = CONTROL_SEATS.stick
const controlPieces = [
  controlDeck,
  boxPart('claw-joystick-shaft', '短摇杆轴座 / Short joystick shaft', stickX - 2.65, stickX + 2.65, 39, 44, stickZ - 2.65, stickZ + 2.65, 'boutique-metal'),
  ringSolid('claw-joystick', '摇杆顶帽 / Joystick cap',
    circularRings('upright', CONTROL_SEATS.stick, [[44, 5.8], [49, 5]], 6), {
    start: 'boutique-frame', end: 'boutique-joystick-cap', bands: ['boutique-frame']
  }),
  ringSolid('claw-action-button', '朱红按键 / Vermilion button',
    circularRings('upright', CONTROL_SEATS.button, [[39, 5.3], [44, 5.3]], 6),
    { start: 'boutique-frame', end: 'boutique-button-cap', bands: ['boutique-frame'] })
]

function clawFinger(index: number) {
  const profile: Point[] = [[5.5, 115.5], [9, 111.6], [12, 106], [12, 100.8],
    [9.2, 96.8], [5.25, 99.3], [8.15, 103.3], [5.5, 110]]
  const area = profile.reduce((sum, [x, y], i) => {
    const [u, v] = profile[(i + 1) % profile.length]
    return sum + x * v - y * u
  }, 0)
  const part = frontProfile(`claw-finger-${index + 1}`, `抓爪 ${index + 1} / Finger ${index + 1}`,
    area > 0 ? profile : [...profile].reverse(), -2.7, 2.7,
    { front: 'boutique-finger-face', back: 'boutique-finger-face', walls: Array<string>(profile.length).fill('boutique-metal') })
  part.unfoldRegions = [
    { id: 'front', name: `抓爪 ${index + 1} 正片 / Finger ${index + 1} front`, faces: [{ faceId: 'front' }] },
    { id: 'back', name: `抓爪 ${index + 1} 背片 / Finger ${index + 1} back`, faces: [{ faceId: 'back' }] },
    { id: 'band', name: `抓爪 ${index + 1} 围带 / Finger ${index + 1} band`, faces: part.faces.filter(f => f.id.startsWith('wall-')).map(f => ({ faceId: f.id })) }
  ]
  const angle = Math.PI / 6 + 2 * index * Math.PI / 3
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  for (const face of part.faces) {
    face.vertices3D = face.vertices3D.map(([radius, y, span]) => [
      CLAW_SEAT.x + radius * cos + span * sin, y, CLAW_SEAT.z - radius * sin + span * cos
    ])
  }
  return part
}

const cranePieces = [
  boxPart('claw-rail', '舱顶细横轨 / Slim overhead rail', -CLAW_RAIL_MOUNT.width / 2, CLAW_RAIL_MOUNT.width / 2,
    141.5, roofBottom, CLAW_RAIL_MOUNT.rear, CLAW_RAIL_MOUNT.front, 'boutique-rail'),
  boxPart('claw-trolley', '窄滑座 / Compact carriage', -12.5, 1.5, 135.5, 141.5, 1, 14, 'boutique-carriage'),
  boxPart('claw-hanger', '细悬杆 / Slim hanging link', CLAW_SEAT.x - 2.4, CLAW_SEAT.x + 2.4,
    116, 135.5, CLAW_SEAT.z - 2.4, CLAW_SEAT.z + 2.4, 'boutique-metal'),
  ringSolid('claw-hub', '六角爪座 / Hexagonal claw hub', circularRings('upright', [CLAW_SEAT.x, CLAW_SEAT.z],
    [[110, 5.5 / Math.cos(Math.PI / 6)], [116, 5.5 / Math.cos(Math.PI / 6)]], 6),
    { start: 'boutique-metal', end: 'boutique-metal', bands: ['boutique-carriage'] }),
  ...[0, 1, 2].map(clawFinger)
]

const capsules = CAPSULE_SEATS.map(({ id, x, z, radius, top }) =>
  ringSolid(`claw-capsule-${id}`, `${id === 'sage' ? '灰绿' : '暖灰'}奖品胶囊 / ${id} prize capsule`,
    circularRings('upright', [x, z], [[prizeY, 5.7], [49, radius], [top - 5, radius], [top, 5.7]], 6), {
      start: 'boutique-stage-side', end: `boutique-prize-${id}`,
      bands: [`boutique-prize-${id}`, `boutique-prize-${id}-seam`, `boutique-prize-${id}`]
    }, {
      start: '胶囊底盖 / Capsule base', end: '胶囊顶盖 / Capsule lid',
      bands: ['胶囊下缘 / Lower capsule band', '分色胶囊围带 / Capsule center band', '胶囊上缘 / Upper capsule band']
    }))

export const clawMachine: PapercraftModelSchema = {
  version: '2.0',
  id: 'mini-claw-machine',
  name: '迷你抓物机',
  nameEn: 'Mini claw machine',
  category: 'object',
  difficulty: 'hard',
  recommendedAge: '13+',
  estimatedTime: '105–140 分钟',
  description: '纤细石墨框支起温白机柜，高挑开放式展示窗内有金属色细抓爪和两枚哑光胶囊。',
  descriptionEn: 'A tall warm-white arcade cabinet with a slim graphite frame, a brushed-metal-colored claw and two matte capsules inside its open bay.',
  dimensions: { length: depth + CLAW_CABINET.controlDepth, width, height },
  parts: [cabinet, ...windowFrame, marquee, stage, ...controlPieces, ...cranePieces, ...capsules],
  assemblySteps: [
    { text: '合拢下箱和四根细立柱，按顶面的四角标记竖直粘牢。后舱板夹在后柱间，低横梁贴在两根前柱之间。正面和侧面保持敞开。', textEn: 'Close the base and four slim posts. Glue the posts upright to the corner marks, fit the wall between the rear posts and glue the low sill between the front posts. Leave the front and sides open.' },
    { text: '将薄操作台的后缘整条贴合下箱正面的长框。短摇杆依次贴好轴座和杆帽，朱红按键放在右侧圆标。', textEn: 'Glue the full rear edge of the slim control deck to the long cabinet guide. Fit the short joystick shaft and cap in sequence and put the vermilion button on the right circle.' },
    { text: '折好陈列台围带并封上下盖。把灰绿、暖灰胶囊摆在各自的圆标上，再将陈列台居中粘入机舱。', textEn: 'Wrap the display stage band and add its caps. Fit the sage and stone capsules to their marks, then glue the stage inside the bay.' },
    { text: '沿每根抓爪的围带预压折线，再粘合正背两面。将抓爪直端贴到六角爪座相间的三个侧面，弯尖向下。把爪座、悬杆和滑座依次粘在横轨下方，滑座略偏左。', textEn: 'Score each finger band before fitting its front and back faces. Glue the straight ends to alternate faces of the hexagonal hub with the curved tips down. Attach the hub, hanger and carriage under the rail, slightly left of center.' },
    { text: '将横轨粘在顶箱底面的标记内，把顶箱同时贴牢后板和四根立柱。待胶干透后立放展示。抓爪和控制件为固定纸件。', textEn: 'Fit the rail to the marked underside of the top housing. Glue the housing flush to the rear wall and all four posts, then let the model set upright. The claw and controls are fixed paper parts.' }
  ]
}
