import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import { frontProfile } from '../objects/solids'
import { boxPart, mappedPanel } from '../transport/physicalParts'

export const CITY_TRANSIT = {
  scale: 160,
  moduleLength: 144,
  trackHalfWidth: 23,
  trackCenters: [-11, 11],
  trackGauge: 9,
  railDeckY: 41,
  girderBottomY: 34,
  platformHalfWidth: 43,
  pierCenters: [-40, 40],
  canopyPosts: [-37, 37],
  streetHalfWidth: 34,
  roadSurfaceY: 5,
  footbridgeUndersideY: 36,
  liftInnerX: 35,
} as const

export const STATION_SIGN = {
  name: '云桥站',
  romanized: 'YUNQIAO',
  width: 48,
  height: 6,
} as const

const modules = CITY_TRANSIT
const halfLength = modules.moduleLength / 2

type Bounds = [left: number, right: number, underside: number, top: number, rear: number, front: number]
type Finish = { walls: string | [string, string, string, string]; top?: string; bottom?: string }

/** Top and bottom artwork use the same plan coordinates on every city module. */
export function finishedBox(id: string, name: string, [x0,x1,y0,y1,z0,z1]: Bounds, finish: Finish): SchemaPart {
  const part = boxPart(id,name,x0,x1,y0,y1,z0,z1)
  for (const face of part.faces) {
    if (face.id === 'top' || face.id === 'bottom') {
      face.slotName = finish[face.id] ?? 'city-concrete'
      face.uvCoords = face.vertices3D.map(([x,,z]) => [(x-x0)/(x1-x0),(z-z0)/(z1-z0)])
    } else {
      const side = Number(face.id.at(-1))
      face.slotName = typeof finish.walls === 'string' ? finish.walls : finish.walls[side]
      face.uvCoords = [[0,0],[1,0],[1,1],[0,1]]
    }
  }
  return part
}

function model(input: Omit<PapercraftModelSchema, 'version' | 'category' | 'dimensions'>): PapercraftModelSchema {
  return { ...input, version: '2.0', category: 'building', dimensions: paperDimensions(input.parts) }
}

const step = (text: string, textEn: string) => ({ text, textEn })

function railDeck(station: boolean) {
  const half = station ? modules.platformHalfWidth : modules.trackHalfWidth
  const stem = station ? 'city-station' : 'city-viaduct'
  return finishedBox(`${stem}-deck`, station ? 'A 双侧站台与轨道板 / Platform deck' : 'A 双线梁面 / Track deck',
    [-half,half,modules.girderBottomY,modules.railDeckY,-halfLength,halfLength],
    { walls: 'city-girder', top: `${stem}-plan`, bottom: `${stem}-mounts` })
}

const stationHall = finishedBox('city-station-hall','B 玻璃站厅 / Glazed concourse',[-33,33,0,modules.girderBottomY,-50,50],
  { walls: ['city-hall-end','city-hall-entry','city-hall-end','city-hall-end'] })
const stationEntry = finishedBox('city-station-marquee','C 站名雨檐 / Entrance marquee',
  [33,40,23,23+STATION_SIGN.height,-STATION_SIGN.width/2,STATION_SIGN.width/2],
  { walls: ['city-metal','city-marquee','city-metal','city-metal'], top: 'city-metal' })

function platformShelter(side: -1 | 1, code: string) {
  const center = side * 33
  const roof = frontProfile(`city-platform-roof-${code}`,`${code} 折坡雨棚 / Pitched canopy`,
    [[center-9,59],[center+9,59],[center+9,64],[center,68],[center-9,64]],-54,54,
    { back: 'city-metal', front: 'city-metal', walls: ['city-canopy-mounts','city-girder','city-canopy-slope','city-canopy-slope','city-girder'] })
  const floor = roof.faces.find(face => face.id === 'wall-0')!
  floor.uvCoords = floor.vertices3D.map(([x,,z]) => [(x-center+9)/18,(z+54)/108])
  const columns = modules.canopyPosts.map((z,i) => finishedBox(`city-platform-column-${code}${i+1}`,`${code}${i+1} 雨棚柱 / Canopy column`,
    [center-3,center+3,modules.railDeckY,59,z-4,z+4], { walls: 'city-column' }))
  return [roof,...columns]
}

