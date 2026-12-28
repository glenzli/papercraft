import type { SchemaPart } from '../../../papercraftSchema'
import type { Vertex } from '../paperShapes'
import { mappedPanel } from '../physicalParts'

/** The open rolled tread bonds to two discs using full-width folding feet, without individual facet tabs. */
export function smallTyre(id:string, x:number, z:number, radius:number, width:number, hubSlot:string, treadSlot:string, steps=10): SchemaPart[] {
  const polygonRadius=radius/Math.cos(Math.PI/steps)
  const ring=(edge:number) => Array.from({length:steps},(_,i):Vertex=>{
    const angle=(2*i+1)*Math.PI/steps
    return [edge,radius+polygonRadius*Math.cos(angle),z+polygonRadius*Math.sin(angle)]
  })
  const inner=ring(x-width/2),outer=ring(x+width/2)
  // The slip joint sits on top of the tyre. Its integral tongue underlaps the first facet.
  const seamEnd=(edge:Vertex[]):Vertex=>[edge[0][0],edge[0][1],edge[0][2]-.16]
  const treads = inner.map((p,i)=>{
    const nextInner=inner[i+1]??seamEnd(inner),nextOuter=outer[i+1]??seamEnd(outer)
    const face=mappedPanel(`facet-${i}`,treadSlot,[p,nextInner,nextOuter,outer[i]])
    face.uvCoords=[[0,1],[0,0],[1,0],[1,1]]
    face.rollGroup=id
    return face
  })
  const underlap=(edge:Vertex[]):Vertex=>{
    const span=Math.hypot(edge[1][1]-edge[0][1],edge[1][2]-edge[0][2])
    const t=Math.min(2.6/span,.9)
    return [edge[0][0],edge[0][1]+(edge[1][1]-edge[0][1])*t-.23,edge[0][2]+(edge[1][2]-edge[0][2])*t]
  }
  const lap=mappedPanel('tread-lap',treadSlot,[seamEnd(inner),underlap(inner),underlap(outer),seamEnd(outer)])
  lap.uvCoords=[[0,1],[0,0],[1,0],[1,1]]
  const discFace=(name:string,vertices:Vertex[])=>{
    const face=mappedPanel(name,hubSlot,vertices)
    face.uvCoords=vertices.map(([,y,cz])=>[.5+(cz-z)/(2*polygonRadius),y/(2*radius)])
    return face
  }
  const foot=(ring:Vertex[], name:string, reverse:boolean) => {
    const a=ring[steps/2-1],b=ring[steps/2]
    const points:Vertex[]=[a,b,[b[0],b[1]+radius*.28,b[2]],[a[0],a[1]+radius*.28,a[2]]]
    return discFace(name,reverse?points.reverse():points)
  }
  return [
    {id:`${id}-tread`,name:'轮胎围带 / Tyre wrap',isAccessory:true,faces:[...treads,lap,foot(inner,'inner-foot',true),foot(outer,'outer-foot',false)]},
    {id:`${id}-inner`,name:'内轮盘 / Inner wheel disc',isAccessory:true,faces:[discFace('disc',[...inner].reverse())]},
    {id:`${id}-outer`,name:'外轮盘 / Outer wheel disc',isAccessory:true,faces:[discFace('disc',outer)]},
  ]
}
