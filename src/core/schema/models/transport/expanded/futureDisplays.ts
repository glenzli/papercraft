import type { PapercraftModelSchema } from '../../../papercraftSchema'
import { circularRings, frontProfile, ringSolid } from '../../objects/solids'
import { boxPart, footprintSolid } from '../physicalParts'
import type { Vertex } from '../paperShapes'

type Point = [number, number]

function lowShell(id: string, name: string, outline: Point[], base: number, roof: number, topSlot: string) {
  const part = footprintSolid(id, name, outline, base, roof, 'manta-edge')
  const [bottom, top] = part.faces
  bottom.slotName = 'manta-belly'
  top.slotName = topSlot
  const minX = Math.min(...outline.map(([x]) => x))
  const maxX = Math.max(...outline.map(([x]) => x))
  const minZ = Math.min(...outline.map(([, z]) => z))
  const maxZ = Math.max(...outline.map(([, z]) => z))
  top.uvCoords = top.vertices3D.map(([x, , z]) => [(x - minX) / (maxX - minX), (maxZ - z) / (maxZ - minZ)])
  return part
}

const mantaCenter: Point[] = [
  [-20, -66], [-8, -58], [0, -67], [8, -58], [20, -66],
  [20, 52], [11, 68], [0, 76], [-11, 68], [-20, 52]
]
const mantaRight: Point[] = [
  [20, 52], [51, 23], [89, -16], [94, -27], [78, -49],
  [69, -35], [50, -60], [41, -45], [20, -66]
]

const wingSlope = (x: number) => -4 * ((Math.abs(x) - 20) / 74)

function slopedWing(side: 'left' | 'right') {
  const sign = side === 'left' ? -1 : 1
  const outline = mantaRight.map(([x, z]): Point => [sign * x, z])
  const part = lowShell(`manta-${side}`, side === 'left' ? '左飞翼 / Left flying wing' : '右飞翼 / Right flying wing',
    outline, 5, 12, `manta-contoured-wing-${side}`)
  for (const face of part.faces) {
    face.vertices3D = face.vertices3D.map(([x, y, z]) => [x, y + wingSlope(x), z])
  }
  return part
}

function spineRing(z: number, w: number, roof: number): Vertex[] {
  return [[-w, 12, z], [w, 12, z], [w, 18, z], [w - 4, roof, z], [-w + 4, roof, z], [-w, 18, z]]
}

const dorsalShell = ringSolid('manta-dorsal-shell', '分段隆起机背 / Raised dorsal shell', [
  spineRing(-49, 8, 22), spineRing(-24, 15, 25), spineRing(38, 15, 25), spineRing(63, 8, 22)
], {
  start: 'manta-spine-end', end: 'manta-spine-end', bands: ['manta-spine', 'manta-spine', 'manta-spine']
}, {
  start: '机背后盖 / Spine aft cap', end: '机背前盖 / Spine front cap',
  bands: ['后机背斜面 / Aft spine', '中央机背 / Center spine', '前机背斜面 / Forward spine']
})
const dorsalRoof = dorsalShell.faces.find(face => face.id === 'band-1-3')!
dorsalRoof.slotName = 'manta-spine-deck'
dorsalRoof.uvCoords = dorsalRoof.vertices3D.map(([x, , z]) => [.5 + x / 22, (38 - z) / 62])

function cockpitRing(z: number, w: number, roof: number): Vertex[] {
  return [[-w, 25, z], [w, 25, z], [w - 2, roof, z], [-w + 2, roof, z]]
}

const mantaCanopy = ringSolid('manta-canopy', '分层楔形座舱 / Layered wedge canopy', [
  cockpitRing(-14, 8, 31), cockpitRing(-5, 10, 37), cockpitRing(21, 10, 37), cockpitRing(33, 7, 32)
], {
  start: 'manta-canopy-frame', end: 'manta-glass', bands: ['manta-canopy-frame', 'manta-glass', 'manta-canopy-pane']
})

