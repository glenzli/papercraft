import type { SchemaPart, PapercraftModelSchema } from '../../papercraftSchema'
import { cutPanel } from '../objects/paperDecorParts'
import { frontProfile } from '../objects/solids'
import type { Vertex } from '../transport/paperShapes'
import { finishedBox } from './cityTransit'
import { HARBOR_TILE, harborBuilding, harborStep } from './harborCity'
import { groundRectangle, groundSheets, groundTiles, type GroundPlot } from './jihaiGround'

export const DESTINATION_PIECES = {
  threshold:'baiyu-runway-threshold',runway:'baiyu-runway-bay',turnoff:'baiyu-runway-turnoff',
  airport:'baiyu-airport-terminal',bus:'yunqiao-bus-terminal',
  campus:'greenway-activity-wing',slide:'kitehill-slide-garden',play:'kitehill-climbing-garden',
} as const

export const AIRFIELD = { bay:176, width:176, apronWidth:432, apronDepth:352, runwayEdge:88 } as const
export const BUS_YARD = {
  depth:288,west:-176,streetX:230.4,gateZ:95,gateHalf:21,walkRear:-81,walkFront:-69,
  boarding:[-109,-38,33],buses:[-82,-11,60],
} as const
export const SCHOOL_COURT = {width:144,depth:339.2} as const
export const PLAY_GARDENS = {width:176,depth:288} as const

const concrete = {walls:'destination-stone',top:'destination-cap'}
const metal = {walls:'destination-steel',top:'destination-cap'}

function plan(width:number,depth:number):GroundPlot {
  return {width,depth,outline:groundRectangle(width,depth)}
}

const runwayPlot=plan(AIRFIELD.width,AIRFIELD.bay)
const busWidth=BUS_YARD.streetX+HARBOR_TILE.streetHalfWidth-BUS_YARD.west
const busOffset=BUS_YARD.west+busWidth/2

export const DESTINATION_TILES={
  [DESTINATION_PIECES.threshold]:groundTiles(DESTINATION_PIECES.threshold,runwayPlot,1,1),
  [DESTINATION_PIECES.runway]:groundTiles(DESTINATION_PIECES.runway,runwayPlot,1,1),
  [DESTINATION_PIECES.turnoff]:groundTiles(DESTINATION_PIECES.turnoff,runwayPlot,1,1),
  [DESTINATION_PIECES.airport]:groundTiles(DESTINATION_PIECES.airport,plan(AIRFIELD.apronWidth,AIRFIELD.apronDepth),3,2),
  [DESTINATION_PIECES.bus]:groundTiles(DESTINATION_PIECES.bus,plan(busWidth,BUS_YARD.depth),3,2).map(tile=>({
    ...tile,x:tile.x+busOffset,outline:tile.outline.map(([x,z]):[number,number]=>[x+busOffset,z]),
  })),
  [DESTINATION_PIECES.campus]:groundTiles(DESTINATION_PIECES.campus,plan(SCHOOL_COURT.width,SCHOOL_COURT.depth),1,2),
  [DESTINATION_PIECES.slide]:groundTiles(DESTINATION_PIECES.slide,plan(PLAY_GARDENS.width,PLAY_GARDENS.depth),1,2),
  [DESTINATION_PIECES.play]:groundTiles(DESTINATION_PIECES.play,plan(PLAY_GARDENS.width,PLAY_GARDENS.depth),1,2),
}

function airfieldBay(id:string,name:string,nameEn:string,description:string,descriptionEn:string,sideExit:boolean) {
  return harborBuilding({
    id,name,nameEn,description,descriptionEn,difficulty:'easy',estimatedTime:'10–20 分钟',
    parts:[
      groundSheets(id,DESTINATION_TILES[id as keyof typeof DESTINATION_TILES]),
      ...[-82,82].filter(x=>!sideExit||x<0).flatMap((x,i)=>[-64,64].map((z,j)=>finishedBox(
        `${id}-light-${i}-${j}`,`B${i*2+j+1} 边灯 / Edge light`,[x-3,x+3,0,6,z-3,z+3],
        {walls:'destination-steel',top:'airfield-light'}))),
    ],
    assemblySteps:[
      harborStep('按 100% 打印，剪下 A。折起 B 的灯盒，粘在边线的小灯位上。跑道段同宽，短边直接对接；从背面跨缝贴纸。',
        'Print at 100%. Cut out A and fold the B light boxes onto the edge marks. Butt the short edges of neighboring bays and tape underneath.'),
      ...sideExit?[harborStep('让弧形滑行引导线从跑道中心通向机坪，开口对准机坪西侧同色路口。',
        'Align the curved taxi line with the matching opening on the west edge of the apron.')]:[],
    ],
  })
}

