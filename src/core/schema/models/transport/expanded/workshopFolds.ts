import type { SchemaPart } from '../../../papercraftSchema'
import type { Vertex } from '../paperShapes'
import { mappedPanel } from '../physicalParts'

type Point = [number, number]
type Finish = { sides: string | [string, string]; walls: string | string[] }

/** One wrap with hinged cheeks. The free rims leave room for paper thickness and integral glue flaps. */
export function wrappedProfile(
  id: string, name: string, outline: Point[], left: number, right: number, finish: Finish, hinge: number, flapEdge: number,
): SchemaPart {
  const relief = .27
  const width = right - left
  const count = outline.length
  const minZ=Math.min(...outline.map(([z])=>z)),maxZ=Math.max(...outline.map(([z])=>z))
  const minY=Math.min(...outline.map(([,y])=>y)),maxY=Math.max(...outline.map(([,y])=>y))
  const following = (index: number) => (index + 1) % count
  const lengths = outline.map(([z,y],index) => {
    const [nextZ,nextY] = outline[following(index)]
    return Math.hypot(nextZ-z,nextY-y)
  })
  let distance = 0
  const offsets = lengths.map(length => {
    const offset = distance
    distance += length
    return offset
  })
  const sideX = (index: number, side: -1 | 1) => {
    const outer = side < 0 ? left : right
    return index === hinge || index === following(hinge) ? outer : outer - side * relief
  }
  const at = (x: number, [z,y]: Point): Vertex => [x,y,z]
  const section = (index: number) => {
    const [z,y] = outline[index]
    const [q,r] = outline[following(index)]
    return { z,y,dz:(q-z)/lengths[index],dy:(r-y)/lengths[index] }
  }
  const crease = section(hinge)
  const sideLayout = (side: -1 | 1, [z,y]: Point): Point => {
    const dz=z-crease.z, dy=y-crease.y
    return [offsets[hinge]+dz*crease.dz+dy*crease.dy,(side<0?0:width)+side*(dy*crease.dz-dz*crease.dy)]
  }
  const walls = outline.map((point,index) => {
    const next = following(index)
    const vertices = [at(sideX(index,1),point),at(sideX(next,1),outline[next]),
      at(sideX(next,-1),outline[next]),at(sideX(index,-1),point)]
    const slot = typeof finish.walls === 'string' ? finish.walls : finish.walls[index]
    const start = offsets[index], end = start + lengths[index]
    const face = mappedPanel(`band-${index}`,slot,vertices)
    face.vertices2D = vertices.map(([x],corner) => [corner===0||corner===3 ? start : end,x-left])
    return face
  })
  const cheeks = ([-1,1] as const).flatMap(side => {
    const x = side < 0 ? left : right
    const slot = typeof finish.sides === 'string' ? finish.sides : finish.sides[side<0?0:1]
    const points = side < 0 ? outline : [...outline].reverse()
    const cheek = mappedPanel(side<0?'left':'right',slot,points.map(point=>at(x,point)))
    cheek.uvCoords = points.map(([z,y])=>[side<0?(z-minZ)/(maxZ-minZ):(maxZ-z)/(maxZ-minZ),(y-minY)/(maxY-minY)])
    cheek.vertices2D = points.map(point => sideLayout(side,point))

    const edge = section(flapEdge)
    const a = outline[flapEdge], b = outline[following(flapEdge)]
    const reach = Math.min(3.8,width*.39)
    const thickness = .18
    const inset = 1.2
    const flatDepth = Math.hypot(reach,thickness)
    const tip = ([z,y]: Point, bevel: number, offset: number): Point => [z+edge.dz*bevel-edge.dy*offset,y+edge.dy*bevel+edge.dz*offset]
    const vertices: Vertex[] = [at(x,b),at(x,a),at(x-side*reach,tip(a,inset,thickness)),at(x-side*reach,tip(b,-inset,thickness))]
    const layout = [b,a,tip(a,inset,-flatDepth),tip(b,-inset,-flatDepth)].map(point=>sideLayout(side,point))
    if (side > 0) { vertices.reverse(); layout.reverse() }
    const flap = mappedPanel(`${side<0?'left':'right'}-inside-flap`,'workshop-glue',vertices)
    flap.vertices2D = layout
    return [cheek,flap]
  })
  return {id,name,isAccessory:true,faces:[...walls,...cheeks]}
}
