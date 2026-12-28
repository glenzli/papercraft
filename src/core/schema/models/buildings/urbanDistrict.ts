import type { SchemaPart } from '../../papercraftSchema'
import { cutPanel, type CutPoint } from '../objects/paperDecorParts'
import { frontProfile, ringSolid } from '../objects/solids'
import { boxPart, footprintSolid, mappedPanel } from '../transport/physicalParts'
import type { Vertex } from '../transport/paperShapes'
import { finishedBox } from './cityTransit'
import { HARBOR_TILE, harborBuilding, harborStep } from './harborCity'

const ground = HARBOR_TILE.curbHeight

function plot(id: string, w: number, d: number, slot: string) {
  return finishedBox(id, 'A 临街地台 / Street plot', [-w, w, 0, ground, -d, d],
    { walls:'urban-stone', top:slot })
}

function chamfer(x: number, z: number, w: number, d: number, corner: number): CutPoint[] {
  return [[x-w,z-d+corner],[x-w+corner,z-d],[x+w-corner,z-d],[x+w,z-d+corner],
    [x+w,z+d-corner],[x+w-corner,z+d],[x-w+corner,z+d],[x-w,z+d-corner]]
}

function buildingShaft(id: string, name: string, outline: CutPoint[], lo: number, hi: number, slot: string) {
  const shell = footprintSolid(id, name, outline, lo, hi, slot)
  shell.faces.find(face => face.id === 'top')!.slotName = 'urban-roof'
  shell.faces.find(face => face.id === 'bottom')!.slotName = 'urban-stone'
  return shell
}

const exchange = harborBuilding({
  id:'city-yunqiao-exchange', name:'云桥交易中心', nameEn:'Yunqiao Exchange',
  description:'中央商务区的折角玻璃主楼和低一些的铜色辅楼，共用可穿行的沿街裙房。',
  descriptionEn:'An angled glass tower and a lower copper-toned wing on a shared street podium for the business district.',
  difficulty:'hard', estimatedTime:'85–115 分钟',
  parts:[
    plot('exchange-plot',61,64,'urban-exchange-plan'),
    finishedBox('exchange-lobby','B 双门厅裙房 / Shared podium',[-55,55,ground,25,-44,32],
      { walls:'urban-lobby',top:'urban-roof' }),
    buildingShaft('exchange-tower','C 折角玻璃主楼 / Faceted tower',chamfer(-23,-8,24,27,8),25,153,'urban-tower'),
    buildingShaft('exchange-wing','D 铜色辅楼 / Copper wing',chamfer(30,3,19,22,4),25,98,'urban-copper'),
    ringSolid('exchange-crown','E 收尖楼冠 / Sloping crown',
      [chamfer(-23,-8,24,27,8).map(([x,z]):Vertex=>[x,153,z]).reverse(),
        chamfer(-18,-9,11,15,4).map(([x,z]):Vertex=>[x,176,z]).reverse()],
      {start:'urban-roof',end:'urban-roof',bands:['urban-crown']}),
    finishedBox('exchange-entry','F 出入口雨檐 / Entry canopy',[-22,22,18,22,32,43],
      { walls:'urban-copper',top:'urban-roof' }),
  ],
  assemblySteps:[
    harborStep('先闭合 A 地台与 B 裙房。将裙房玻璃入口朝铺装宽边，雨檐 F 贴到入口上方。',
      'Close base A and podium B. Face the glass entrance toward the wider paving, then attach canopy F above it.'),
    harborStep('依序折合 C、D 两座楼。高楼放左侧，低楼放右侧，按底板与裙房的定位框对齐。',
      'Fold both towers, C and D. Match the tall tower on the left and copper wing on the right to their podium guides.'),
    harborStep('把 E 的斜面围起来，宽端与 C 顶面贴齐。待胶合面干稳再摆到商务区。',
      'Join the slopes of E and fit its wide end to the top of C. Let it dry before placing the building.'),
  ],
})

