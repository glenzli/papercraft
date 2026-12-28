import type { SchemaPart } from '../../papercraftSchema'
import { cutPanel } from '../objects/paperDecorParts'
import { frontProfile } from '../objects/solids'
import { groundRectangle, groundSheets, groundTiles, type GroundPlot, type GroundPoint as Point } from './jihaiGround'
import { finishedBox } from './cityTransit'
import { harborBuilding, harborStep } from './harborCity'

export const JIHAI_LANDMARKS = {
  galleria: 'city-jihai-galleria',
  skyline: 'city-jihai-skybridge-quarter',
  park: 'city-jihai-moonlake',
} as const

const parkWidth=748.8, parkDepth=812.8, parkChamfer=146
const parkOutline: Point[] = [
  [-parkWidth/2,-parkDepth/2],[-parkWidth/2,parkDepth/2-parkChamfer],[-parkWidth/2+parkChamfer,parkDepth/2],
  [parkWidth/2,parkDepth/2],[parkWidth/2,-parkDepth/2],
]
export const JIHAI_PLOTS: Record<string, GroundPlot> = {
  [JIHAI_LANDMARKS.galleria]: { width:460.8, depth:352, outline:groundRectangle(460.8,352) },
  [JIHAI_LANDMARKS.skyline]: { width:460.8, depth:812.8, outline:groundRectangle(460.8,812.8) },
  [JIHAI_LANDMARKS.park]: { width:parkWidth, depth:parkDepth, outline:parkOutline },
}

export const MOONLAKE_SHORE: Point[] = [
  [-66,-204],[-18,-223],[48,-228],[119,-214],[166,-187],[184,-149],[171,-107],
  [142,-80],[109,-48],[110,-14],[134,23],[178,52],[207,98],[203,143],[175,184],
  [129,210],[57,240],[-26,241],[-103,214],[-162,188],[-219,155],[-248,113],
  [-243,76],[-217,48],[-179,25],[-140,2],[-116,-29],[-112,-63],[-131,-94],
  [-153,-122],[-149,-158],[-117,-186],
]

export const MOONLAKE_WHEEL: Point = [-221,-235]

export const JIHAI_GROUND_TILES = {
  [JIHAI_LANDMARKS.galleria]: groundTiles(JIHAI_LANDMARKS.galleria,JIHAI_PLOTS[JIHAI_LANDMARKS.galleria],3,2),
  [JIHAI_LANDMARKS.skyline]: groundTiles(JIHAI_LANDMARKS.skyline,JIHAI_PLOTS[JIHAI_LANDMARKS.skyline],3,4),
  [JIHAI_LANDMARKS.park]: groundTiles(JIHAI_LANDMARKS.park,JIHAI_PLOTS[JIHAI_LANDMARKS.park],5,4,parkChamfer),
}

