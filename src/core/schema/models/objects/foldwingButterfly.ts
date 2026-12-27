import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import type { Vertex } from '../transport/paperShapes'
import { boxPart, footprintSolid, mappedPanel } from '../transport/physicalParts'
import { cutPanel, paperDimensions, type CutPoint } from './paperDecorParts'
import { ringSolid } from './solids'

export const FOLDWING_BUTTERFLY_ID = 'foldwing-butterfly'
export const BUTTERFLY_HINGE = { x: 5, y: 52 }
export const BUTTERFLY_SLIDER_SIDE = 3.1
export const BUTTERFLY_LINK_LENGTH = 36.5
export const BUTTERFLY_LINK_Z = 5.5
export const BUTTERFLY_GUIDE = { bottom: 20.5, top: 24.5, halfWidth: 4.25, rear: -.6, front: 11.7 }
const wingLinkDistance = 25
export const BUTTERFLY_ANGLE = { min: 8, max: 62, rest: 20 }
export type WingSide = -1 | 1

function wingHingePoint(side: WingSide, u: number, z: number, angle: number): Vertex {
  return [side * (BUTTERFLY_HINGE.x + u*Math.cos(angle)), BUTTERFLY_HINGE.y + u*Math.sin(angle), z]
}

export function butterflyPose(degrees: number, side: WingSide) {
  const angle = degrees * Math.PI/180
  const wingJoint = wingHingePoint(side, wingLinkDistance, BUTTERFLY_LINK_Z, angle)
  const sliderX = side*BUTTERFLY_SLIDER_SIDE
  const dx = wingJoint[0]-sliderX
  const sliderY = wingJoint[1] - Math.sqrt(BUTTERFLY_LINK_LENGTH**2-dx**2)
  const sliderJoint: Vertex = [sliderX, sliderY, BUTTERFLY_LINK_Z]
  return { angle, wingJoint, sliderJoint }
}

const reference = butterflyPose(BUTTERFLY_ANGLE.rest, 1)
const refAngle = reference.angle
const sliderY = reference.sliderJoint[1]

const wingRoot: CutPoint[] = [[0,-15],[12,-25],[26,-40],[40,-45],[45,-42],[45,34],[32,27],[17,17],[0,14]]
const wingTip: CutPoint[] = [
  [45,-42],[52,-38],[57,-30],[57,-22],[52,-14],[59,-9],[65,0],
  [70,12],[73,24],[74,35],[70,41],[65,42],[57,40],[45,34],
]
export const BUTTERFLY_ROOT_WINDOWS: CutPoint[][] = [
  [[14,-18],[22,-27],[32,-34],[39,-33],[38,-26],[30,-20],[22,-14]],
  [[12,-7],[23,-11],[31,-14],[40,-12],[39,-5],[31,0],[22,0],[14,-2]],
  [[15,10],[25,11],[34,13],[40,18],[39,26],[31,23],[22,16]],
]
export const BUTTERFLY_TIP_WINDOWS: CutPoint[][] = [
  [[50,22],[56,24],[63,29],[69,35],[65,38],[56,34],[50,30]],
  [[50,4],[57,4],[64,10],[65,16],[61,20],[54,16],[50,11]],
  [[48,-34],[52,-30],[53,-24],[50,-18],[48,-22]],
]

function wing(side: WingSide): SchemaPart {
  const name = side === 1 ? 'R' : 'L'
  const slot = 'butterfly-wing'
  const uv = ([u,z]: CutPoint): CutPoint => [1-u/74, (z+45)/87]
  const outerAngle = refAngle + 8*Math.PI/180
  const tip = ([u,z]: CutPoint): Vertex => [
    side * (BUTTERFLY_HINGE.x + 45*Math.cos(refAngle) + (u-45)*Math.cos(outerAngle)),
    BUTTERFLY_HINGE.y + 45*Math.sin(refAngle) + (u-45)*Math.sin(outerAngle), z,
  ]
  const fixed = mappedPanel('fixed-tab', 'butterfly-glue', [
    [side*5,52,-15], [side*5,52,14], [side*1.2,52,14], [side*1.2,52,-15],
  ])
  return {
    id: 'butterfly-wing-' + name, name: 'W' + name + ' 镂空折翼 / Cutwork wing', isAccessory: true,
    faces: [
      cutPanel('inner-wing', slot, wingRoot, BUTTERFLY_ROOT_WINDOWS, ([u,z]) => wingHingePoint(side,u,z,refAngle), uv, side === 1),
      cutPanel('outer-wing', slot, wingTip, BUTTERFLY_TIP_WINDOWS, tip, uv, side === 1),
      fixed,
    ],
  }
}