function shoulderFairing(side: 'left' | 'right') {
  const cx = side === 'left' ? -34 : 34
  const contour = (rise: number, w: number, d: number, clip: number): Vertex[] => {
    const points: Point[] = [[-w + clip, -d], [w - clip, -d], [w, -d + clip], [w, d - clip],
      [w - clip, d], [-w + clip, d], [-w, d - clip], [-w, -d + clip]]
    return points.map(([u, v]) => {
      const x = cx + u
      return [x, 12 + wingSlope(x) + rise, -16 - v]
    })
  }
  const part = ringSolid(`manta-shoulder-${side}`, side === 'left' ? '左凹入式肩罩 / Left recessed fairing' : '右凹入式肩罩 / Right recessed fairing', [
    contour(0, 11.5, 22, 5),
    contour(11, 11, 21, 4.75),
    contour(11, 6.2, 15, 3.5),
    contour(5, 6.2, 15, 3.5)
  ], {
    start: 'manta-edge', end: 'manta-shoulder-insert',
    bands: ['manta-shoulder-shell', 'manta-shoulder-rim', 'manta-shoulder-well']
  }, {
    start: '肩罩底盖 / Fairing mount cap', end: '凹面饰板 / Recessed insert',
    bands: ['肩罩外壁 / Fairing wall', '肩罩口边 / Fairing rim', '凹面围壁 / Recess wall']
  })
  // Two open rim pieces provide direct scissor access to the inner contour.
  part.unfoldRegions = part.unfoldRegions?.flatMap(region => region.id === 'band-1' ? [
    { id: 'rim-a', name: '肩罩口边 A / Fairing rim A', faces: region.faces.slice(0, 4) },
    { id: 'rim-b', name: '肩罩口边 B / Fairing rim B', faces: region.faces.slice(4) }
  ] : [region])
  return part
}

const manta: PapercraftModelSchema = {
  version: '2.0',
  id: 'night-manta-flying-wing',
  name: '夜鳐飞翼展示机',
  nameEn: 'Night Manta flying-wing display',
  category: 'aircraft',
  difficulty: 'hard',
  recommendedAge: '13+',
  estimatedTime: '90–120 分钟',
  description: '宽飞翼与深锯齿后缘，配分段隆起的机背、楔形座舱和双凹面肩罩。',
  descriptionEn: 'Broad flying wing with a deep serrated edge, a raised sectional spine, a wedge canopy and twin recessed fairings.',
  dimensions: { length: 143, width: 188, height: 37 },
  parts: [
    lowShell('manta-center', '飞翼中体 / Center shell', mantaCenter, 0, 12, 'manta-center-deck'),
    slopedWing('left'), slopedWing('right'),
    dorsalShell, mantaCanopy, shoulderFairing('left'), shoulderFairing('right')
  ],
  assemblySteps: [
    { text: '预压长折线，分别合上中体和左右机翼。锯齿后缘的折片按同号接缝逐段粘合。', textEn: 'Pre-score the long folds and close the center shell and each wing. Glue the serrated trailing segments in order by seam number.' },
    { text: '将左右长直翼根粘到中体侧壁，安装边齐平，翼尖向外渐低，深锯齿朝后。围合隆起机背并居中贴到中体顶面，再把楔形座舱贴在机背中央定位线内。', textEn: 'Glue the two straight wing roots flush to the center walls. Let the tips taper downward and point the serrations aft. Close the raised spine, center it on the deck and fit the canopy to its guide.' },
    { text: '每个肩罩先将插片与内壁拼成凹杯，按编号把 A、B 两片口边拼成完整口圈。用口圈连接凹杯和外壁，再加底盖。左右斜底贴入各自机翼的定位框。', textEn: 'Join each insert and inner wall into a shallow recess. Match the seam numbers to join rim pieces A and B, then use the rim to connect the recess to the outer wall. Attach the bases and glue each sloped base to its wing guide.' },
    { text: '待胶完全干透后以中体平底落桌展示。', textEn: 'Let the glue set completely before displaying the model on its flat center belly.' }
  ]
}

const ringCenter = 60
const outerRingWidth = 60
const innerRingWidth = 44
const radialScale = 1 / Math.cos(Math.PI / 12)

function arcVertices(radius: number, quadrant: number): Point[] {
  return Array.from({ length: 4 }, (_, index) => {
    const angle = (quadrant * 3 + index + .5) * Math.PI / 6
    return [radius * radialScale * Math.cos(angle), ringCenter + radius * radialScale * Math.sin(angle)]
  })
}

