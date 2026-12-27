import type { PapercraftModelSchema } from '../../../papercraftSchema'
import { profilePrism, type Vertex } from '../paperShapes'
import { footprintSolid } from '../physicalParts'
import { circularRings, ringSolid } from '../../objects/solids'
import { decoratedBox } from './vehicleParts'

type Point = [number, number]
type HullSection = [z: number, halfWidth: number, bottom: number, top: number, clip: number]
type PortSection = [z: number, halfWidth: number, halfHeight: number]
const sides = ['left','right'] as const
type Side = typeof sides[number]

function hullRing([z,w,bottom,top,clip]: HullSection): Vertex[] {
  return [
    [-w+clip,bottom,z],[w-clip,bottom,z],[w,bottom+clip,z],[w,top-clip,z],
    [w-clip,top,z],[-w+clip,top,z],[-w,top-clip,z],[-w,bottom+clip,z],
  ]
}

function hull(prefix: string, name: string, sections: HullSection[]) {
  const middle=2
  const bandNames=['后段 / Aft shell','后肩 / Aft shoulder','中段 / Centre shell','前肩 / Forward shoulder','鼻端 / Nose section']
  const bands=sections.slice(1).map((_,i)=>i<middle?prefix+'-aft':prefix+'-body')
  const part=ringSolid(prefix+'-hull',name,sections.map(hullRing),
    {start:prefix+'-detail-aft-cap',end:prefix+'-nose',bands},
    {start:'后端盖 / Aft cap',end:'头端盖 / Nose cap',bands:bandNames})
  for(const face of part.faces){
    if(!face.id.startsWith('band-')) continue
    const [,section,facet]=face.id.split('-').map(Number)
    if([0,1,7].includes(facet)) face.slotName=prefix+'-belly'
    if(section!==middle) continue
    const [aft,half,floor,top,clip]=sections[section]
    const [forward]=sections[section+1]
    if(facet===2||facet===6){
      face.slotName=prefix+'-detail-side-'+(facet===2?'right':'left')
      face.uvCoords=face.vertices3D.map(([,y,z])=>[
        facet===2?(forward-z)/(forward-aft):(z-aft)/(forward-aft),
        (y-floor-clip)/(top-floor-2*clip),
      ])
    } else if(facet===4){
      face.slotName=prefix+'-detail-deck'
      face.uvCoords=face.vertices3D.map(([x,,z])=>[.5+x/(2*(half-clip)),(forward-z)/(forward-aft)])
    }
  }
  return part
}

function wing(prefix: string, side: Side, outline: Point[], bottom: number, top: number) {
  const sign=side==='left'?-1:1
  const foot=outline.map(([x,z]):Point=>[x*sign,z])
  const part=footprintSolid(prefix+'-wing-'+side,side==='left'?'左翼 / Left wing':'右翼 / Right wing',
    foot,bottom,top,prefix+'-wing-edge')
  const minX=Math.min(...foot.map(([x])=>x)),maxX=Math.max(...foot.map(([x])=>x))
  const minZ=Math.min(...foot.map(([,z])=>z)),maxZ=Math.max(...foot.map(([,z])=>z))
  const face=part.faces.find(f=>f.id==='top')!
  face.slotName=prefix+'-detail-wing-'+side
  face.uvCoords=face.vertices3D.map(([x,,z])=>[(x-minX)/(maxX-minX),(maxZ-z)/(maxZ-minZ)])
  return part
}

function canopy(prefix: string,id: string,name: string,sections: HullSection[]) {
  const part=ringSolid(id,name,sections.map(hullRing),{
    start:prefix+'-canopy-frame',end:prefix+'-canopy-front',
    bands:sections.slice(1).map(()=>prefix+'-canopy-glass'),
  })
  for(const face of part.faces){
    if(!face.id.startsWith('band-')) continue
    const [,band,facet]=face.id.split('-').map(Number)
    if(facet===0) face.slotName=prefix+'-canopy-base'
    else if(facet===4&&band!==sections.length-2) face.slotName=prefix+'-canopy-frame'
  }
  return part
}

function cantedFin(prefix: string,side: Side,centre: number,half: number,base: number,lean: number,profile: Point[]) {
  const sign=side==='left'?-1:1
  const name=prefix==='dawn'?'翼梢 / Winglet':'外倾垂尾 / Canted fin'
  const part=profilePrism(prefix+'-fin-'+side,(side==='left'?'左 ':'右 ')+name,half,
    profile,profile.map(()=>prefix+'-fin-rim'))
  for(const face of part.faces){
    if(face.slotName.startsWith('side_')) face.slotName=prefix+'-detail-fin'
    face.vertices3D=face.vertices3D.map(([x,y,z])=>[x+sign*(centre+lean*(y-base)),y,z])
  }
  return part
}