function link(side: WingSide): SchemaPart {
  const name = side === 1 ? 'R' : 'L'
  const { sliderJoint } = butterflyPose(BUTTERFLY_ANGLE.rest, side)
  const z0 = BUTTERFLY_LINK_Z-2.6, z1 = BUTTERFLY_LINK_Z+2.6
  const w0 = wingHingePoint(side,wingLinkDistance,z0,refAngle)
  const w1 = wingHingePoint(side,wingLinkDistance,z1,refAngle)
  const slider: [Vertex,Vertex] = [
    [sliderJoint[0],sliderJoint[1],z0], [sliderJoint[0],sliderJoint[1],z1],
  ]
  const wingFoot = (z: number) => wingHingePoint(side,wingLinkDistance+5,z,refAngle)
  return {
    id: 'butterfly-link-' + name, name: 'J' + name + ' 折铰连杆 / Fold-hinge link', isAccessory: true,
    faces: [
      mappedPanel('link', 'butterfly-link', [w0,w1,slider[1],slider[0]]),
      mappedPanel('wing-tab', 'butterfly-glue', [w1,w0,wingFoot(z0),wingFoot(z1)]),
      mappedPanel('slider-tab', 'butterfly-glue', [
        slider[0],slider[1],[sliderJoint[0],sliderJoint[1]-4.2,z1],[sliderJoint[0],sliderJoint[1]-4.2,z0],
      ]),
    ],
  }
}

const base = footprintSolid('butterfly-base', 'A 折边底座 / Beveled base', [
  [-39,-25],[-31,-34],[31,-34],[39,-25],[39,25],[31,34],[-31,34],[-39,25],
], 0, 8, 'butterfly-base-edge')
const deck = base.faces.find(face => face.id === 'top')!
deck.slotName = 'butterfly-deck'
deck.uvCoords = deck.vertices3D.map(([x, , z]) => [(x+39)/78,(z+34)/68])

const stand = boxPart('butterfly-stand', 'B 展台立柱 / Upright', -4.6,4.6,8,46,-18,-9,'butterfly-stand')
const saddle = boxPart('butterfly-saddle', 'C 翼根托座 / Wing saddle', -5,5,46,52,-20,22,'butterfly-stand')
const guideArm = boxPart('butterfly-guide-arm', 'D1 导架托臂 / Guide arm', -4.6,4.6,
  BUTTERFLY_GUIDE.bottom,BUTTERFLY_GUIDE.top,-9,BUTTERFLY_GUIDE.rear,'butterfly-stand')

function guideRing(y: number): Vertex[] {
  const { halfWidth: x, rear, front } = BUTTERFLY_GUIDE
  return [[-x,y,front],[x,y,front],[x,y,rear],[-x,y,rear]]
}
const guide = ringSolid('butterfly-guide', 'D2 方形通套 / Open paper guide', [
  guideRing(BUTTERFLY_GUIDE.bottom), guideRing(BUTTERFLY_GUIDE.top),
], { start: 'butterfly-stand', end: 'butterfly-stand', bands: ['butterfly-stand'] })
guide.faces = guide.faces.filter(face => face.id.startsWith('band-'))
guide.isAccessory = true

const driver = boxPart('butterfly-slider', 'E1 滑杆 / Sliding post',
  -BUTTERFLY_SLIDER_SIDE,BUTTERFLY_SLIDER_SIDE,sliderY-18,sliderY+3,.5,10.3,'butterfly-link')
const grip = boxPart('butterfly-grip', 'E2 拉杆柄 / Pull grip',
  -3.1,3.1,sliderY-1.9,sliderY+2.4,10.3,28,'butterfly-brass')
const gripTip = boxPart('butterfly-grip-tip', 'E3 宽柄头 / Grip end',
  -8,8,sliderY-2.7,sliderY+3.2,28,34,'butterfly-brass')

