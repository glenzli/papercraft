import type { PapercraftModelSchema, SchemaPart } from '../../../papercraftSchema'
import { CITY_TRANSIT, finishedBox } from '../../buildings/cityTransit'
import { paperDimensions } from '../../objects/paperDecorParts'
import { foldedWheelRelief } from '../busWheelReliefs'
import { profilePrism, type Vertex } from '../paperShapes'
import { mappedPanel } from '../physicalParts'
import { CITY_RAIL, straightEnds, trackEndCuts, trackRails } from './cityRail'
import { districtEdition } from './cityScale'

export const CITY_VEHICLE_MOUNTS = {
  train: { wheelCenters: [-34,34], wheelHalfWidth: CITY_TRANSIT.trackGauge/2, wheelHalfLength: 10,
    bodyHalfLength:56,bodyHalfWidth:9,bodyFloor:6,bodyRoof:22 },
  bus: { wheelCenters: [-16,16], wheelHalfWidth: 7.8, wheelHalfLength: 4.4,
    bodyHalfLength:29,bodyHalfWidth:8,bodyFloor:4.8,bodyRoof:23 },
}

type Vehicle = keyof typeof CITY_VEHICLE_MOUNTS
const step = (text: string, textEn: string) => ({ text, textEn })
export const DISTRICT_BOGIE = { axleOffset:5.55,radius:2.6,height:CITY_VEHICLE_MOUNTS.train.bodyFloor } as const

export const DISTRICT_RAIL_DISPLAY = {
  factor:CITY_TRANSIT.scale/100,
  length:196,
  width:CITY_RAIL.bedWidth,
  deckHeight:CITY_RAIL.bedHeight,
  railHeight:CITY_RAIL.railHeight,
  railCenters:CITY_RAIL.centers,
  headWidth:CITY_RAIL.headWidth,
  footWidth:CITY_RAIL.footWidth,
  guideClearance:1.05,
  guideDepth:1.7,
  trackId:'district-display-track',
  trackSlot:'district-display-track-top',
} as const

export const SHUTTLE_WHEELS = {
  radius:4.4, axleY:4.4, relief:.8, hingeHalfWidth:1.9, bridgeDrop:.65, padBottom:4.95,
  wheelSlot:'district-shuttle-wheel-face',padSlot:'district-shuttle-wheel-pad',partPrefix:'district-shuttle-wheel',
}

function shell(kind: Vehicle, name: string, profile: [number,number][], bands: string[]) {
  const {bodyHalfWidth,bodyHalfLength} = CITY_VEHICLE_MOUNTS[kind]
  const part = profilePrism(`district-${kind}-shell`,name,bodyHalfWidth,profile,bands)
  for (const [side, face] of part.faces.entries()) {
    if (side < 2) face.slotName = kind==='bus'?(side===0?'district-shuttle-side-right':'district-shuttle-side-left'):'district-train-side'
    else if (face.slotName.endsWith('-floor')) {
      face.uvCoords = face.vertices3D.map(([x,,z]) => [.5+x/(2*bodyHalfWidth),.5+z/(2*bodyHalfLength)])
    } else if (!face.vertices3D.every(([,y])=>y===face.vertices3D[0][1])) {
      const ys=face.vertices3D.map(([,y])=>y)
      const min=Math.min(...ys),max=Math.max(...ys)
      const facing=face.vertices3D[0][2]>0 ? 1 : -1
      face.uvCoords = face.vertices3D.map(([x,y]) => [.5+facing*x/(2*bodyHalfWidth),(y-min)/(max-min)])
    }
  }
  return part
}

function trainWheelUnits() {
  const {wheelCenters,wheelHalfWidth,wheelHalfLength} = CITY_VEHICLE_MOUNTS.train
  const {axleOffset,radius,height} = DISTRICT_BOGIE
  const arc = (center: number): [number,number][] => Array.from({length:9},(_,i)=>{
    const angle=Math.PI+i*Math.PI/8
    return [center+radius*Math.cos(angle),radius+radius*Math.sin(angle)]
  })
  const outline: [number,number][] = [
    [-wheelHalfLength,height],[-9,4.5],...arc(-axleOffset),[-2.2,3.8],[2.2,3.8],
    ...arc(axleOffset),[9,4.5],[wheelHalfLength,height],
  ]
  return wheelCenters.map((center,i): SchemaPart => {
    const front = center+wheelHalfLength
    const rear = center-wheelHalfLength
    const mount = mappedPanel('mount',`district-train-wheel-pad-W${i+1}`,[
      [-wheelHalfWidth,height,front],[wheelHalfWidth,height,front],
      [wheelHalfWidth,height,rear],[-wheelHalfWidth,height,rear],
    ])
    mount.uvCoords = mount.vertices3D.map(([x,,z])=>[
      .5-x/(2*wheelHalfWidth),.5+(z-center)/(2*wheelHalfLength),
    ])
    const sides = ([-1,1] as const).map(side=>{
      const vertices = outline.map(([z,y]): Vertex=>[side*wheelHalfWidth,y,center+z])
      if (side>0) vertices.reverse()
      const panel = mappedPanel(side<0?'left':'right','district-train-wheel-side',vertices)
      panel.uvCoords=vertices.map(([,y,z])=>[.5+(z-center)/(2*wheelHalfLength),y/height])
      return panel
    })
    return {
      id:`district-train-wheel-${i+1}`,name:`W${i+1} 双轴折轮架 / Folded bogie`,
      faces:[mount,...sides],isAccessory:true,
    }
  })
}

