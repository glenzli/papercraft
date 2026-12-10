import type { PapercraftModelSchema, SchemaFace, SchemaPart } from '../../papercraftSchema'
import { mappedPanel, singleTransport } from '../transport/physicalParts'
import type { Vertex } from '../transport/paperShapes'

type RingStyle = { slot: string; project?: (vertex: Vertex) => [number, number] }

export function animalConsist(model: Omit<PapercraftModelSchema, 'version' | 'category' | 'dimensions' | 'accessories'>) {
  const vertices = model.parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
  const span = (axis: 0 | 1 | 2) => {
    const values = vertices.map(vertex => vertex[axis])
    return Math.max(...values) - Math.min(...values)
  }
  const schema: PapercraftModelSchema = {
    ...model,
    version: '2.0',
    category: 'animal',
    dimensions: { length: span(2), width: span(0), height: span(1) }
  }
  return singleTransport(schema, `${schema.id}-consist`, `${schema.id}-paper`)
}

export function face(id: string, vertices: Vertex[], surface: string | RingStyle): SchemaFace {
  const style = typeof surface === 'string' ? { slot: surface } : surface
  const result = mappedPanel(id, style.slot, vertices)
  if (style.project) result.uvCoords = vertices.map(style.project)
  return result
}

/** A cap and a band of panels between any two matching polygon sections. */
export function animalShell(
  id: string,
  name: string,
  sections: Vertex[][],
  shellStyle: (band: number, side: number) => string | RingStyle,
  firstCap: string | RingStyle,
  lastCap: string | RingStyle
): SchemaPart {
  const faces = [face('start', [...sections[0]].reverse(), firstCap)]
  for (let band = 0; band < sections.length - 1; band++) {
    const [a, b] = [sections[band], sections[band + 1]]
    a.forEach((vertex, side) => {
      const next = (side + 1) % a.length
      faces.push(face(`band-${band}-${side}`, [vertex, a[next], b[next], b[side]], shellStyle(band, side)))
    })
  }
  faces.push(face('end', sections[sections.length - 1], lastCap))
  return { id, name, faces }
}

/** Separate planar caps where they make the folded wall easier to close. */
export function withSeparateCaps(
  part: SchemaPart,
  caps: { start: string; end: string },
  wallPanels: { name: string; sides?: number[] }[] = [{ name: part.name }]
): SchemaPart {
  const walls = part.faces.filter(face => face.id.startsWith('band-'))
  return {
    ...part,
    unfoldRegions: [
      { id: 'start', name: caps.start, faces: [{ faceId: 'start' }] },
      { id: 'end', name: caps.end, faces: [{ faceId: 'end' }] },
      ...wallPanels.map(({ name, sides }, index) => ({
        id: `wall-${index}`,
        name,
        faces: walls.filter(face => !sides || sides.includes(Number(face.id.split('-')[2])))
          .map(face => ({ faceId: face.id }))
      }))
    ]
  }
}

const octagon = [[-.55, 1], [.55, 1], [1, .55], [1, -.55], [.55, -1], [-.55, -1], [-1, -.55], [-1, .55]]

export function level(y: number, width: number, depth: number, centerZ = 0): Vertex[] {
  return octagon.map(([x, z]) => [x * width, y, centerZ + z * depth])
}

export function bodySection(z: number, halfWidth: number, bottom: number, height: number, flatFraction = .75): Vertex[] {
  return [
    [-flatFraction * halfWidth, bottom, z], [flatFraction * halfWidth, bottom, z],
    [halfWidth, bottom + .25 * height, z], [halfWidth, bottom + .75 * height, z],
    [flatFraction * halfWidth, bottom + height, z], [-flatFraction * halfWidth, bottom + height, z],
    [-halfWidth, bottom + .75 * height, z], [-halfWidth, bottom + .25 * height, z]
  ]
}

/** The outline's first two points share a fold with the dedicated mounting flange. */
export function animalFlange(
  id: string, name: string, artwork: string | RingStyle, outline: Vertex[],
  outerStart: Vertex, outerEnd: Vertex, reversePrint = false
): SchemaPart {
  const [start, end] = outline
  const flange: Vertex[] = [end, start, outerStart, outerEnd]
  return {
    id,
    name,
    isAccessory: true,
    faces: [
      face('outside', reversePrint ? [...outline].reverse() : outline, artwork),
      face('flange', reversePrint ? flange.reverse() : flange, 'animal-glue')
    ]
  }
}

export function wedgeBeak(id: string, name: string, z: number, y: number, halfWidth: number, height: number, length: number) {
  const base: Vertex[] = [
    [-halfWidth, y, z], [halfWidth, y, z], [halfWidth, y + height, z], [-halfWidth, y + height, z]
  ]
  const tip: Vertex = [0, y + height / 2, z + length]
  return {
    id,
    name,
    faces: [
      face('base', [...base].reverse(), 'animal-glue'),
      ...base.map((vertex, i) => face(`facet-${i}`, [vertex, base[(i + 1) % base.length], tip], 'animal-beak'))
    ]
  }
}
