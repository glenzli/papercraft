import type { SchemaPart } from '../../papercraftSchema'
import { type Vertex, panel } from '../transport/paperShapes'
import { boxPart, mappedPanel } from '../transport/physicalParts'

type BoxSlots = { bottom: string; top: string; walls: [string, string, string, string] }

export function paintedBox(
  id: string,
  name: string,
  min: Vertex,
  max: Vertex,
  slots: BoxSlots
): SchemaPart {
  const [x0, y0, z0] = min
  const [x1, y1, z1] = max
  const part = boxPart(id, name, x0, x1, y0, y1, z0, z1)
  const textureSlots = [slots.bottom, slots.top, ...slots.walls]
  part.faces.forEach((face, i) => { face.slotName = textureSlots[i] })
  return part
}

/** A front silhouette extruded along Z. The profile is counterclockwise in X/Y. */
export function frontProfile(
  id: string,
  name: string,
  profile: [number, number][],
  rear: number,
  front: number,
  slots: { back: string; front: string; walls: string[] }
): SchemaPart {
  const frontVertices = profile.map(([x, y]): Vertex => [x, y, front])
  const rearVertices = profile.map(([x, y]): Vertex => [x, y, rear])
  return {
    id, name,
    faces: [
      mappedPanel('front', slots.front, frontVertices),
      mappedPanel('back', slots.back, [...rearVertices].reverse()),
      ...profile.map((_, i) => {
        const next = (i + 1) % profile.length
        return mappedPanel(`wall-${i}`, slots.walls[i], [rearVertices[i], rearVertices[next], frontVertices[next], frontVertices[i]])
      })
    ]
  }
}

/** Circular profiles on a common front-facing or upright axis. */
export function circularRings(
  axis: 'front' | 'upright',
  [a, b]: [number, number],
  sections: [position: number, radius: number][],
  sides = 12
): Vertex[][] {
  return sections.map(([position, radius]) => Array.from({ length: sides }, (_, i): Vertex => {
    const angle = i * 2 * Math.PI / sides
    const x = a + radius * Math.cos(angle)
    const offset = radius * Math.sin(angle)
    return axis === 'front' ? [x, b + offset, position] : [x, position, b - offset]
  }))
}

/** Parallel scaled rings yield planar sides, with UV height along each band. */
export function ringSolid(
  id: string,
  name: string,
  rings: Vertex[][],
  slots: { start: string; end: string; bands: string[] },
  pieces?: { start: string; end: string; bands: string[] }
): SchemaPart {
  const last = rings[rings.length - 1]
  const bands = rings.slice(0, -1).map((ring, band) => ring.map((vertex, i) => {
    const next = (i + 1) % ring.length
    return panel(`band-${band}-${i}`, slots.bands[band], [vertex, ring[next], rings[band + 1][next], rings[band + 1][i]], [[1, 0], [0, 0], [0, 1], [1, 1]])
  }))
  return {
    id, name,
    faces: [
      mappedPanel('start', slots.start, [...rings[0]].reverse()),
      mappedPanel('end', slots.end, last),
      ...bands.flat()
    ],
    unfoldRegions: pieces && [
      { id: 'start', name: pieces.start, faces: [{ faceId: 'start' }] },
      { id: 'end', name: pieces.end, faces: [{ faceId: 'end' }] },
      ...bands.map((faces, i) => ({ id: `band-${i}`, name: pieces.bands[i], faces: faces.map(face => ({ faceId: face.id })) }))
    ]
  }
}
