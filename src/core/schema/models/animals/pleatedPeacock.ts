import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { foldedDeck, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import { boxPart, mappedPanel } from '../transport/physicalParts'
import { wrappedProfile } from '../transport/expanded/workshopFolds'
import type { Vertex } from '../transport/paperShapes'

export const PLEATED_PEACOCK_ID='pleated-peacock'
const facets=18
const halfAngle=75*Math.PI/180
const corrugation=2.7*Math.PI/180
const lean=11*Math.PI/180
const step=2*halfAngle/facets
const openStep=Math.acos(Math.cos(corrugation)**2*Math.cos(step)-Math.sin(corrugation)**2)
const tailY=9
const tailZ=-27
const saddleTop=26
const middle=facets/2

function outerRadius(index:number) {
  const taper=7*Math.pow(Math.abs(index-middle)/middle,1.25)
  return 74-taper-(index%2===0?4.8:0)
}

export const PEACOCK_FAN_ART={halfWidth:80,low:-6,high:79,step:openStep,facets,middle}
export const PEACOCK_EYES=Array.from({length:facets/2},(_,i)=>{
  const ridge=2*i+1
  return { angle:openStep*(ridge-middle),radius:outerRadius(ridge)-15 }
})

function rayDirection(index:number):Vertex {
  const angle=step*(index-middle)
  const y=Math.cos(angle)*Math.cos(corrugation)
  const z=(index%2===0?-1:1)*Math.sin(corrugation)
  return [Math.sin(angle)*Math.cos(corrugation),y*Math.cos(lean)+z*Math.sin(lean),z*Math.cos(lean)-y*Math.sin(lean)]
}

const rays=Array.from({length:facets+1},(_,index)=>rayDirection(index))
const developed=rays.map((_,index)=>{
  const angle=openStep*(index-middle)
  return [Math.sin(angle),Math.cos(angle)]
})

function innerRadius(index:number) {
  // The two middle facets end at a common horizontal line for their saddle flaps.
  return Math.abs(index-middle)<=3 ? (saddleTop-tailY)/rays[index][1] : 17.7
}

function blend(a:number,b:number,t:number) {
  return a+(b-a)*t
}

function fan(back:boolean):SchemaPart {
  const slot=back?'peacock-fan-rear':'peacock-fan-front'
  const offset=back?-.52:0
  const spatial=(index:number,t:number,r:number):Vertex=>[
    r*blend(rays[index][0],rays[index+1][0],t),
    tailY+r*blend(rays[index][1],rays[index+1][1],t),
    tailZ+offset+r*blend(rays[index][2],rays[index+1][2],t),
  ]
  const {halfWidth,low,high}=PEACOCK_FAN_ART
  const faces=rays.slice(0,-1).map((_,index)=>{
    const before=outerRadius(index), after=outerRadius(index+1)
    const outline:CutPoint[]=[
      [0,innerRadius(index)],[1,innerRadius(index+1)],[1,after],
      [.75,blend(before,after,.75)+1.1],[.5,blend(before,after,.5)+1.6],
      [.25,blend(before,after,.25)+1.1],[0,before],
    ]
    if(back)outline.reverse()
    const face=mappedPanel(`pleat-${index}`,slot,outline.map(([t,r])=>spatial(index,t,r)))
    const flat=outline.map(([t,r]):CutPoint=>[
      r*blend(developed[index][0],developed[index+1][0],t),
      r*blend(developed[index][1],developed[index+1][1],t),
    ])
    face.vertices2D=flat.map(([x,y])=>[x,-y])
    face.uvCoords=flat.map(([x,y])=>[.5+x/(2*halfWidth),(y-low)/(high-low)])
    return face
  })
  const at=back?middle:middle-1
  const left=spatial(at,0,innerRadius(at)),right=spatial(at,1,innerRadius(at+1))
  const foot=(t:number):Vertex=>[
    blend(left[0],right[0],t),saddleTop,blend(left[2],right[2],t)+(back?-4.7:5.3),
  ]
  faces.push(mappedPanel('saddle-foot','peacock-hardware',[right,left,foot(.18),foot(.82)]))
  return {id:back?'peacock-tail-back':'peacock-tail-front',
    name:back?'C 反面扇羽 / Reverse fan':'B 眼斑扇羽 / Eyespot fan',faces,isAccessory:back}
}

const torso=wrappedProfile('peacock-torso','E 折叠躯干 / Body wrap',[
  [-24,19],[-18,16],[9,16],[16,18],[22,21],[22,27],[18,32],[13,36],[-1,36],[-10,34],[-19,29],[-24,26],
],-9.6,9.6,{walls:['peacock-belly','peacock-belly','peacock-belly','peacock-belly','peacock-body',
  'peacock-body','peacock-body','peacock-hardware','peacock-body','peacock-body','peacock-body','peacock-hardware'],
  sides:'peacock-coverts'},1,7)
for(const face of torso.faces.filter(face=>['band-2','band-3','band-4','band-5','band-6'].includes(face.id))) {
  face.slotName='peacock-chest'
  face.uvCoords=face.vertices3D.map(([x,y])=>[(x+9.6)/19.2,(y-16)/20])
}
const neck=wrappedProfile('peacock-neck','F 弧颈与头 / Neck and head',[
  [4,36],[12.5,36],[15.5,41],[17.9,46],[20.1,51],[25.3,54],[27.5,57],[27.5,61],
  [25.4,63.4],[23.4,64],[20,64],[16.8,61.7],[14.5,55.4],[12.5,49],[10.4,43],[7,38],
],-3.8,3.8,{walls:'peacock-body',sides:'peacock-neck-side'},0,6)
for(const {part,slot,minZ,span,minY,height} of [
  {part:torso,slot:'peacock-coverts',minZ:-24,span:46,minY:16,height:20},
  {part:neck,slot:'peacock-neck-side',minZ:4,span:23.5,minY:36,height:28},
]) {
  for(const face of part.faces.filter(face=>face.slotName===slot)) {
    face.uvCoords=face.vertices3D.map(([,y,z])=>[(z-minZ)/span,(y-minY)/height])
  }
}

const leftBill:Vertex=[-3.2,57.3,27.5]
const rightBill:Vertex=[3.2,57.3,27.5]
const billBridge:Vertex=[0,60.4,27.5]
const beakTip:Vertex=[0,57.2,33.1]
const bill:SchemaPart={
  id:'peacock-bill',name:'G1 短喙 / Folded bill',isAccessory:true,
  faces:[
    mappedPanel('face-right','peacock-bill',[rightBill,billBridge,beakTip]),
    mappedPanel('face-left','peacock-bill',[billBridge,leftBill,beakTip]),
    mappedPanel('bill-foot','peacock-hardware',[leftBill,billBridge,[-.7,58,27.5],[-2.5,57,27.5]]),
  ],
}

const crestOutline:CutPoint[]=[
  [-1.7,0],[1.7,0],[1.6,2.3],[4.7,7.1],[4.4,8.2],[3.3,8.3],[.9,4],
  [.7,8.9],[-.1,9.8],[-1.2,9.5],[-.7,4.1],[-3.9,7.9],[-5,7.4],[-4.7,6.2],[-1.5,2.3],
]
const crest:SchemaPart={id:'peacock-crest',name:'G2 三羽小冠 / Three-feather crest',isAccessory:true,faces:[
  mappedPanel('tufts','peacock-crest',crestOutline.map(([x,y])=>[x,64+y,22-y*.22])),
  mappedPanel('crest-foot','peacock-hardware',[[-1.7,64,22],[1.7,64,22],[1.7,64,24.6],[-1.7,64,24.6]]),
]}

const saddle=boxPart('peacock-tail-saddle','D 尾座纸夹 / Tail saddle',-6.8,6.8,19,saddleTop,-38,-24,'peacock-hardware')
const feet:SchemaPart={
  id:'peacock-paired-feet',name:'H 连体双足 / Paired folded feet',isAccessory:true,
  faces:[
    mappedPanel('leg-bridge','peacock-belly',[[-6,16,2],[-6,16,7],[6,16,7],[6,16,2]]),
    ...[-1,1].flatMap(sign=>{
      const a:Vertex=[sign*7.4,5,1],b:Vertex=[sign*7.4,5,6]
      const front:Vertex=[sign*6,16,7]
      return [mappedPanel(`shin-${sign}`,'peacock-feet',[[sign*6,16,2],front,b,a]),
        mappedPanel(`shin-front-${sign}`,'peacock-feet',[front,[sign*4.25,16,7.46],[sign*5.65,5,6.46],b]),
        mappedPanel(`toe-${sign}`,'peacock-feet',[a,b,[sign*11.5,5,6],[sign*11.5,5,1]])]
    }),
  ],
}
const base=foldedDeck('peacock-base','A 折边底台 / Chamfered base',[
  [-32,-41],[29,-41],[38,-29],[38,15],[32,27],[-31,27],[-38,17],[-38,-31],
],5,0,'peacock-base','peacock-base-edge')
const baseTop=base.faces[0]
baseTop.uvCoords=baseTop.vertices3D.map(([x,,z])=>[(x+38)/76,(z+41)/68])

const parts=[fan(false),fan(true),saddle,torso,neck,bill,crest,base,feet]
export const pleatedPeacock:PapercraftModelSchema={
  id:PLEATED_PEACOCK_ID,version:'2.0',category:'animal',
  name:'折羽孔雀',nameEn:'Pleated paper peacock',
  description:'九枚羽眼随放射折褶展开，反面印细羽轴。两张扇页贴合后由尾座撑成开屏，细颈、小羽冠和侧翼保留侧面轮廓。',
  descriptionEn:'Nine eyespots spread over radial pleats, with feather shafts on the reverse. A paper saddle holds the double-sided fan behind a slim neck and small crest.',
  difficulty:'hard',recommendedAge:'13+',estimatedTime:'65–95 分钟',dimensions:paperDimensions(parts),parts,
  assemblySteps:[
    {text:'分别剪 B、C 扇页，保留尾根短脚。从中心沿红蓝线交替折出扇褶，先试叠，翻面时让两个印刷面都朝外。',
      textEn:'Cut fans B and C, keeping the short root feet. Work outward from the centre and alternate the scores as marked. Nest the fans with the printed faces outward.'},
    {text:'B、C 每两三道褶点一点胶，压齐羽缘。两组尾根短脚向相反方向折，留给尾座 D 粘合。',
      textEn:'Spot-glue B to C every few pleats and align their scalloped edges. Fold the two sets of root feet in opposite directions to grip saddle D.'},
    {text:'按编号合拢 E 身体和 F 颈部，F 贴在 E 前半较平的顶面。先贴 G1 短喙，再把 G2 的短脚贴到头顶。',
      textEn:'Match the seam numbers on body E and neck F. Seat F on the flat front of E, fit bill G1, then glue the foot of crest G2 onto the crown.'},
    {text:'底台 A 的矮边向下折，将 H 双足的宽趾贴在底台标记内，横桥贴在腹下。D 短边贴臀部，把 B、C 的尾根短脚粘在 D 顶面，胶干前把扇屏扶正。',
      textEn:'Fold the short edges of base A down. Glue the toes of H to the deck marks and its bridge to the belly. Butt saddle D against the rump and glue both fan feet to its top. Check that the fan stands square while the glue sets.'},
  ],
}
