import { frontProfile } from '../objects/solids'
import { finishedBox } from './cityTransit'
import { harborBuilding, harborStep } from './harborCity'
import { groundRectangle, groundSheets, groundTiles, type GroundPlot, type GroundPoint } from './jihaiGround'

export const JIHAI_NEIGHBORHOODS = {
  linden:'city-jihai-linden-court',
  terraces:'city-jihai-tingyun-lane',
  freight:'city-jihai-freight-court',
  clinic:'city-jihai-recovery-garden',
} as const

const square: GroundPlot = { width:352, depth:352, outline:groundRectangle(352,352) }
const clinicPlot: GroundPlot = { width:288, depth:352, outline:groundRectangle(288,352) }
export const JIHAI_NEIGHBORHOOD_TILES = Object.fromEntries(Object.values(JIHAI_NEIGHBORHOODS).map(id=>[
  id,groundTiles(id,id===JIHAI_NEIGHBORHOODS.clinic?clinicPlot:square,2,2),
]))

const stone = {walls:'quarter-stone',top:'quarter-cap'}
const linden = harborBuilding({
  id:JIHAI_NEIGHBORHOODS.linden,name:'椴影里 · 围合住宅小区',nameEn:'Linden Shade Courtyard',
  description:'三栋高低错开的住宅围出共享内院，北侧矮楼把入口连在一起。临街布置社区底商，主楼有外挑阳台和退台，内院留给步行和儿童游戏。',
  descriptionEn:'Three staggered apartment wings enclose a shared courtyard. A low northern wing links the street entrances, with shops at the edge and play space inside.',
  difficulty:'hard',estimatedTime:'120–165 分钟',
  parts:[
    groundSheets(JIHAI_NEIGHBORHOODS.linden,JIHAI_NEIGHBORHOOD_TILES[JIHAI_NEIGHBORHOODS.linden]),
    finishedBox('linden-west-podium','B1 西楼基座 / West plinth',[-160,-77,0,25,-150,-36],
      {walls:'quarter-shop',top:'quarter-cap'}),
    finishedBox('linden-upper-wing','B2 西楼住宅 / West apartments',[-153,-83,25,133,-144,-44],
      {walls:'quarter-silver-high',top:'quarter-cap'}),
    finishedBox('linden-terrace-level','B3 西楼退台 / West setback',[-145,-91,133,154,-134,-57],
      {walls:'quarter-silver-low',top:'quarter-roof'}),
    finishedBox('linden-gallery','C 北廊商业 / Northern shop row',[-77,24,0,34,-151,-85],
      {walls:'quarter-shop',top:'quarter-roof'}),
    finishedBox('linden-north-wing','D1 北楼 / North apartments',[24,153,0,74,-151,-70],
      {walls:'quarter-brick-mid',top:'quarter-roof'}),
    finishedBox('linden-north-terrace','D2 北楼退台层 / North terrace floors',[24,124,74,93,-151,-70],
      {walls:'quarter-brick-terrace',top:'quarter-roof'}),
    finishedBox('linden-north-crown','D3 北楼顶层 / North penthouse',[49,124,93,109,-151,-70],
      {walls:'quarter-brick-terrace',top:'quarter-roof'}),
    frontProfile('linden-garden-wing','E 庭院住宅 / Garden apartments',
      [[79,0],[157,0],[157,80],[142,96],[98,96],[79,70]],40,153,
      {front:'quarter-blue-mid',back:'quarter-blue-mid',walls:['quarter-stone','quarter-blue-mid','quarter-roof',
        'quarter-roof','quarter-roof','quarter-blue-mid']}),
    finishedBox('linden-east-entrance','F 东门社区房 / East gate lounge',[107,157,0,23,-70,-42],
      {walls:'quarter-shop',top:'quarter-cap'}),
    finishedBox('linden-street-shops','G 西南便民底商 / Everyday shops',[-159,-72,0,27,63,150],
      {walls:'quarter-shop',top:'quarter-cap'}),
    finishedBox('linden-laundry-wing','H 邻里活动室 / Community room',[-157,-87,0,38,-36,34],
      {walls:'quarter-brick-low',top:'quarter-roof'}),
    ...[47,69,91,113].map((y,i)=>finishedBox(`linden-balcony-${i}`,`J${i+1} 朝院阳台 / Courtyard balcony`,
      [-83,-75,y,y+7,-129,-58],{walls:'quarter-balcony',top:'quarter-cap'})),
    ...[-38,37].map((x,i)=>finishedBox(`linden-seat-${i}`,`K${i+1} 庭院长椅 / Courtyard bench`,
      [x-5,x+5,0,9,-40,33],stone)),
  ],
  assemblySteps:[
    harborStep('用 100% 尺寸打印，按行列号从背面接好四片 A 地台。带石铺广场的一边朝南，通街步道穿过内院。',
      'Print at actual size. Join the four A tiles from underneath by row and column. Face the paved arrival court south, with the through path kept open.'),
    harborStep('用 B1、C、D1 排好北侧街墙。B2、B3 在西楼基座上依次叠装，D2、D3 在北楼依次向内退台，三层后墙齐平。',
      'Align B1, C and D1 to form the north street wall. Stack B2 and B3 on the west plinth. Step D2 and D3 inward on the north wing with the rear edges flush.'),
    harborStep('将 E、F、G、H 粘到地台定位框。四块 J 的长边贴在高楼朝院的立墙，K 坐凳沿儿童活动区布置。',
      'Mount E, F, G and H on their ground guides. Butt the long edges of the four J balconies against the west wing. Add the K benches beside the play court.'),
  ],
})