const galleryProfile: Point[] = [
  [-52,0],[52,0],[52,52],[48,62],[37,72],[22,80],[0,83],[-22,80],[-37,72],[-48,62],[-52,52],
]
const atriumSlots=[
  'galleria-base','galleria-glass-side',
  'galleria-glass-roof','galleria-glass-roof','galleria-glass-roof','galleria-glass-roof',
  'galleria-glass-roof','galleria-glass-roof','galleria-glass-roof','galleria-glass-roof','galleria-glass-side',
]
const galleria = harborBuilding({
  id:JIHAI_LANDMARKS.galleria,name:'长汐汇 · 城市商业综合体',nameEn:'Longtide Galleria',
  description:'占满 460.8 × 352 毫米整街坊。两翼商场与影院共用长 234 毫米的折拱采光街，电车站边有食集、城市外廊和屋顶露台。',
  descriptionEn:'An entire 460.8 × 352 mm block. A 234 mm folded skylight links the retail wings, cinema, food hall, rooftop terrace and tram-side gallery.',
  difficulty:'hard',estimatedTime:'150–200 分钟',
  parts:[
    groundSheets(JIHAI_LANDMARKS.galleria,JIHAI_GROUND_TILES[JIHAI_LANDMARKS.galleria]),
    ...[[-119,0],[0,115]].map(([rear,front],i)=>frontProfile(`galleria-atrium-${i}`,`B${i+1} 折拱中庭 / Folded atrium`,
      galleryProfile,rear,front,{front:i?'galleria-main-entry':'galleria-glass-end',back:'galleria-glass-end',walls:atriumSlots})),
    finishedBox('galleria-west','C 西翼百货 / West retail wing',[-200,-52,0,61,-103,57],
      {walls:['galleria-stone','galleria-retail','galleria-retail','galleria-retail'],top:'galleria-terrace'}),
    finishedBox('galleria-east','D 东翼食集 / East market hall',[52,201,0,52,-99,70],
      {walls:['galleria-stone','galleria-food','galleria-retail','galleria-stone'],top:'galleria-terrace'}),
    finishedBox('galleria-cinema','E 影院 / Cinema',[-181,-69,61,92,-85,22],
      {walls:'galleria-cinema',top:'galleria-roof'}),
    finishedBox('galleria-restaurant','F 屋顶餐厅 / Rooftop restaurant',[72,171,52,74,-82,-22],
      {walls:'galleria-glass-side',top:'galleria-roof'}),
    finishedBox('galleria-street-canopy','G 电车侧长廊 / Tram-side canopy',[201,213,23,31,-87,50],
      {walls:'galleria-metal',top:'galleria-metal'}),
    ...[-76,-15,42].map((z,i)=>finishedBox(`galleria-column-${i}`,`H${i+1} 长廊柱 / Canopy column`,
      [205,212,0,23,z-4,z+4],{walls:'galleria-stone',top:'galleria-metal'})),
    ...[[88,151,19],[99,173,51]].map(([l,r,z],i)=>finishedBox(`galleria-planter-${i}`,`J${i+1} 露台花槽 / Terrace planter`,
      [l,r,52,60,z-5,z+5],{walls:'galleria-stone',top:'landmark-planting'})),
    finishedBox('galleria-entry-awning','K 正门雨棚 / Main entrance canopy',[-39,39,18,25,115,137],
      {walls:'galleria-metal',top:'galleria-metal'}),
    ...[-32,32].map((x,i)=>finishedBox(`galleria-entry-post-${i}`,`L${i+1} 正门立柱 / Entrance post`,
      [x-4,x+4,0,18,128,136],{walls:'galleria-stone',top:'galleria-metal'})),
  ],
  assemblySteps:[
    harborStep('将两排 A 地台按行列号排好，收好贴翼，从背面接合。正门广场在南边，窄长廊朝电车街。',
      'Arrange the two rows of A tiles by row and column. Join their tabs underneath. The main square faces south and the narrow canopy faces the tram street.'),
    harborStep('先压折两节 B 的采光拱，然后闭合端墙，沿中缝贴齐。把 C、D 贴在拱厅的两面直墙上。',
      'Score both B skylights, close their end walls and join the middle seam. Glue C and D against the straight sides of the atrium.'),
    harborStep('E 贴西翼顶，F 和两个 J 贴在东翼露台。把 G 接到东翼外墙，同时由三根 H 从下方托住。',
      'Fit E on the west wing and F and both J planters on the east terrace. Attach G to the east wall and support it on the three H columns.'),
    harborStep('在正门前立好两根 L，雨棚 K 同时接到柱顶和正门玻璃立面。',
      'Set both L posts in front of the entrance and attach canopy K to the posts and the glazed facade.'),
  ],
})

