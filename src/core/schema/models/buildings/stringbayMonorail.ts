import { cutPanel, type CutPoint } from '../objects/paperDecorParts'
import { frontProfile } from '../objects/solids'
import { mappedPanel } from '../transport/physicalParts'
import { foldedStrip } from '../transport/expanded/paperTrack'
import { lanwanBeamCollar, lanwanPylon, lanwanSlottedBeam, SUSPENDED_MONORAIL } from '../transport/expanded/suspendedMonorail'
import { finishedBox } from './cityTransit'
import { harborBuilding, harborStep } from './harborCity'
import { groundRectangle, groundSheets, groundTiles } from './jihaiGround'

export const STRINGBAY = {
  track:'stringbay-guideway-span', station:'stringbay-monorail-station', promenade:'stringbay-track-promenade',
  width:144, span:SUSPENDED_MONORAIL.beamLength, platform:SUSPENDED_MONORAIL.floor, platformInner:16.5,
} as const
const {track,station,promenade,width,span,platform,platformInner}=STRINGBAY
const pavement={width,depth:span,outline:groundRectangle(width,span)}
export const STRINGBAY_TILES = {
  [track]:groundTiles(track,pavement,1,1), [station]:groundTiles(station,pavement,1,1), [promenade]:groundTiles(promenade,pavement,1,1),
}
const concrete={walls:'stringbay-stone',top:'stringbay-deck'}
const metal={walls:'stringbay-graphite',top:'stringbay-zinc'}
const { beamTop, beamBottom, beamHalfWidth, collarLength, collarCenters, pierCenters } = SUSPENDED_MONORAIL

function trestle(prefix:string) {
  return [lanwanSlottedBeam(`${prefix}-beam`),...collarCenters.map((z,i)=>lanwanBeamCollar(z,i,prefix)),
    ...pierCenters.flatMap((z,i)=>lanwanPylon(z,i,prefix))]
}

function splice() {
  const x=beamHalfWidth+.26
  const depth=collarLength*1.3
  return foldedStrip('stringbay-exterior-join-key','J 外套接梁箍 / External splice collar',-depth/2,depth/2,
    [[-x,beamBottom+1.6],[-x,beamTop],[x,beamTop],[x,beamBottom+1.6]],['lanwan-collar-side','lanwan-collar-cap','lanwan-collar-side'])
}

const bridge = harborBuilding({
  id:track,name:'弦湾空轨 · 拼接梁段',nameEn:'Stringbay Monorail · Guideway Span',
  description:'184 毫米开缝箱梁，和岚湾悬挂单轨用同一高度和通槽。外套接箍跨缝，车厢吊翼可从梁端滑入。',
  descriptionEn:'A 184 mm slotted beam with the same height and slot as Lanwan. Its outside collar leaves the car’s hanger path clear.',
  difficulty:'medium',estimatedTime:'45–70 分钟',
  parts:[groundSheets(track,STRINGBAY_TILES[track]),...trestle('stringbay-span'),splice()],
  assemblySteps:[
    harborStep('将 B 折出底部 5.8 毫米连续通槽。两只 F 套在梁顶，侧墙竖直后再粘牢。',
      'Fold B around the continuous 5.8 mm underside slot. Fix both F collars once the beam walls are vertical.'),
    harborStep('把 C、D、E 装成两座同侧悬臂墩。B 梁顶贴 E 底，槽口朝下。',
      'Assemble C, D and E as two cantilever pylons on the same side. Attach the roof of B under the arms with its slot down.'),
    harborStep('续接时先把两个地台和梁端靠紧，让通槽上下平齐。把 J 套在接缝外侧，胶远离通槽与梁腔。',
      'Butt two plots and beam ends with their slots flush. Set J around the seam and keep glue clear of the slot and interior.'),
  ],
})

function screen(x:number, id:string) {
  const holes: CutPoint[][] = Array.from({length:6},(_,i)=>{
    const z=-51+17.2*i
    return [[z,50],[z+13,50],[z+13,71],[z,71]]
  })
  return {id,name:'I 镂空候车屏 / Cutwork platform screen',isAccessory:true,faces:[
    cutPanel('screen','stringbay-screen',[[-55,platform],[55,platform],[55,77],[-55,77]],holes,([z,y])=>[x,y,z],([z,y])=>[(z+55)/110,(y-platform)/34]),
    mappedPanel('flange','stringbay-deck',[[x,platform,-55],[x,platform,55],[x-4,platform,55],[x-4,platform,-55]]),
  ]}
}