function model(input: Omit<PapercraftModelSchema, 'version' | 'dimensions'>): PapercraftModelSchema {
  return {...input,version:'2.0',dimensions:paperDimensions(input.parts)}
}

const trainParts: SchemaPart[] = [
  shell('train','A 双端驾驶室车身 / Double-ended railcar',
    [[-56,CITY_VEHICLE_MOUNTS.train.bodyFloor],[56,CITY_VEHICLE_MOUNTS.train.bodyFloor],
      [56,15],[51,CITY_VEHICLE_MOUNTS.train.bodyRoof],[-51,CITY_VEHICLE_MOUNTS.train.bodyRoof],[-56,15]],
    ['district-train-floor','district-train-end','district-train-windshield','district-train-roof','district-train-windshield','district-train-end']),
  ...trainWheelUnits(),
]
const trainAssembly = [
  step('预压两端的斜风挡线，沿编号闭合 A 车身，保留车顶和门窗腰线的连续轮廓。',
    'Score both sloping windshield folds and close body A by matching the seam numbers. Keep the roof and window belt aligned.'),
  step('给 W1、W2 的两条长折线压痕，把圆弧轮片向下折到直角，印花朝外。中央平翼分别贴到车底的 W1、W2 框。',
    'Score both long hinges on W1 and W2. Fold the rounded wheel panels down at right angles with the artwork facing out. Glue each flat bridge to its matching pad under the car.'),
]

export const districtRailcar = model({
  id: 'district-commuter-railcar', name: '站前双端通勤电车', nameEn: 'Junction commuter railcar', category: 'commuter',
  description: '站前街区的双端电车，长 112 毫米，斜风挡和两组独立轮架对准 9 毫米印刷轨距。',
  descriptionEn: 'A 112 mm double-ended car for the station district, with sloped glazing and separate bogies aligned to the printed 9 mm gauge.',
  difficulty: 'easy', recommendedAge: '10+', estimatedTime: '30–45 分钟', parts: trainParts,
  assemblySteps: [
    ...trainAssembly,
    step('按 100% 原尺寸打印。先确认四对轮盘都能同时接触轨面，再把车摆到云桥站或拼接高架的任一股轨道上。',
      'Print at 100%. Check that all four wheel pairs can sit level, then set the car on either track at Yunqiao station or on the modular viaduct.'),
  ],
})

const display = DISTRICT_RAIL_DISPLAY
const railTop = display.deckHeight + display.railHeight
const displayTrack = finishedBox(display.trackId,'B 轨枕与道床 / Sleeper bed',
  [-display.width/2,display.width/2,0,display.deckHeight,-display.length/2,display.length/2],
  {walls:'district-display-track-edge',top:display.trackSlot})
// The two long aprons stiffen the rail bench and unfold with its top as a single piece.
displayTrack.faces = displayTrack.faces.filter(face=>['top','wall-1','wall-3'].includes(face.id))
const trackTop = displayTrack.faces.find(face=>face.id==='top')!
trackTop.uvCoords = trackTop.uvCoords.map(([u,v])=>[1-u,1-v])
trackTop.cuts3D = trackEndCuts(straightEnds(display.length),display.deckHeight)
displayTrack.isAccessory = true

const paperRails = trackRails('district-display-rail',straightEnds(display.length),display.deckHeight)

// The shallow inner cheeks locate the wheelsets against the rail heads with clearance for cardstock.
const wheelGuides = CITY_VEHICLE_MOUNTS.train.wheelCenters.map((center, index): SchemaPart => {
  const z = center * display.factor
  const x = (display.railCenters - display.headWidth) / 2 - display.guideClearance
  const top = CITY_VEHICLE_MOUNTS.train.bodyFloor * display.factor + railTop
  const bottom = railTop - display.guideDepth
  const halfLength = 10.6
  const bridge = mappedPanel('mount','district-rail-guide',[
    [-x,top,z+halfLength], [x,top,z+halfLength], [x,top,z-halfLength], [-x,top,z-halfLength],
  ])
  const cheeks = ([-1, 1] as const).map(side => {
    const vertices: Vertex[] = [
      [side*x,top,z-halfLength], [side*x,railTop+1,z-halfLength], [side*x,bottom,z-4.5],
      [side*x,bottom,z+4.5], [side*x,railTop+1,z+halfLength], [side*x,top,z+halfLength],
    ]
    return mappedPanel(`cheek-${side}`,'district-rail-guide',side<0 ? vertices : vertices.reverse())
  })
  return {id:`district-rail-guide-${index+1}`,name:`K${index+1} 内侧导片 / Inner wheel guide`,faces:[bridge,...cheeks],isAccessory:true}
})

