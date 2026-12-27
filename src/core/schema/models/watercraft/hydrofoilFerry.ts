import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { ringSolid } from '../objects/solids'
import { footprintSolid } from '../transport/physicalParts'
import { profilePrism, type Vertex } from '../transport/paperShapes'

type Plan = [x: number, z: number][]
type Pad = [x0: number, x1: number, z0: number, z1: number]

const foilTop = 5.4
const hullBottom = 18
const mainDeck = 32
const cabinRoof = 53
const foilAftZ = -44
const foilForeZ = 41

const hullPlan: Plan = [
  [-17, -78], [-24, -68], [-24, 39], [-20, 58], [-14, 73], [-7, 85], [0, 91],
  [7, 85], [14, 73], [20, 58], [24, 39], [24, -68], [17, -78],
]
const cabinPlan: Plan = [
  [-17, -61], [-20, -53], [-20, 34], [-16, 48], [-9, 55],
  [9, 55], [16, 48], [20, 34], [20, -53], [17, -61],
]

function ring(plan: Plan, y: number, scale = 1, originZ = 0): Vertex[] {
  return plan.map(([x, z]) => [x * scale, y, originZ + (z - originZ) * scale])
}

function footprintBox(plan: Plan): Pad {
  const x = plan.map(([coordinate]) => coordinate)
  const z = plan.map(([, coordinate]) => coordinate)
  return [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)]
}

interface MountingGuide {
  extent: Pad
  pads: { name: string; extent: Pad }[]
  upward: boolean
}

export const HYDROFOIL_GUIDES: Record<string, MountingGuide> = {}

function guideFace(part: SchemaPart, faceId: string, pads: MountingGuide['pads'], upward = true) {
  const face = part.faces.find(item => item.id === faceId)!
  const extent = footprintBox(face.vertices3D.map(([x, , z]) => [x, z]))
  const [x0, x1, z0, z1] = extent
  face.uvCoords = face.vertices3D.map(([x, , z]) => [(upward ? x1 - x : x - x0) / (x1 - x0), (z - z0) / (z1 - z0)])
  HYDROFOIL_GUIDES[face.slotName] = { extent, pads, upward }
}

const struts = [
  { id: 'aft', label: 'A', x: 0, z: foilAftZ },
  { id: 'fore-port', label: 'P', x: -10, z: foilForeZ },
  { id: 'fore-starboard', label: 'S', x: 10, z: foilForeZ },
]

function rootedStrut({ id, label, x, z }: typeof struts[number]): SchemaPart {
  const support = profilePrism(`hydro-strut-${id}`, `水翼支柱 ${label} / Foil strut ${label}`, 3.5, [
    [z - 6, foilTop], [z + 6, foilTop], [z + 4, hullBottom], [z - 9, hullBottom],
  ])
  support.faces.forEach(face => {
    face.vertices3D = face.vertices3D.map(([px, py, pz]) => [px + x, py, pz])
    face.slotName = face.id === 'left' || face.id === 'right' ? 'hydro-strut-side' : 'hydro-foil-edge'
  })
  return support
}

function foil(which: 'fore' | 'aft', span: number, z: number) {
  const modelId = `hydro-foil-${which}`
  const plan: Plan = [
    [-span * .92, z - 10], [span * .92, z - 10], [span, z - 4], [span * .79, z + 4],
    [span * .42, z + 10], [-span * .42, z + 10], [-span * .79, z + 4], [-span, z - 4],
  ]
  const part = footprintSolid(modelId, which === 'fore' ? '前水翼 / Forward foil' : '后水翼 / Aft foil', plan, 0, foilTop, 'hydro-foil-edge')
  part.faces.find(face => face.id === 'top')!.slotName = `${modelId}-top`
  const feet = which === 'fore' ? struts.slice(1) : struts.slice(0, 1)
  guideFace(part, 'top', feet.map(({ label, x, z: center }) => ({ name: label, extent: [x - 3.5, x + 3.5, center - 6, center + 6] })))
  return part
}

const hull = ringSolid('hydro-hull', '分折船体 / Faceted hull', [
  ring(hullPlan, hullBottom, .79), ring(hullPlan, 23, .91), ring(hullPlan, mainDeck),
], { start: 'hydro-keel', end: 'hydro-deck', bands: ['hydro-chines', 'hydro-hull-band'] }, {
  start: '龙骨底板 / Keel plate', end: '主甲板 / Main deck', bands: ['船底围带 / Chines', '上舷围带 / Upper hull'],
})

