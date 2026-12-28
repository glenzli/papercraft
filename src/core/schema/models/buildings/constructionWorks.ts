import { cutPanel, type CutPoint } from '../objects/paperDecorParts'
import { frontProfile } from '../objects/solids'
import type { Vertex } from '../transport/paperShapes'
import { mappedPanel } from '../transport/physicalParts'
import { finishedBox } from './cityTransit'
import { HARBOR_TILE, METRO_ROAD, harborBuilding, harborStep } from './harborCity'
import { groundRectangle, groundSheets, groundTiles, type GroundPoint } from './jihaiGround'

const siteWidth=352
const yardWidth=METRO_ROAD.avenue.length
const yardCenter=-(siteWidth+yardWidth)/2
export const QUAY_WORKS = {
  site:'chuanlu-building-site', crane:'chuanlu-lattice-tower-crane', approach:'chuanlu-site-approach',
  width:siteWidth, depth:288, yardWidth, yardCenter,
  gate:[-13,66], approachLength:METRO_ROAD.avenue.length,
  cranePad:[-97,-60], excavatorPad:[-103,32], truckPad:[36,93],
  mixerPad:[124,75], forkliftPad:[-115,93], recoveryPad:[yardCenter,94], haulPad:[yardCenter,-54],
} as const
const {site,crane,width,depth}=QUAY_WORKS
const yardTiles=groundTiles(site,{width:yardWidth,depth,outline:groundRectangle(yardWidth,depth)},1,2)
  .map((tile,index)=>({
    ...tile,id:`${site}-tile-${index+1}-W`,x:tile.x+QUAY_WORKS.yardCenter,
    outline:tile.outline.map(([x,z]):GroundPoint=>[x+QUAY_WORKS.yardCenter,z]),
  }))
export const SITE_TILES = {
  [site]:[...groundTiles(site,{width,depth,outline:groundRectangle(width,depth)},2,2),...yardTiles],
}
const foundation={walls:'site-concrete-wall',top:'site-concrete-deck'}
const safety={walls:'site-high-vis',top:'site-amber'}
const steel={walls:'site-graphite',top:'site-graphite'}
const yellow={walls:'site-amber',top:'site-amber'}

function towerSide(i:number) {
  const outline: CutPoint[] = [[-10,7],[10,7],[10,147],[-10,147]]
  const holes: CutPoint[][] = Array.from({length:9},(_,n)=>{
    const y=12+n*14.5
    return n%2===0 ? [[-7,y],[7,y],[7,y+11.3]] : [[-7,y],[-7,y+11.3],[7,y+11.3]]
  })
  const turn = (x:number,y:number,z:number):Vertex => [[x,y,z],[z,y,-x],[-x,y,-z],[-z,y,x]][i] as Vertex
  return {id:`chuanlu-crane-mast-${i}`,name:`B${i+1} 镂空塔身 / Cutwork mast side`,isAccessory:true,faces:[
    cutPanel('web','site-amber',outline,holes,([x,y])=>turn(x,y,10),([x,y])=>[(x+10)/20,(y-7)/140]),
    mappedPanel('lower-flange','site-amber',[turn(-8,7,10),turn(8,7,10),turn(8,7,7),turn(-8,7,7)]),
    mappedPanel('upper-flange','site-amber',[turn(-8,147,10),turn(8,147,10),turn(8,147,7),turn(-8,147,7)]),
  ]}
}

function jibSide(z:number,index:number) {
  const outline:CutPoint[]=[[-64,158],[146,158],[146,167],[106,174],[15,178],[-34,176],[-64,171]]
  const holes:CutPoint[][]=Array.from({length:11},(_,i)=>{
    const x=-59+i*18.2
    const y=i>7 ? 167 : 172
    return i%2===0 ? [[x,161],[x+13,161],[x+9,y]] : [[x,161],[x+13,y],[x,y]]
  })
  return {id:`chuanlu-crane-jib-${index}`,name:`E${index+1} 镂空吊臂 / Cutwork jib web`,isAccessory:true,faces:[
    cutPanel('web','site-amber',outline,holes,([x,y])=>[x,y,z],([x,y])=>[(x+64)/210,(y-158)/20],z<0),
    mappedPanel('chord','site-amber',[[-64,158,z],[146,158,z],[146,158,0],[-64,158,0]]),
  ]}
}

function hook() {
  const silhouette: CutPoint[] = [[-2,0],[2,0],[2,-73],[5,-73],[7,-78],[5,-83],[0,-86],[-4,-84],[-5,-80],[-2,-78],[0,-81],[2,-81],[2,-76],[-2,-76]]
  return {id:'chuanlu-crane-hook',name:'H 钢索与吊钩 / Cable and hook',isAccessory:true,faces:[
    mappedPanel('hook','site-graphite',[...silhouette].reverse().map(([x,y])=>[99+x,158+y,0])),
    mappedPanel('hook-foot','site-graphite',[[97,158,0],[101,158,0],[101,158,-1],[97,158,-1]]),
  ]}
}