const threshold=airfieldBay(DESTINATION_PIECES.threshold,'白屿机场 · 跑道入口','Baiyu Airport · Runway threshold',
  '有入口标线、边灯和道肩的 176 毫米端段。另一端调转 180° 使用。','A 176 mm end bay with threshold stripes, shoulders and edge lights. Rotate the opposite threshold by 180°.',false)
const runway=airfieldBay(DESTINATION_PIECES.runway,'白屿机场 · 跑道直段','Baiyu Airport · Runway straight',
  '与入口及滑行道口同宽，端面保留连续的跑道和道肩线。可用多段加长。','Matches the thresholds and turnoff. Continue the pavement and shoulder markings by adding repeatable straights.',false)
const turnoff=airfieldBay(DESTINATION_PIECES.turnoff,'白屿机场 · 滑行道口','Baiyu Airport · Taxi turnoff',
  '黄线走出跑道后接机坪，滑行开口侧的边灯留空。','A curved taxi centerline leads from the runway to the apron, with the opening kept clear of edge lights.',true)

const airport=harborBuilding({
  id:DESTINATION_PIECES.airport,name:'白屿航站楼与机坪',nameEn:'Baiyu Terminal and Apron',
  description:'六片地台拼成带滑行引导线和停机位的机坪。航站楼有通高玻璃、侧向入口雨檐和三片折坡屋面。',
  descriptionEn:'Six tiles form an apron with a taxi lead-in and a marked stand. The terminal has full-height glazing, a curbside canopy and three sloping roof sections.',
  difficulty:'hard',estimatedTime:'100–145 分钟',
  parts:[
    groundSheets(DESTINATION_PIECES.airport,DESTINATION_TILES[DESTINATION_PIECES.airport]),
    frontProfile('baiyu-terminal-hall','B 候机大厅 / Passenger hall',[[111,0],[198,0],[198,42],[169,44],[141,64],[111,43]],-81,58,
      {front:'airfield-glass',back:'airfield-glass',walls:['destination-stone','airfield-terminal-entry','airfield-roof','airfield-sky','airfield-roof','airfield-apron-glass']}),
    frontProfile('baiyu-terminal-wing','C 出发大厅 / Departures wing',[[129,0],[198,0],[198,31],[168,39],[129,31]],58,145,
      {front:'airfield-glass',back:'airfield-glass',walls:['destination-stone','airfield-glass','airfield-roof','airfield-roof','airfield-apron-glass']}),
    finishedBox('baiyu-service-room','D 行李用房 / Baggage hall',[122,198,0,26,-145,-81],
      {walls:'airfield-service',top:'destination-cap'}),
    finishedBox('baiyu-entry-canopy','E 路侧雨檐 / Curbside canopy',[198,213,22,29,-55,41],metal),
    ...[-44,30].map((z,i)=>finishedBox(`baiyu-canopy-post-${i}`,`F${i+1} 雨檐支柱 / Canopy post`,
      [205,212,0,22,z-4,z+4],concrete)),
    ...[-31,31].map((z,i)=>finishedBox(`baiyu-apron-steps-${i}`,`G${i+1} 机坪门廊 / Apron threshold`,
      [99,111,0,8,z-12,z+12],concrete)),
  ],
  assemblySteps:[
    harborStep('按行列号拼好两排 A 地台，黄线的西端接滑行道口。塔台摆在南侧方形机务坪，飞机对齐停机引导线。',
      'Join both rows of A by their numbers. Face the west end of the yellow line toward the runway turnoff. Place the tower on the south service square and align the plane with the stand line.'),
    harborStep('闭合 B、C 的玻璃墙与折坡屋顶，再让 B、C、D 沿东侧贴齐。E 长雨檐贴 B 的玻璃立面，同时落在两根 F 的柱顶。',
      'Close the glass walls and pitched roofs of B and C. Join B, C and D along the east edge. Glue E to the glazed wall and both F posts.'),
    harborStep('两段 G 靠在候机楼的机坪一侧。东侧可贴标准拼城道路；摆飞机时让机翼和塔台留有间距。',
      'Butt G against the apron side of the hall. Standard city road modules join the east edge. Leave room between the aircraft wing and the tower.'),
  ],
})

