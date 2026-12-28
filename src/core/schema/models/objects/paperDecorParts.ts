import { ShapeUtils, Vector2 } from 'three'
import type { SchemaPart } from '../../papercraftSchema'
import { panel, type Vertex } from '../transport/paperShapes'
import { mappedPanel } from '../transport/physicalParts'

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

/** One deck with foldable edges that move independently at the relieved corners. */
export function foldedDeck(
  id:string,name:string,outline:CutPoint[],deckY:number,edgeY:number,deckSlot:string,edgeSlot:string,
):SchemaPart {
  const signedArea=outline.reduce((area,[x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length]
    return area+x*v-u*z
  },0)
  const perimeter=(signedArea>0)===(edgeY>deckY) ? outline : outline.slice().reverse()
  const at=([x,z]:CutPoint):Vertex=>[x,deckY,z]
  return {id,name,faces:[
    mappedPanel('deck',deckSlot,perimeter.map(at)),
    ...perimeter.map(([x,z],index)=>{
      const [u,v]=perimeter[(index+1)%perimeter.length]
      const inset=Math.min(.19,.62/Math.hypot(u-x,v-z))
      const rim=(t:number):Vertex=>[x+(u-x)*t,edgeY,z+(v-z)*t]
      return mappedPanel(`edge-${index}`,edgeSlot,[[u,deckY,v],[x,deckY,z],rim(inset),rim(1-inset)])
    }),
  ]}
}
