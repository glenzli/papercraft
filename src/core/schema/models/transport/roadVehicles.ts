import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { profilePrism, type Vertex } from './paperShapes'
import { boxPart, mappedPanel, rollWheelArches, wheelArchProfile, wheelPart, singleTransport } from './physicalParts'
const wheels=(inner:number,z:number)=>['fl','fr','rl','rr'].map(label=>wheelPart(label,label.endsWith('l')?-1:1,inner,label.startsWith('f')?z:-z,true))
const wheelSteps=[
  {text:'先用圆笔杆把轮胎围带卷成圆弧，再闭合接头，贴外轮片及带方框的内轮片。FL/FR 是左前和右前，RL/RR 是左后和右后。',textEn:'Pre-curve the tyre belt around a round pen before closing its seam. Glue on the outer disc and square-marked inner disc. FL/FR are front left/right and RL/RR are rear left/right.'},
  {text:'先把前后两根横轴架与中间纵梁粘好，再把纵梁上表面贴车壳底面，轮拱下方留空。按 FL/FR/RL/RR 对准轮片与轴架端面的方框，三角朝上，四轮同时落地。',textEn:'Glue both axle blocks to the central beam, then fix the beam top to the flat shell underside. Keep the arches open. Match FL/FR/RL/RR wheel squares to the axle ends with their triangles up.'},
  {text:'车轮是静态粘合结构，无旋转轴。使用 180–220 g/m² 纸；先试装轮拱间隙与四轮水平，胶干后再移动。',textEn:'Wheels are glued static parts without rotating axles. Use 180–220 gsm stock. Dry-fit arch clearance and four-wheel alignment, then let the glue dry before handling.'}
]

function carFrame(id:string, halfWidth:number, wheelMount:number, centre:number) {
  const pad=7, zEnd=centre-pad/2
  const beam=boxPart(id,'高地隙纵梁 / Raised spine',-halfWidth,halfWidth,6,13,-zEnd,zEnd,'frame')
  const axles=([-1,1] as const).map(sign=>{
    const z=sign*centre,code=sign<0?'r':'f'
    const axle=boxPart(`${id}-${code}`,sign<0?'后轴架 / Rear axle block':'前轴架 / Front axle block',-wheelMount,wheelMount,6,13,z-pad/2,z+pad/2,'frame')
    for(const face of axle.faces) {
      const x=face.vertices3D[0][0]
      if(Math.abs(x)!==wheelMount||!face.vertices3D.every(point=>point[0]===x))continue
      face.slotName=`wheel_mount_${code}${x<0?'l':'r'}`
      face.uvCoords=face.vertices3D.map(([,y,zAt])=>[.5-Math.sign(x)*(zAt-z)/pad,(y-6)/pad])
    }
    return axle
  })
  return [beam,...axles]
}

/** Print the two curved liners as bands with wide end flanges, clear of the painted side shells. */
function archLiners(body:SchemaPart):SchemaPart[] {
  rollWheelArches(body,2)
  const liners=['wheel-arch-1','wheel-arch-2'].map((group,index)=>{
    const skin=body.faces.filter(face=>face.rollGroup===group).map(source=>({
      ...mappedPanel(source.id,source.slotName,source.vertices3D),uvCoords:source.uvCoords,rollGroup:source.rollGroup,
    }))
    const first=skin[0].vertices3D, last=skin.at(-1)!.vertices3D
    const extension=(a:Vertex,b:Vertex,dz:number,id:string)=>mappedPanel(id,'bottom',
      [a,b,[b[0],b[1],b[2]+dz],[a[0],a[1],a[2]+dz]])
    return {id:`${body.id}-liner-${index}`,name:index===0?'后轮拱卷片 / Rear arch liner':'前轮拱卷片 / Front arch liner',isAccessory:true,faces:[
      ...skin,extension(first[1],first[0],-4,'rear-foot'),extension(last[3],last[2],4,'front-foot'),
    ]}
  })
  body.isAccessory=true
  body.faces=body.faces.filter(face=>!face.rollGroup).map(face=>{
    const order=face.id==='right' ? face.vertices3D.map((_,i)=>face.vertices3D.length-1-i) : face.vertices3D.map((_,i)=>i)
    return {...mappedPanel(face.id,face.slotName,order.map(i=>face.vertices3D[i]),face.name),uvCoords:order.map(i=>face.uvCoords[i])}
  })
  return liners
}

const archStep={text:'用圆笔预弯两条独立的轮拱卷片。每条卷片从车壳内侧贴入轮拱，两端宽翼贴住底面，再沿弧边压实。',
  textEn:'Pre-curve both arch liners around a round pen. Fit them from inside the shell, bond their broad end flanges to the floor, and press along the arch edges.'}