const bus=harborBuilding({
  id:DESTINATION_PIECES.bus,name:'云桥三站台公交总站',nameEn:'Yunqiao Three-Platform Bus Terminal',
  description:'三条独立候车带、两处路口缓坡和一条标准拼城道路。站坪有调度室、连廊与双向回转余地。',
  descriptionEn:'Three boarding islands, two ramped driveway openings and a standard city road. A dispatch office and covered walks share the terminal.',
  difficulty:'hard',estimatedTime:'95–140 分钟',
  parts:[
    groundSheets(DESTINATION_PIECES.bus,DESTINATION_TILES[DESTINATION_PIECES.bus]),
    ...[-72,72].flatMap((z,i)=>[
      finishedBox(`bus-spur-road-${i}`,`B${i+1} 接驳车道 / Street lane`,
        [BUS_YARD.streetX+HARBOR_TILE.roadLeft,BUS_YARD.streetX+HARBOR_TILE.roadRight,0,HARBOR_TILE.asphalt,z-72,z+72],
        {walls:'destination-stone',top:'bus-street-plan'}),
      finishedBox(`bus-spur-east-${i}`,`C${i+1} 人行道 / East sidewalk`,
        [BUS_YARD.streetX+HARBOR_TILE.roadRight,BUS_YARD.streetX+HARBOR_TILE.streetHalfWidth,0,HARBOR_TILE.curbHeight,z-72,z+72],concrete),
    ]),
    ...[[-144,-116],[-74,0],[0,74],[116,144]].map(([z0,z1],i)=>finishedBox(
      `bus-west-sidewalk-${i}`,`D${i+1} 车口旁步道 / West sidewalk`,
      [176,BUS_YARD.streetX+HARBOR_TILE.roadLeft,0,HARBOR_TILE.curbHeight,z0,z1],concrete)),
    ...[-BUS_YARD.gateZ,BUS_YARD.gateZ].map((z,i)=>frontProfile(`bus-entrance-ramp-${i}`,`E${i+1} 公交缓坡 / Bus ramp`,
      [[176,0],[BUS_YARD.streetX+HARBOR_TILE.roadLeft,0],[BUS_YARD.streetX+HARBOR_TILE.roadLeft,HARBOR_TILE.asphalt]],z-BUS_YARD.gateHalf,z+BUS_YARD.gateHalf,
      {front:'destination-stone',back:'destination-stone',walls:['destination-stone','destination-stone','bus-driveway']})),
    finishedBox('bus-terminal-office','F 调度与候车厅 / Dispatch and waiting room',[-168,-138,0,40,-68,66],
      {walls:'bus-office',top:'destination-cap'}),
    ...BUS_YARD.boarding.flatMap((x,i)=>[
      finishedBox(`bus-island-${i}`,`G${i+1} 站台 / Boarding island`,[x-9,x+9,0,8,-69,70],concrete),
      finishedBox(`bus-island-canopy-${i}`,`H${i+1} 候车顶 / Canopy`,[x-9,x+9,28,35,-58,56],
        {walls:'destination-steel',top:'bus-canopy'}),
      ...[-46,44].map((z,j)=>finishedBox(`bus-platform-post-${i}-${j}`,`I${i+1}.${j+1} 站柱 / Canopy post`,
        [x-3,x+3,8,28,z-3,z+3],metal)),
    ]),
    finishedBox('bus-terminal-wayfinding','J 首末站立式牌 / Terminal sign',[-150,-111,0,28,111,121],
      {walls:['destination-steel','destination-steel','bus-terminal-sign','destination-steel'],top:'destination-cap'}),
    frontProfile('bus-forecourt-ramp','K 西侧人行坡道 / Forecourt ramp',
      [[BUS_YARD.west,0],[-143,0],[BUS_YARD.west,HARBOR_TILE.curbHeight]],BUS_YARD.walkRear,BUS_YARD.walkFront,
      {front:'destination-stone',back:'destination-stone',walls:['destination-stone','destination-cap','destination-stone']}),
  ],
  assemblySteps:[
    harborStep('拼好两排 A，让两道车口朝东。分别闭合 B、C、D，先把两段 B 对齐，再粘好两侧人行道。',
      'Join both rows of A with the two driveways to the east. Close B, C and D. Align the B lane halves before gluing on the sidewalks.'),
    harborStep('把两片 E 的高边靠到 B 路面，低边顺接站坪；北、南端均可接 108.8 毫米拼城道路。',
      'Butt the high edges of both E ramps against B and let their low edges run into the yard. Either road end accepts a 108.8 mm city street.'),
    harborStep('车站厅 F 靠西。依次粘 G、I、H，让站台两端的行人通道保持开放。把 J 立在南入口。',
      'Set F on the west side, then assemble G, I and H. Keep the walks at both ends of the islands clear and mount J at the south entrance.'),
    harborStep('把 K 粘在调度厅北侧，坡道高边朝西，贴齐慢行广场的铺装面。',
      'Set ramp K just north of the dispatch hall, with its high edge to the west, flush with the station forecourt.'),
  ],
})

