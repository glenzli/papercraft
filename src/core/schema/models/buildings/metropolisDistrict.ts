import { frontProfile, ringSolid } from '../objects/solids'
import { footprintSolid } from '../transport/physicalParts'
import type { Vertex } from '../transport/paperShapes'
import { finishedBox } from './cityTransit'
import { HARBOR_TILE, harborBuilding, harborStep } from './harborCity'

type Point = [x: number, z: number]
const paving = HARBOR_TILE.curbHeight

function base(id: string, width: number, depth: number, slot: string) {
  return finishedBox(id, 'A 临街地台 / Street plot', [-width, width, 0, paving, -depth, depth],
    { walls: 'jihai-stone', top: slot })
}

function clipped(x: number, z: number, w: number, d: number, corner: number): Point[] {
  return [[x-w,z-d+corner],[x-w+corner,z-d],[x+w-corner,z-d],[x+w,z-d+corner],
    [x+w,z+d-corner],[x+w-corner,z+d],[x-w+corner,z+d],[x-w,z+d-corner]]
}

function shaft(id: string, name: string, outline: Point[], bottom: number, top: number, wall: string, roof = 'jihai-roof') {
  const part = footprintSolid(id, name, outline, bottom, top, wall)
  part.faces.find(face=>face.id==='top')!.slotName=roof
  return part
}

const mainPlan = clipped(-25,-13,34,30,9)
const upperPlan = clipped(-24,-14,26,23,6)
function roofRing(outline: Point[], y: number) {
  return outline.map(([x,z]):Vertex=>[x,y,z]).reverse()
}

export const jihaiPinnacle = harborBuilding({
  id:'city-jihai-financial-tower',name:'霁海金融塔',nameEn:'Jihai Financial Tower',
  description:'沿街双塔共享石材裙房。主塔分三节围合，斜切楼冠与铜色低塔形成高差，成品高 283 毫米。',
  descriptionEn:'A twin-tower podium with a sectional 283 mm main tower, a beveled crown and a lower copper-toned wing.',
  difficulty:'hard', estimatedTime:'125–165 分钟',
  parts:[
    base('jihai-tower-base',77,67,'jihai-finance-plan'),
    finishedBox('jihai-tower-podium','B 沿街裙房 / Street podium',[-67,67,paving,35,-47,39],
      {walls:['jihai-podium','jihai-podium','jihai-podium-entry','jihai-podium'],top:'jihai-finance-lobby'}),
    shaft('jihai-tower-lower','C1 玻璃塔下段 / Lower shaft',mainPlan,35,124,'jihai-glass-tall','jihai-flat-joint'),
    shaft('jihai-tower-middle','C2 玻璃塔中段 / Middle shaft',mainPlan,124,209,'jihai-glass-tall','jihai-upper-guide'),
    shaft('jihai-tower-upper','C3 玻璃塔上段 / Setback shaft',upperPlan,209,260,'jihai-glass-short'),
    ringSolid('jihai-tower-crown','D 斜切楼冠 / Beveled crown',
      [roofRing(upperPlan,260),roofRing(clipped(-19,-16,10,14,6),283)],
      {start:'jihai-roof',end:'jihai-roof',bands:['jihai-metal']}),
    shaft('jihai-tower-annex','E 铜色低塔 / Copper wing',clipped(44,5,17,25,5),35,143,'jihai-copper-tall'),
    finishedBox('jihai-tower-awning','F 门廊顶檐 / Lobby canopy',[-23,23,24,30,39,48],
      {walls:'jihai-metal',top:'jihai-roof'}),
  ],
  assemblySteps:[
    harborStep('按原尺寸打印。合拢 A、B 并压平，庭院朝街，雨檐 F 贴在裙房门厅上方。',
      'Print at actual size. Close the base and podium, face the forecourt toward the street and fit canopy F above the entrance.'),
    harborStep('分开闭合 C1、C2、C3。以相同斜角对齐 C1 和 C2，把较窄的 C3 贴进退台定位框。',
      'Close the three shaft sections separately. Align the chamfered corners of C1 and C2, then seat the narrower C3 on its setback guide.'),
    harborStep('D 的宽端贴在主塔顶，铜色低塔 E 落在另一侧地台框内。',
      'Fit the wide end of D to the main tower. Place the copper wing E on the other podium guide.'),
  ],
})