function terraceRow(id: string,name: string,left: number,right: number,rear: number,front: number,
  units: number,eave: number,height: number,facade: string,roof: string) {
  const bay=(right-left)/units
  const profile: GroundPoint[]=[[left,0],[right,0],[right,eave]]
  for(let i=units-1;i>=0;i--) profile.push([left+bay*(i+.5),height],[left+bay*i,eave])
  return frontProfile(id,name,profile,rear,front,{
    front:facade,back:facade,walls:profile.map((_,i)=>i===0?'quarter-stone':i===1||i===profile.length-1?facade:roof),
  })
}

const terraces = harborBuilding({
  id:JIHAI_NEIGHBORHOODS.terraces,name:'停云巷 · 低层联排街坊',nameEn:'Tingyun Lane Terrace Homes',
  description:'十二户低层住宅分成四排，山墙、屋脊高度和退界错开。折向的巷道把沿街门口、共享花园、活动球场和小型邻里客厅串起来。',
  descriptionEn:'Twelve low-rise homes in four rows with staggered gables, roof levels and setbacks. A bent lane links front stoops, a shared garden, play court and community lounge.',
  difficulty:'hard',estimatedTime:'90–125 分钟',
  parts:[
    groundSheets(JIHAI_NEIGHBORHOODS.terraces,JIHAI_NEIGHBORHOOD_TILES[JIHAI_NEIGHBORHOODS.terraces]),
    terraceRow('tingyun-terrace-nw','B 西北联排 / Northwest row',-159,-42,-147,-84,3,36,53,'terrace-clay','terrace-clay-roof'),
    terraceRow('tingyun-terrace-ne','C 东北联排 / Northeast row',14,146,-157,-100,3,33,47,'terrace-ash','terrace-ash-roof'),
    terraceRow('tingyun-terrace-sw','D 西南联排 / Southwest row',-151,-39,49,122,3,38,56,'terrace-cream','terrace-ash-roof'),
    terraceRow('tingyun-terrace-se','E 东南联排 / Southeast row',55,153,71,147,3,33,49,'terrace-ash','terrace-clay-roof'),
    frontProfile('tingyun-room','F 邻里客厅 / Neighborhood lounge',
      [[-25,0],[38,0],[38,22],[20,42],[-25,29]],103,157,
      {front:'quarter-lounge',back:'quarter-lounge',walls:['quarter-stone','quarter-lounge','terrace-ash-roof','terrace-clay-roof','quarter-lounge']}),
    ...[-145,54].map((x,i)=>finishedBox(`tingyun-garden-seat-${i}`,`G${i+1} 花园长凳 / Garden seat`,
      [x,x+30,0,8,-45,-35],stone)),
    ...[-1,1].map((side,i)=>finishedBox(`tingyun-hedge-${i}`,`H${i+1} 花坛边墙 / Planting wall`,
      [side*49-5,side*49+5,0,9,13,42],{walls:'quarter-stone',top:'quarter-plant'})),
  ],
  assemblySteps:[
    harborStep('按行列号拼好四块 A。折向的狭长石巷和口袋球场在四排房屋中间，保留贯通。',
      'Join the four A tiles in order. Keep the bent walking lane and pocket court open between the four rows.'),
    harborStep('把 B 至 E 的山墙和双坡顶压好后分别合拢，按地台上的相同字母落位。四排窗墙都看向自己门前的步道。',
      'Score the gables and roofs before closing B through E. Match each row to its letter and face the windows toward its own walk.'),
    harborStep('F 客厅靠南门，G、H 贴到石色坐凳和花坛定位框内。',
      'Seat lounge F at the south entrance and add the G benches and H planting walls on their marks.'),
  ],
})