function stationSteps() {
  const count=17
  const profile: [number,number][]=[[92,0],[90,0]]
  for(let i=0;i<count;i++) {
    const [z] = profile.at(-1)!
    const y = platform*(i+1)/count
    profile.push([z,y],[90-(i+1)*32/count,y])
  }
  profile.push([54,platform])
  return {id:'stringbay-station-steps',name:'H 折叠站梯 / Platform stair',isAccessory:true,faces:profile.slice(0,-1).map(([z,y],i)=>{
    const [endY,endZ]=[profile[i+1][1],profile[i+1][0]]
    return mappedPanel(`tread-${i}`,y===endY ? 'stringbay-deck' : 'stringbay-stone',[[45,y,z],[69,y,z],[69,endY,endZ],[45,endY,endZ]])
  })}
}

const platformStation = harborBuilding({
  id:station,name:'弦湾空轨 · 架空街心站',nameEn:'Stringbay Monorail · Canopy Station',
  description:'车厢从箱梁下驶到站台边，镂空候车屏在外，纸梯从街面上站。站梁两端可拼接续线。',
  descriptionEn:'The car hangs beside an elevated platform, with the cutwork screen on the outer edge and stairs to the street. Both guideway ends accept extensions.',
  difficulty:'hard',estimatedTime:'100–150 分钟',
  parts:[
    groundSheets(station,STRINGBAY_TILES[station]),...trestle('stringbay-station'),
    finishedBox('stringbay-platform','G 架空站台 / Boarding platform',[platformInner,71,platform-5,platform,-58,58],
      {walls:'stringbay-graphite',top:'stringbay-platform-stripe'}),
    ...[-41,38].map((z,i)=>finishedBox(`stringbay-platform-leg-${i}`,`G${i+1} 站台墩 / Platform pier`,[35,58,0,platform-5,z-7,z+7],concrete)),
    stationSteps(),screen(71,'stringbay-station-cut-screen'),
    ...[-43,42].map((z,i)=>finishedBox(`stringbay-station-roof-post-${i}`,`K${i+1} 雨棚柱 / Canopy column`,[63,68,platform,82,z-3,z+3],metal)),
    frontProfile('stringbay-station-canopy','L 折翼雨棚 / Folded canopy',[[17,82],[72,82],[72,86],[53,96],[31,93],[17,88]],-55,55,
      {front:'stringbay-graphite',back:'stringbay-graphite',walls:['stringbay-graphite','stringbay-graphite','stringbay-zinc','stringbay-skylight','stringbay-zinc','stringbay-graphite']}),
    finishedBox('stringbay-station-board','M 站名立式标牌 / Station marker',[39,65,0,20,-80,-74],
      {walls:['stringbay-graphite','stringbay-graphite','stringbay-name','stringbay-graphite'],top:'stringbay-zinc'}),
  ],
  assemblySteps:[
    harborStep('用两墩和外箍定好 B 的高度与槽宽，沿底面朝下通槽。站台 G 靠东侧，保留车身与站台的间隙。',
      'Use both pylons and collars to set the height and width of B. Keep the slot down. Place G to the east with the stated clearance to the car.'),
    harborStep('把 H 自地台折上站台。剪开 I 的六个窗洞，底脚向内。K 托住 L，M 立牌面向来客。',
      'Fold H from street to platform. Cut all six I openings and turn its foot inward. K supports L. Face M toward arriving visitors.'),
    harborStep('站梁可与岚湾原套或弦湾梁段接合。不要把站台或座椅伸进吊架的通行空间。',
      'Join the station beam to the original Lanwan set or a Stringbay span. Keep furniture and platform edges clear of the hanger path.'),
  ],
})

const transitWalk = harborBuilding({
  id:promenade,name:'弦湾空轨 · 站间步道',nameEn:'Stringbay Monorail · Guideway Walk',
  description:'暖灰铺地与窄绿岛为岚湾原套留出两个桥墩位。站间可加座椅和立式导向牌。',
  descriptionEn:'Warm-grey paving and slender planting islands leave both pylon locations free for the original Lanwan set.',
  difficulty:'easy',estimatedTime:'25–40 分钟',
  parts:[
    groundSheets(promenade,STRINGBAY_TILES[promenade]),
    ...[-59,57].map((z,i)=>finishedBox(`stringbay-walk-bench-${i}`,`B${i+1} 站间座椅 / Walk bench`,[44,65,0,7,z-9,z+9],
      {walls:'stringbay-stone',top:'stringbay-timber'})),
    finishedBox('stringbay-walk-planter','C 树池 / Walk planter',[-66,-49,0,5,-22,28],
      {walls:'stringbay-stone',top:'stringbay-planting'}),
  ],
  assemblySteps:[harborStep('地台的两处宽框对着岚湾两座桥墩，按框摆放原套地脚。座椅和树池靠外侧铺地。',
    'Set the original Lanwan foundations on the two wide marks. Place seats and planter along the outer walks.')],
})

export const STRINGBAY_BUILDINGS=[bridge,platformStation,transitWalk] as const