const campus=harborBuilding({
  id:DESTINATION_PIECES.campus,name:'绿廊小学 · 艺体庭院',nameEn:'Greenway School Activity Court',
  description:'与教学楼、操场同长的东侧庭院。北侧是采光活动馆，南侧有班级菜园、带遮荫的等候区和通向校门的连续铺装。',
  descriptionEn:'An east court matching the combined classroom and playing field length. It links a north-light activity hall, school garden and shaded waiting area to the front gate.',
  difficulty:'medium',estimatedTime:'60–95 分钟',
  parts:[
    groundSheets(DESTINATION_PIECES.campus,DESTINATION_TILES[DESTINATION_PIECES.campus]),
    frontProfile('greenway-activity-hall','B 艺体活动馆 / Activity hall',
      [[-58,0],[59,0],[59,34],[39,48],[1,40],[-24,58],[-58,37]],-139,-28,
      {front:'school-hall-front',back:'school-hall-front',walls:['destination-stone','school-hall-glass','school-hall-roof','school-hall-roof',
        'school-hall-glass','school-hall-roof','school-hall-glass']}),
    finishedBox('greenway-activity-canopy','C 会合门廊 / Entry canopy',[-39,31,21,28,-28,-11],metal),
    ...[-32,23].map((x,i)=>finishedBox(`greenway-activity-post-${i}`,`D${i+1} 门廊柱 / Entry post`,
      [x-4,x+4,0,21,-18,-11],concrete)),
    ...[-45,0,45].map((x,i)=>finishedBox(`greenway-planter-${i}`,`E${i+1} 班级花床 / Class planter`,
      [x-10,x+10,0,11,48,111],{walls:'destination-stone',top:'school-planting'})),
    finishedBox('greenway-court-bench','F 等候长凳 / Waiting bench',[-36,37,0,10,139,154],
      {walls:'destination-stone',top:'destination-timber'}),
  ],
  assemblySteps:[
    harborStep('两张 A 对接成连续庭院，北侧预留活动馆，南侧接校门外街道。西边与教学楼和操场对齐。',
      'Join both A tiles into the long court. Face the activity hall north and join the south edge to the gate street. Align the west edge with the classrooms and playground.'),
    harborStep('先合拢 B 的高低屋面，再把 C 靠在门厅并搭在两根 D 上。E 花床和 F 座椅按定位框摆放。',
      'Close the staggered roof of B. Fit C against the entrance and onto both D posts. Place the E planters and seat F in their frames.'),
  ],
})