export const jihaiLindenHomes = harborBuilding({
  id:'city-jihai-linden-homes',name:'椴巷住宅院',nameEn:'Linden Court homes',
  description:'两座高低错落的住宅、沿街小铺和朝内院的平台。白石阳台与砖红山墙分开配色。',
  descriptionEn:'Two staggered apartment buildings with stone balconies, a brick gable and shops facing the sidewalk.',
  difficulty:'hard',estimatedTime:'75–105 分钟',
  parts:[
    base('jihai-homes-base',72,66,'jihai-homes-plan'),
    finishedBox('jihai-homes-gallery','B 沿街商铺 / Street shops',[-62,62,paving,29,22,46],
      {walls:'jihai-homes-shop',top:'jihai-roof'}),
    finishedBox('jihai-homes-tall','C1 白石住宅 / Stone apartment wing',[-59,-17,paving,121,-51,13],
      {walls:'jihai-homes-tall',top:'jihai-roof'}),
    finishedBox('jihai-homes-setback','C2 退台层 / Setback floor',[-55,-23,121,148,-47,-9],
      {walls:'jihai-homes-short',top:'jihai-roof'}),
    frontProfile('jihai-homes-low','D 砖红坡屋顶住宅 / Brick gabled homes',
      [[4,paving],[55,paving],[55,68],[30,86],[4,68]],-45,13,
      {front:'jihai-homes-brick',back:'jihai-homes-brick',walls:['jihai-stone','jihai-homes-short','jihai-roof-clay','jihai-roof-clay','jihai-homes-short']}),
    ...[-8,9].map((x,i)=>finishedBox(`jihai-home-seat-${i}`,`E${i+1} 坐凳 / Bench`,
      [x-3,x+3,paving,12,-19,10],{walls:'jihai-stone',top:'jihai-timber'})),
  ],
  assemblySteps:[
    harborStep('A 地台的宽铺装朝街。B 小铺沿街边粘合，左边放 C1、右边放 D，留出楼间内院。',
      'Face the wide paving toward the street. Fit the shops B in front, C1 on the left and D on the right around the court.'),
    harborStep('把窄退台层 C2 放在 C1 屋面朝后处。闭合 D 前先压好两片斜屋顶，最后把 E 坐凳贴进内院定位框。',
      'Fit C2 toward the rear of C1. Score both slopes before closing D, then add the two benches inside the court.'),
  ],
})

export const jihaiForum = harborBuilding({
  id:'city-jihai-forum',name:'白帆市民会展馆',nameEn:'White Sail Civic Forum',
  description:'高低两组屋面包着通高采光窗与石铺前场，低檐厅正面可以接有轨电车街。',
  descriptionEn:'Two asymmetrical folded sails shelter tall clerestory glazing, a stone forecourt and a street-level entrance facing the tram.',
  difficulty:'hard',estimatedTime:'70–100 分钟',
  parts:[
    base('jihai-forum-base',76,69,'jihai-forum-plan'),
    frontProfile('jihai-forum-shell','B 会展厅折面 / Folded exhibition hall',
      [[-64,paving],[64,paving],[64,39],[31,61],[10,44],[-19,75],[-51,62],[-64,37]],-54,24,
      {front:'jihai-forum-front',back:'jihai-forum-front',
       walls:['jihai-stone','jihai-forum-glass','jihai-sail','jihai-skylight','jihai-sail','jihai-sail','jihai-skylight','jihai-forum-glass']}),
    finishedBox('jihai-forum-entry','C 沿街门厅 / Low entrance',[-45,45,paving,28,24,48],
      {walls:'jihai-forum-entry',top:'jihai-sail'}),
    finishedBox('jihai-forum-awning','D 门厅雨檐 / Entrance canopy',[-47,47,23,27,48,56],
      {walls:'jihai-metal',top:'jihai-sail'}),
    ...[-34,34].map((x,i)=>finishedBox(`jihai-forum-seat-${i}`,`E${i+1} 石凳 / Stone bench`,
      [x-13,x+13,paving,13,57,63],{walls:'jihai-stone',top:'jihai-timber'})),
  ],
  assemblySteps:[
    harborStep('按 A 地台定位框粘合 B、C。先压完 B 错落的屋面，再封合前后两墙。',
      'Use the base guides for B and C. Score the staggered roof before joining both end walls of B.'),
    harborStep('D 雨檐靠门厅正墙，E 坐凳放在广场前沿，给门厅留出中间通道。',
      'Fit canopy D against the entrance and set benches E at the forecourt edge, keeping the center walk clear.'),
  ],
})

