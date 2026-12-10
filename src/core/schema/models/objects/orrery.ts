import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import type { Vertex } from '../transport/paperShapes'
import { footprintSolid, mappedPanel } from '../transport/physicalParts'
import { circularRings, ringSolid } from './solids'

type Section = [height: number, radius: number]

const axleSeat = 10.5
const sleeveHeight = 5.8
const axleRadius = 6.1
const sleeveBore = 8.4
const sleeveRadius = 13.3
const sleeveFlatX = sleeveRadius * Math.cos(Math.PI / 8)
const sunSeat = 36.5
const globeSides = 12
const globeLatitudes = [-90, -60, -30, 0, 30, 60, 90]
  .map(angle => Math.sin(angle * Math.PI / 180))

const orbits = [
  { id: 'outer', name: '外圈', nameEn: 'Outer', reach: 79, angle: 203, planetRadius: 11, planetName: '条带行星 / Banded planet' },
  { id: 'middle', name: '中圈', nameEn: 'Middle', reach: 54, angle: 306, planetRadius: 9.5, planetName: '赭色行星 / Ochre planet' },
  { id: 'inner', name: '内圈', nameEn: 'Inner', reach: 32, angle: 61, planetRadius: 9, planetName: '蓝色行星 / Blue planet' },
] as const

export const ORRERY_ARM_GUIDES = Object.fromEntries(orbits.map(({ id, reach }) => {
  const end = reach + 5.5
  const length = end - sleeveFlatX
  return [id, { end, position: (reach - sleeveFlatX) / length, radius: 3.5 / length }]
}))

function rotate([x, y, z]: Vertex, angle: number): Vertex {
  return [x * Math.cos(angle) + z * Math.sin(angle), y, z * Math.cos(angle) - x * Math.sin(angle)]
}

function flatRings(sections: Section[], sides = 8, centerX = 0): Vertex[][] {
  return circularRings('upright', [0, 0], sections, sides).map(ring =>
    ring.map(vertex => {
      const [x, y, z] = rotate(vertex, Math.PI / sides)
      return [x + centerX, y, z]
    })
  )
}

/** Longitudinal gores reach both poles without cutting narrow rings across them. */
function globe(id: string, name: string, slot: string, radius: number, bottom: number, x: number): SchemaPart {
  const levels = globeLatitudes.map(v => (v + 1) / 2)
  const rings = flatRings(globeLatitudes.map(v => [bottom + radius * (1 + v), radius * Math.sqrt(1 - v*v)]), globeSides, x)
  const gores = Array.from({ length: globeSides }, (_, side) => {
    const next = (side + 1) % globeSides
    const u0 = side / globeSides
    const u1 = (side + 1) / globeSides
    return rings.slice(0, -1).map((ring, band) => {
      const upper = rings[band + 1]
      const vertices = [ring[side], ring[next], upper[next], upper[side]]
      const uvs: [number, number][] = [[u0, levels[band]], [u1, levels[band]], [u1, levels[band + 1]], [u0, levels[band + 1]]]
      if (band === 0) {
        vertices.splice(1, 1)
        uvs.splice(1, 1)
        uvs[0][0] = (u0 + u1) / 2
      } else if (band === rings.length - 2) {
        vertices.pop()
        uvs.pop()
        uvs[2][0] = (u0 + u1) / 2
      }
      const face = mappedPanel('band-' + band + '-' + side, slot, vertices, name)
      face.uvCoords = uvs
      return face
    })
  })
  return {
    id, name, faces: gores.flat(),
    unfoldRegions: gores.map((faces, i) => ({
      id: 'gore-' + i, name: name + ' · ' + (i + 1), faces: faces.map(face => ({ faceId: face.id })),
    })),
  }
}