const freight = harborBuilding({
  id:JIHAI_NEIGHBORHOODS.freight,name:'霁海货栈 · 港区转运院',nameEn:'Jihai Harbor Transfer Court',
  description:'与龙门吊街对面的转运院。有锯齿顶理货棚、可折的堆箱、两处车位和贯通的装卸车道，空坪留作车辆回转。',
  descriptionEn:'A transfer yard opposite the quay cranes. Its sawtooth-roof sorting shed, separate cargo boxes, loading bays and through lane surround a truck turning court.',
  difficulty:'hard',estimatedTime:'90–130 分钟',
  parts:[
    groundSheets(JIHAI_NEIGHBORHOODS.freight,JIHAI_NEIGHBORHOOD_TILES[JIHAI_NEIGHBORHOODS.freight]),
    frontProfile('freight-shed','B 北侧理货棚 / Northlight sorting shed',
      [[-154,0],[8,0],[8,57],[-21,42],[-46,42],[-46,60],[-79,43],[-106,43],[-106,59],[-154,42]],-151,-36,
      {front:'yard-doors',back:'yard-sheet',walls:['quarter-stone','yard-sheet','yard-top','yard-top','yard-glass','yard-top',
        'yard-top','yard-glass','yard-top','yard-sheet']}),
    finishedBox('freight-operations','C 调度房 / Dispatch office',[58,148,0,34,-146,-73],
      {walls:'yard-office',top:'yard-top'}),
    finishedBox('freight-dock','D 前卸货台 / Raised loading platform',[-150,3,0,10,-36,-15],
      {walls:'yard-check',top:'yard-floor'}),
    finishedBox('freight-canopy','E 装卸雨棚 / Covered loading edge',[-143,-6,28,36,-36,-7],
      {walls:'yard-sheet',top:'yard-top'}),
    ...[-139,-75,-13].map((x,i)=>finishedBox(`freight-post-${i}`,`F${i+1} 雨棚柱 / Canopy post`,
      [x-4,x+4,0,28,-14,-7],{walls:'yard-sheet',top:'yard-top'})),
    ...[[-127,94],[-93,94],[-59,94],[-127,139],[-93,139]].map(([x,z],i)=>finishedBox(`freight-crate-${i}`,
      `G${i+1} 货箱 / Cargo box`,[x-13,x+13,0,23,z-17,z+17],
      {walls:i%2?'yard-crate-blue':'yard-crate-red',top:'yard-top'})),
  ],
  assemblySteps:[
    harborStep('对齐四张 A 的车道和车位，从背面接合。右侧警示线出口朝码头；留出中间的回车区。',
      'Align the painted lanes and bays on the four A tiles and join them underneath. Face the striped eastern entrance toward the quay and leave the turning area clear.'),
    harborStep('折好 B 的锯齿顶和窗墙。把 D 靠好货门，E 后缘粘在棚壁上，前缘压在三根 F 柱顶。',
      'Close B along its sawtooth roof. Butt D against the loading doors and glue E to the wall and the tops of the three F posts.'),
    harborStep('C 放在东北出入口一侧，五只 G 放在南面的等候区标框内。',
      'Fit C at the northeast gate and place the five G cargo boxes in the marked south holding bays.'),
  ],
})

const recoveryGarden = harborBuilding({
  id:JIHAI_NEIGHBORHOODS.clinic,name:'市立医院 · 康复花园',nameEn:'General Hospital Recovery Garden',
  description:'把医院街坊铺成完整的院区。西边有环形康复步道、遮雨廊和抬高花床，东边的接送湾留给车辆周转。北侧定位区可摆放独立的市立医院模型。',
  descriptionEn:'A continuous hospital site with a sheltered rehabilitation walk and raised planters on the west, and a drop-off court on the east. The north plot takes the separate hospital model.',
  difficulty:'medium',estimatedTime:'45–65 分钟',
  parts:[
    groundSheets(JIHAI_NEIGHBORHOODS.clinic,JIHAI_NEIGHBORHOOD_TILES[JIHAI_NEIGHBORHOODS.clinic]),
    finishedBox('recovery-shelter','B 康复廊雨棚 / Sheltered walk',[-121,-25,21,28,45,75],
      {walls:'quarter-balcony',top:'quarter-roof'}),
    ...[-112,-36].flatMap((x,i)=>[50,70].map((z,j)=>finishedBox(`recovery-post-${i}-${j}`,
      `C${i*2+j+1} 廊柱 / Sheltered walk post`,[x-4,x+4,0,21,z-4,z+4],stone))),
    ...[-106,-47].map((x,i)=>finishedBox(`recovery-planter-${i}`,`D${i+1} 高位花床 / Raised planter`,
      [x-9,x+9,0,10,108,152],{walls:'quarter-stone',top:'quarter-plant'})),
    finishedBox('recovery-bench','E 休息椅 / Rest seat',[-96,-47,0,9,53,62],stone),
  ],
  assemblySteps:[
    harborStep('按编号在背面接好四张 A。无字的北侧定位框放医院，东侧车道与西侧环形步道分开。',
      'Join the four A tiles from underneath. The unlettered north guide takes the hospital, with vehicle access on the east and the loop walk on the west.'),
    harborStep('先站好四根 C 再贴雨棚 B，E 放在廊下。D 花床沿南侧步道两旁粘合。',
      'Stand the four C posts before fitting canopy B and placing seat E underneath. Mount the D planters beside the south walk.'),
  ],
})

export const JIHAI_NEIGHBORHOOD_BUILDINGS = [linden,terraces,freight,recoveryGarden]