export const cityElevatedStation = model({
  id: 'city-elevated-station', name: '云桥高架站', nameEn: 'Yunqiao elevated station',
  description: `站前街区的主站，约 1:${modules.scale}。双侧雨棚下是候车站台，中间双线与高架同高同距。`,
  descriptionEn: `The station district hub at approximately 1:${modules.scale}, with two canopied platforms and tracks aligned to the matching viaduct.`,
  difficulty: 'hard', recommendedAge: '13+', estimatedTime: '70–105 分钟',
  parts: [railDeck(true),stationHall,stationEntry,...platformShelter(-1,'D'),...platformShelter(1,'E')],
  assemblySteps: [
    step('沿编号闭合 B 站厅并压平顶板。A 轨道板的双线朝上，底面的 B 框整个贴在站厅顶板上。',
      'Close the B concourse and flatten its top. Set the A deck tracks facing up and glue the full B footprint to the concourse roof.'),
    step('把 C 站名雨檐贴到有 C 虚线框的入口墙。保证站名正向，雨檐从通透玻璃墙外挑出。',
      'Glue the C marquee over the dashed C outline on the entrance wall. Keep the station name upright and the marquee projecting beyond the glazing.'),
    step('闭合 D、E 雨棚及四根方柱。按站台和棚底的对应小框贴柱，先校正四柱垂直，再放下两片棚顶，候车侧留空。',
      'Close roofs D and E and the four columns. Match the small marks on the platform and canopy undersides. Set the columns upright before fitting the roofs, leaving the platforms open.'),
    step('需要延伸时，用 100% 原尺寸打印同系列高架梁。站台两端和高架梁端贴紧，先对齐四根轨道线，再决定是否永久粘合。',
      'Print matching viaduct modules at 100% to extend the line. Butt the module ends against either platform end and align all four rail lines. The modules can also stay loose.'),
  ],
})

function pier(z: number, index: number) {
  return frontProfile(`city-viaduct-pier-${index}`,`P${index+1} 外展桥墩 / Flared pier`,
    [[-12,0],[12,0],[12,5],[8,5],[8,22],[18,29],[18,34],[-18,34],[-18,29],[-8,22],[-8,5],[-12,5]],
    z-8,z+8,{ back: 'city-pier', front: 'city-pier', walls: Array(12).fill('city-concrete') })
}

export const cityRailViaduct = model({
  id: 'city-rail-viaduct', name: '双线拼接铁路高架', nameEn: 'Modular rail viaduct',
  description: '站前街区的双线高架，每跨 144 毫米。轨距与轨面高度对齐云桥站，两端都可续接。',
  descriptionEn: 'A repeatable 144 mm twin-track span for the station district, with flared piers and square ends aligned to the Junction station deck.',
  difficulty: 'medium', recommendedAge: '11+', estimatedTime: '35–55 分钟',
  parts: [railDeck(false),...modules.pierCenters.map(pier)],
  assemblySteps: [
    step('把 A 梁面折成封闭梁箱，双轨朝上，P1、P2 安装框朝下。两张端板折成直角。',
      'Fold A into a closed box girder with rails on top and the P1 and P2 marks below. Square both end faces.'),
    step('闭合两只桥墩。带底座的窄端朝下，平宽帽梁贴 A 底部 P1、P2，校正桥墩垂直和梁面水平。',
      'Close the two piers. Set their narrow feet down and glue the wide caps at P1 and P2. Check that both piers stand plumb and the deck is level.'),
    step('每跨图纸按 100% 原尺寸打印。将梁端对接另一跨或云桥站，四根轨道线和梁面高度对齐后即可拼城。',
      'Print one copy per 144 mm span at 100%. Butt each end against a second span or the Junction station and line up the four rails and deck heights.'),
  ],
})

