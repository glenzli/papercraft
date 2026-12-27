import { ShapeUtils, Vector2 } from 'three'
import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { panel, type Vertex } from '../transport/paperShapes'
import { boxPart, mappedPanel } from '../transport/physicalParts'
import { paintedBox, ringSolid } from './solids'

export const CRANK_WHALE_ID = 'crank-whale'
export const WHALE_AXLE = { y: 32, z: 23, halfShaft: 3.15, bearingRadius: 5.55 }
const baseTop = 8
const camRadius = 14
const camOffset = 6.5
const camSides = 12
const camAngles = Array.from({ length: camSides }, (_, i) => (i + .5) * 2 * Math.PI / camSides)
const bellyDrop = 3
export const WHALE_WAVE_ART_HEIGHT = 74

function camTop(angle: number) {
  return WHALE_AXLE.y + camOffset * Math.sin(angle)
    + camRadius * Math.max(...camAngles.map(a => Math.sin(a + angle)))
}

export const WHALE_SHOE_Y = camTop(0)
export const WHALE_GUIDE = { bottom: 56, top: 64, bore: 4, stem: 3.15 }

export function crankWhaleLift(angle: number) {
  return camTop(angle) - WHALE_SHOE_Y
}

export function crankWhaleMotionPart(id: string): 'rotor' | 'follower' | undefined {
  if (id.startsWith('whale-rotor-')) return 'rotor'
  if (id.startsWith('whale-follower-')) return 'follower'
}

type WaveProfile = { id: string; x: number; ridge: [number, number][]; foot: number; bearing?: boolean }
export const WHALE_WAVES: WaveProfile[] = [
  { id: 'back', x: -30, foot: -37, bearing: true, ridge: [
    [-75,16],[-68,19],[-57,27],[-49,39],[-40,47],[-31,48],[-24,45],
    [-20,39],[-23,35],[-27,36],[-24,32],[-15,31],[-6,34],[5,40],
    [16,46],[28,46],[37,39],[48,27],[62,22],[75,20],
  ] },
  { id: 'middle', x: 29, foot: 20, bearing: true, ridge: [
    [-75,23],[-65,33],[-56,53],[-47,67],[-37,72],[-28,68],[-22,59],
    [-25,51],[-32,53],[-27,47],[-17,48],[-8,53],[3,58],[14,65],
    [23,75],[32,77],[41,69],[48,58],[60,40],[75,28],
  ] },
  { id: 'front', x: 40, foot: 34, ridge: [
    [-75,14],[-60,16],[-48,19],[-40,24],[-32,25],[-23,21],[-17,17],
    [-5,16],[8,19],[20,22],[28,21],[39,17],[50,15],[64,16],[75,19],
  ] },
]

function shaftRing(x: number, radius: number, offset = 0): Vertex[] {
  return camAngles.map(angle => [
    x, WHALE_AXLE.y + radius * Math.sin(angle), WHALE_AXLE.z + offset - radius * Math.cos(angle),
  ])
}

function axleSquare(x: number): Vertex[] {
  const { y, z, halfShaft: half } = WHALE_AXLE
  return [[x,y-half,z-half], [x,y+half,z-half], [x,y+half,z+half], [x,y-half,z+half]]
}

function perforatedPanel(
  id: string, slot: string, outer: Vertex[], hole: Vertex[], uv: (vertex: Vertex) => [number, number], flip = false,
) {
  const vertices = [...outer, ...hole]
  const face = panel(id, slot, vertices, vertices.map(uv))
  const profile = (ring: Vertex[]) => ring.map(([,y,z]) => new Vector2(z,y))
  face.indices = ShapeUtils.triangulateShape(profile(outer), hole.length ? [profile(hole)] : [])
    .flatMap(([a,b,c]) => flip ? [a,b,c] : [a,c,b])
  return face
}

function waveSheet({ id, x, foot, bearing, ridge }: WaveProfile): SchemaPart {
  const slot = 'whale-wave-' + id
  const left = ridge[0][0], right = ridge[ridge.length - 1][0]
  const contour: [number, number][] = [[right, baseTop], [left, baseTop], ...ridge]
  const outline = contour.map(([z, y]): Vertex => [x, y, z])
  const bore = bearing ? shaftRing(x, WHALE_AXLE.bearingRadius) : []
  const wall = perforatedPanel('wave', slot, outline, bore, ([, y, z]) => [(z + 75) / 150, (y - baseTop) / WHALE_WAVE_ART_HEIGHT])
  const flange = mappedPanel('foot', 'whale-mount', [
    [x,baseTop,left], [x,baseTop,right], [foot,baseTop,right], [foot,baseTop,left],
  ])
  return { id: slot, name: '浪片 / Wave · ' + id.toUpperCase(), faces: [wall, flange], isAccessory: true }
}