const towerCrane = harborBuilding({
  id:crane,name:'川麓 · 镂空平头塔吊',nameEn:'Chuanlu · Cutwork Flat-top Tower Crane',
  description:'178 毫米塔吊以四片镂空桁架围合塔身，双片吊臂、后置配重、吊钩与驾驶室均为独立纸件。',
  descriptionEn:'A 178 mm crane with four open lattice tower walls, twin cutwork jib webs, a counterweight, hook and separate cab.',
  difficulty:'hard',estimatedTime:'100–150 分钟',
  parts:[
    finishedBox('chuanlu-crane-footing','A 塔吊底台 / Tower footing',[-29,29,0,7,-29,29],foundation),
    ...[0,1,2,3].map(towerSide),
    finishedBox('chuanlu-crane-turntable','C 回转节外壳 / Slew housing',[-14,14,147,158,-13,13],yellow),
    finishedBox('chuanlu-crane-cab','D 驾驶室 / Operator cab',[14,28,145,158,-8,8],{walls:'site-cab-glass',top:'site-amber'}),
    jibSide(-5,0),jibSide(5,1),
    finishedBox('chuanlu-crane-weight','F 后置配重 / Counterweight',[-60,-36,144,158,-5,5],foundation),
    ...[-16,55,119].map((x,i)=>finishedBox(`chuanlu-crane-brace-${i}`,`G${i+1} 吊臂定宽撑 / Jib spacer`,[x-2.5,x+2.5,158,164,-5,5],yellow)),
    hook(),
  ],
  assemblySteps:[
    harborStep('先剪开四片 B 的斜三角窗。用直角靠尺把四面围拢，边缝可用 5 毫米宽余纸条从内侧粘合。',
      'Cut the diagonal openings in all four B webs. Square the four walls and bridge their inside vertical seams with 5 mm paper offcuts.'),
    harborStep('先把 B 的底脚粘在 A，再压实上脚与 C 底面的胶合。D 驾驶室贴在 C 侧面。',
      'Glue both levels of tower flanges, onto footing A and under housing C. Butt cab D against the housing.'),
    harborStep('两片 E 的下翼向内折，在三处 G 加定宽撑。F 装在短臂下侧，H 贴到长臂下翼，最后把整根吊臂放正粘到 C。',
      'Fold the bottom chords of E inwards and add the three G spacers. Attach F under the short jib and H under the long jib, then center the assembly on C.'),
  ],
})

function floorGuard() {
  const holes:CutPoint[][]=Array.from({length:8},(_,i)=>{
    const x=35+15*i
    return [[x,94],[x+11,94],[x+11,102],[x,102]]
  })
  return {id:'chuanlu-upper-edge-guard',name:'F 楼缘镂空护栏 / Cutwork edge guard',isAccessory:true,faces:[
    cutPanel('rail','site-high-vis',[[32,91],[156,91],[156,105],[32,105]],holes,([x,y])=>[x,y,24],([x,y])=>[(x-32)/124,(y-91)/14]),
    mappedPanel('flange','site-amber',[[32,91,24],[156,91,24],[156,91,21],[32,91,21]]),
  ]}
}

const [gateLeft,gateRight]=QUAY_WORKS.gate
const accessRamp = frontProfile('chuanlu-gate-ramp','K 车口便道 / Site access ramp',
  [[126,0],[depth/2,0],[depth/2,HARBOR_TILE.asphalt]],-gateRight,-gateLeft,
  {front:'site-earth-cut',back:'site-earth-cut',walls:['site-earth-cut','site-earth-cut','site-concrete-deck']})

