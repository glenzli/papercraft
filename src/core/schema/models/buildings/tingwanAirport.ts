import { frontProfile } from '../objects/solids'
import { smallTyre } from '../transport/expanded/smallTyre'
import { foldedStrip } from '../transport/expanded/paperTrack'
import { JET_BELLY } from '../transport/jetAirliner'
import { boxPart } from '../transport/physicalParts'
import type { Vertex } from '../transport/paperShapes'
import { AIRFIELD } from './destinationPieces'
import { finishedBox } from './cityTransit'
import { harborBuilding, harborStep } from './harborCity'
import { groundRectangle, groundSheets, groundTiles } from './jihaiGround'

export const TINGWAN = {
  straight:'tingwan-taxiway-straight', junction:'tingwan-taxiway-link', terminal:'tingwan-international-terminal',
  pier:'tingwan-contact-pier', span:AIRFIELD.bay, apronWidth:528, hallDepth:368, standX:-105, standZ:-12, jetId:'twin-engine-airliner-consist',
} as const
const {straight,junction,terminal,pier,span,apronWidth,hallDepth,standX,standZ} = TINGWAN
export const TINGWAN_TILES = {
  [straight]:groundTiles(straight,{width:span,depth:span,outline:groundRectangle(span,span)},1,1),
  [junction]:groundTiles(junction,{width:span,depth:span,outline:groundRectangle(span,span)},1,1),
  [terminal]:groundTiles(terminal,{width:apronWidth,depth:hallDepth,outline:groundRectangle(apronWidth,hallDepth)},3,2),
  [pier]:groundTiles(pier,{width:apronWidth,depth:span,outline:groundRectangle(apronWidth,span)},3,1),
}

function taxiway(id:typeof straight|typeof junction, link:boolean) {
  return harborBuilding({
    id,name:link ? '汀湾 · 滑行道联络段' : '汀湾 · 平行滑行道',
    nameEn:link ? 'Tingwan · Taxiway Junction' : 'Tingwan · Parallel Taxiway',
    description:link ? '滑行线从跑道的弯滑口贯通到航站机坪，两端接平行滑行道。' : '与白屿跑道段同长，端部的滑行线可逐段连续铺设。',
    descriptionEn:link ? 'A cross-link from the runway turnoff to the apron, with parallel taxiway ports at both ends.' : 'Matches the length of one Baiyu runway bay. Butt the ends to extend the taxi line.',
    difficulty:'easy',estimatedTime:'10–20 分钟',
    parts:[groundSheets(id,TINGWAN_TILES[id]),
      ...[-45,45].map((x,i)=>foldedStrip(`${id}-edge-light-${i}`,`B${i+1} 滑行道灯 / Taxi light`,-64,-60,
        [[x-3,0],[x+2,0],[x+2,3]],['tingwan-metal','tingwan-taxi-light']))],
    assemblySteps:[harborStep('按 100% 打印，沿实线裁切。先对齐端部黄线，再从底面用纸条跨缝。',
      'Print at 100% and cut the solid outline. Match the yellow lines at the ports, then tape across the joints underneath.'),
      harborStep('两个滑行道灯放在黄色线路之外，靠北端的小灯标定位。', 'Set both lights on the small marks outside the taxi centerline near the north end.')],
  })
}

const metal = {walls:'tingwan-metal',top:'tingwan-zinc'}
const concrete = {walls:'tingwan-concrete',top:'tingwan-paving'}

const mainHall = harborBuilding({
  id:terminal,name:'汀湾国际机场 · 主航站楼',nameEn:'Tingwan International · Main Terminal',
  description:'折面采光屋盖从近侧挑出，连接值机大厅、贯通候机连廊和公共接驳道路。西侧机坪预留滑行接口。',
  descriptionEn:'A folded skylight roof shelters the check-in hall and a through concourse, with curbside drop-off to the east and apron connections to the west.',
  difficulty:'hard',estimatedTime:'2–3 小时',
  parts:[
    groundSheets(terminal,TINGWAN_TILES[terminal]),
    ...[[-157,-48],[-48,48],[48,157]].map(([a,b],i)=>frontProfile(`tingwan-hall-section-${i}`,`B${i+1} 航站围护 / Terminal hall`,
      [[128,0],[230,0],[230,37],[207,54],[175,62],[146,53],[128,40]],a,b,
      {front:'tingwan-terminal-glass',back:'tingwan-terminal-glass',walls:['tingwan-concrete','tingwan-terminal-glass','tingwan-seamed-roof',
        'tingwan-skylight','tingwan-seamed-roof','tingwan-seamed-roof','tingwan-terminal-glass']})),
    ...[[-184,-92],[-92,0],[0,92],[92,184]].map(([a,b],i)=>finishedBox(`tingwan-connector-${i}`,`C${i+1} 候机长廊 / Concourse spine`,
      [89,128,0,37,a,b],{walls:'tingwan-pier-glass',top:'tingwan-zinc'})),
    frontProfile('tingwan-entry-canopy','D 路侧挑檐 / Landside canopy',[[230,22],[258,22],[258,27],[248,33],[230,31]],-85,85,
      {front:'tingwan-metal',back:'tingwan-metal',walls:['tingwan-metal','tingwan-metal','tingwan-seamed-roof','tingwan-seamed-roof','tingwan-metal']}),
    ...[-64,-24,24,64].map((z,i)=>finishedBox(`tingwan-entry-post-${i}`,`E${i+1} 路侧钢柱 / Curb column`,[249,254,0,22,z-2.5,z+2.5],metal)),
    finishedBox('tingwan-terminal-name','F 航站楼门楣 / Terminal fascia',[230,235,33,40,-34,34],
      {walls:['tingwan-metal','tingwan-terminal-sign','tingwan-metal','tingwan-metal'],top:'tingwan-zinc'}),
    ...[-135,121].map((z,i)=>finishedBox(`tingwan-curb-wait-${i}`,`G${i+1} 落客岛 / Curb island`,[234,261,0,4,z-13,z+13],concrete)),
  ],
  assemblySteps:[
    harborStep('按六块 A 的编号拼机坪。三节 B 把折屋顶各条折线对齐，朝东的路侧面齐平。',
      'Join all six numbered A tiles. Align the fold ridges of the three B hall sections with their east curbside facades flush.'),
    harborStep('沿 B 西面接四节 C，南北端均与指廊的同宽落地走廊对齐。E 托住 D，F 固定在入口面。',
      'Fit all four C spine segments against the west side. Match the two ends to the pier corridors. Stand D on E and mount F above the entry.'),
    harborStep('落客岛 G 朝东侧人行道。西侧两道黄线接联络滑行道，机场塔台放到北侧塔座。',
      'Face G toward the east sidewalk. Match both yellow apron ports to taxiway junctions and place the tower on the north pad.'),
  ],
})

