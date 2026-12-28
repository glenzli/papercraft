import type { PapercraftModelSchema, SchemaPart } from '../../../papercraftSchema'
import { finishedBox } from '../../buildings/cityTransit'
import { paperDimensions } from '../../objects/paperDecorParts'
import { frontProfile } from '../../objects/solids'
import { mappedPanel } from '../physicalParts'
import type { Vertex } from '../paperShapes'
import { smallTyre } from './smallTyre'
import { wrappedProfile } from './workshopFolds'

export const CONSTRUCTION_VEHICLES = { excavator:'chuanlu-crawler-excavator',tipper:'chuanlu-site-tipper' } as const
const chassis={walls:'site-graphite',top:'site-graphite'}
const tray={walls:'site-tipper-inner',top:'site-tipper-inner'}

function hydraulicCylinder() {
  const start = { z:14.5, y:32 }
  const end = { z:26, y:46 }
  const length = Math.hypot(end.z-start.z,end.y-start.y)
  const at = (x:number, across:number, a:typeof start):Vertex =>
    [x,a.y+across*(end.z-start.z)/length,a.z-across*(end.y-start.y)/length]
  const section = [[8,-.72],[8,-1.8],[10.5,-1.8],[10.5,1.8],[8,1.8],[8,.72]]
  return {id:'chuanlu-boom-cylinder',name:'G 液压缸和活塞杆 / Hydraulic cylinder and piston',isAccessory:true,faces:[
    ...section.slice(0,-1).map(([x,w],index)=>{
      const [nextX,nextW]=section[index+1]
      const face=mappedPanel(`fold-${index}`,index===0||index===4?'workshop-glue':'site-hydraulic',
        [at(nextX,nextW,start),at(nextX,nextW,end),at(x,w,end),at(x,w,start)])
      face.uvCoords=[[0,1],[1,1],[1,0],[0,0]]
      return face
    }),
  ]}
}

function sideProfile(id:string,name:string,outline:[number,number][],left:number,right:number,walls:string[],front:string,back=front):SchemaPart {
  const part=frontProfile(id,name,outline,-right,-left,{front,back,walls})
  return {...part,faces:part.faces.map(face=>({...face,vertices3D:face.vertices3D.map(([z,y,x]):Vertex=>[-x,y,z])}))}
}

function machine(input:Omit<PapercraftModelSchema,'version'|'category'|'dimensions'|'recommendedAge'>,category:'vehicle'|'truck') {
  return {...input,version:'2.0',category,recommendedAge:'12+',dimensions:paperDimensions(input.parts)} satisfies PapercraftModelSchema
}

const excavator = machine({
  id:CONSTRUCTION_VEHICLES.excavator,name:'履带液压挖掘机',nameEn:'Crawler excavator',
  description:'两条独立圆鼻履带、斜玻璃驾驶室、分段挖臂、液压缸和带折弧的斗体，按固定挖掘姿态组装。',
  descriptionEn:'Separate rounded crawler tracks, a raked cab, two boom sections, a hydraulic cylinder and a curved bucket in a fixed digging pose.',
  difficulty:'medium',estimatedTime:'50–80 分钟',
  parts:[
    ...[[-15,-8],[8,15]].map(([left,right],i)=>wrappedProfile(`chuanlu-crawler-track-${i}`,`A${i+1} 履带 / Crawler track`,
      [[-16,0],[16,0],[21,1],[24,5],[21,10],[16,11],[-16,11],[-21,10],[-24,5],[-21,1]],left,right,
      {walls:'site-track-tread',sides:'site-track-side'},0,5)),
    finishedBox('chuanlu-track-frame','B 底架 / Track frame',[-15,15,11,16,-17,13],chassis),
    finishedBox('chuanlu-excavator-body','C 配重机舱 / Upper machinery',[-12,12,16,23,-20,12],
      {walls:'site-engine-hatches',top:'site-machine-amber'}),
    wrappedProfile('chuanlu-excavator-cab','D 驾驶室 / Glazed cab',[[-8,23],[10,23],[8,32],[3,38],[-8,38]],-11,-1,
      {walls:['site-graphite','site-cab-glass','site-cab-glass','site-machine-amber','site-machine-amber'],sides:'site-cab-door'},0,3),
    wrappedProfile('chuanlu-excavator-boom','E 大臂 / Main boom',[[1,23],[11,23],[23,39],[29,42],[29,49],[18,49],[9,38]],1,8,
      {walls:'site-machine-amber',sides:'site-boom-panel'},1,6),
    wrappedProfile('chuanlu-excavator-stick','F 斗杆 / Dip arm',[[29,42],[43,18],[48,18],[48,25],[38,42],[34,49],[29,49]],1.8,7.2,
      {walls:'site-machine-amber',sides:'site-stick-panel'},0,3),
    hydraulicCylinder(),
    wrappedProfile('chuanlu-excavator-bucket','H 弧背挖斗 / Bucket',[[38,7],[52,7],[57,11],[53,18],[48,18],[43,18],[38,14]],-1,10,
      {walls:['site-graphite','site-graphite','site-earth-tool','site-earth-tool','site-graphite','site-graphite','site-graphite'],sides:'site-bucket'},0,2),
  ],
  assemblySteps:[
    {text:'A、D、E、F、H 的侧板与围带是一片纸。沿折线围合，闭合长带端口后，把侧板自带的浅色贴翼压进内壁。',textEn:'Each A, D, E, F and H shell is one piece with hinged sides. Score the wrap, close its ends, then tuck the integral pale flaps into the shell.'},
    {text:'两条 A 平行摆好，B 搭在履带上，C 尾部朝后、D 靠左。E 脚贴在 C 右侧，再试合 F 和挖斗 H。',textEn:'Set both A tracks parallel under B. Point C aft and fit D on the left. Glue the foot of E to the right side of C and dry-fit F and bucket H.'},
    {text:'把 G 折成隆起的槽形，只在两条内折贴脚上涂胶。将它沿 E 的外侧斜贴，活塞杆朝斗杆。',textEn:'Fold G into a raised channel and glue only its two feet. Align it along the outer boom, with the piston pointing toward the dip arm.'},
  ],
},'vehicle')