export const jihaiWaterCourt = harborBuilding({
  id:'city-jihai-water-court',name:'镜湾水庭',nameEn:'Mirror Basin plaza',
  description:'矿物灰铺地、浅水反射池、两道低阶和带缝隙的滨水长凳。大路口旁的小广场。',
  descriptionEn:'Pale paving, a reflective basin, two low steps and slatted benches frame a small public plaza.',
  difficulty:'medium',estimatedTime:'35–55 分钟',
  parts:[
    base('jihai-court-base',68,69,'jihai-court-plan'),
    shaft('jihai-court-basin','B 反射池 / Reflecting pool',clipped(0,-10,33,29,8),paving,14,'jihai-stone','jihai-water'),
    finishedBox('jihai-court-step','C1 下阶 / Lower step',[-26,26,paving,12,21,37],
      {walls:'jihai-stone',top:'jihai-roof'}),
    finishedBox('jihai-court-upper','C2 上阶 / Upper step',[-26,26,12,16,21,31],
      {walls:'jihai-stone',top:'jihai-roof'}),
    ...[-48,48].map((x,i)=>finishedBox(`jihai-court-seat-${i}`,`D${i+1} 细木长凳 / Slatted bench`,
      [x-4,x+4,paving,13,-32,16],{walls:'jihai-stone',top:'jihai-timber'})),
  ],
  assemblySteps:[
    harborStep('闭合 A 铺地。把反射池 B 落在八角框里，绕池保持通行。',
      'Close the paving base and set B in the chamfered pool guide, leaving the path around it open.'),
    harborStep('C1、C2 依序层叠，长凳 D 分列池边。让 A 地台边对齐街边铺装。',
      'Stack the two steps and add the benches on either side of the pool. Align the base with the adjoining sidewalk.'),
  ],
})

export const JIHAI_WALK = { id:'city-jihai-shore-walk', length:144, width:17 } as const
const jihaiShoreWalk = harborBuilding({
  id:JIHAI_WALK.id,name:'霁海 · 临水步行口',nameEn:'Jihai · Quayside footway',
  description:'与路沿同高的窄巷，连接临街人行道和滨水步道。',
  descriptionEn:'A curb-height pedestrian passage between the street and promenade.',
  difficulty:'easy',estimatedTime:'10–15 分钟',
  parts:[base('jihai-walk-base',JIHAI_WALK.width/2,JIHAI_WALK.length/2,'jihai-walk-plan')],
  assemblySteps:[harborStep('按 100% 打印，折合步道，两端靠齐路沿和滨水铺装。',
    'Print at actual size. Fold the footway and butt its two ends against the pavement and promenade.')],
})

const hospitalPlots = [[-103,0],[0,103]].map(([x0,x1],i)=>{
  const part=finishedBox(`jihai-hospital-site-${i}`,`A${i+1} 医院地台 / Hospital plot`,[x0,x1,0,paving,-73,73],
    {walls:'jihai-stone',top:'jihai-hospital-site'})
  const top=part.faces.find(face=>face.id==='top')!
  top.uvCoords=top.vertices3D.map(([x,,z])=>[.5+x/206,.5+z/146])
  return part
})

export const jihaiHospital = harborBuilding({
  id:'city-jihai-general-hospital', name:'霁海市立医院',nameEn:'Jihai General Hospital',
  description:'急诊车可停在沿主街的回车道。玻璃门厅接门诊楼和白色住院楼，院内另有屋顶直升机坪。',
  descriptionEn:'A street-level ambulance court, a glazed admissions wing and an inpatient block with a rooftop helipad.',
  difficulty:'hard',estimatedTime:'90–130 分钟',
  parts:[
    ...hospitalPlots,
    finishedBox('jihai-hospital-ward','B 住院楼 / Inpatient wing',[-91,-12,paving,135,-48,15],
      { walls:'jihai-hospital-ward',top:'jihai-hospital-helipad' }),
    finishedBox('jihai-hospital-clinic','C 门诊楼 / Outpatient wing',[15,91,paving,56,-48,22],
      { walls:'jihai-hospital-clinic',top:'jihai-roof' }),
    finishedBox('jihai-hospital-atrium','D 玻璃门厅 / Admissions atrium',[-12,15,paving,32,-26,26],
      { walls:'jihai-hospital-atrium',top:'jihai-sail' }),
    finishedBox('jihai-hospital-ed','E 急诊入口 / Emergency entrance',[-90,-21,paving,28,15,40],
      { walls:['jihai-hospital-clinic','jihai-hospital-clinic','jihai-hospital-emergency','jihai-hospital-clinic'],top:'jihai-roof' }),
    finishedBox('jihai-hospital-canopy','F 救护车雨棚 / Ambulance canopy',[-91,-20,22,28,40,57],
      { walls:'jihai-hospital-red',top:'jihai-sail' }),
    ...[-84,-28].map((x,i)=>finishedBox(`jihai-hospital-column-${i}`,`G${i+1} 雨棚立柱 / Canopy column`,
      [x-3,x+3,paving,22,51,57],{walls:'jihai-metal',top:'jihai-roof'})),
  ],
  assemblySteps:[
    harborStep('分别闭合 A1、A2，把两地台长边贴齐。救护车回车线朝主街。B、C 落在定位框，D 门厅跨两块地台的接缝。',
      'Close A1 and A2 and butt their long edges with the ambulance markings facing the street. Set B and C on their guides and bridge the base seam with D.'),
    harborStep('E 急诊入口贴 B 临街墙。立好两根 G，再让 F 雨棚同时贴住入口和柱顶。',
      'Glue emergency entrance E to the front of B. Raise both G columns and fit F against the entrance and on top of the columns.'),
  ],
})