/** These sealed wrapper parts have shallow, purely decorative recesses. */
function rearPort(prefix: string,side: Side,centre: number,y: number,sections: PortSection[]) {
  const left=side==='left'
  const x=left?-centre:centre
  const rings=sections.map(([z,w,h]):Vertex[]=>[
    [x-w,y-h,z],[x+w,y-h,z],[x+w,y+h,z],[x-w,y+h,z],
  ])
  const part=ringSolid(prefix+'-aft-port-'+side,left?'左尾口盒 / Left aft port':'右尾口盒 / Right aft port',rings,
    {start:prefix+'-port-well',end:prefix+'-port-pad',bands:[prefix+'-port-well',prefix+'-port-rim',prefix+'-port-shell']})
  if(prefix==='dawn'){
    // Keep the well and the upper rim panel together so the cut opens at the rim.
    const isWell=(id: string)=>id==='start'||id.startsWith('band-0-')||id==='band-1-2'
    part.unfoldRegions=[
      {id:'well',name:left?'左尾口凹杯 / Left aft port recess':'右尾口凹杯 / Right aft port recess',
        faces:part.faces.filter(face=>isWell(face.id)).map(face=>({faceId:face.id}))},
      {id:'shell',name:left?'左尾口外壳 / Left aft port shell':'右尾口外壳 / Right aft port shell',
        faces:part.faces.filter(face=>!isWell(face.id)).map(face=>({faceId:face.id}))},
    ]
  }
  return part
}

function aircraft(model: Omit<PapercraftModelSchema,'version'|'dimensions'>): PapercraftModelSchema {
  const vertices=model.parts.flatMap(part=>part.faces.flatMap(face=>face.vertices3D))
  const span=(axis:0|1|2)=>{
    const points=vertices.map(vertex=>vertex[axis])
    return Math.max(...points)-Math.min(...points)
  }
  return {version:'2.0',...model,dimensions:{length:span(2),width:span(0),height:span(1)}}
}

const trialSections: HullSection[] = [
  [-87,14,8,28,4],[-62,16,4,30,4.5],[-45,16,0,30,5],
  [42,16,0,30,5],[99,9,6,26,4],[151,6.5,10,23,3.4],
]
const trialWing: Point[] = [
  [16,20],[38,34],[83,58],[88,39],[64,3],[45,-11],
  [44,-25],[67,-41],[61,-60],[53,-63],[24,-51],[16,-42],
]
const trialCanopy: HullSection[] = [
  [-16,8.5,30,41,3.2],[-4,10.5,30,45,3.7],[20,10,30,44,3.5],[38,7.5,30,41,3.25],
]
const trialFin: Point[]=[[-43,16],[-17,16],[-31,42],[-45,49],[-50,32]]

const swiftwing=aircraft({
  id:'swiftwing-test-aircraft',
  name:'鹭翼高速试验机',
  nameEn:'Swiftwing fictional test aircraft',
  category:'aircraft',
  difficulty:'hard',
  recommendedAge:'13+',
  estimatedTime:'100–140 分钟',
  description:'全长 252 毫米，长楔形机鼻从低座舱向前收窄，配前挑折翼、外倾双垂尾和两个内凹尾口。',
  descriptionEn:'252 mm fictional test aircraft with a long tapered wedge nose, cranked forward-swept wings, canted twin tails and two recessed display ports.',
  parts:[
    hull('swiftwing','长楔形试验机机身 / Wedge-shaped fuselage',trialSections),
    canopy('swiftwing','swiftwing-canopy','多折面座舱 / Multi-panel canopy',trialCanopy),
    ...sides.flatMap(side=>[
      wing('swiftwing',side,trialWing,10,16),
      cantedFin('swiftwing',side,38,3.2,16,.27,trialFin),
      rearPort('swiftwing',side,7.8,18,[[-95,2.55,2.7],[-101,2.85,2.85],[-101,7.5,7.5],[-87,5.25,5.25]]),
    ]),
  ],
  assemblySteps:[
    {text:'按同号边将机身各段从后到前接好，最后闭合端盖。长楔形部分为机头，中段平腹朝下。',textEn:'Join the hull sections rear to front by their matching numbers, then close both caps. The long wedge is the nose and the middle belly faces down.'},
    {text:'围合座舱和左右厚翼。座舱底面贴机背，翼根整面贴进侧面定位区。两侧前挑翼尖指向机头。',textEn:'Close the canopy and both wings. Fit the full canopy base to the roof and both wing roots to the side guides. Point both forward-swept wing tips towards the nose.'},
    {text:'将外倾垂尾的平底贴到各自翼面的定位框，高端朝外。先对称试摆，再固定胶接。',textEn:'Glue each fin’s flat base into its wing mark, with its high end canted outward. Dry-fit both sides for symmetry.'},
    {text:'每个尾口先围合内凹小壁与凹底，再接外围和端缘。窄端贴机身后端的左右框，凹口朝后。待胶干后用平腹展示。',textEn:'Join each port’s inner wall and recessed cap before fitting the surround and rim. Glue the narrow ends into the two aft guides, recesses facing rearward. Display on the flat belly after drying.'},
  ],
})