const worksite = harborBuilding({
  id:site,name:'川麓 · 在建楼与基坑',nameEn:'Chuanlu · Building Frame and Excavation',
  description:'三层框架、基坑和脚手架围住出土车道。西侧两张地台拼出重车作业坪，与卸料位和材料堆位相通。',
  descriptionEn:'A three-level frame, excavation and scaffold flank the haul road. Two western tiles add a heavy-equipment yard linked to the unloading and materials bays.',
  difficulty:'hard',estimatedTime:'2–3 小时',
  parts:[
    groundSheets(site,SITE_TILES[site]),
    ...[0,28,57,86].map((y,i)=>finishedBox(`chuanlu-slab-${i}`,`B${i+1} 楼板 / Floor deck`,[30,164,y,y+5,-120,24],foundation)),
    ...[5,33,62].flatMap((y,i)=>[40,98,154].flatMap((x,j)=>[-108,11].map((z,k)=>finishedBox(`chuanlu-column-${i}-${j}-${k}`,
      `C${i+1}.${2*j+k+1} 框架柱 / Frame column`,[x-4,x+4,y,[28,57,86][i],z-4,z+4],foundation)))),
    ...[5,33,62].map((y,i)=>finishedBox(`chuanlu-stair-core-${i}`,`D${i+1} 楼梯筒 / Stair core`,[109,144,y,[28,57,86][i],-82,-39],
      {walls:'site-core-stair',top:'site-concrete-deck'})),
    ...[[-49,-35,-30,43],[-35,7,-43,-30],[-35,7,43,53],[7,21,-30,43]].map(([a,b,c,d],i)=>finishedBox(`chuanlu-pit-edge-${i}`,
      `E${i+1} 基坑围边 / Retaining edge`,[a,b,0,7,c,d],{walls:'site-earth-cut',top:'site-earth-cut'})),
    floorGuard(),
    ...[[-164,-71],[-67,-13],[75,168]].map(([x0,x1],i)=>finishedBox(`chuanlu-fence-${i}`,`G${i+1} 工地围挡 / Site hoarding`,
      [x0,x1,0,19,120,126],{walls:['site-graphite','site-graphite','site-fence','site-fence'],top:'site-graphite'})),
    ...[-102,-55,-11].map((z,i)=>finishedBox(`chuanlu-scaffold-upright-${i}`,`H${i+1} 脚手杆 / Scaffold upright`,[168,172,0,82,z-2.5,z+2.5],steel)),
    ...[19,46,73].map((y,i)=>finishedBox(`chuanlu-scaffold-deck-${i}`,`I${i+1} 脚手走板 / Scaffold walk`,[162,168,y,y+5,-105,-8],safety)),
    finishedBox('chuanlu-site-board','J 工地立牌 / Site board',[-64,-8,19,36,121,125],{walls:'site-upright-board',top:'site-graphite'}),
    {...accessRamp,faces:accessRamp.faces.map(face=>({...face,vertices3D:face.vertices3D.map(([z,y,x]):Vertex=>[-x,y,z])}))},
    finishedBox('chuanlu-formwork-bundle','L1 托盘模板 / Pallet of formwork',[-172,-152,0,7,83,102],
      {walls:'site-formwork-stack',top:'site-formwork-top'}),
    finishedBox('chuanlu-material-stack','L2 成捆构件 / Pallet of bundled stock',[-171,-151,0,5,105,116],
      {walls:'site-formwork-stack',top:'site-concrete-deck'}),
  ],
  assemblySteps:[
    harborStep('先拼 A1.1 至 A2.2 四张主地台，再把 A1.W 和 A2.W 接在西边。B1 放在东侧地台，逐层粘 C 柱和 D 楼梯筒。',
      'Join the four main A tiles, then attach A1.W and A2.W to the west. Place B1 on the east pad and add the C columns and D cores one level at a time.'),
    harborStep('沿基坑线贴 E，裁空 F 后粘到楼板前缘。装好围挡 G，在东边立 H，再从杆内侧接 I。',
      'Butt E against the excavation edges. Cut F and fit it to the top slab. Place G, then join H to I on the east scaffold strip.'),
    harborStep('入口装 J 和 K，L1 和 L2 贴在西侧材料位。塔吊落在方形垫层，挖掘机朝坑边，其余车辆按组合摆位图就位。',
      'Fit J and K at the gate and glue L1 and L2 to the west materials pad. Seat the crane on its square footing mark and face the excavator toward the pit. Use the kit layout for the other vehicles.'),
  ],
})

const street = HARBOR_TILE
const curbDepth = street.streetHalfWidth
const northLane = -street.roadRight
const southLane = -street.roadLeft
const streetEnd = QUAY_WORKS.approachLength/2
const pavement = { walls:'site-concrete-wall', top:'site-road-paving' }
const approach = harborBuilding({
  id:QUAY_WORKS.approach,name:'川麓 · 工程车专用出入口',nameEn:'Chuanlu · Construction Driveway',
  description:'工地门口切开一段人行道，人车以同高路面跨过。两端可拼接标准双向城市路板。',
  descriptionEn:'A lowered curb at the site gate meets the driveway at asphalt height. Both ends match the standard two-lane city street.',
  difficulty:'medium',estimatedTime:'30–50 分钟',
  parts:[
    finishedBox('chuanlu-access-lanes','A 双向沥青车道 / Asphalt lanes',[-streetEnd,streetEnd,0,street.asphalt,northLane,southLane],
      {walls:'site-graphite',top:'site-approach-asphalt'}),
    finishedBox('chuanlu-access-south','B 南侧铺地 / South sidewalk',[-streetEnd,streetEnd,0,street.curbHeight,southLane,curbDepth],pavement),
    ...[[-streetEnd,gateLeft],[gateRight,streetEnd]].map(([a,b],i)=>finishedBox(`chuanlu-access-curb-${i}`,`C${i+1} 车口旁路沿 / Split north sidewalk`,
      [a,b,0,street.curbHeight,-curbDepth,northLane],pavement)),
    finishedBox('chuanlu-access-throat','D 降低的车口 / Lowered crossing',[gateLeft,gateRight,0,street.asphalt,-curbDepth,northLane],
      {walls:'site-concrete-wall',top:'site-crossing-pad'}),
  ],
  assemblySteps:[harborStep('先合 A，两侧贴 B、C。D 放在 C 的开口内，顶面与 A 路面、工地 K 便道高边齐平。',
    'Close A and attach B and C along its sides. Seat D in the curb gap at the same height as the lane and the high edge of site ramp K.')],
})

export const CONSTRUCTION_BUILDINGS = [towerCrane,worksite,approach] as const