function cabinSector(quadrant: number, observation = false) {
  const outer = arcVertices(observation ? 54 : outerRingWidth, quadrant)
  const inner = arcVertices(observation ? 39 : innerRingWidth, quadrant)
  const walls = [
    ...Array<string>(3).fill(observation ? 'aurora-observation-wall' : 'aurora-ring-wall'), 'aurora-joint',
    'aurora-ring-inner', 'aurora-ring-inner', 'aurora-ring-inner', 'aurora-joint'
  ]
  const sectorNo = quadrant + 1
  const frontSlot = observation ? 'aurora-observation-face' : 'aurora-ring-front'
  const backSlot = observation ? 'aurora-observation-back' : 'aurora-ring-face'
  const id = observation ? `aurora-observation-${sectorNo}` : `aurora-sector-${sectorNo}`
  const name = observation ? `观景弧 ${sectorNo} / Observation arc ${sectorNo}` : `环舱 ${sectorNo} / Ring sector ${sectorNo}`
  const sector = frontProfile(id, name, [...outer, ...inner.reverse()], observation ? 37 : -14, observation ? 51 : 14,
    { front: frontSlot, back: backSlot, walls })
  for (const face of sector.faces.filter(face => face.id === 'front' || face.id === 'back')) {
    const front = face.id === 'front' ? 1 : -1
    face.uvCoords = face.vertices3D.map(([x, y]) => [.5 + front * x / 120, y / 120])
  }
  return sector
}

export const observationMounts = [0, 1, 2].map(quadrant => {
  const angle = (quadrant * 3 + 2) * Math.PI / 6
  return { x: 50 * Math.cos(angle), y: ringCenter + 50 * Math.sin(angle) }
})

const arcPosts = observationMounts.map(({ x, y }, index) =>
  boxPart(`aurora-observation-post-${index + 1}`, `观景弧支柱 ${index + 1} / Observation post ${index + 1}`,
    x - 2.8, x + 2.8, y - 2.8, y + 2.8, 14, 37, 'aurora-observation-post'))

function coreContour(z: number, w: number, bottom: number, top: number, clip: number): Vertex[] {
  return [
    [-w + clip, bottom, z], [w - clip, bottom, z], [w, bottom + clip, z], [w, top - clip, z],
    [w - clip, top, z], [-w + clip, top, z], [-w, top - clip, z], [-w, bottom + clip, z]
  ]
}

const core = ringSolid('aurora-core', '贯通中央舱 / Through-core cabin', [
  coreContour(-49, 8, 51, 69, 3.5), coreContour(-34, 13, 44, 76, 4),
  coreContour(31, 13, 44, 76, 4), coreContour(55, 9, 49, 71, 4)
], {
  start: 'aurora-core-aft', end: 'aurora-core-window',
  bands: ['aurora-core-aft', 'aurora-core-hull', 'aurora-core-forward']
}, {
  start: '中央舱后盖 / Cabin aft cap', end: '中央舱前窗 / Cabin front cap',
  bands: ['后部围带 / Aft housing', '中央舱壁 / Core shell', '前部围带 / Forward housing']
})
const coreRoof = core.faces.find(face => face.id === 'band-1-4')!
coreRoof.slotName = 'aurora-core-roof'
coreRoof.uvCoords = coreRoof.vertices3D.map(([x, , z]) => [.5 + x / 18, (31 - z) / 65])

const dockCollar = ringSolid('aurora-docking-collar', '内凹前对接环 / Recessed forward collar',
  circularRings('front', [0, 60], [[55, 7.5], [63, 11], [73, 11], [73, 6], [67, 6]], 8),
  { start: 'aurora-joint', end: 'aurora-dock-window',
    bands: ['aurora-dock-base', 'aurora-dock-band', 'aurora-dock-lip', 'aurora-dock-shadow'] },
  { start: '前环底盖 / Collar base', end: '环内窗板 / Inner window',
    bands: ['外罩斜面 / Collar shoulder', '外罩围带 / Collar band', '环口 / Collar lip', '环内壁 / Inner wall'] })