hullPlan.forEach(([, z], i) => {
  if (Math.abs(z - hullPlan[(i + 1) % hullPlan.length][1]) > 55) {
    hull.faces.find(face => face.id === `band-1-${i}`)!.slotName = 'hydro-hull-broadside'
  }
})

guideFace(hull, 'start', struts.map(({ label, x, z }) => ({ name: label, extent: [x - 3.5, x + 3.5, z - 9, z + 4] })), false)
guideFace(hull, 'end', [])

const passengerCabin = ringSolid('hydro-cabin', '斜窗客舱 / Raked passenger saloon', [
  ring(cabinPlan, mainDeck), ring(cabinPlan, cabinRoof, .86, -19),
], { start: 'hydro-cabin-floor', end: 'hydro-cabin-roof', bands: ['hydro-cabin-glass'] }, {
  start: '客舱底 / Cabin floor', end: '客舱顶 / Cabin roof', bands: ['客舱侧带 / Saloon wrap'],
})

const sideFaces = passengerCabin.faces.filter(face => face.id.startsWith('band-'))
sideFaces.forEach((face, i) => {
  const [x, z] = cabinPlan[i]
  const [, nextZ] = cabinPlan[(i + 1) % cabinPlan.length]
  if (Math.abs(nextZ - z) > 55) face.slotName = `hydro-cabin-side-${x < 0 ? 'rightward' : 'leftward'}`
  else if (Math.min(z, nextZ) < -53) face.slotName = 'hydro-cabin-aft'
})
guideFace(passengerCabin, 'end', [{ name: 'VENT', extent: [-9, 9, -39, -16] }])

const ventHousing = profilePrism('hydro-vent', '斜顶通风罩 / Roof ventilation fairing', 9, [
  [-39, cabinRoof], [-16, cabinRoof], [-19, 57.5], [-37, 57.5],
], ['hydro-cabin-floor', 'hydro-vent-edge', 'hydro-vent-grille', 'hydro-vent-edge'])
ventHousing.faces.slice(0, 2).forEach(face => { face.slotName = 'hydro-vent-edge' })

export const hydrofoilFerry: PapercraftModelSchema = {
  version: '2.0', id: 'hydrofoil-express-ferry', name: '水翼高速客船', nameEn: 'Hydrofoil express ferry',
  category: 'watercraft', difficulty: 'hard', recommendedAge: '13+', estimatedTime: '75–110 分钟',
  description: '蓝白流线客船。两片独立折成的扫掠水翼和三根倾斜支柱将船体架高，斜玻璃客舱前后留有露天甲板。',
  descriptionEn: 'A blue-and-white express ferry with a raked passenger cabin. Two swept paper foils and three raked struts carry the hull above the tabletop.',
  dimensions: { length: 169, width: 64, height: 57.5 },
  parts: [hull, passengerCabin, ventHousing, foil('fore', 32, foilForeZ), foil('aft', 26, foilAftZ), ...struts.map(rootedStrut)],
  assemblySteps: [
    { text: '围合两道船体侧带，按编号接上底板与主甲板。确认尖船首的折线左右对齐。', textEn: 'Close both hull wraps, then match the bottom and deck seams by number. Line up the folds on both sides of the pointed bow.' },
    { text: '围合客舱，将斜窗一端朝向船首。左右舷边留出同宽甲板，船尾露出短平台。把通风罩贴到舱顶的 VENT 位。', textEn: 'Close the saloon with the sloping windows facing the bow. Leave equal side decks and the short aft platform exposed. Attach the vent at VENT on the roof.' },
    { text: '沿编号组装前、后两片厚水翼。把支柱 P、S 粘到较宽前翼的相同标记，支柱 A 粘到后翼。三根支柱的上端向船尾倾斜。', textEn: 'Assemble the front and rear foil shells by seam number. Match struts P and S to the wider forward foil and A to the aft foil. The strut tops lean toward the stern.' },
    { text: '将两组水翼的支柱上端贴到船底的 P、S、A 框。趁胶未干在平桌上校正，让前后两片水翼同时平贴桌面。待胶干透再拿起船体。', textEn: 'Fit the tops of the assembled foil struts into P, S and A on the keel. Square the hull on a flat table so both foils sit flat while the glue sets.' },
  ],
}