/** Fold two small flaps onto opposite lower facets. The middle lies on the instrument arm. */
function globeSeat(id: string, name: string, radius: number, bottom: number, x: number): SchemaPart {
  const top = .38 * radius
  const foldHalf = .11 * radius
  const tipHalf = .156 * radius
  const gripHalf = 2.3
  const cosine = Math.cos(Math.PI / globeSides)
  // The lower facet between -60° and -30° rises as fast as its radius expands.
  const start = radius * (Math.sqrt(3) - 1) / 2 * cosine
  const end = start + top * cosine
  const grip = .75 * start
  const slot = 'orrery-globe-seat'
  // The wider middle sits on the arm. Taper to the folds so both flaps fit the globe facets.
  const platform = mappedPanel('seat', slot, [
    [x-start,bottom,-foldHalf], [x-start,bottom,foldHalf],
    [x-grip,bottom,gripHalf], [x+grip,bottom,gripHalf],
    [x+start,bottom,foldHalf], [x+start,bottom,-foldHalf],
    [x+grip,bottom,-gripHalf], [x-grip,bottom,-gripHalf],
  ])
  const sides = ([-1, 1] as const).map(sign => {
    const vertices: Vertex[] = [
      [x+sign*start,bottom,-foldHalf], [x+sign*end,bottom+top,-tipHalf],
      [x+sign*end,bottom+top,tipHalf], [x+sign*start,bottom,foldHalf],
    ]
    return mappedPanel(sign < 0 ? 'left' : 'right', slot, sign < 0 ? vertices.reverse() : vertices)
  })
  return { id, name, isAccessory: true, faces: [platform, ...sides] }
}

const instrumentFoot = ringSolid('orrery-foot', '低轴座 / Low axis housing',
  flatRings([[0, 24.8], [5.2, 25.2], [axleSeat, 18.8]], 12),
  { start: 'orrery-foot-bottom', end: 'orrery-bearing-top', bands: ['orrery-base-rim', 'orrery-base-bevel'] },
  { start: '轴座底盖 / Base disk', end: '轴座顶盖 / Seat disk', bands: ['轴座边框 / Lower rim', '轴座斜边 / Bevel'] })
instrumentFoot.faces.find(face => face.id === 'band-0-8')!.slotName = 'orrery-base-inscription'

const spindle = ringSolid('orrery-spindle', '中央纸轴 / Central spindle', flatRings([[axleSeat, axleRadius], [sunSeat, axleRadius]]),
  { start: 'orrery-spindle-cap', end: 'orrery-spindle-cap', bands: ['orrery-spindle'] },
  { start: '轴底 / Spindle base', end: '轴顶 / Spindle cap', bands: ['纸轴围带 / Spindle wrap'] })

const sunRadius = 12.5
const sun = globe('orrery-sun', '太阳 / Sun', 'orrery-solar-globe', sunRadius, sunSeat, 0)
const sunSupport = globeSeat('orrery-seat-sun', '太阳托座 / Sun cradle', sunRadius, sunSeat, 0)

function orbitSleeve(id: string, name: string, nameEn: string, y: number): SchemaPart {
  const top = y + sleeveHeight
  const sleeve = ringSolid('orrery-sleeve-' + id, name + '转套 / ' + nameEn + ' sleeve',
    flatRings([[y, sleeveRadius], [top, sleeveRadius], [top, sleeveBore], [y, sleeveBore], [y, sleeveRadius]]),
    { start: 'orrery-sleeve-inner', end: 'orrery-sleeve-inner', bands: ['orrery-bearing-band', 'orrery-sleeve-top', 'orrery-sleeve-inner', 'orrery-sleeve-bottom'] })
  // The first and last rings coincide. Omit both disks to leave a through bore.
  sleeve.faces = sleeve.faces.filter(face => face.id.startsWith('band-'))
  sleeve.faces.find(face => face.id === 'band-0-7')!.slotName = 'orrery-arm-pad'
  sleeve.unfoldRegions = ['外圈 / Outer wrap', '上环 / Upper ring', '内圈 / Inner wrap', '下环 / Lower ring'].map((label, i) => ({
    id: 'wrap-' + i, name: name + ' · ' + label,
    faces: sleeve.faces.filter(face => face.id.startsWith('band-' + i + '-')).map(face => ({ faceId: face.id })),
  }))
  return sleeve
}