const shelterBackX = 33
const shelterFootY = modules.roadSurfaceY
const shelterRoofY = 25
const shelterRear = -34
const shelterFront = 12
const busShelterBack: SchemaPart = {
  id: 'city-stop-screen', name: 'B 镂空候车屏 / Cutwork shelter screen', isAccessory: true,
  faces: [
    cutPanel('screen','city-stop-screen',[[shelterRear,0],[shelterFront,0],[shelterFront,20],[shelterRear,20]],
      [[-31,-20],[-17,-6],[-3,9]].map(([a,b]): CutPoint[] => [[a,7],[a,17],[b,17],[b,7]]),
      ([z,y]) => [shelterBackX,shelterFootY+y,z],([z,y]) => [(z-shelterRear)/(shelterFront-shelterRear),y/20],true),
    ...[shelterFootY,shelterRoofY].map((y,i) => mappedPanel(i === 0 ? 'foot' : 'head','city-concrete',[
      [shelterBackX,y,shelterFront],[shelterBackX,y,shelterRear],[29.5,y,shelterRear],[29.5,y,shelterFront],
    ])),
  ],
}

export const cityBusStop = model({
  id: 'city-bus-stop', name: '站前公交站', nameEn: 'Station Square bus stop',
  description: '站前街区的公交路板，带停靠线、斑马线、镂空候车亭和独立站牌，可与天桥并摆。',
  descriptionEn: 'A station district street tile with a bus bay, crosswalk, cutwork shelter, seating and a separate route sign.',
  difficulty: 'medium', recommendedAge: '11+', estimatedTime: '40–60 分钟',
  parts: [
    finishedBox('city-road-tile','A 路面和站台底座 / Street tile',[-modules.streetHalfWidth,modules.streetHalfWidth,0,shelterFootY,-halfLength,halfLength],
      { walls: 'city-concrete', top: 'city-road-plan' }),
    busShelterBack,
    finishedBox('city-stop-canopy','C 候车亭平檐 / Shelter roof',[21,34,shelterRoofY,30,-37,15],
      { walls: ['city-stop-fascia-end','city-stop-fascia','city-stop-fascia-end','city-stop-fascia'], top: 'city-stop-roof', bottom: 'city-stop-mount' }),
    finishedBox('city-stop-seat','D 候车长座 / Bench',[23,29,shelterFootY,10,-26,3],{ walls: 'city-column', top: 'city-seat' }),
    finishedBox('city-stop-sign','E 线路牌 / Route sign',[24,29,shelterFootY,25,24,31],
      { walls: ['city-column','city-bus-sign','city-column','city-bus-sign'] }),
  ],
  assemblySteps: [
    step('闭合 A 路面底座。先裁开 B 候车屏上的三处白窗，再剪外缘，将底脚与顶脚都折成 90°。',
      'Close the A street tile. Cut the three white windows in B before releasing the outline, then score both flanges to 90 degrees.'),
    step('B 的底脚贴在人行道 B 框内。将 C 平檐闭合并按棚底 B 框贴在上胶翼上，使雨棚向路面侧伸出。',
      'Glue the B foot at the sidewalk mark. Close roof C and match its underside guide to the top flange, with the canopy overhanging toward the road.'),
    step('把 D 长座和 E 线路牌贴到各自框内，候车面朝公路。可把天桥放在斑马线附近，两座电梯都在路板外侧。',
      'Fit bench D and route sign E to their marked pads with the waiting side toward the road. Place the footbridge near the crossing with both lifts outside the street tile.'),
  ],
})

const bridgeHalfSpan = modules.liftInnerX
const bridgeTop = modules.footbridgeUndersideY + 5