function cheek(id: string, x: number, radius: number, offset: number, slot: string, flip = false) {
  const ring = shaftRing(x, radius, offset)
  return perforatedPanel(id, slot, ring, axleSquare(x), ([,y,z]) => [
    (z-WHALE_AXLE.z-offset+radius)/(2*radius), (y-WHALE_AXLE.y+radius)/(2*radius),
  ], flip)
}

const shaft = ringSolid('whale-rotor-shaft', 'Q1 纸轴 / Spindle', [
  axleSquare(-34), axleSquare(44),
], { start: 'whale-brass', end: 'whale-brass', bands: ['whale-brass'] })
const cam = ringSolid('whale-rotor-cam', 'Q2 偏心轮 / Eccentric cam', [
  shaftRing(-7, camRadius, -camOffset), shaftRing(7, camRadius, -camOffset),
], { start: 'whale-cam', end: 'whale-cam', bands: ['whale-cam'] }, {
  start: 'Q2 带方孔轮片 / Cam cheek', end: 'Q2 带方孔轮片 / Cam cheek', bands: ['Q2 轮缘围带 / Cam tread'],
})
cam.faces = [
  cheek('start', -7, camRadius, -camOffset, 'whale-cam-face', true),
  cheek('end', 7, camRadius, -camOffset, 'whale-cam-face'),
  ...cam.faces.filter(face => face.id.startsWith('band-')),
]
const collar: SchemaPart = {
  id: 'whale-rotor-collar', name: 'Q3 后止动片 / Rear collar',
  faces: [cheek('ring', -31, 8, 0, 'whale-brass', true)], isAccessory: true,
}
const frontCollar: SchemaPart = {
  id: 'whale-rotor-front-collar', name: 'Q4 前止动片 / Front collar',
  faces: [cheek('ring', 30, 8, 0, 'whale-brass')], isAccessory: true,
}

const crankArm = boxPart('whale-rotor-arm', 'Q5 摇臂 / Crank arm', 44, 48,
  WHALE_AXLE.y - 5, WHALE_AXLE.y + 5, WHALE_AXLE.z - 5, WHALE_AXLE.z + 21, 'whale-brass')
const crankGrip = boxPart('whale-rotor-grip', 'Q6 柄头 / Grip', 48, 57,
  WHALE_AXLE.y - 3.6, WHALE_AXLE.y + 3.6, WHALE_AXLE.z + 12.4, WHALE_AXLE.z + 19.6, 'whale-grip')

const shoe: SchemaPart = {
  id: 'whale-follower-shoe', name: 'S1 托板 / Cam follower', isAccessory: true,
  faces: [mappedPanel('plate', 'whale-mount', [
    [-6.5,WHALE_SHOE_Y,34], [6.5,WHALE_SHOE_Y,34], [6.5,WHALE_SHOE_Y,12], [-6.5,WHALE_SHOE_Y,12],
  ])],
}
const stem = boxPart('whale-follower-stem', 'S2 滑杆 / Sliding post', -WHALE_GUIDE.stem, WHALE_GUIDE.stem,
  WHALE_SHOE_Y, 76 - bellyDrop, WHALE_AXLE.z - WHALE_GUIDE.stem, WHALE_AXLE.z + WHALE_GUIDE.stem, 'whale-mount')

function guideRing(y: number, halfSide: number): Vertex[] {
  const z = WHALE_AXLE.z
  return [[-halfSide,y,z+halfSide], [halfSide,y,z+halfSide], [halfSide,y,z-halfSide], [-halfSide,y,z-halfSide]]
}

const guideFoot = boxPart('whale-guide-foot', 'G1 导架立柱 / Guide upright', -21, -13, baseTop, WHALE_GUIDE.bottom, 35, 43, 'whale-mount')
const guideArm = boxPart('whale-guide-arm', 'G2 导架横梁 / Guide arm', -21, -WHALE_GUIDE.bore, WHALE_GUIDE.bottom, 61, 17, 43, 'whale-mount')
const guide = ringSolid('whale-guide', 'G3 滑杆导套 / Slide guide', [
  guideRing(WHALE_GUIDE.bottom, WHALE_GUIDE.bore), guideRing(WHALE_GUIDE.top, WHALE_GUIDE.bore),
], { start: 'whale-mount', end: 'whale-mount', bands: ['whale-mount'] })
guide.faces = guide.faces.filter(face => face.id.startsWith('band-'))