export const districtRailcarDisplay = model({
  id:'district-commuter-railcar-display',name:'云桥通勤电车',nameEn:'Yunqiao railcar',
  category:'commuter',difficulty:'medium',recommendedAge:'12+',estimatedTime:'55–75 分钟',
  description:'约 1:100 的双端电车，车长约 180 毫米。两条折成立体的纸轨托住车轮，轮架内侧的导片把车对在轨道中央，可以垂直取下。',
  descriptionEn:'An approximately 1:100 double-ended car, about 180 mm long. Two folded paper rails carry the wheels, while inner guides center the car for a lift-off fit.',
  parts:[
    ...trainParts.map(part=>({
      ...part,
      faces:part.faces.map(face=>({
        ...face,
        vertices3D:face.vertices3D.map(([x,y,z]): Vertex=>[x*display.factor,y*display.factor+railTop,z*display.factor]),
      })),
    })),
    displayTrack,
    ...paperRails,
    ...wheelGuides,
  ],
  assemblySteps:[
    ...trainAssembly,
    step('把 B 的两侧向下折 90°。用直尺给 R1、R2 的四条长折线压痕，折出平轨头、两边立边和贴脚。只在贴脚上薄涂胶，对齐 B 的两条虚线框，压住至干。',
      'Fold down both sides of B. Score the four folds on R1 and R2 with a straightedge. Fold each rail into a flat head, two webs and two feet. Glue the feet inside the marked strips on B and let them dry flat.'),
    step('K1、K2 的导片向下折直角，平翼分别贴到 W1、W2 两轮之间。先干放试配，再粘牢。两条轨头中心相距 14.4 毫米，内侧留出 11 毫米净宽。',
      'Fold the cheeks of K1 and K2 down at right angles. Dry-fit and glue each bridge between the matching wheels on W1 or W2. Rail heads are 14.4 mm apart on center with an 11 mm clear gap.'),
    step('以 100% 原尺寸打印。把车垂直放下，让导片进入两轨之间，四对车轮落在轨头上。要续接直段或弯段，先打开 B 两端小切槽，再用轨段图纸上的 J 插扣连接。',
      'Print at 100%. Lower the car vertically so the guides enter the gap and all four wheel pairs seat on the rail heads. To extend the bed with a straight or curve, open the end slots in B and use a J key from the track sheets.'),
  ],
})

export const districtShuttleBus = model({
  id: 'district-shuttle-minibus', name: '街区接驳小巴', nameEn: 'District shuttle minibus', category: 'bus',
  description: '站前街区的小巴。双段斜风挡下是圆弧车轮，四片折轮分别贴在车身侧面的轮位。',
  descriptionEn: 'A station district shuttle with a two-part windscreen and four rounded relief wheels mounted at the arches on the body sides.',
  difficulty: 'easy', recommendedAge: '10+', estimatedTime: '25–40 分钟',
  parts: [
    shell('bus','A 斜窗车身 / Sloped minibus shell',
      [[-29,CITY_VEHICLE_MOUNTS.bus.bodyFloor],[29,CITY_VEHICLE_MOUNTS.bus.bodyFloor],
        [29,13],[27,20],[23,CITY_VEHICLE_MOUNTS.bus.bodyRoof],[-25,CITY_VEHICLE_MOUNTS.bus.bodyRoof],[-29,19]],
      ['district-shuttle-base','district-bus-end','district-bus-windshield','district-bus-windshield-upper','district-bus-roof','district-bus-back-window','district-bus-back']),
    ...CITY_VEHICLE_MOUNTS.bus.wheelCenters.flatMap((z,i)=>([-1,1] as const).map(side=>
      foldedWheelRelief(8,side,z,i===0?'R':'F',SHUTTLE_WHEELS))),
  ],
  assemblySteps: [
    step('折出 A 的前风挡斜面和短后窗。车顶一张连折，最后合上车底。',
      'Fold the sloped windscreen and short rear window on A. Keep the roof in one piece and close the floor last.'),
    step('沿圆弧剪下四片车轮，把窄立边和胶脚向印花面的背侧折。前轮 F、后轮 R 分别贴到车身同侧轮拱的框内，四轮底缘齐平。',
      'Cut around the four rounded wheels. Fold the offset and mounting tab behind each print. Match front F and rear R to the side-panel arches and align the bottom edges.'),
    step('按 100% 实际大小打印后，可把小巴停在同系列公交站的黄色标线外侧。',
      'Print at actual size and park the minibus in the roadway beside the matching stop’s yellow bay markings.'),
  ],
})

export const cityShuttleDistrict = districtEdition(districtShuttleBus,
  '约 1:100 的接驳小巴，车长 92.8 毫米，可停靠拼城版公交站，并穿过跨街天桥。',
  'A 92.8 mm shuttle at 1:100 for the district bus bay and the matching footbridge.')
