import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, foldedDeck, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import { boxPart, mappedPanel } from '../transport/physicalParts'
import type { Vertex } from '../transport/paperShapes'

export const STARLIGHT_DRIFTER_ID='starlight-drifter'
const sides=12
type Ring={y:number;r:number}
const domeRings:Ring[]=[{y:99,r:8},{y:89,r:25},{y:71,r:38},{y:61,r:34}]
const interp=(a:number,b:number,t:number)=>a+(b-a)*t
function ringPoint(ring:Ring,index:number):Vertex {
  const angle=index*2*Math.PI/sides
  return [ring.r*Math.sin(angle),ring.y,ring.r*Math.cos(angle)]
}

function collars(ring:Ring,stem:string) {
  return [0,3,6,9].map(i=>{
    const a=ringPoint(ring,i),b=ringPoint(ring,i+1)
    const tip=(t:number):Vertex=>[interp(a[0],b[0],t)*.87,ring.y,interp(a[2],b[2],t)*.87]
    return mappedPanel(`${stem}-${i}`,'drifter-core',[b,a,tip(.14),tip(.86)])
  })
}

function domeBand(index:number):SchemaPart {
  const top=domeRings[index],bottom=domeRings[index+1]
  const id=`drifter-band-${index}`
  const faces=Array.from({length:sides},(_,side)=>{
    const place=([u,t]:CutPoint):Vertex=>{
      const ring={y:interp(top.y,bottom.y,t),r:interp(top.r,bottom.r,t)}
      const a=ringPoint(ring,side),b=ringPoint(ring,side+1)
      return [interp(a[0],b[0],u),ring.y,interp(a[2],b[2],u)]
    }
    const outline:CutPoint[]=index===2 ? [[0,0],[1,0],[1,1],[.78,1.15],[.5,1.25],[.22,1.15],[0,1]]
      : [[0,0],[1,0],[1,1],[0,1]]
    const windows:CutPoint[][]=index===1&&side%2===0
      ? [[[.5,.27],[.66,.48],[.63,.59],[.5,.72],[.37,.59],[.34,.48]]] : []
    const face=cutPanel(`panel-${side}`,'drifter-bell',outline,windows,place,
      ([u,t])=>[(side+u)/sides,(interp(top.y,bottom.y,t)-58)/43],true)
    face.rollGroup=id
    return face
  })
  // The band joints meet on shelves inside the bell, clear of the printed wall.
  if(index<2)faces.push(...collars(bottom,'lower-shelf'))
  if(index>0)faces.push(...collars(top,'upper-shelf'))
  if(index===0) {
    for(let i=0;i<sides;i+=3) {
      const a=ringPoint(top,i),b=ringPoint(top,i+1)
      const inward=([x,y,z]:Vertex):Vertex=>[x*.64,y,z*.64]
      faces.push(mappedPanel(`cap-foot-${i}`,'drifter-hardware',[a,b,inward(b),inward(a)]))
    }
  }
  return {id,name:[ 'A 灯冠围带 / Crown band','B 镂空灯腹 / Pierced bell','C 波瓣下摆 / Scalloped skirt' ][index],
    isAccessory:index!==1,faces}
}

const ringOutline=(radius:number,count=8):CutPoint[]=>Array.from({length:count},(_,i)=>{
  const angle=i*2*Math.PI/count
  return [radius*Math.sin(angle),radius*Math.cos(angle)]
})
const crown=foldedDeck('drifter-crown','D1 顶盖 / Crown cap',ringOutline(9.2),99,102,'drifter-hardware','drifter-hardware')
const eye:SchemaPart={id:'drifter-eye',name:'D2 悬挂穿孔 / Suspension eye',isAccessory:true,faces:[
  cutPanel('eye','drifter-hardware',[[-6,99],[6,99],[5.5,105],[3.2,108],[-3.2,108],[-5.5,105]],
    [ringOutline(2.1).map(([x,h]):CutPoint=>[x,103.7+h])],([x,y])=>[x,y,0],([x,y])=>[(x+6)/12,(y-99)/9]),
  mappedPanel('eye-foot','drifter-hardware',[[6,99,0],[-6,99,0],[-6,99,4],[6,99,4]]),
]}
const core=boxPart('drifter-core','E 内撑纸柱 / Internal spine',-4,4,69,99,-4,4,'drifter-core')
const holder=foldedDeck('drifter-tentacle-disc','F 内胆触须盘 / Streamer carrier',ringOutline(20),69,71.5,'drifter-carrier','drifter-core')
const lower=holder.faces[0]
lower.uvCoords=lower.vertices3D.map(([x,,z])=>[(x+20)/40,(z+20)/40])