const bodyBack = -57
const bodyFront = 58
const bodySections = [
  [bodyBack, 81, 8.3], [-46, 82, 8.8], [-31, 86, 10.5], [-16, 89.5, 15.7],
  [10, 76 + 19.5 * .74 * Math.cos(Math.PI / 8), 19.5],
  [34, 76 + 17.5 * .74 * Math.cos(Math.PI / 8), 17.5], [49, 86, 12.5], [bodyFront, 84, 9],
]
const bodyRings = bodySections.map(([z, midY, radius]) => Array.from({ length: 8 }, (_, i): Vertex => {
  const angle = (i + .5) * Math.PI / 4
  return [radius * Math.cos(angle), midY + radius * .74 * Math.sin(angle), z]
}))
const body = ringSolid('whale-follower-body', 'W1 鲸身 / Whale body', bodyRings,
  { start: 'whale-body', end: 'whale-body', bands: bodyRings.slice(1).map(() => 'whale-body') })
for (const face of body.faces) {
  const dorsal = face.id.endsWith('-1'), belly = face.id.endsWith('-5')
  const cap = face.id === 'start' || face.id === 'end'
  if (dorsal || belly) face.slotName = dorsal ? 'whale-back' : 'whale-belly'
  else if (face.id.endsWith('-3') || face.id.endsWith('-7')) face.slotName = 'whale-cheek'
  face.uvCoords = face.vertices3D.map(([x, y, z]) => [
    cap ? (x + 19.5) / 39 : 1 - (z - bodyBack) / (bodyFront - bodyBack),
    dorsal || belly ? (x + 19.5) / 39 : (y - 68) / 38,
  ])
}
body.unfoldRegions = [
  { id: 'back', name: '鲸尾端面 / Tail end', faces: [{ faceId: 'start' }] },
  { id: 'front', name: '鲸头端面 / Nose end', faces: [{ faceId: 'end' }] },
  ...Array.from({ length: 8 }, (_, i) => ({
    id: 'skin-' + i, name: 'W1 鲸身纵片 / Body gore ' + (i + 1),
    faces: body.faces.filter(face => face.id.startsWith('band-') && face.id.endsWith('-' + i)).map(face => ({ faceId: face.id })),
  })),
]

function flipper(sign: -1 | 1): SchemaPart {
  const id = sign < 0 ? 'left' : 'right'
  const side = sign < 0 ? [3, 4] : [0, 7]
  const root = (t: number): Vertex => ([0, 1, 2] as const).map(axis => {
    const low = (bodyRings[4][side[0]][axis] + bodyRings[4][side[1]][axis]) / 2
    const high = (bodyRings[5][side[0]][axis] + bodyRings[5][side[1]][axis]) / 2
    return low + (high - low) * t
  }) as Vertex
  const rear = root(.12), front = root(.65)
  const wing = (u: number, span: number): Vertex => [
    rear[0] + (front[0] - rear[0]) * u + sign * span * 17,
    rear[1] + (front[1] - rear[1]) * u - span * 11,
    rear[2] + (front[2] - rear[2]) * u - span * 23,
  ]
  const profile: [number, number][] = [[0,0], [1,0], [1.1,.42], [.78,.80], [.53,1], [.25,.97], [.12,.65], [.09,.25]]
  if (sign < 0) profile.reverse()
  const blade = panel('blade', 'whale-flipper', profile.map(([u, span]) => wing(u, span)), profile.map(([u, span]) => [u / 1.12, 1 - span]))
  const mount = mappedPanel('root', 'whale-mount', [
    rear, [rear[0],rear[1]-4,rear[2]], [front[0],front[1]-4,front[2]], front,
  ])
  return { id: 'whale-follower-flipper-' + id, name: 'W2 胸鳍 / Flipper · ' + id.toUpperCase(), faces: [blade, mount], isAccessory: true }
}

