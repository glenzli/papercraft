import type { PapercraftModelSchema, SchemaFace, SchemaPart } from '../../papercraftSchema'
import { footprintSolid, mappedPanel, singleTransport } from '../transport/physicalParts'
import type { Vertex } from '../transport/paperShapes'

type Footprint = [x: number, z: number][]
type Corner = [along: number, y: number, out: number]

const wallHeight = 53
const canopyHeight = 55.4
const thickness = 5.8
const cornerCut = 34
const cornerStart = 30 - cornerCut
const diagonal = cornerCut * Math.SQRT2
const windowLeft = 6.6
const windowRight = diagonal - windowLeft
const sill = 14.4
const head = 47
const counterHeight = sill + 4.8

function floorPlan(inset: number): Footprint {
  const cut = inset * (Math.SQRT2 - 1)
  return [[-34 + inset, -30 + inset], [34 - inset, -30 + inset], [34 - inset, cornerStart - cut],
    [34 - cornerCut - cut, 30 - inset], [-34 + inset, 30 - inset]]
}

function fromCorner([along, y, out]: Corner): Vertex {
  return [34 + (out - along) / Math.SQRT2, y, cornerStart + (out + along) / Math.SQRT2]
}

function cornerPanel(id: string, slot: string, points: Corner[], name: string, fullWall = false): SchemaFace {
  const face = mappedPanel(id, slot, points.map(fromCorner), name)
  const along = points.map(([u]) => u)
  const heights = points.map(([, y]) => y)
  const u0 = fullWall ? 0 : Math.min(...along)
  const width = fullWall ? diagonal : Math.max(...along) - u0
  const y0 = fullWall ? 0 : Math.min(...heights)
  const height = fullWall ? wallHeight : Math.max(...heights) - y0
  if (width > 0 && height > 0) face.uvCoords = points.map(([u, y]) => [1 - (u - u0) / width, (y - y0) / height])
  return face
}

function windowLoop(out: number): Corner[] {
  return [[windowLeft, sill, out], [windowRight, sill, out], [windowRight, head, out], [windowLeft, head, out]]
}

function wallRing(prefix: string, inset: number, low: number, high: number, slots: string[]): SchemaFace[] {
  const foot = floorPlan(inset)
  const at = (index: number, y: number): Vertex => [foot[index][0], y, foot[index][1]]
  const outside = inset === 0
  const faces: SchemaFace[] = []
  for (let i = 0; i < foot.length; i++) {
    const j = (i + 1) % foot.length
    if (i !== 2) {
      const points = [at(i, low), at(j, low), at(j, high), at(i, high)]
      const face = mappedPanel(`${prefix}-${i}`, slots[i], points, '亭壁 / Kiosk wall')
      face.uvCoords = outside ? [[1, 0], [0, 0], [0, 1], [1, 1]] : [[0, 0], [1, 0], [1, 1], [0, 1]]
      faces.push(face)
      continue
    }
    const cut = inset * (Math.SQRT2 - 1)
    const boundary: Corner[] = [[cut, low, -inset], [diagonal - cut, low, -inset], [diagonal - cut, high, -inset], [cut, high, -inset]]
    const opening = windowLoop(-inset)
    for (let edge = 0; edge < boundary.length; edge++) {
      const next = (edge + 1) % boundary.length
      const points = [boundary[edge], boundary[next], opening[next], opening[edge]]
      faces.push(cornerPanel(`${prefix}-window-${edge}`, slots[i], points, '斜角开窗 / Angled serving window', true))
    }
  }
  return faces
}

function kioskShell(): SchemaPart {
  const outer = wallRing('exterior', 0, 0, wallHeight, ['shop-back', 'shop-menu-wall', 'shop-service', 'shop-street', 'shop-side'])
  const inner = wallRing('interior', thickness, 4, 49.5, ['shop-interior', 'shop-interior', 'shop-reveal', 'shop-interior', 'shop-interior'])
  const exteriorWindow = windowLoop(0)
  const interiorWindow = windowLoop(-thickness)
  const reveals = exteriorWindow.map((p, i) => {
    const j = (i + 1) % exteriorWindow.length
    return cornerPanel(`reveal-${i}`, 'shop-reveal', [p, exteriorWindow[j], interiorWindow[j], interiorWindow[i]], '窗洞折边 / Window reveal')
  })
  const cap = (id: string, slot: string, inset: number, y: number, reverse = false) => {
    const points = floorPlan(inset).map(([x, z]): Vertex => [x, y, z])
    return mappedPanel(id, slot, reverse ? points.reverse() : points, id)
  }
  const panels = [cap('underside', 'k-base', 0, 0), cap('top', 'shop-ceiling', 0, wallHeight, true),
    cap('floor', 'shop-floor', thickness, 4, true), cap('ceiling', 'shop-ceiling', thickness, 49.5)]
  return {
    id: 'kiosk-shell', name: '咖啡亭内外壳 / Kiosk shell',
    // Insert reveals first so the unfolding can put window seam tabs inside the frame.
    faces: [...reveals, ...outer, ...inner, ...panels],
    unfoldRegions: [
      { id: 'street-wall', name: '外墙和斜角开窗 / Outside walls and opening', faces: outer.map(face => ({ faceId: face.id })) },
      { id: 'inner-wall', name: '室内墙与窗洞折边 / Inner walls and reveals', faces: [...inner, ...reveals].map(face => ({ faceId: face.id })) },
      ...panels.map((face, i) => ({ id: face.id, name: ['亭底 / Bottom', '顶板 / Top', '内地板 / Inner floor', '内顶棚 / Ceiling'][i], faces: [{ faceId: face.id }] })),
    ],
  }
}