const podBlister = frontProfile('aurora-left-observation-blister', '侧舱凸起观察窗 / Raised port-side window',
  [[-79, 57], [-65, 56], [-63, 60], [-65, 68], [-77, 69], [-80, 65]], 23, 31,
  { front: 'aurora-blister-window', back: 'aurora-joint', walls: Array<string>(6).fill('aurora-observation-wall') })

function fixture(side: 'left' | 'right') {
  const sign = side === 'left' ? -1 : 1
  const rightPod: Point[] = [[60, 53], [69, 53], [77, 57], [77, 66], [69, 71], [60, 71]]
  const leftPod: Point[] = [[60, 53], [73, 50], [85, 56], [85, 68], [72, 74], [60, 71]]
  const pod = side === 'right' ? rightPod : leftPod.map(([x, y]): Point => [-x, y]).reverse()
  return [
    boxPart(`aurora-bridge-${side}`, side === 'left' ? '左侧连接梁 / Left bridge' : '右侧连接梁 / Right bridge',
      Math.min(sign * 13, sign * 44), Math.max(sign * 13, sign * 44), 54, 66, -6, 6, 'aurora-bridge'),
    frontProfile(`aurora-outer-pod-${side}`, side === 'left' ? '左外侧舱 / Left outer pod' : '右外侧舱 / Right outer pod',
      pod, side === 'left' ? -11 : -9, side === 'left' ? 23 : 9,
      { front: 'aurora-pod', back: 'aurora-pod', walls: Array<string>(6).fill('aurora-pod-wall') })
  ]
}

const aurora: PapercraftModelSchema = {
  version: '2.0',
  id: 'aurora-ring-craft',
  name: '极光环舱飞船',
  nameEn: 'Aurora deep-space ring craft',
  category: 'spacecraft',
  difficulty: 'hard',
  recommendedAge: '13+',
  estimatedTime: '120–160 分钟',
  description: '中空主环与三段前观景弧分层贯通，配独立支柱、内凹前环和不对称外舱。',
  descriptionEn: 'An open habitat ring and an offset three-sector observation arc, with separate posts, a recessed forward collar and asymmetric outer pods.',
  dimensions: { length: 122, width: 162, height: 120 },
  parts: [
    ...[0, 1, 2, 3].map(i => cabinSector(i)),
    core, ...fixture('left'), ...fixture('right'),
    ...[0, 1, 2].map(i => cabinSector(i, true)), ...arcPosts,
    dockCollar, podBlister
  ],
  assemblySteps: [
    { text: '分别围合四段环舱和中央舱。从正面看，将环舱按编号逆时针排列，再把相贴的平端面粘合成一圈，中央保持通透。', textEn: 'Close the four ring sectors and the core cabin. Viewed from the front, arrange the numbered sectors counterclockwise and join their flat ends into an open ring.' },
    { text: '把两根连接梁粘在中央舱两侧的平直中段。试对齐后，将梁外端分别贴在内圈左右最宽处的平面上，保持中央舱水平。', textEn: 'Glue both bridge beams to the flat sides of the core barrel. Dry-fit their free ends against the flats at the widest points inside the ring, then glue with the core level.' },
    { text: '按编号将三根支柱贴入主环正面的定位框。将三段前观景弧的相邻端面粘合，再从正面贴到支柱。右下方的空隙留开。', textEn: 'Fit the three numbered posts to their marks on the front of the main ring. Join the three observation sectors by their adjacent ends and fit them over the posts. Leave the lower-right gap open.' },
    { text: '左右外舱的直背分别贴在主环外侧平面，较长的外舱装在左边。把凸起窗口贴在左舱正面。将前对接环的里窗与内壁先贴成凹杯，再装入口圈，最后固定到中央舱前端。', textEn: 'Fit the longer pod on the left and glue the straight pod backs to the outer ring flats. Add the raised window to the left pod. Assemble the collar window and inner walls into a recess, fit its lip, then glue the collar to the front of the core.' },
    { text: '让空环和支柱上的胶完全干透，再以主环的平底立放展示。', textEn: 'Let the ring joints and posts dry fully before standing the model on the flat lower edge of the main ring.' }
  ]
}

export const FUTURE_DISPLAYS = [manta, aurora]