const skyline = harborBuilding({
  id:JIHAI_LANDMARKS.skyline,name:'云廊双塔 · 金融区中庭',nameEn:'Skybridge Towers and Finance Square',
  description:'两座高低错落的塔楼在百毫米以上以空中连廊相接，下方保留公共步道。十二片铺装组成整幅金融广场，可摆周边的独立塔楼。',
  descriptionEn:'Two asymmetrical towers meet at an elevated gallery above a public walk. Twelve paved tiles form a continuous finance square for adjacent towers.',
  difficulty:'hard',estimatedTime:'125–170 分钟',
  parts:[
    groundSheets(JIHAI_LANDMARKS.skyline,JIHAI_GROUND_TILES[JIHAI_LANDMARKS.skyline]),
    finishedBox('skyline-west-podium','B1 石材裙楼 / Stone podium',[-193,-113,0,27,-142,-26],
      {walls:'skyline-podium',top:'galleria-terrace'}),
    finishedBox('skyline-east-podium','B2 沿街大堂 / Street lobby',[-81,7,0,32,-128,-8],
      {walls:'skyline-lobby',top:'galleria-terrace'}),
    finishedBox('skyline-west-base','C1 西塔下段 / West tower lower shaft',[-181,-121,27,151,-130,-41],
      {walls:'skyline-silver',top:'galleria-terrace'}),
    frontProfile('skyline-west-crown','C2 西塔斜顶 / West tower crown',
      [[-179,151],[-123,151],[-123,225],[-144,248],[-179,248]],-124,-48,
      {front:'skyline-silver-short',back:'skyline-silver-short',walls:['galleria-base','skyline-silver-short','galleria-metal','galleria-metal','skyline-silver-short']}),
    finishedBox('skyline-east-base','D1 东塔下段 / East tower lower shaft',[-74,-6,32,151,-117,-24],
      {walls:'skyline-blue',top:'galleria-terrace'}),
    finishedBox('skyline-east-crown','D2 东塔退台 / East tower setback',[-70,-18,151,203,-108,-36],
      {walls:'skyline-blue-short',top:'galleria-metal'}),
    finishedBox('skyline-gallery','E 空中连廊 / Skybridge',[-121,-74,112,132,-95,-58],
      {walls:'skyline-gallery',top:'galleria-metal'}),
    finishedBox('skyline-portico','F 雨棚连廊 / Ground-level arcade',[-113,-81,18,26,-92,-49],
      {walls:'galleria-metal',top:'galleria-metal'}),
  ],
  assemblySteps:[
    harborStep('将四排 A 地台按行列号在背面粘合。两片不同深浅的定位框标出裙楼 B1、B2，吊装连廊前让底座水平。',
      'Join the four rows of A tiles underneath in row and column order. Mount B1 and B2 on their contrasting guides and keep both bases level.'),
    harborStep('沿原尺寸做好两座下段 C1、D1。用纸样临时托住 E 再把两端接到贴位框。空中走廊下方留空。',
      'Build C1 and D1 at actual scale. Temporarily shore up E while gluing both ends to the marked pads. Leave the space beneath it open.'),
    harborStep('合上西塔斜屋冠 C2 与东塔退台 D2。F 贴到地面两座裙楼之间的内墙。',
      'Fit the sloped west crown C2 and the recessed east crown D2. Attach the lower canopy F between the inside podium walls.'),
  ],
})

const arch: Point[] = [[-154,8],[-128,14],[-96,27],[-64,37],[-32,42],[0,44]]
const underside: Point[] = [[-154,0],[-128,0],[-96,16],[-64,25],[-32,30],[0,32]]
const deckTop=arch.map(([x,y]):Point=>[x,y+6])

function moonSpan(east: boolean, upper: readonly Point[], lower: readonly Point[]) {
  const profile=[...lower,...[...upper].reverse()]
  return east ? profile.map(([x,y]):Point=>[-x,y]).reverse() : profile
}

function bridgeHalves(): SchemaPart[] {
  return [false,true].flatMap((east,i)=>{
    const rib=moonSpan(east,arch,underside)
    const deck=moonSpan(east,deckTop,arch)
    return [
      ...[-14,14].map((z,j)=>frontProfile(`moonlake-rib-${i}-${j}`,`B${i+1}.${j+1} 湖桥拱肋 / Arch rib`,
        rib,z-4,z+4,{front:'moonlake-rib',back:'moonlake-rib',walls:rib.map(()=> 'moonlake-rib')})),
      frontProfile(`moonlake-deck-${i}`,`C${i+1} 湖桥桥面 / Walkway deck`,
        deck,-18,18,{front:'moonlake-edge',back:'moonlake-edge',walls:deck.map((_,j)=>j>=6 && j<11?'moonlake-deck':'moonlake-edge')}),
    ]
  })
}

