import { ShapeUtils, Vector2 } from 'three'
import type { SchemaFace, SchemaPart } from '../../papercraftSchema'
export type Vertex = [number, number, number]

export interface ChamferedSection {
  z: number
  halfWidth: number
  floor: number
  roof: number
  lowerBevel: number
  upperBevel: number
}

/** Matching 45-degree bevels keep the panels between sections planar. */
export function chamferedRing({ z, halfWidth, floor, roof, lowerBevel, upperBevel }: ChamferedSection): Vertex[] {
  const lower = halfWidth - lowerBevel
  const upper = halfWidth - upperBevel
  return [
    [-lower, floor, z], [lower, floor, z],
    [halfWidth, floor + lowerBevel, z], [halfWidth, roof - upperBevel, z],
    [upper, roof, z], [-upper, roof, z],
    [-halfWidth, roof - upperBevel, z], [-halfWidth, floor + lowerBevel, z],
  ]
}

/** Connect adjacent, equally sampled cross-sections running toward +Z. */
export function loftFaces(
  rings: Vertex[][],
  makeFace: (vertices: Vertex[], side: number, band: number) => SchemaFace,
): SchemaFace[] {
  return rings.slice(0, -1).flatMap((ring, band) => ring.map((vertex, side) => {
    const next = (side + 1) % ring.length
    const ahead = rings[band + 1]
    return makeFace([vertex, ring[next], ahead[next], ahead[side]], side, band)
  }))
}

/** Planar polygon with an explicit artwork projection; physical units are millimetres. */
export function panel(id:string,slotName:string,vertices3D:Vertex[],uvCoords:[number,number][],name=id):SchemaFace {
  // Newell's normal also handles silhouettes beginning with collinear points.
  const n=[0,0,0]
  vertices3D.forEach((a,i)=>{const b=vertices3D[(i+1)%vertices3D.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])})
  const axis=n.map(Math.abs).indexOf(Math.max(...n.map(Math.abs)))
  const points=vertices3D.map(v=>new Vector2(v[(axis+1)%3],v[(axis+2)%3]))
  return {id,name,slotName,vertices3D,vertices2D:[],uvCoords:uvCoords.map(([u,v])=>[1-u,v]),indices:ShapeUtils.triangulateShape(points,[]).flat()}
}

/** Closed extruded silhouette. The two side UVs have opposite longitudinal directions. */
export function profilePrism(id:string,name:string,halfWidth:number,profile:[number,number][],slots?:string[],frame?:{minZ:number;maxZ:number;minY:number;maxY:number}):SchemaPart {
  const minZ=frame?.minZ??Math.min(...profile.map(p=>p[0])),maxZ=frame?.maxZ??Math.max(...profile.map(p=>p[0]))
  const minY=frame?.minY??Math.min(...profile.map(p=>p[1])),maxY=frame?.maxY??Math.max(...profile.map(p=>p[1]))
  const sides=[-1,1].map(sign=>panel(sign<0?'left':'right','side_'+(sign<0?'left':'right'),profile.map(([z,y]):Vertex=>[sign*halfWidth,y,z]),profile.map(([z,y]):[number,number]=>[sign<0?(maxZ-z)/(maxZ-minZ):(z-minZ)/(maxZ-minZ),(y-minY)/(maxY-minY)]),name))
  const edges=profile.map(([z,y],i)=>{
    const [q,r]=profile[(i+1)%profile.length],slot=slots?.[i]||(y===minY&&r===minY?'bottom':y===maxY&&r===maxY?'roof':q===z?(z===maxZ?'front':'back'):'roof')
    return panel(`edge-${i}`,slot,[[-halfWidth,y,z],[halfWidth,y,z],[halfWidth,r,q],[-halfWidth,r,q]],[[1,0],[0,0],[0,1],[1,1]],name)
  })
  return {id,name,faces:[...sides,...edges]}
}

/** A sheet wing and its real 6 mm mounting flange share a scored root edge. */
export function mountedWing(id:string,name:string,sign:number,span:number,rootFront:number,rootRear:number,tipFront:number,tipRear:number,atlas:{slot:string;span:number}):SchemaPart {
  const root=12,y=15,height=6
  const points:Vertex[]=[[sign*root,y,rootFront],[sign*span,y,tipFront],[sign*span,y,tipRear],[sign*root,y,rootRear]]
  return {id,name,isAccessory:true,faces:[
    panel('wing',atlas.slot,points,points.map(([x,,z]):[number,number]=>[.5+x/atlas.span,(z+80)/160]),name),
    panel('mount','wing_mount',[[sign*root,y,rootRear],[sign*root,y,rootFront],[sign*root,y+height,rootFront],[sign*root,y+height,rootRear]],(sign<0?[[1,0],[0,0],[0,1],[1,1]]:[[0,0],[1,0],[1,1],[0,1]]),'安装翼 / Mounting flange')
  ],unfoldRegions:undefined}
}
