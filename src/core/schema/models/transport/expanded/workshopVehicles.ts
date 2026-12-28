import type { PapercraftModelSchema, SchemaPart } from '../../../papercraftSchema'
import { finishedBox } from '../../buildings/cityTransit'
import { cutPanel, paperDimensions } from '../../objects/paperDecorParts'
import { mappedPanel } from '../physicalParts'
import type { Vertex } from '../paperShapes'
import { smallTyre } from './smallTyre'
import { wrappedProfile } from './workshopFolds'

export const WORKSHOP_VEHICLES = {
  mixer:'cement-mixer-truck', tow:'tilt-bed-recovery-truck', forklift:'counterbalance-forklift', haul:'ultra-class-haul-truck',
} as const
const dark={walls:'workshop-dark',top:'workshop-dark'}
const metal={walls:'workshop-metal',top:'workshop-deck'}

function industrial(input:Omit<PapercraftModelSchema,'version'|'category'|'dimensions'|'recommendedAge'>) {
  return {...input,version:'2.0',category:'truck',recommendedAge:'12+',dimensions:paperDimensions(input.parts)} satisfies PapercraftModelSchema
}

function roadWheels(prefix:string,axles:number[],halfTrack=11.2,radius=4.7,width=4.4) {
  return [-1,1].flatMap(sign=>axles.flatMap((z,i)=>smallTyre(`${prefix}-${sign<0?'l':'r'}${i+1}`,sign*halfTrack,z,radius,width,'workshop-hub','workshop-tread')))
}

const wheelGuide={text:'轮带用圆笔预卷，末端窄翼叠进围带。把底部两片贴翼粘到轮盘内侧。安装后让四轮或六轮同时落地。',
  textEn:'Pre-curve the tread and tuck its end tongue inside the wrap. Glue both feet inside the discs. Fit the wheels with the flat tread patches on the table.'}

function cab(prefix:string, rear:number, front:number, floor:number, left:number, right:number, hood=false) {
  const top=floor+22
  return wrappedProfile(`${prefix}-cab`,'B 斜窗驾驶室 / Raked cab',
    [[rear,floor],[front,floor],[front,floor+8],[front-4,floor+(hood?13:16)],[front-9,top],[rear+3,top],[rear,top-4]],left,right,
    {walls:['workshop-dark','workshop-grille','workshop-hood','workshop-windscreen','workshop-roof','workshop-body','workshop-body'],
      sides:[`workshop-${prefix}-cab-left`,`workshop-${prefix}-cab-right`]},0,4)
}

type DrumRing = {z:number; y:number; radius:number}
const rings:DrumRing[]=[{z:-34,y:29,radius:5.8},{z:-19,y:25.8,radius:11.7},{z:4,y:25, radius:11.7},{z:12,y:24.1,radius:6.4}]
const rollSides=12
const bottomOf=(ring:DrumRing)=>ring.y-ring.radius*Math.cos(Math.PI/rollSides)

function drumSection(from:DrumRing,to:DrumRing,index:number):SchemaPart {
  const point=(ring:DrumRing,i:number):Vertex=>{
    const a=(2*i+1)*Math.PI/rollSides
    return [ring.radius*Math.sin(a),ring.y+ring.radius*Math.cos(a),ring.z]
  }
  const id=`mixer-drum-${index}`
  return {id,name:`D${index+1} 鼓筒围带 / Drum band`,isAccessory:true,
    faces:Array.from({length:rollSides},(_,i)=>{
      const face=mappedPanel(`facet-${i}`,'workshop-mixer-drum',[point(to,i),point(to,i+1),point(from,i+1),point(from,i)])
      face.rollGroup=id
      const v=(ring:DrumRing)=>(ring.z-rings[0].z)/(rings.at(-1)!.z-rings[0].z)
      face.uvCoords=[[i/rollSides,v(to)],[(i+1)/rollSides,v(to)],[(i+1)/rollSides,v(from)],[i/rollSides,v(from)]]
      return face
    })}
}

function drumCradle():SchemaPart[] {
  const x=1.48, floor=12.2
  return rings.slice(0,-1).map((ring,i)=>{
    const next=rings[i+1],a=bottomOf(ring),b=bottomOf(next)
    return {id:`mixer-drum-cradle-${i}`,name:`C${i+1} 鼓筒托脚 / Drum saddle`,isAccessory:true,faces:[
      mappedPanel(`support-${i}`,'workshop-dark',[[-x,a,ring.z],[-x,b,next.z],[x,b,next.z],[x,a,ring.z]]),
      mappedPanel(`web-${i}`,'workshop-dark',[[-x,floor,ring.z],[-x,floor,next.z],[-x,b,next.z],[-x,a,ring.z]]),
      mappedPanel(`foot-${i}`,'workshop-deck',[[-x,floor,ring.z],[x,floor,ring.z],[x,floor,next.z],[-x,floor,next.z]])]}
  })
}