const shuttleAft = -99
const shuttleSections: HullSection[] = [
  [shuttleAft,16,9,34,4.5],[-74,21,5,38,5.5],[-49,25,0,42,6],
  [38,25,0,42,6],[88,18,8,36,5.5],[128,11,12,31,4.4],
]
const shuttleWing: Point[] = [[25,35],[54,29],[70,19],[79,2],[75,-31],[58,-52],[42,-48],[25,-43]]
const shuttleBridge: HullSection[] = [[1,15,42,54,3.3],[15,14.5,42,56,3.5],[36,11.5,42,54,3.4]]
const winglet: Point[] = [[-22,22],[13,22],[5,37],[-16,41],[-23,32]]

const dockingCabin=ringSolid('dawn-docking-ring','内凹对接舱 / Recessed docking cabin',
  circularRings('upright',[0,-24],[[50,9.4],[59,10.65],[59,5.9],[53,5.9]],8),
  {start:'dawn-coupling',end:'dawn-dock-shadow',bands:['dawn-dock-outer','dawn-dock-rim','dawn-dock-shadow']})

const dawnShuttle=aircraft({
  id:'orbital-shuttle-display',
  name:'曙光轨道穿梭机',
  nameEn:'Dawn orbital shuttle display',
  category:'spacecraft',
  difficulty:'hard',
  recommendedAge:'13+',
  estimatedTime:'110–155 分钟',
  description:'全长 247 毫米的轨道穿梭机，带宽钝机头、分立驾驶舱、内凹对接舱和双凹尾口。',
  descriptionEn:'A 247 mm fictional orbital shuttle with a broad nose, separate bridge, recessed docking cabin and twin aft recesses.',
  parts:[
    hull('dawn','阶梯宽体机身 / Stepped wide hull',shuttleSections),
    canopy('dawn','dawn-observation-cabin','前部驾驶舱 / Forward bridge',shuttleBridge),
    decoratedBox('dawn-docking-base','后部对接舱座 / Rear docking base',
      [-14,14,42,50,-37,-11],'dawn-dock-base',{top:'dawn-dock-guide'}),
    dockingCabin,
    ...sides.flatMap(side=>[
      wing('dawn',side,shuttleWing,15,22),
      cantedFin('dawn',side,65,3.4,22,.24,winglet),
      rearPort('dawn',side,8.7,21,[[shuttleAft-14,3.15,2.9],[shuttleAft-20,3.55,3.1],
        [shuttleAft-20,8.3,7.8],[shuttleAft,6.2,5.5]]),
    ]),
  ],
  assemblySteps:[
    {text:'围合阶梯机身，保持格纹腹面朝下，再装头尾端盖。前端宽钝，后端保留两块尾口安装面。',textEn:'Wrap the stepped shell with the tiled belly down and fit both caps. Keep the broad nose at the front and the two port pads at the rear.'},
    {text:'把前驾驶舱粘在机背前框。后框容纳对接舱座，对接舱内壁与凹底合好后再接外圈，底盖居中贴舱座。',textEn:'Glue the forward bridge into its roof guide. Place the docking base on the rear guide. Join the docking well and recessed cap before closing its rim, then centre the docking cabin on its base.'},
    {text:'保持左右厚翼水平，将长直根面完整贴在机身侧面的装配框内。外倾翼梢贴在翼面各自框内，确认左右同高。',textEn:'Keep both thick wings level with their full roots in the marked hull guides. Fit the canted winglets to their wing guides and check that they are level with each other.'},
    {text:'折好左右尾口的凹杯和外壳，暂留窄端盖敞开。按编号将凹杯贴入对应的宽口，凹杯的翻边补齐宽口上沿。合上窄端盖后贴到机尾定位框，凹口朝后。让胶干透后用机腹平放。',textEn:'Fold each recessed cup and shell, leaving the narrow cap open. Match the numbered seams at the wide end, with the cup’s lip completing the upper rim. Close the narrow cap and glue it to its aft guide with the recess facing rearward. Let the glue dry before displaying on the belly.'},
  ],
})

export const FICTIONAL_FLIGHT = [swiftwing,dawnShuttle]