function turnedPart(part:SchemaPart):SchemaPart {
  return {...part,faces:part.faces.map(face=>({...face,vertices3D:face.vertices3D.map(([x,y,z]):Vertex=>[-z,y,x]),
    cuts3D:face.cuts3D?.map(([a,b])=>[[-a[2],a[1],a[0]],[-b[2],b[1],b[0]]])}))}
}

const slideLine:[number,number][]=[[-47,46],[-32,44],[-19,38],[-5,27],[11,17],[28,11],[52,11]]
const slideProfile=[...slideLine,...[...slideLine].reverse().map(([x,y]):[number,number]=>[x,y+7])]

function playLadder():SchemaPart {
  const outline:[number,number][]=[[-22,0],[0,0],[0,53],[-22,53]]
  const openings:[number,number][][]=[8,20,32,44].map(y=>[[-17,y],[-5,y],[-5,y+5],[-17,y+5]])
  return {id:'kitehill-ladder',name:'E 镂空梯 / Cut-through access ladder',isAccessory:true,
    faces:[cutPanel('ladder','play-ladder',outline,openings,([x,y])=>[x+11,y,-99],([x,y])=>[(x+22)/22,y/53])]}
}

const slideGarden=harborBuilding({
  id:DESTINATION_PIECES.slide,name:'纸鸢坡 · 曲面滑梯塔',nameEn:'Kitehill Slide Tower',
  description:'渐缓滑道、镂空上梯和折纸风筝顶。两块地台后接攀爬花园，滑梯终点留一段缓冲铺装。',
  descriptionEn:'A rounded chute, cut-through ladder and folded kite roof. Two base tiles meet the climbing garden and leave a clear landing lane.',
  difficulty:'hard',estimatedTime:'65–100 分钟',
  parts:[
    groundSheets(DESTINATION_PIECES.slide,DESTINATION_TILES[DESTINATION_PIECES.slide]),
    ...[-17,17].flatMap((x,i)=>[-93,-54].map((z,j)=>finishedBox(`kitehill-tower-post-${i}-${j}`,`B${i*2+j+1} 塔柱 / Tower post`,
      [x-4,x+4,0,47,z-4,z+4],metal))),
    finishedBox('kitehill-slide-deck','C 滑梯上平台 / Slide deck',[-22,22,47,53,-99,-47],
      {walls:'play-pink',top:'play-finish'}),
    turnedPart(frontProfile('kitehill-chute','D 曲面滑道 / Rounded chute',slideProfile,-11,11,
      {front:'play-pink',back:'play-pink',walls:slideProfile.map((_,i)=>i>=7?'play-slide':'play-pink')})),
    finishedBox('kitehill-slide-foot','D2 出口支座 / Runout foot',[-11,11,0,11,34,50],
      {walls:'play-pink',top:'play-finish'}),
    playLadder(),
    ...[-17,17].map((x,i)=>finishedBox(`kitehill-roof-post-${i}`,`F${i+1} 风筝顶支柱 / Roof post`,
      [x-3,x+3,53,79,-81,-63],metal)),
    frontProfile('kitehill-kite-roof','G 折面风筝顶 / Folded kite roof',
      [[-27,79],[27,79],[24,85],[8,99],[-24,90]],-92,-52,
      {front:'play-kite',back:'play-kite',walls:['play-finish','play-pink','play-kite','play-kite','play-pink']}),
  ],
  assemblySteps:[
    harborStep('拼齐 A 的软地面线。把四根 B 贴到定位框，C 搭到 B 顶端；剪开 E 的踏孔，再把梯片上沿贴到 C 后缘。',
      'Join the A pads along their markings. Set the four B posts and seat C on top. Open the E tread slots and glue its top edge against the rear of C.'),
    harborStep('先压好 D 的各段，再封合两侧颊板。高端贴 C，低端由 D2 托住。两根 F 立在平台，G 搭在柱顶。',
      'Score the chute D and close its side cheeks. Join its upper end to C and support the lower end with D2. Raise both F posts and fit G on top.'),
  ],
})

