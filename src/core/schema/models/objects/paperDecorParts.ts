import { ShapeUtils, Vector2 } from 'three'
import type { SchemaPart } from '../../papercraftSchema'
import { panel, type Vertex } from '../transport/paperShapes'

export type CutPoint = [number, number]

/** Keep the holes in the physical triangulation so preview and printed cut loops agree. */
export function cutPanel(
  id: string,
  slot: string,
  outline: CutPoint[],
  holes: CutPoint[][],
  foldToModel: (p: CutPoint) => Vertex,
  uv: (p: CutPoint) => CutPoint,
  reverse = false,
) {
  const points = [...outline, ...holes.flat()]
  const face = panel(id, slot, points.map(foldToModel), points.map(uv))
  const polygon = (points: CutPoint[]) => points.map(([x,y]) => new Vector2(x,y))
  face.indices = ShapeUtils.triangulateShape(polygon(outline), holes.map(polygon))
    .flatMap(([a,b,c]) => reverse ? [a,c,b] : [a,b,c])
  return face
}

export function paperDimensions(parts: SchemaPart[]) {
  const points = parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
  function span(axis: 0 | 1 | 2) {
    return Math.max(...points.map(p => p[axis])) - Math.min(...points.map(p => p[axis]))
  }
  return { width: span(0), height: span(1), length: span(2) }
}