const mixer=industrial({
  id:WORKSHOP_VEHICLES.mixer,name:'混凝土搅拌车',nameEn:'Concrete mixer truck',
  description:'三轴底盘、三段卷折鼓筒和后置卸料槽。鼓筒为固定展示。',descriptionEn:'Three axles, a three-band rolled drum and an aft discharge chute. The drum is fixed for display.',
  difficulty:'medium',estimatedTime:'55–85 分钟',
  parts:[
    finishedBox('mixer-chassis','A 纵梁车架 / Chassis',[-9,9,6.5,12.2,-42,40],dark),
    cab('mixer',15,40,12.2,-10.9,10.9),
    ...drumCradle(),...rings.slice(0,-1).map((ring,i)=>drumSection(ring,rings[i+1],i)),
    finishedBox('mixer-rear-stanchion','E 槽架 / Discharge carrier',[-4.8,4.8,12.2,24.5,-39,-34],metal),
    {id:'mixer-chute',name:'F 折起的卸料槽 / Discharge chute',isAccessory:true,faces:[
      mappedPanel('floor','workshop-deck',[[-3.5,16,-53],[-3.5,24.5,-39],[3.5,24.5,-39],[3.5,16,-53]]),
      mappedPanel('left','workshop-metal',[[-3.5,24.5,-39],[-3.5,16,-53],[-3.5,19,-53],[-3.5,27.5,-39]]),
      mappedPanel('right','workshop-metal',[[3.5,16,-53],[3.5,24.5,-39],[3.5,27.5,-39],[3.5,19,-53]]),
      mappedPanel('foot','workshop-deck',[[-3.5,24.5,-39],[3.5,24.5,-39],[3.5,24.5,-36],[-3.5,24.5,-36]]),
    ]},
    ...roadWheels('mixer',[-31,-19,27]),
  ],
  assemblySteps:[wheelGuide,
    {text:'把驾舱 B 的侧片向内折，装到车架前端。三个 C 托脚压折后按编号排到车架中线，三条 D 先试套再闭合纵缝。',textEn:'Tuck the B cab cheeks in and fix the cab to the chassis. Fold all three C saddles and set them along the centerline. Dry-fit the three D rings before closing each seam.'},
    {text:'D2 在中，窄口的 D1 朝车尾，D3 朝驾驶室；各放在同号托脚上。E 位于鼓筒尾部，F 两边折起后把短脚粘在 E 上。',textEn:'Place D2 between rear D1 and front D3, with the small opening of D1 toward the rear. Bond each band to its matching saddle and glue F to E.'}],
})

const tow=industrial({
  id:WORKSHOP_VEHICLES.tow,name:'平板道路救援拖车',nameEn:'Tilt-bed recovery truck',
  description:'长平台可按水平运输姿态组装，尾段纸坡道可摆下。绞盘罩和侧工具箱各为整片组件。',
  descriptionEn:'A long loading deck and a separate folding tail ramp, with an integral winch cover and side tool lockers.',
  difficulty:'medium',estimatedTime:'40–65 分钟',
  parts:[
    finishedBox('tow-chassis','A 底盘 / Raised chassis',[-9,9,6.4,12.4,-43,38],dark),
    cab('tow',11,38,12.4,-11,11,true),
    finishedBox('tow-deck','C 防滑平板 / Loading deck',[-13.5,13.5,12.4,17.4,-43,11],
      {walls:'workshop-tow-side',top:'workshop-tow-deck'}),
    finishedBox('tow-winch','D 绞盘罩 / Winch cover',[-9,9,17.4,23.2,5,11],{walls:'workshop-winch',top:'workshop-metal'}),
    {id:'tow-loading-ramp',name:'E 一体折叠坡道 / Folded loading ramp',isAccessory:true,faces:[
      mappedPanel('ramp','workshop-tow-deck',[[-13.5,0,-69],[-13.5,17.4,-43],[13.5,17.4,-43],[13.5,0,-69]]),
      mappedPanel('hinge','workshop-deck',[[-13.5,17.4,-43],[-13.5,17.4,-38],[13.5,17.4,-38],[13.5,17.4,-43]]),
      mappedPanel('left','workshop-tow-side',[[-13.5,17.4,-43],[-13.5,11.7,-46],[-13.5,0,-69]]),
      mappedPanel('right','workshop-tow-side',[[13.5,0,-69],[13.5,11.7,-46],[13.5,17.4,-43]]),
    ]},
    ...roadWheels('tow',[-26,23]),
  ],
  assemblySteps:[wheelGuide,
    {text:'B 先合围带再折侧窗；C 放在 A 后部并与驾驶室背面靠齐。把 D 安在平板最前端。',textEn:'Close the B wrap and tuck the cab cheeks. Butt C to the cab back and glue D at the front of the deck.'},
    {text:'E 沿两条侧折线压实，把搭翼放在平板后缘。装到展示底板时可粘牢，也可把它留作可摘坡道。',textEn:'Score both E side folds and seat the flap on the tail of the deck. Glue for a fixed display or leave the ramp removable.'}],
})