const body = footprintSolid('butterfly-body', 'F 蝶身 / Body', [
  [-3,-29],[-4.7,-17],[-4.7,9],[-4.2,21],[0,25],[4.2,21],[4.7,9],[4.7,-17],[3,-29],
], 52, 58.5, 'butterfly-body')

const feelers: CutPoint[] = [
  [-3,18],[3,18],[4,24],[8,30],[13,34],[14,36],[12,37],[7,34],[2,28],
  [0,24],[-2,28],[-7,34],[-12,37],[-14,36],[-13,34],[-8,30],[-4,24],
]
const antennae: SchemaPart = {
  id: 'butterfly-antennae', name: 'G 双触角 / Paired antennae', isAccessory: true,
  faces: [
    cutPanel('feelers','butterfly-feelers', feelers, [],
      ([x,z]) => [x,58.5+(z-18)*.24,z], ([x,z]) => [(x+14)/28,(z-18)/19], true),
    mappedPanel('antenna-tab','butterfly-glue', [[-3,58.5,18],[3,58.5,18],[3,58.5,14],[-3,58.5,14]]),
  ],
}

const parts = [
  base, stand, saddle, guideArm, guide, body, antennae, driver, grip, gripTip,
  wing(-1), wing(1), link(-1), link(1),
]
export const foldwingButterfly: PapercraftModelSchema = {
  version: '2.0', id: FOLDWING_BUTTERFLY_ID, name: '拉杆展翼蝶', nameEn: 'Pull-tab cutwork butterfly',
  category: 'object', difficulty: 'hard', recommendedAge: '14+', estimatedTime: '90–120 分钟',
  description: '十二处剪空翼窗、上折的翼尖与一对纸连杆。推拉柄头，两片蝶翼一起开合。',
  descriptionEn: 'Twelve cut-through wing windows, raised tips and two paper links. Slide the handle to lift or lower both wings together.',
  dimensions: paperDimensions(parts), parts,
  assemblySteps: [
    { text: '围合 A 底座和 B 立柱，沿底座窄框粘 B，再将 C 托座贴在柱顶。D1 托臂接立柱前面，D2 通套粘在臂端，保持方孔上下贯通。',
      textEn: 'Close base A and upright B. Set B on the narrow deck guide and glue saddle C on top. Add arm D1 to the front of the upright and D2 to the arm end with its bore vertical.' },
    { text: '把 E1 折成方滑杆，从导套上方试插。E2 和 E3 依次粘在滑杆前端，柄头可伸到台外一侧。导套内壁保留间隙。',
      textEn: 'Fold E1 into a square post and dry-fit it from above. Attach E2 and E3 in that order, toward the front. Keep the guide bore clear.' },
    { text: '先裁开 WL、WR 的十二个内窗，再裁外缘。轻折翼尖和翼根，把浅色固定胶脚贴平在 C 顶面。两翼先保持约 20° 张角，翼根长折线保持灵活。',
      textEn: 'Cut the twelve interior windows in WL and WR before the outlines. Score the tips and roots. Glue the pale root feet flat on C and hold the wings slightly raised, about 20°. Keep the long root hinges free.' },
    { text: '定位两根连杆。JL、JR 的翼端折线各距翼根长折线 25 mm，折线中点比翼根前端向后 8.5 mm。滑杆端折线离滑杆顶边 3 mm，居于同侧窄面中央。',
      textEn: 'Locate the two links. The wing-end crease of JL or JR is 25 mm out from the wing root. Center it 8.5 mm back from the front of the root crease. Center the post-end crease on the matching post side, 3 mm below its top.' },
    { text: '只在 JL、JR 两端的浅色脚涂胶，左右镜像贴到同侧翼底及滑杆侧面。四道短折线保持灵活。胶干后，沿导套缓慢试推拉约 10 mm。',
      textEn: 'Apply glue to the pale feet of JL and JR. Mirror the links between the wing undersides and post sides and keep all four short creases free. After drying, slowly try about 10 mm of travel.' },
    { text: '最后贴 F 蝶身和 G 触角。将 G 窄脚压平贴在头顶，避免胶水进入两根翼根折线。',
      textEn: 'Finish with body F and antennae G. Glue the small antenna foot to the head and keep glue away from the two wing roots.' },
  ],
}