const craneFinish = { walls:'jihai-crane-red',top:'jihai-crane-top' }
const gantryBeams = [-28,28].map((z,i)=>frontProfile(`jihai-gantry-boom-${i}`,`C${i+1} 岸吊悬臂 / Quay crane boom`,
  [[-18,96],[162,96],[167,104],[151,111],[-18,115]],z-6,z+6,
  {front:'jihai-crane-boom',back:'jihai-crane-boom',walls:['jihai-crane-dark','jihai-crane-red','jihai-crane-red','jihai-crane-top','jihai-crane-red']}))

export const jihaiGantryYard = harborBuilding({
  id:'city-jihai-gantry-yard',name:'霁海港 · 龙门装卸场',nameEn:'Jihai Harbor · Container gantry',
  description:'四脚落在耐磨装卸坪上，两条悬臂伸过岸线，吊具在水面上方。包括折叠箱、工字横梁和纸制吊具。',
  descriptionEn:'Four portal legs stand on a marked cargo court. Twin cantilever booms carry a trolley and spreader out over the quay.',
  difficulty:'hard',estimatedTime:'90–135 分钟',
  parts:[
    base('jihai-gantry-yard',72,72,'jihai-gantry-yard'),
    ...[-10,59].flatMap((x,i)=>[-28,28].map((z,j)=>finishedBox(`jihai-gantry-leg-${i}-${j}`,`B${i*2+j+1} 龙门立柱 / Portal leg`,
      [x-6,x+6,paving,96,z-6,z+6],craneFinish))),
    ...gantryBeams,
    ...[-10,59,147].map((x,i)=>finishedBox(`jihai-gantry-tie-${i}`,`D${i+1} 联系横梁 / Cross tie`,
      [x-5,x+5,96,104,-22,22],{walls:'jihai-crane-dark',top:'jihai-crane-top'})),
    finishedBox('jihai-gantry-trolley','E 吊运小车 / Trolley',[128,142,89,100,-22,22],
      {walls:'jihai-crane-dark',top:'jihai-metal'}),
    ...[-16,16].map((z,i)=>finishedBox(`jihai-gantry-lift-${i}`,`F${i+1} 吊具导杆 / Hoist upright`,
      [132,138,53,89,z-3,z+3],{walls:'jihai-crane-dark',top:'jihai-metal'})),
    finishedBox('jihai-gantry-spreader','G 集装箱吊具 / Spreader',[129,141,46,53,-24,24],craneFinish),
    ...[-43,40].map((z,i)=>finishedBox(`jihai-gantry-cargo-${i}`,`H${i+1} 集装箱 / Container`,
      [-63,-45,paving,27,z-20,z+20],{walls:i?'jihai-cargo-indigo':'jihai-cargo-clay',top:'jihai-crane-top'})),
  ],
  assemblySteps:[
    harborStep('按原尺寸打印。A 地台有箱位的一边靠街，带一排短白线的一边接码头。四根 B 对准地台上对应的四个脚位。',
      'Print at actual size. Face the container marks toward the street and the row of short white lines toward the quay. Place the four B legs on their pads.'),
    harborStep('把两根 C 分别放在一排 B 的柱顶，长端向水。用三根 D 把两侧悬臂连成刚架；E 靠水侧贴入两梁之间。',
      'Seat each boom C on one row of legs with its long end over the water. Fit the three D ties between the booms and mount trolley E toward the water.'),
    harborStep('把两根 F 均贴在 E 底面，再接 G。把 H 放进地台箱位，保留中间的通车道。',
      'Attach both F uprights to the trolley underside, then fit G. Place H on the yard marks and leave the middle lane open.'),
  ],
})

export const METROPOLIS_BUILDINGS = [jihaiPinnacle,jihaiLindenHomes,jihaiForum,jihaiWaterCourt,jihaiShoreWalk,jihaiHospital,jihaiGantryYard]