function forkliftCage():SchemaPart {
  const parts=[-11.5,11.5].map((x,i)=>cutPanel(`side-${i}`,'workshop-mast',
    [[-14,16],[11,16],[11,43],[-14,43]],[[[-10,20],[7,20],[7,39],[-10,39]]],([z,y])=>[x,y,z],([z,y])=>[(z+14)/25,(y-16)/27],i===1))
  return {id:'forklift-overhead-guard',name:'C 镂空护顶架 / Open overhead guard',isAccessory:true,faces:[...parts,
    mappedPanel('guard-roof','workshop-forklift-roof',[[-11.5,43,-14],[-11.5,43,11],[11.5,43,11],[11.5,43,-14]]),
    mappedPanel('cab-foot-left','workshop-glue',[[-11.5,16,-14],[-9.3,16,-14],[-9.3,16,11],[-11.5,16,11]]),
    mappedPanel('cab-foot-right','workshop-glue',[[11.5,16,11],[9.3,16,11],[9.3,16,-14],[11.5,16,-14]]),
  ]}
}

const forkliftScale=.72
const forklift=industrial({
  id:WORKSHOP_VEHICLES.forklift,name:'平衡重式叉车',nameEn:'Counterbalance forklift',
  description:'适合在施工材料区摆放的紧凑叉车，带镂空护顶和双门架。双叉与底座从一片裁出，便于保持两叉平行。',
  descriptionEn:'A compact site forklift with a cut-through overhead guard and twin-rail mast. Both forks share one cut piece to stay parallel.',
  difficulty:'medium',estimatedTime:'30–50 分钟',
  parts:[
    finishedBox('forklift-chassis','A 车架 / Undercarriage',[-13.2,13.2,7,16,-21,16],dark),
    wrappedProfile('forklift-counterweight','B 圆角平衡重 / Counterweight',[[-23,16],[-14,16],[-14,25],[-17,29],[-21,29],[-23,25]],-13.1,13.1,
      {walls:'workshop-body',sides:'workshop-forklift-side'},0,3),
    forkliftCage(),
    {id:'forklift-mast',name:'D 带开口的升降门架 / Mast',isAccessory:true,faces:[
      cutPanel('ladder','workshop-mast',[[-11,4],[11,4],[11,45],[-11,45]],[[[-6.5,9],[6.5,9],[6.5,40],[-6.5,40]]],
        ([x,y])=>[x,y,18],([x,y])=>[(x+11)/22,(y-4)/41]),
      mappedPanel('foot','workshop-dark',[[-10,16,18],[10,16,18],[10,16,13],[-10,16,13]]),
    ]},
    {id:'forklift-forks',name:'E 双货叉 / One-piece twin forks',isAccessory:true,faces:[
      mappedPanel('tines','workshop-mast',[[-11,6,18],[-11,6,44],[-6,6,44],[-6,6,25],[6,6,25],[6,6,44],[11,6,44],[11,6,18]]),
      mappedPanel('back','workshop-mast',[[11,6,18],[-11,6,18],[-11,11,18],[11,11,18]]),
    ]},
    finishedBox('forklift-seat','F 驾驶位 / Seat block',[-5,5,16,22,-5,3],dark),
    ...roadWheels('forklift',[-14,10],15.5,6,4.6),
  ].map(part=>({...part,faces:part.faces.map(face=>({
    ...face,
    vertices3D:face.vertices3D.map(([x,y,z]):Vertex=>[x*forkliftScale,y*forkliftScale,z*forkliftScale]),
    vertices2D:face.vertices2D.map(([x,y]):[number,number]=>[x*forkliftScale,y*forkliftScale]),
  }))})),
  assemblySteps:[wheelGuide,
    {text:'把 B 壳合好并贴在尾部。裁空 C 的两边窗洞，折出护顶和两条底脚，再放 F 座椅。',textEn:'Close B and mount it at the back. Cut through both C openings, fold the overhead guard and feet, and install F inside.'},
    {text:'剪开 D 门架的长窗，只给背面横脚涂胶。E 的双叉一起剪，让连接梁贴在门架底部。',textEn:'Cut the long D opening and glue its rear foot to the chassis. Cut both E forks together and butt their crossbar against the mast.'}],
})