function canopy(): SchemaPart {
  const right = 35.8
  const front = 31.8
  const cutLine = 34 + cornerStart + 10.4 * Math.SQRT2
  const roof: Footprint = [[-right, -front], [right, -front], [right, cutLine - right], [cutLine - front, front], [-right, front]]
  const top = roof.map(([x, z]): Vertex => [x, canopyHeight, z])
  const faces: SchemaFace[] = [mappedPanel('roof-plane', 'shop-roof', [...top].reverse(), '平屋面 / Flat roof')]
  for (const [i, [x, z]] of roof.entries()) {
    const j = (i + 1) % roof.length
    const dx = roof[j][0] - x
    const dz = roof[j][1] - z
    const length = Math.hypot(dx, dz)
    const lo: Vertex = [x + .58 * dx / length, wallHeight, z + .58 * dz / length]
    const hi: Vertex = [roof[j][0] - .58 * dx / length, wallHeight, roof[j][1] - .58 * dz / length]
    const edge = mappedPanel(`fascia-${i}`, 'shop-fascia', [top[i], top[j], hi, lo], '平檐折边 / Fascia')
    edge.uvCoords = [[1, 1], [0, 1], [.58 / length, 0], [1 - .58 / length, 0]]
    faces.push(edge)
    if (i === 2 || i === 0) {
      const depth = i === 2 ? 19 : 9
      const tuck = ([px, y, pz]: Vertex): Vertex => [px - dz * depth / length, y, pz + dx * depth / length]
      faces.push(mappedPanel(`mount-${i}`, 'shop-soffit', [lo, hi, tuck(hi), tuck(lo)], '平檐贴翼 / Soffit flange'))
    }
  }
  return { id: 'kiosk-cornice', name: '折边平檐 / Folded canopy', faces }
}

function cornerBox(id: string, name: string, u0: number, u1: number, n0: number, n1: number,
  low: number, high: number, wall: string, top: string, front = wall): SchemaPart {
  const positions: Corner[] = [[u0, 0, n0], [u0, 0, n1], [u1, 0, n1], [u1, 0, n0]]
  const foot = positions.map(point => { const [x, , z] = fromCorner(point); return [x, z] as [number, number] })
  const part = footprintSolid(id, name, foot, low, high, wall, [wall, front, wall, wall])
  part.faces[1].slotName = top
  part.faces[3].uvCoords = part.faces[3].vertices3D.map(([x, y, z]) => [1 - ((34 - x + z - cornerStart) / Math.SQRT2 - u0) / (u1 - u0), (y - low) / (high - low)])
  return part
}

const parts: SchemaPart[] = [
  kioskShell(),
  canopy(),
  cornerBox('kiosk-counter', '浅橡木吧台 / Light oak counter', windowLeft + .5, windowRight - .5, -12.5, 5.5, sill, counterHeight, 'shop-counter-edge', 'shop-counter'),
  cornerBox('kiosk-machine', '浓缩咖啡机 / Espresso machine', 9.5, 23.5, -11.5, -4.5, counterHeight, 30.7, 'shop-machine-casing', 'shop-machine-casing', 'shop-machine-front'),
]

const vertices = parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
function span(axis: 0 | 1 | 2) {
  const points = vertices.map(vertex => vertex[axis])
  return Math.max(...points) - Math.min(...points)
}

const schema: PapercraftModelSchema = {
  version: '2.0', id: 'corner-coffee-kiosk', category: 'building',
  name: '转角咖啡亭', nameEn: 'Corner coffee kiosk',
  description: '浅色灰泥围合的转角咖啡亭，带通透的炭灰边框开窗、橡木吧台和外挑平檐。',
  descriptionEn: 'A pale plaster storefront with a tall charcoal-framed corner opening, an oak counter, and a slim projecting canopy.',
  dimensions: { length: span(2), width: span(0), height: span(1) },
  difficulty: 'medium', recommendedAge: '10+', estimatedTime: '45–60 分钟', parts,
  assemblySteps: [
    { text: '剪下内外墙折带，并沿图纸上的内轮廓剪出两个斜角窗口。装好内地板和顶棚，从两扇窗口之间折入贴翼，合拢亭身。',
      textEn: 'Cut out both wall belts and remove the two chamfered window centres. Fit the interior floor and ceiling, then join the belts along the window reveals.' },
    { text: '封好亭底和顶板。把橡木吧台横放在开口下缘，向外伸出 5.5 毫米。在吧台内侧贴好咖啡机，按钮朝街。',
      textEn: 'Fit the bottom and top. Set the oak counter across the sill with 5.5 mm projecting outside. Glue the machine to the inner side of the counter, controls facing the street.' },
    { text: '将平檐的窄边向下折，再把前后两片贴翼向内折平。把贴翼粘在顶板上，较长的贴翼朝斜角开窗，檐面保持水平。',
      textEn: 'Fold down the narrow fascia and turn both flanges under. Glue the flanges flat to the top panel with the longer one over the angled serving opening.' },
  ],
}

export const coffeeKiosk = singleTransport(schema, 'corner-coffee-kiosk-consist', 'corner-coffee-kiosk-paper')