const climbing=harborBuilding({
  id:DESTINATION_PIECES.play,name:'纸鸢坡 · 攀爬花园',nameEn:'Kitehill Climbing Garden',
  description:'三片真正裁空的弧肋连成攀爬拱道，还有平衡木、跳步和家长休息亭。东面接滑梯地台。',
  descriptionEn:'Three cut-through arches form a crawl tunnel beside a balance beam, stepping pods and a shaded seating bay. The east edge meets the slide garden.',
  difficulty:'medium',estimatedTime:'55–85 分钟',
  parts:[
    groundSheets(DESTINATION_PIECES.play,DESTINATION_TILES[DESTINATION_PIECES.play]),
    ...[-69,-40,-11].map((z,i):SchemaPart=>({id:`kitehill-crawl-rib-${i}`,name:`B${i+1} 镂空拱肋 / Cut arch`,isAccessory:true,
      faces:[cutPanel('arch','play-arch',[[-36,0],[28,0],[28,20],[17,36],[-1,47],[-18,37],[-32,22]],
        [[[-24,7],[16,7],[16,19],[5,33],[-9,33],[-23,19]]],([x,y])=>[x-5,y,z],([x,y])=>[(x+36)/64,y/47])]})),
    ...[[-69,-40],[-40,-11]].map(([z0,z1],i)=>finishedBox(`kitehill-crawl-spine-${i}`,`C${i+1} 拱顶连接梁 / Tunnel ridge`,
      [-12,2,34,41,z0,z1],{walls:'play-pink',top:'play-kite'})),
    ...[-69,-40,-11].flatMap((z,i)=>[-36,18].map((x,j)=>finishedBox(`kitehill-crawl-pad-${i}-${j}`,
      `D${i+1}.${j+1} 拱脚 / Arch foot`,[x-5,x+5,0,8,z,z+7],concrete))),
    ...[[-48,27],[-29,42],[-11,60],[10,74]].map(([x,z],i)=>finishedBox(`kitehill-stone-${i}`,`E${i+1} 跳步 / Step pod`,
      [x-6,x+6,0,7+(i%2)*3,z-6,z+6],{walls:'play-pink',top:'play-finish'})),
    ...[45,92].map((z,i)=>finishedBox(`kitehill-beam-leg-${i}`,`F${i+1} 平衡木脚 / Beam leg`,[28,38,0,9,z-4,z+4],metal)),
    finishedBox('kitehill-beam','G 平衡木 / Balance beam',[27,39,9,16,33,102],{walls:'play-kite',top:'destination-timber'}),
    finishedBox('kitehill-seat-cover','H 折顶廊 / Seating canopy',[-75,-25,28,35,86,127],metal),
    ...[94,119].map((z,i)=>finishedBox(`kitehill-seat-post-${i}`,`I${i+1} 廊柱 / Canopy post`,[-67,-59,0,28,z-4,z+4],concrete)),
    finishedBox('kitehill-park-bench','J 长凳 / Bench',[-57,-27,0,9,97,113],{walls:'destination-stone',top:'destination-timber'}),
    finishedBox('kitehill-entry-board','K 立式园牌 / Entrance sign',[-24,22,0,24,128,137],
      {walls:['destination-steel','destination-steel','play-sign','destination-steel'],top:'destination-cap'}),
  ],
  assemblySteps:[
    harborStep('两块 A 对齐软地面。先剪开 B 的洞口，再将各拱脚贴到一对 D 脚座上，最后用两段 C 连齐三个拱顶。',
      'Align both A pads. Cut the B openings and glue each arch against its pair of D feet. Join the crowns with both C ridge pieces.'),
    harborStep('E 落在彩色跳点，G 搭在两根 F 脚上。立好 I 再放 H，把 J 放到廊下，K 的字面朝南侧入口。',
      'Seat E on the colored stepping zones and rest G on both F legs. Fit H over the two I posts. Place J under the shelter and face sign K south.'),
  ],
})

export const DESTINATION_BUILDINGS: readonly PapercraftModelSchema[] = [threshold,runway,turnoff,airport,bus,campus,slideGarden,climbing]