function orbitKit(orbit: typeof orbits[number], index: number): SchemaPart[] {
  const { id, name, nameEn, reach, angle, planetRadius: radius, planetName } = orbit
  const y = axleSeat + sleeveHeight * index
  const top = y + sleeveHeight - .3
  const armEnd = ORRERY_ARM_GUIDES[id].end
  const arm = footprintSolid('orrery-arm-' + id, name + '行星臂 / ' + nameEn + ' planet arm',
    [[sleeveFlatX,-3.6], [sleeveFlatX+6,-2.6], [reach-9,-2.6], [reach-3,-4], [armEnd,-4],
      [armEnd,4], [reach-3,4], [reach-9,2.6], [sleeveFlatX+6,2.6], [sleeveFlatX,3.6]],
    y + .3, top, 'orrery-arm-edge')
  const armTop = arm.faces.find(face => face.id === 'top')!
  armTop.slotName = 'orrery-arm-deck-' + id
  armTop.uvCoords = armTop.vertices3D.map(([x, , z]) => [(x - sleeveFlatX) / (armEnd - sleeveFlatX), (z + 4) / 8])
  arm.unfoldRegions = [
    { id: 'deck', name: '臂面 / Deck', faces: [{ faceId: 'top' }] },
    { id: 'underside', name: '臂底 / Underside', faces: [{ faceId: 'bottom' }] },
    { id: 'rim', name: '臂缘围带 / Edge wrap', faces: arm.faces.filter(face => face.id.startsWith('wall-')).map(face => ({ faceId: face.id })) },
  ]

  const planet = globe('orrery-planet-' + id, planetName, 'orrery-globe-' + id, radius, top, reach)
  const support = globeSeat('orrery-seat-' + id, name + '托座 / ' + nameEn + ' cradle', radius, top, reach)
  const parts = [orbitSleeve(id, name, nameEn, y), arm, support, planet]
  for (const part of parts) for (const face of part.faces) {
    face.vertices3D = face.vertices3D.map(vertex => rotate(vertex, angle * Math.PI / 180))
  }
  return parts
}

const parts = [instrumentFoot, spindle, ...orbits.flatMap(orbitKit), sunSupport, sun]
const vertices = parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
const span = (axis: 0 | 1 | 2) => Math.max(...vertices.map(p => p[axis])) - Math.min(...vertices.map(p => p[axis]))

export const orrery: PapercraftModelSchema = {
  version: '2.0', id: 'desk-orrery', category: 'object', difficulty: 'hard',
  name: '桌面行星仪', nameEn: 'Desk orrery', recommendedAge: '14+', estimatedTime: '110–150 分钟',
  description: '太阳和三颗行星由对称的十二瓣球壳围成，纹样跨折面连续。低轴座上的三根铜色纸臂可以单独手拨。',
  descriptionEn: 'Twelve symmetric gores form each globe with continuous artwork across its facets. The three bronze-colored paper arms turn separately on the low housing.',
  dimensions: { length: span(2), width: span(0), height: span(1) }, parts,
  assemblySteps: [
    { text: '围合轴座并装好两张端盖，沿顶盖小圆定位线垂直粘牢纸轴。太阳留到最后安装。',
      textEn: 'Close the axis housing and fit its two disks. Glue the spindle upright at the small guide on the top disk. Save the Sun for the final step.' },
    { text: '每个转套分别围好内、外圈，再按接缝编号装上、下两道环。将内圈胶舌贴向孔壁外侧，保持中央通孔平整，先试套纸轴。',
      textEn: 'Join each sleeve’s inner and outer wraps, then match its upper and lower rings by seam number. Glue the inner wrap’s tabs outside the bore to keep it smooth. Dry-fit each sleeve on the spindle.' },
    { text: '将同一个球的十二张球瓣按接缝编号围合，两端分别收拢成一对球极。折起托座的两翼，贴住球体下方两侧的斜面。',
      textEn: 'Join the twelve gores of each globe by seam number. Bring both tips together to close the two poles. Fold the two cradle flaps and glue them to opposite lower facets.' },
    { text: '把三根纸臂贴到转套定位框，再将托座贴在臂端标记。蓝色配短臂、赭色配中臂、条带行星配长臂。',
      textEn: 'Glue each arm to its sleeve mark and each cradle to the tip guide. Use the blue globe on the short arm, ochre on the middle and banded on the long arm.' },
    { text: '胶干后从下到上套入长、中、短臂。保持转套松动，再把太阳托座粘在轴顶，三臂可单独拨动。',
      textEn: 'Once dry, stack the long, middle and short arms on the spindle. Keep the sleeves free, then glue the Sun cradle to the spindle cap.' },
  ],
}