function streamer(index:number):SchemaPart {
  const angle=(index+.5)*Math.PI/3
  const radial=[Math.sin(angle),Math.cos(angle)]
  const tangent=[radial[1],-radial[0]]
  const rows=Array.from({length:15},(_,step)=>{
    const t=step/14
    return {
      y:interp(69,4+(index%3)*4,t),
      r:15.6+19*t+4.8*Math.sin(2.5*Math.PI*t+index*.81)*Math.sin(Math.PI*t),
      drift:4.4*Math.sin(Math.PI*t)*Math.sin(index*.91),
      half:interp(3,.91,t**1.2),
      gap:.56+3.1*Math.max(0,1-t/.28),
    }
  })
  const at=(row:typeof rows[number],side:-1|1,inside:boolean):Vertex=>{
    const r=row.r-(inside?row.gap:0)
    const off=row.drift+side*row.half
    return [r*radial[0]+off*tangent[0],row.y,r*radial[1]+off*tangent[1]]
  }
  const id=`drifter-streamer-${index+1}`
  const faces=[false,true].flatMap(inside=>rows.slice(0,-1).map((row,i)=>{
    const next=rows[i+1],name=inside?'inside':'outside'
    const vertices=[at(row,1,inside),at(row,-1,inside),at(next,-1,inside),at(next,1,inside)]
    if(inside)vertices.reverse()
    const face=mappedPanel(`${name}-${i}`,(index%2===0)!==inside?'drifter-ribbon-bright':'drifter-ribbon-dark',vertices)
    face.rollGroup=`${id}-${name}`
    face.uvCoords=vertices.map(([,y],corner)=>[corner===0||corner===3?1:0,(y-4)/65])
    return face
  }))
  const root=rows[0]
  faces.push(mappedPanel('streamer-foot','drifter-core',[at(root,-1,false),at(root,1,false),at(root,1,true),at(root,-1,true)]))
  return {id,name:`G${index+1} 卷曲触须 / Curled streamer`,isAccessory:true,faces}
}

const parts=[domeBand(0),domeBand(1),domeBand(2),crown,eye,core,holder,...Array.from({length:6},(_,i)=>streamer(i))]
export const starlightDrifter:PapercraftModelSchema={
  id:STARLIGHT_DRIFTER_ID,version:'2.0',category:'animal',name:'星灯浮灵',nameEn:'Starlight drifter',
  description:'原创幻想生物。三道卷纸灯腹、六个真正镂空的星窗和六束长短错落的卷曲触须。顶端纸环可穿线悬挂。',
  descriptionEn:'An original imaginary creature made from three rolled bell bands, six cut-through star windows and six curled streamers. Thread the paper eye to hang it.',
  difficulty:'medium',recommendedAge:'12+',estimatedTime:'50–75 分钟',dimensions:paperDimensions(parts),parts,
  assemblySteps:[
    {text:'先裁开 B 的六个星窗和 D2 的穿孔，再剪外轮廓。A、B、C 用圆笔预卷，从各自接缝合成三个圈。',
      textEn:'Cut the six B star windows and the D2 hanging hole first. Pre-curve A, B and C around a pencil and close each band at its seam.'},
    {text:'A 在顶，B 居中，C 的波瓣朝下。每节交界的四个小翼朝内折，先对齐接缝和圆边，再把相对的小翼贴平。',
      textEn:'Stack A, B and C with the scallops downward. At each joint, fold the four tabs inward. Align the round edges and seam marks, then glue the matching shelves together.'},
    {text:'先把 E 内柱粘在 D1 底面，另一端粘 F。把内胆从上方放入后合顶盖，D2 的平脚贴在盖顶中心。',
      textEn:'Glue E below D1 and F at the lower end. Insert the core from above and seat the cap. Fold the foot of D2 flat at the cap centre.'},
    {text:'用圆笔分别把 G1–G6 的两面带出同向缓弧，再沿根部短折线合拢，使印刷面朝外。根脚粘在 F 六个印框内，胶干后穿细线悬挂。',
      textEn:'Curl both sides of G1–G6 in the same direction and close the two root folds so the print faces out. Glue their feet on the six marks on F. Once dry, thread the eye to hang it.'},
  ],
}