function footbridgeRail(z: number, code: string) {
  const holes = Array.from({length:6},(_,i): CutPoint[] => {
    const x = -32 + 10.8*i
    return i % 2 === 0 ? [[x,2.4],[x+8.5,2.4],[x+4.25,9.4]] : [[x,9.4],[x+4.25,2.4],[x+8.5,9.4]]
  })
  return {
    id: `city-footbridge-rail-${code}`, name: `${code} 镂空桁架 / Cutwork truss`, isAccessory: true,
    faces: [
      cutPanel('truss','city-bridge-truss',[[-bridgeHalfSpan,0],[bridgeHalfSpan,0],[bridgeHalfSpan,12],[-bridgeHalfSpan,12]], holes,
        ([x,y]) => [x,bridgeTop+y,z],([x,y]) => [(x+bridgeHalfSpan)/(2*bridgeHalfSpan),y/12],z<0),
      mappedPanel('foot','city-concrete',[[bridgeHalfSpan,bridgeTop,z],[-bridgeHalfSpan,bridgeTop,z],
        [-bridgeHalfSpan,bridgeTop,z-Math.sign(z)*4],[bridgeHalfSpan,bridgeTop,z-Math.sign(z)*4]]),
    ],
  } satisfies SchemaPart
}

function lift(side: -1 | 1, code: string) {
  const left = side < 0 ? -51 : bridgeHalfSpan
  const right = side < 0 ? -bridgeHalfSpan : 51
  const walls: Finish['walls'] = side < 0 ? ['city-lift-entry','city-lift-landing','city-lift-entry','city-lift-window']
    : ['city-lift-entry','city-lift-window','city-lift-entry','city-lift-landing']
  return [
    finishedBox(`city-lift-${code}`,`${code} 玻璃电梯井 / Glazed lift`,[left,right,0,56,-12,12],
      { walls }),
    finishedBox(`city-lift-roof-${code}`,`${code} 电梯顶盖 / Lift cap`,[left-1,right+1,56,61,-13,13],
      { walls: 'city-metal', top: 'city-stop-roof' }),
  ]
}

export const cityFootbridge = model({
  id: 'city-footbridge', name: '玻璃电梯跨街天桥', nameEn: 'Glass-lift footbridge',
  description: '两座玻璃电梯井托起镂空桁架步道，跨过站前街区 68 毫米宽的路板。',
  descriptionEn: 'An open truss walkway with twin glazed lifts, spanning the station district’s 68 mm street tile.',
  difficulty: 'hard', recommendedAge: '12+', estimatedTime: '50–75 分钟',
  parts: [
    finishedBox('city-footbridge-deck','A 跨街梁 / Walkway deck',[-bridgeHalfSpan,bridgeHalfSpan,modules.footbridgeUndersideY,bridgeTop,-9,9],
      { walls: 'city-girder', top: 'city-bridge-walk' }),
    footbridgeRail(-9,'R1'),footbridgeRail(9,'R2'),...lift(-1,'L1'),...lift(1,'L2'),
  ],
  assemblySteps: [
    step('闭合 A 步道梁并压平方形端板。先裁 R1、R2 各六个三角内窗，再沿外轮廓剪下。',
      'Close the A walkway and square its ends. Cut the six triangular openings in each truss before cutting out R1 and R2.'),
    step('把两片桁架的底脚内折 90°，沿着步道面的 R1、R2 框粘贴。中间留出整条步道。',
      'Fold the two truss feet inward by 90 degrees and glue along the R1 and R2 marks, leaving the middle of the walkway open.'),
    step('闭合 L1、L2 电梯井并盖上银灰顶盖。两边搭接框朝内，将 A 的两端贴在框内，并校正两座电梯底面同高。',
      'Close the L1 and L2 lift shafts and fit the caps. Face the landing marks inward and glue the walkway ends to them with both lift bases on the same level.'),
    step('与公交站组合时，桥横跨 68 毫米路板。让电梯落在两侧地面，步道与斑马线同向。',
      'When pairing the bridge with the bus stop, span the 68 mm road tile, keep the lifts on the ground outside it, and align the walkway with the crossing.'),
  ],
})