function bridgeRails(): SchemaPart[] {
  const edge=(height:number)=>arch.map(([x,y]):Point=>[x,y+height])
  const holes=arch.slice(0,-1).map(([x,y],i):Point[]=>{
    const [u,v]=arch[i+1]
    const slope=(v-y)/(u-x)
    const left=x+3,right=u-3,low=y+8+3*slope,high=v+8-3*slope
    return [[left,low],[right,high],[right,high+4],[left,low+4]]
  })
  return [false,true].flatMap((east,i)=>[-18,18].map((z,j)=>({
    id:`moonlake-rail-${i}-${j}`,name:`G${i+1}.${j+1} 镂空栏片 / Cutwork railing`,isAccessory:true,
    faces:[cutPanel('rail','moonlake-rail',moonSpan(east,edge(15),edge(1)),
      east ? holes.map(hole=>hole.map(([x,y]):Point=>[-x,y]).reverse()) : holes,
      ([x,y])=>[x,y,z],([x,y])=>[.5+x/308,y/60],z<0)],
  })))
}

const lakePark = harborBuilding({
  id:JIHAI_LANDMARKS.park,name:'月门湖公园 · 双拱湖桥',nameEn:'Moonlake Park and Crescent Bridge',
  description:'占地约 75 × 81 厘米的湖滨景点。308 毫米的双肋步行拱桥带镂空栏片，岸边连着折帆亭、环湖步道和摩天轮前场。',
  descriptionEn:'A 75 × 81 cm lake park with twin coves, a 308 mm double-rib bridge with cutwork rails, a sail pavilion, a loop walk and an observation-wheel square.',
  difficulty:'hard',estimatedTime:'150–200 分钟',
  parts:[
    groundSheets(JIHAI_LANDMARKS.park,JIHAI_GROUND_TILES[JIHAI_LANDMARKS.park]),...bridgeHalves(),...bridgeRails(),
    finishedBox('moonlake-pavilion-base','D 临湖观景台 / Lakeside terrace',[165,263,0,8,15,88],
      {walls:'galleria-stone',top:'moonlake-deck'}),
    frontProfile('moonlake-pavilion','E 折帆亭 / Folded sail pavilion',
      [[173,8],[255,8],[255,23],[231,49],[195,33],[173,35]],26,63,
      {front:'moonlake-glass',back:'moonlake-glass',walls:['galleria-base','moonlake-glass','moonlake-rib','moonlake-rib','moonlake-rib','moonlake-glass']}),
    ...[-45,85].map((z,i)=>finishedBox(`moonlake-west-seat-${i}`,`F${i+1} 湖岸长椅 / Bank seat`,
      [-310,-296,0,9,z-27,z+27],{walls:'galleria-stone',top:'moonlake-deck'})),
    finishedBox('moonlake-entrance-board','H 入口园牌 / Entrance sign',[-48,-14,10,26,360,366],
      {walls:['galleria-metal','galleria-metal','moonlake-entrance-sign','galleria-metal'],top:'galleria-metal'}),
    ...[-43,-19].map((x,i)=>finishedBox(`moonlake-entrance-post-${i}`,`I${i+1} 园牌支柱 / Sign post`,
      [x-3,x+3,0,10,360,366],{walls:'galleria-metal',top:'galleria-metal'})),
  ],
  assemblySteps:[
    harborStep('A 地台排成四排，每排五片，斜角位于西南。用纸样上的接缝配对，从背面粘接，保持湖岸和步道对齐。',
      'Join the A tiles in four rows of five with the chamfer at the southwest. Tape the matching seams underneath, aligning the shore and paths.'),
    harborStep('在湖颈两边各放一对 B，先合半拱，再把 C1、C2 贴上拱肋。剪空 G 栏片，把下沿贴在桥面的外侧。',
      'Raise one pair of B ribs on each bank and join them at the crown. Fit C1 and C2, cut out the G rail openings and glue their lower edges against the outside of the deck.'),
    harborStep('把 D、E 合成临湖亭，F 放到西岸定位框。拼城时可把潮汐之眼摩天轮摆在北面的圆广场。',
      'Stack E on terrace D and place the F seats on the west bank. In the city layout, the observation wheel stands on the northern circular plaza.'),
    harborStep('将两根 I 粘在 H 底下，把园牌立在南入口步道的左侧，字面朝路。',
      'Glue both I posts underneath H and stand the sign on the west side of the south entrance facing the street.'),
  ],
})

export const JIHAI_LANDMARK_BUILDINGS = [galleria,skyline,lakePark]