function tipperSide(sign:-1|1,index:number) {
  const x=sign*11.4
  const panel=mappedPanel('sheet','site-tipper-side',[[x,16,-32],[x,16,9],[x,26,9],[x,25,-21],[x,22,-32]])
  const base=mappedPanel('glue-foot','site-tipper-inner',[[x,16,-32],[x,16,9],[x-sign*3,16,9],[x-sign*3,16,-32]])
  return {id:`chuanlu-tipper-bed-wall-${index}`,name:`E${index+1} 货斗侧板 / Body side`,isAccessory:true,faces:[panel,base]}
}

const tipper = machine({
  id:CONSTRUCTION_VEHICLES.tipper,name:'三轴工地自卸车',nameEn:'Three-axle site tipper',
  description:'六只带胎面的立体纸轮、双折驾驶室和露出内侧加强纹的独立货斗，适合与工地纸路组合。',
  descriptionEn:'Six separate treaded wheels, a raked cab and an open ribbed load body fit the construction-site road modules.',
  difficulty:'medium',estimatedTime:'50–85 分钟',
  parts:[
    finishedBox('chuanlu-tipper-frame','A 车架 / Chassis',[-9,9,6.3,10.5,-33,32],chassis),
    ...([-1,1] as const).flatMap(sign=>[-23,-13,22].flatMap((z,i)=>smallTyre(`chuanlu-tipper-${sign<0?'left':'right'}-${i}`,sign*10.75,z,4.3,3.5,'site-truck-hub','site-truck-tread'))),
    sideProfile('chuanlu-tipper-cab','C 驾驶室 / Tip truck cab',[[9,10.5],[32,10.5],[32,19],[30,24],[26,32],[12,32],[9,29]],-10.6,10.6,
      ['site-graphite','site-truck-grille','site-truck-glass','site-truck-glass','site-machine-amber','site-machine-amber','site-machine-amber'],'site-truck-door'),
    finishedBox('chuanlu-tipper-floor','D 货斗底与纵梁 / Load floor and subframe',[-11.4,11.4,10.5,16,-32,9],tray),
    ...([-1,1] as const).map(tipperSide),
    finishedBox('chuanlu-tipper-tail','F 尾门 / Tailgate',[-8.4,8.4,16,22,-32,-27],{walls:'site-tipper-side',top:'site-tipper-inner'}),
    finishedBox('chuanlu-tipper-head-board','G 防护头板 / Headboard',[-8.4,8.4,16,26,4,9],tray),
  ],
  assemblySteps:[
    {text:'把每条轮带卷在对应轮盘边缘，末端窄翼叠进围带内。胎底两翼贴住轮盘，六只轮贴车架两侧，接缝朝上。',textEn:'Roll each tyre around its matching discs, tucking the narrow tongue under the first facet. Glue both lower flanges to the discs and fit all six wheels level against the chassis, seams up.'},
    {text:'C 贴前轴处，D 贴后部。沿 D 两条长边竖起 E，最后把 F、G 分别夹在货斗尾端和驾驶室端。',textEn:'Fit C above the front axle and D behind it. Stand E along the long edges of D. Close the tail and cab ends with F and G.'},
  ],
},'truck')

export const CONSTRUCTION_VEHICLE_SCHEMAS = [excavator,tipper] as const