const courtyard = harborBuilding({
  id:'city-sunset-courtyard', name:'落日里住宅组团', nameEn:'Sunset Courtyard homes',
  description:'米灰楼梯公寓、砖红坡顶排屋和一座轻巧门廊围出内院。铺地与拼城人行道等高。',
  descriptionEn:'Sandstone stair apartments, brick-roofed homes and a small entry porch frame a residential courtyard.',
  difficulty:'medium', estimatedTime:'65–95 分钟',
  parts:[
    plot('courtyard-plot',62,64,'urban-homes-plan'),
    finishedBox('courtyard-stair-block','B 楼梯公寓 / Stair apartments',[-52,-19,ground,66,-51,29],
      {walls:'urban-apartment',top:'urban-roof'}),
    finishedBox('courtyard-setback','C 公寓退台 / Stair-block terrace',[-49,-23,66,80,-44,-9],
      {walls:'urban-apartment',top:'urban-roof'}),
    frontProfile('courtyard-row','D 双联排屋 / Two gabled homes',
      [[-7,ground],[52,ground],[52,32],[41,47],[28,32],[22,32],[10,47],[-7,32]],
      -50,-13,{front:'urban-row',back:'urban-row',walls:['urban-stone','urban-row','urban-tile','urban-tile','urban-roof','urban-tile','urban-tile','urban-row']}),
    finishedBox('courtyard-entry','E 社区入口 / Courtyard entrance',[16,46,ground,24,19,42],
      {walls:'urban-porch',top:'urban-roof'}),
    ...[[-6,36],[7,32]].map(([x,z],i)=>finishedBox(`courtyard-seat-${i}`,`F${i+1} 院内坐凳 / Courtyard bench`,
      [x-4,x+4,ground,12,z-11,z+11],{ walls:'urban-stone',top:'urban-timber' })),
  ],
  assemblySteps:[
    harborStep('将 B 公寓贴入 A 地台左侧定位框，把 C 退台靠后落在 B 上。让公寓的门窗面朝向内院。',
      'Place B in the left plot guide of A. Set C at the back of its roof and face the apartment windows into the courtyard.'),
    harborStep('压好 D 连续的斜屋面再闭合墙体。把排屋、门廊和两只坐凳贴到地台导线上。',
      'Score the slopes of row D before closing its walls. Fit the homes, porch and benches to their layout guides.'),
  ],
})

const factory = harborBuilding({
  id:'city-rivet-works', name:'铆湾机电工场', nameEn:'Rivet Bay engineering works',
  description:'三折采光锯齿顶、蓝灰钢制墙面和砖色装车间，附独立料架与装卸车位。',
  descriptionEn:'Three sawtooth skylights, steel cladding and a brick loading annex, with a separate rack and loading bays.',
  difficulty:'medium', estimatedTime:'60–90 分钟',
  parts:[
    plot('rivet-plot',65,66,'urban-works-plan'),
    frontProfile('rivet-shed','B 三连锯齿厂房 / Sawtooth workshop',
      [[-53,ground],[53,ground],[53,35],[25,52],[25,35],[-10,52],[-10,35],[-45,52],[-53,35]],
      -53,14,{front:'urban-works-window',back:'urban-works-window',
        walls:['urban-stone','urban-siding','urban-metal','urban-skylight','urban-metal','urban-skylight','urban-metal','urban-skylight','urban-siding']}),
    finishedBox('rivet-loading','C 装车间 / Loading annex',[-52,31,ground,28,14,37],
      {walls:'urban-loading',top:'urban-roof'}),
    finishedBox('rivet-loading-canopy','D 装卸雨檐 / Loading canopy',[-52,31,24,28,37,44],
      {walls:'urban-beam',top:'urban-roof'}),
    finishedBox('rivet-rack','E 户外料架 / Outdoor rack',[39,55,ground,19,19,43],
      {walls:'urban-rack',top:'urban-beam'}),
  ],
  assemblySteps:[
    harborStep('裁出 B 的锯齿端墙。三个采光面与斜顶轮流折起，端墙贴好后再整体压平底边。',
      'Cut both sawtooth end walls of B. Alternate the skylight and roof folds, fit the end walls, and flatten the base.'),
    harborStep('B、C 分别落在 A 的两处框内，让装车间紧贴厂房。D 雨檐贴在卷帘门上方，E 料架靠标线外侧。',
      'Fit B and C to their guides in A so the annex meets the workshop. Mount canopy D above the loading doors and place rack E beside the marked bays.'),
  ],
})

const wheelRadius = 52, wheelY = 79, rimZ = 7, supportsZ = 23
const radial = (r: number, a: number): CutPoint => [r * Math.cos(a), wheelY + r * Math.sin(a)]
const spokes = Array.from({length:8},(_,i)=>i * Math.PI / 4)
const rimOutline = Array.from({length:64},(_,i)=>radial(wheelRadius, i * Math.PI / 32))
const openings = spokes.map(a => {
  const start = a + .068, end = a + Math.PI / 4 - .068
  return [...Array.from({length:7},(_,i)=>radial(44,start+i*(end-start)/6)),
    radial(10,a+Math.PI / 4-.22),radial(10,a+.22)]
})
const rimSlots = spokes.map(a => {
  const center = a + Math.PI / 8
  return [radial(49.2,center-.112),radial(49.4,center),radial(49.2,center+.112),
    radial(46.3,center+.112),radial(46.3,center-.112)]
})
const rimArt = ([x,y]:CutPoint):CutPoint => [.5+x/(2*wheelRadius),.5+(y-wheelY)/(2*wheelRadius)]
function wheelPanel(z: number, i: number): SchemaPart {
  return {id:`tide-wheel-rim-${i}`,name:`C${i+1} 镂空轮片 / Openwork wheel cheek`,isAccessory:true,
    faces:[cutPanel('wheel-face','urban-wheel-rim',rimOutline,[...openings,...rimSlots],([x,y])=>[x,y,z],rimArt,z<0)]}
}