const tailOutline: [number, number][] = [[0,-57],[3,-57],[9,-61],[18,-63],[27,-67],[31,-72],[30,-76],[26,-78],[18,-77],[8,-72],[0,-69]]
const tailFaces = ([-1, 1] as const).flatMap(sign => {
  const id = sign < 0 ? 'port' : 'starboard'
  const outline = tailOutline.map(([x, z]): Vertex => [sign*x, 80.5 + .13*x + .14*(-57-z), z])
  const uvs = tailOutline.map(([x, z]): [number, number] => [x / 31, (z + 78) / 21])
  const wing = panel(id, 'whale-tail', sign < 0 ? [...outline].reverse() : outline, sign < 0 ? uvs.reverse() : uvs)
  const foot = mappedPanel('tail-foot', 'whale-mount', [outline[0], outline[1], [3,84,-57], [0,84,-57]])
  return sign < 0 ? [wing] : [wing, foot]
})
const tail: SchemaPart = { id: 'whale-follower-tail', name: 'W3 折脊尾鳍 / Folded flukes', faces: tailFaces, isAccessory: true }
const whale = [body, flipper(-1), flipper(1), tail]
for (const part of whale) for (const face of part.faces) {
  face.vertices3D = face.vertices3D.map(([x,y,z]) => [x,y-bellyDrop,z])
}

const base = paintedBox('whale-base', 'B 底座 / Base', [-44,0,-75], [44,baseTop,75], {
  bottom: 'whale-plinth', top: 'whale-deck', walls: ['whale-plinth','whale-plinth','whale-plinth','whale-plinth'],
})
const deckFace = base.faces.find(face => face.id === 'top')!
deckFace.uvCoords = deckFace.vertices3D.map(([x, , z]) => [(x + 44) / 88, (75 - z) / 150])
const parts = [
  base, ...WHALE_WAVES.map(waveSheet), guideFoot, guideArm, guide,
  shaft, cam, collar, frontCollar, crankArm, crankGrip, shoe, stem, ...whale,
]
const vertices = parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
const span = (axis: 0 | 1 | 2) => Math.max(...vertices.map(p => p[axis])) - Math.min(...vertices.map(p => p[axis]))

export const crankWhale: PapercraftModelSchema = {
  version: '2.0', id: CRANK_WHALE_ID, name: '手摇跃鲸', nameEn: 'Crank whale',
  category: 'object', difficulty: 'hard', recommendedAge: '14+', estimatedTime: '120–150 分钟',
  description: '转动外侧纸摇柄，偏心轮托动滑杆，让长鳍鲸在三层纸浪之间起伏。',
  descriptionEn: 'Turn the paper crank and its eccentric cam lifts a long-flippered whale between three layers of paper waves.',
  dimensions: { length: span(2), width: span(0), height: span(1) }, parts,
  assemblySteps: [
    { text: '围合底座 B，剪出前后两片高浪上的圆轴孔。沿底座定位线贴三片浪的胶脚，三片印刷面朝同一方向，两个轴孔对正。',
      textEn: 'Close base B and cut the round axle openings in the two taller waves. Glue the three wave feet to their guides, facing the printed sides the same way and lining up both holes.' },
    { text: '折好方纸轴 Q1，将 Q2 的两张带方孔轮片贴到轮缘围带两侧。让纸轴依次穿过第一片高浪、偏心轮和另一片高浪。将轮粘在纸轴中部，浪片轴孔中保持无胶。',
      textEn: 'Fold square spindle Q1 and glue both perforated Q2 cheeks to the cam tread. Feed the spindle through the first wave, the cam and the second wave. Glue the cam at the spindle center and keep the bearings clear of glue.' },
    { text: '从轴的两个外端分别套入 Q3、Q4 止动环，和浪片留约 1 mm 缝再粘到轴上。将 Q5 摇臂与 Q6 柄头粘在前端，等胶干后试转一圈。',
      textEn: 'Slide outer collars Q3 and Q4 onto the spindle ends. Glue them to the spindle with about 1 mm of clearance at each wave. Add arm Q5 and grip Q6 to the front end, let dry and turn once.' },
    { text: '将 G1 贴在底座的小方框上，将 G2 贴在立柱顶部。G3 导套贴到横梁端部，方孔上下贯通，位于偏心轮正上方。S1 托板从侧面放在轮上，S2 滑杆从上方插入导套，再粘牢托板。',
      textEn: 'Glue G1 to the small base guide and G2 to the top of the upright. Fit guide G3 at the arm end with its square bore vertical and directly above the cam. Set shoe S1 on the cam from the side, insert post S2 from above and glue it to the shoe.' },
    { text: '按接缝编号围合鲸身 W1，胸鳍 W2 的胶脚贴左右下颊，尾鳍 W3 两半沿中线略折后贴在尾端盖。将鲸腹中央贴在滑杆顶端，保持胶舌和导套内壁的滑动间隙。',
      textEn: 'Close body W1 by matching seam numbers. Glue the W2 flipper tabs under the cheeks and the lightly folded W3 flukes to the tail cap. Glue the belly to the post top and leave clearance inside the slide guide.' },
  ],
}