function pickupBedRail(id:string,name:string,start:[number,number],end:[number,number],inward:[number,number]):SchemaPart {
  const section=[[0,27],[0,42],[1.45,42],[1.45,27],[4.75,27]]
  const slots=['bed_exterior','bed_rim','bed_side','pickup_deck']
  const at=([x,z]:[number,number],depth:number,y:number):Vertex=>[x+depth*inward[0],y,z+depth*inward[1]]
  return {id,name,isAccessory:true,faces:section.slice(0,-1).map(([depth,y],i)=>{
    const [nextDepth,nextY]=section[i+1]
    const face=mappedPanel(`fold-${i}`,slots[i],[at(start,depth,y),at(end,depth,y),at(end,nextDepth,nextY),at(start,nextDepth,nextY)])
    if(i===0) face.uvCoords=[[0,0],[1,0],[1,1],[0,1]]
    if(i===3) face.uvCoords=face.vertices3D.map(([x,,z])=>[(x+24)/48,(66-z)/132])
    return face
  })}
}
export const compactCarSchema:PapercraftModelSchema={
  version:'2.0',id:'compact-hatchback',name:'城市两厢车',nameEn:'City hatchback',category:'vehicle',difficulty:'medium',recommendedAge:'12+',estimatedTime:'55–75 分钟',
  description:'圆弧轮拱和离地底架，四个可卷的纸轮带多辐合金轮盘涂装。',descriptionEn:'Rounded recessed arches and a raised underframe, with curled paper tyre bands and illustrated multi-spoke alloy wheels.',dimensions:{length:110,width:50,height:42},
  parts:[profilePrism('hatchback-body','两厢车壳 / Hatchback shell',21,[...wheelArchProfile(110,[-33,33]),[55,24],[32,29],[15,42],[-28,42],[-55,29]],undefined,{minZ:-55,maxZ:55,minY:0,maxY:42}),...carFrame('hatchback-frame',12,17,33),...wheels(17,33)],
  assemblySteps:[{text:'先压折风挡、车顶与引擎盖，再按编号粘合左右侧墙和底部平直段。',textEn:'Score the windshield, roof and hood, then join the side walls and flat underside segments.'},archStep,...wheelSteps]
}
export const pickupSchema:PapercraftModelSchema={
  version:'2.0',id:'utility-pickup',name:'开放货斗皮卡',nameEn:'Open-bed pickup',category:'vehicle',difficulty:'medium',recommendedAge:'12+',estimatedTime:'70–95 分钟',
  description:'开放货斗、独立驾驶室与实体轮拱，四个独立纸轮采用六孔钢轮盘图案和块状胎纹。',descriptionEn:'Open bed, separate cab, real wheel arches, and four separately built wheels with six-hole steel-wheel artwork and block tread.',dimensions:{length:132,width:56,height:54},
  parts:[
    profilePrism('pickup-chassis','轮拱底盘 / Arched chassis',24,[...wheelArchProfile(132,[-44,44]),[66,27],[-66,27]],undefined,{minZ:-66,maxZ:66,minY:0,maxY:54}),
    profilePrism('pickup-cab','驾驶室 / Cab',24,[[-15,27],[66,27],[66,34],[42,34],[24,54],[-15,54]],['bottom','pickup-headlamps','hood','windshield','roof','cab_back'],{minZ:-66,maxZ:66,minY:0,maxY:54}),
    pickupBedRail('pickup-bed-left','左货斗围板 / Left bed rail',[-24,-64.55],[-24,-15],[1,0]),
    pickupBedRail('pickup-bed-right','右货斗围板 / Right bed rail',[24,-15],[24,-64.55],[-1,0]),
    pickupBedRail('pickup-bed-tail','双面尾门 / Fold-over tailgate',[24,-66],[-24,-66],[0,1]),
    ...carFrame('pickup-frame',14,20,44),...wheels(20,44)
  ],
  assemblySteps:[
    {text:'闭合带轮拱的底盘和驾驶室。驾驶室贴在 CAB 平台上，驾驶室后壁直接作为货斗前壁。轮拱上方保留 4 毫米连接带。',textEn:'Close the arched chassis and cab. Fit the cab over CAB so its back wall also forms the front of the bed. Preserve the 4 mm web above each arch.'},
    {text:'沿三片货斗围板的细顶边翻折，内外露出各自的涂装。木纹贴翼压在底盘后部木平台上，尾门夹在两侧围板后方。',textEn:'Fold each bed rail over its narrow rim so the printed sides face out and in. Glue the wood-toned feet onto the rear deck and butt the tailgate against the side rails.'},archStep,...wheelSteps
  ]
}
export const compactCarConsist=singleTransport(compactCarSchema,'compact-hatchback-consist','hatchback-coral')
const hatchFaces=compactCarSchema.parts[0].faces
hatchFaces.slice(2,-6).forEach(f=>{f.slotName='bottom'})
;['front','hood','windshield','roof','rear_window','back'].forEach((slot,i)=>{hatchFaces[hatchFaces.length-6+i].slotName=slot})
hatchFaces.at(-1)!.uvCoords=hatchFaces.at(-1)!.vertices3D.map(([x,y])=>[.5-x/42,(y-13)/16])
compactCarSchema.parts.push(...archLiners(compactCarSchema.parts[0]))
const chassisFaces=pickupSchema.parts[0].faces
chassisFaces.slice(2,-3).forEach(f=>{f.slotName='bottom'})
chassisFaces.at(-3)!.slotName='pickup-bumper'
chassisFaces.at(-2)!.slotName='pickup_deck'
chassisFaces.at(-1)!.uvCoords=chassisFaces.at(-1)!.vertices3D.map(([x,y])=>[.5-x/48,y/27])
const cabBack=pickupSchema.parts[1].faces.find(face=>face.slotName==='cab_back')!
cabBack.uvCoords=cabBack.vertices3D.map(([x,y])=>[.5-x/48,(y-27)/27])
pickupSchema.parts.push(...archLiners(pickupSchema.parts[0]))
export const pickupConsist=singleTransport(pickupSchema,'utility-pickup-consist','pickup-mist-violet')