function wheelFrame(z: number, i: number): SchemaPart {
  const outline: CutPoint[] = [[-38,ground],[38,ground],[7,84],[-7,84]]
  const holes: CutPoint[][] = [[[-27,14],[27,14],[12.4,46],[-12.4,46]],[[-9,51],[9,51],[0,73]]]
  const face = cutPanel('frame','urban-wheel-frame',outline,holes,([x,y])=>[x,y,z],([x,y])=>[.5+x/76,(y-ground)/76],z<0)
  const flange = mappedPanel('foot','urban-stone',
    [[-38,ground,z], [38,ground,z], [38,ground,z+6*Math.sign(z)], [-38,ground,z+6*Math.sign(z)]])
  return {id:`tide-wheel-frame-${i}`,name:`B${i+1} 镂空 A 架 / Openwork A-frame`,faces:[face,flange],isAccessory:true}
}

function wheelCab(a: number, i: number): SchemaPart[] {
  const [x, y] = radial(48,a)
  const glass = i % 2 === 0 ? 'urban-cab-rose' : 'urban-cab-indigo'
  const profile: CutPoint[] = [[x-3.8,y-18],[x+3.8,y-18],[x+7.5,y-14],[x+7.5,y-8],
    [x+3.7,y-4],[x-3.7,y-4],[x-7.5,y-8],[x-7.5,y-14]]
  return [
    boxPart(`tide-wheel-hanger-${i}`,`E${i+1} 跨轮吊架 / Cabin hanger`,
      x-2.55,x+2.55,y-4,y+.8,-rimZ,rimZ,'urban-wheel-metal'),
    frontProfile(`tide-wheel-cab-${i}`,`F${i+1} 全景轿厢 / Gondola`,profile,-6.4,6.4,
      {front:glass,back:glass,walls:['urban-wheel-metal',glass,glass+'-side','urban-cab-roof',
        'urban-cab-roof','urban-cab-roof',glass+'-side',glass]}),
  ]
}

function queueRail(z: number, i: number): SchemaPart {
  const height = 7
  const openings: CutPoint[][] = Array.from({length:5},(_,n)=>[
    [2+10*n,2], [10.2+10*n,2], [10.2+10*n,5.45], [2+10*n,5.45],
  ])
  const face = cutPanel('railing','urban-queue-rail',[[0,0],[52,0],[52,height],[0,height]],openings,
    ([x,y])=>[x-13,ground+y,z],([x,y])=>[x/52,y/height],i===0)
  const footZ=z+(i===0 ? 4 : -4)
  return {id:`tide-wheel-queue-${i}`,name:`H${i+1} 候车栏杆 / Queue rail`,faces:[face,mappedPanel('foot','urban-stone',
    [[-13,ground,z],[39,ground,z],[39,ground,footZ],[-13,ground,footZ]])],isAccessory:true}
}