function parkPoint([x,y,z]:Vertex):Vertex { return [standX+z,y,standZ-x] }

function landingGear() {
  const gear = [
    boxPart('tingwan-nose-strut','J1 前起落架 / Nose strut',-2.4,2.4,3.8,JET_BELLY,67,75,'tingwan-metal'),
    boxPart('tingwan-main-bogie','J2 主起落架横担 / Main gear beam',-12.6,12.6,3.8,8.8,-8,2,'tingwan-metal'),
    boxPart('tingwan-main-strut','J3 主起落架立座 / Main strut',-2.8,2.8,8.8,JET_BELLY,-8,2,'tingwan-metal'),
    ...[-4.1,4.1,-14.3,14.3].flatMap((x,i)=>smallTyre(`tingwan-landing-wheel-${i}`,x,i<2?71:-3,3.8,3.4,'tingwan-hub','tingwan-rubber')),
  ]
  return gear.map(part=>({...part,faces:part.faces.map(face=>({...face,vertices3D:face.vertices3D.map(parkPoint)}))}))
}

const contactPier = harborBuilding({
  id:pier,name:'汀湾国际机场 · 登机指廊',nameEn:'Tingwan International · Contact Pier',
  description:'一座落地指廊托起玻璃登机桥。附与双发客机机腹配合的纸起落架，飞机可以落在机位上展示。',
  descriptionEn:'A ground-level pier supports a glazed passenger bridge. A paper landing-gear set fits the twin jet’s belly for parked display.',
  difficulty:'hard',estimatedTime:'90–140 分钟',
  parts:[
    groundSheets(pier,TINGWAN_TILES[pier]),
    ...[[-88,0],[0,88]].map(([a,b],i)=>finishedBox(`tingwan-pier-spine-${i}`,`B${i+1} 贯通候机廊 / Through concourse`,
      [89,128,0,37,a,b],{walls:'tingwan-pier-glass',top:'tingwan-zinc'})),
    frontProfile('tingwan-gate-hall','C 指廊候机厅 / Gate lounge',[[ -41,0],[89,0],[89,37],[46,48],[2,48],[-41,37]],25,67,
      {front:'tingwan-gate-glass',back:'tingwan-pier-glass',walls:['tingwan-concrete','tingwan-metal','tingwan-seamed-roof',
        'tingwan-skylight','tingwan-seamed-roof','tingwan-pier-glass']}),
    finishedBox('tingwan-bridge-root','D1 登机桥根段 / Bridge root',[-43,-26,23,35,17,25],{walls:'tingwan-jetbridge',top:'tingwan-zinc'}),
    finishedBox('tingwan-bridge-head','D2 登机桥头 / Bridge head',[-44,-25,23,35,2,17],{walls:'tingwan-jetbridge',top:'tingwan-metal'}),
    finishedBox('tingwan-bridge-wheel-stand','E 桥头支座 / Bridge support',[-38,-31,0,23,10,15],metal),
    ...[[-53,66],[-91,66],[-109,65]].map(([x,z],i)=>finishedBox(`tingwan-baggage-bin-${i}`,`F${i+1} 行李车箱 / Baggage container`,
      [x-6,x+6,0,7,z-5,z+5],{walls:'tingwan-cargo',top:'tingwan-paving'})),
    ...landingGear(),
  ],
  assemblySteps:[
    harborStep('按 A 编号拼机坪。B 串成候机廊，C 候机厅靠 B。套件可沿南北端再接另一节。',
      'Join the numbered apron sheets A. Butt the two B concourse halves together and fit C against them. The spine continues at either end.'),
    harborStep('D1 接候机厅南侧，D2 接 D1，E 托住桥头，保留地面勤务通道。',
      'Connect D1 to the gate lounge, add D2 and support the head with E. Keep the apron service lane clear.'),
    harborStep('独立展台留作备用。每条轮带的两翼贴内外轮盘，再把轮盘与 J 支架粘牢。对照机坪机位，让前后支架贴齐机腹。',
      'Keep the separate stand for solo display. Glue the two feet of each tread to its discs, then fit the discs to the J struts. Match the apron orientation and glue the front and main struts flush to the belly.'),
  ],
})

export const TINGWAN_BUILDINGS = [taxiway(straight,false),taxiway(junction,true),mainHall,contactPier] as const