function haulSides() {
  return ([-1,1] as const).map(sign=>{
    const outline:[number,number][]=[[-74,49],[29,49],[29,80],[-61,73],[-74,63]]
    const at=([z,y]:[number,number]):Vertex=>[sign*41,y,z]
    const vertices=outline.map(at)
    if(sign>0)vertices.reverse()
    const lining=([...vertices].reverse()).map(([,y,z]):Vertex=>[sign*39.5,y,z])
    const [a,b]=outline.slice(2,4)
    const lip:Vertex[]=[at(a),at(b),[sign*39.5,b[1],b[0]],[sign*39.5,a[1],a[0]]]
    if(sign<0)lip.reverse()
    return {id:`haul-side-${sign}`,name:'F 货箱翻边侧板 / Load body side',isAccessory:true,faces:[
      mappedPanel('outer','workshop-haul-side',vertices),
      mappedPanel('rim','workshop-body',lip),
      mappedPanel('liner','workshop-haul-bed',lining),
      mappedPanel('flange','workshop-haul-bed',[at([-74,49]),at([29,49]),[sign*36,49,29],[sign*36,49,-74]]),
    ]}
  })
}

const haul=industrial({
  id:WORKSHOP_VEHICLES.haul,name:'超大型矿用自卸车',nameEn:'Ultra-class mining haul truck',
  description:'高位驾驶室、悬在车头上方的货箱挡石檐、前单后双的六条落地轮胎。单轮直径 36 毫米。',
  descriptionEn:'High cab, overhead rock canopy, two front tyres and dual tyres on each rear side. Each tyre measures 36 mm across.',
  difficulty:'hard',estimatedTime:'90–140 分钟',
  parts:[
    finishedBox('haul-keel','A 主车架 / Heavy chassis',[-13,13,26,42,-65,62],dark),
    finishedBox('haul-front-axle','B1 前轴横担 / Front axle',[-28,28,12,26,31,52],metal),
    finishedBox('haul-rear-axle','B2 后轴横担 / Rear axle',[-13,13,12,26,-57,-37],metal),
    wrappedProfile('haul-nose','C 高位散热器 / High radiator housing',[[29,42],[63,42],[63,55],[57,63],[34,63],[29,55]],-4,32,
      {walls:['workshop-dark','workshop-haul-grille','workshop-haul-grille','workshop-body','workshop-body','workshop-body'],sides:'workshop-haul-vents'},0,3),
    finishedBox('haul-cab-platform','D 驾驶台 / Cab platform',[-39,-4,42,48,30,65],metal),
    cab('haul',34,58,48,-33,-10,true),
    finishedBox('haul-load-floor','E 货箱底梁 / Dump body floor',[-41,41,42,49,-74,29],{walls:'workshop-haul-bed',top:'workshop-haul-bed'}),
    ...haulSides(),
    finishedBox('haul-headboard','G 货箱前止挡 / Body bulkhead',[-39.5,39.5,49,80,20,29],{walls:'workshop-haul-side',top:'workshop-body'}),
    wrappedProfile('haul-rock-canopy','H 挡石檐 / Rock canopy',[[20,80],[29,80],[68,76],[68,83],[28,88],[20,85]],-34,34,
      {walls:['workshop-dark','workshop-dark','workshop-haul-stripe','workshop-body','workshop-body','workshop-body'],sides:'workshop-body'},0,3),
    finishedBox('haul-ladder','I 登车踏梯 / Access stair',[-39,-31,19,42,61,65.8],{walls:'workshop-haul-ladder',top:'workshop-dark'}),
    ...[-1,1].flatMap(sign=>[ [34,42],[19,-47],[31,-47] ].flatMap(([x,z],i)=>smallTyre(`haul-tyre-${sign<0?'l':'r'}${i}`,sign*x,z,18,12,'workshop-haul-hub','workshop-tread',16))),
  ],
  assemblySteps:[wheelGuide,
    {text:'前轴两侧各装单轮，后轴每边两轮并排。轴梁 B 贴到主车架 A 底面，先在平面上试排六轮。',textEn:'Fit single tyres at the front and paired tyres at the rear. Bond B below A and dry-fit all six tyre contact patches on a flat surface.'},
    {text:'C 散热器和 D 驾驶台靠在一起，驾驶室面向车头。F 的长脚折到 E 底板上，G 挡板站在货箱前端。',textEn:'Butt radiator C against cab platform D. Face the cab forward. Fold the long F feet onto E and seat G at the front of the body.'},
    {text:'H 挡石檐横跨 G 和驾驶室上方，I 的上沿靠驾驶台。货箱保持固定，用较厚卡纸可减轻长边翘起。',textEn:'Seat H across G above the cab and butt the stair I to the platform. The load body is fixed. Heavier card helps keep the long edges flat.'}],
})

export const WORKSHOP_VEHICLE_SCHEMAS=[mixer,tow,forklift,haul] as const