const tideWheel = harborBuilding({
  id:'city-tide-wheel',name:'潮汐之眼摩天轮',nameEn:'Tide Eye observation wheel',
  description:'双层轮圈上有镂空轮辐和细长孔，八节全景吊舱用细吊架连起。底座有售票亭与镂空排队栏杆，高约 131 毫米。',
  descriptionEn:'A 131 mm display wheel with slotted twin rims, slim cabin hangers, eight glazed gondolas and an openwork ticket queue.',
  difficulty:'hard',estimatedTime:'90–135 分钟',
  parts:[
    plot('tide-wheel-plot',61,60,'urban-wheel-plan'),
    wheelFrame(-supportsZ,0),wheelFrame(supportsZ,1),
    wheelPanel(-rimZ,0),wheelPanel(rimZ,1),
    ...[[-supportsZ,-rimZ],[-rimZ,rimZ],[rimZ,supportsZ]].map(([lo,hi],i)=>boxPart(
      `tide-wheel-axle-${i}`,`D${i+1} 轮毂轴套 / Axle spacer`,-3.1,3.1,wheelY-2.9,wheelY+2.9,lo,hi,'urban-wheel-metal')),
    ...spokes.flatMap(wheelCab),
    frontProfile('tide-wheel-booth','G 售票亭 / Ticket kiosk',
      [[-49,ground],[-27,ground],[-27,23],[-32,27],[-44,27],[-49,23]],31,50,
      {front:'urban-wheel-tickets',back:'urban-porch',walls:['urban-stone','urban-porch','urban-cab-roof','urban-cab-roof','urban-cab-roof','urban-porch']}),
    queueRail(35,0),queueRail(46,1),
  ],
  assemblySteps:[
    harborStep('先裁 B 支架的两处镂空，再裁 C 轮片的大孔与轮缘细孔。用尖刀从内侧废料起刀，保留轮圈和每根轮辐。',
      'Cut the two openings in each A-frame and then the spoke and rim openings in C. Start cuts in the waste with a sharp tip and keep all spokes and rims intact.'),
    harborStep('把两张 B 的胶脚分别粘进地台导线。把两张 C 的轮辐对齐，用中间的 D2 轴套和八组 E 吊架保持间距。',
      'Glue both frame feet into their plot guides. Align the spokes of the two C cheeks, using axle D2 and the eight E hangers as spacers.'),
    harborStep('把 F 的窗面朝轮片开口，水平贴在同号吊架下。用外侧两只 D 把轮毂固定到支架上。',
      'Face the windows of F toward the rim openings and glue the gondolas level beneath their matching hangers. Connect the hub to both frames with the two outer spacers.'),
    harborStep('售票亭 G 朝场外入口。先裁 H 栏杆的方孔，再内折底部胶脚，沿地台内的排队线固定。',
      'Face ticket booth G toward the entrance. Cut the openings in the H railings, fold their feet inward and glue them along the queue markings.'),
  ],
})

function seatingArc(id: string, name: string, radius: number, lower: number, upper: number) {
  const rim = Array.from({length:13},(_,i):CutPoint=>{
    const a = Math.PI*i/12
    return [radius*Math.cos(a),18-radius*Math.sin(a)]
  })
  return footprintSolid(id,name,rim,lower,upper,'urban-steps')
}

const civicSteps = harborBuilding({
  id:'city-southbank-plaza',name:'南岸邻里剧场',nameEn:'Southbank neighborhood stage',
  description:'三层扇形露天看台和一块平齐街面的演出广场，给住宅区留出能停留的公共空间。',
  descriptionEn:'Three curved tiers face an open performance court at sidewalk level, a gathering place for the residential district.',
  difficulty:'medium',estimatedTime:'40–60 分钟',
  parts:[
    plot('southbank-plaza',54.4,60,'urban-stage-plan'),
    seatingArc('southbank-tier-low','B 扇形台阶一 / First curved tier',41,ground,12.8),
    seatingArc('southbank-tier-mid','C 扇形台阶二 / Second curved tier',34,12.8,17.6),
    seatingArc('southbank-tier-high','D 扇形台阶三 / Third curved tier',27,17.6,22.4),
    ...[-43,43].map((x,i)=>finishedBox(`southbank-seat-${i}`,`E${i+1} 侧凳 / Seat wall`,
      [x-4.8,x+4.8,ground,13.5,27,47],{walls:'urban-stone',top:'urban-timber'})),
  ],
  assemblySteps:[
    harborStep('按编号闭合三层扇形。B 放在地台标记内，C、D 层层叠放，三条直边对齐。',
      'Close the three curved tiers. Glue B into its plot guide, then stack C and D with their straight edges aligned.'),
    harborStep('将两条侧凳贴在演出场两侧，保留看台与人行道之间的通道。',
      'Place the two seat walls beside the performance court and leave the path to the street clear.'),
  ],
})

export const URBAN_WALK_LINK = { id:'city-urban-walk-link', length:HARBOR_TILE.connectorLength } as const
const walkLink = harborBuilding({
  id:URBAN_WALK_LINK.id,name:'云桥街区 · 人行连接步道',nameEn:'Yunqiao blocks · Pedestrian link',
  difficulty:'easy',estimatedTime:'10–20 分钟',
  description:'108.8 毫米长的浅石色步道，端面与人行道、广场或站厅齐接。',
  descriptionEn:'A 108.8 mm long pale stone footpath joining station entrances, pavements and plazas.',
  parts:[plot('urban-walk-link',16,URBAN_WALK_LINK.length/2,'urban-walk-pavers')],
  assemblySteps:[harborStep('压折后闭合地台，沿人行方向排列长铺砖，让两个短端与相邻地台齐平。',
    'Score and close the base. Align its short ends with the adjoining sidewalks or plazas.')],
})

export const URBAN_DISTRICT_BUILDINGS = [exchange,courtyard,factory,tideWheel,civicSteps,walkLink]
