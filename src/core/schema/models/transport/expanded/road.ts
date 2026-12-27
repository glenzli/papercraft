import type { PapercraftModelSchema } from '../../../papercraftSchema'
import { profilePrism } from '../paperShapes'
import { rollWheelArches, underframe, wheelArchProfile, wheelPart } from '../physicalParts'
import { decoratedBox, fixedWheelPair } from './vehicleParts'

const camperRoof = profilePrism('camper-pop-top', '升顶帆布舱 / Raised pop-top', 17,
  [[-41,60],[13,60],[3,71],[-37,71]],
  ['pop_base','pop_canvas','pop_roof','pop_canvas'])
camperRoof.faces[0].slotName = camperRoof.faces[1].slotName = 'pop_side'

const tractorHood = profilePrism('tractor-hood', '发动机罩 / Tractor hood', 11,
  [[-6,28],[46,28],[46,38],[38,44],[-6,44]],
  ['tractor_hood_floor','tractor_grille','tractor_hood_nose','tractor_hood_top','tractor_hood_back'])
tractorHood.faces[0].slotName = 'tractor_hood_left'
tractorHood.faces[1].slotName = 'tractor_hood_right'

const wheelAssembly = {
  text: '先把胎带轻卷成圆，再接好接口，封上内外两张轮片。把轴盒两端粘到同字母的内轮片中心，胎带平边朝下。',
  textEn: 'Pre-curve the tyre belt, close its seam, and fit both discs. Glue each axle end to its lettered inner disc with the flat tread facing down.'
}

const archWheelAssembly = {
  text: '把轮拱围带和胎带轻卷出圆弧。闭合胎带并装内外轮片；底架顶面贴在车壳的平直底面。按 FL、FR、RL、RR 把轮片与底架支臂配对，让轮顶进入轮拱，四轮同时落地。',
  textEn: 'Pre-curve the arch liners and tyre belts. Close each belt and fit its discs. Glue the underframe to the flat underside and match FL, FR, RL and RR so each tyre sits inside its arch and all four wheels rest level.',
}

function insetWheels(inner: number, rear: number, front: number) {
  return ['fl','fr','rl','rr'].map(label=>wheelPart(label,label.endsWith('l')?-1:1,inner,label.startsWith('f')?front:rear,true))
}

const truckLower = wheelArchProfile(138,[-44,48],-1,14)
const truckFrame = profilePrism('truck-frame','圆弧轮拱纵梁 / Recessed truck chassis',23,[...truckLower,[68,27],[-70,27]])
for (const face of truckFrame.faces) face.slotName='truck_frame'
const truckDeck = truckFrame.faces.at(-2)!
truckDeck.slotName='truck_frame_top'
truckDeck.uvCoords=truckDeck.vertices3D.map(([x,,z])=>[(x+23)/46,(z+70)/138])
rollWheelArches(truckFrame,2)

const camperLower = wheelArchProfile(124,[-40,41],0,14)
const camperBody = profilePrism('camper-body','带圆弧轮拱的车壳 / Recessed camper shell',21,
  [...camperLower,[62,33],[51,37],[35,54],[22,60],[-49,60],[-62,46]],
  [...Array(camperLower.length-1).fill('camper_floor'),'camper_front','camper_hood','camper_windshield','camper_header',
    'camper_roof','camper_rear_window','camper_rear'])
rollWheelArches(camperBody,2)

export const boxTruck: PapercraftModelSchema = {
  version: '2.0',
  id: 'city-box-truck',
  name: '城市厢式货车',
  nameEn: 'City box truck',
  category: 'vehicle',
  difficulty: 'medium',
  recommendedAge: '12+',
  estimatedTime: '60–85 分钟',
  description: '直立驾驶室、卷帘货门和四只嵌入圆弧轮拱的纸轮。',
  descriptionEn: 'Upright cab, a printed roll-up door and four paper tyres set into recessed, rounded arches.',
  dimensions: { length: 138, width: 50, height: 68 },
  parts: [
    truckFrame,
    profilePrism('truck-cab', '驾驶室 / Cab', 22, [[25,27],[68,27],[68,38],[61,53],[53,57],[25,57]],
      ['truck_cab_base','truck_front','truck_windshield','truck_visor','truck_cab_roof','truck_cab_back']),
    decoratedBox('truck-box', '卷帘货厢 / Roll-door cargo box', [-24,24,27,68,-70,21], 'truck_box',
      { top: 'truck_box_top', bottom: 'truck_box_base', 'wall-0': 'truck_box_doors', 'wall-1': 'truck_box_side', 'wall-3': 'truck_box_side' }),
    underframe('truck-underframe',12,17,[-44,48],62,8),
    ...insetWheels(17,-44,48)
  ],
  assemblySteps: [
    { text: '分别闭合纵梁、驾驶室和货厢。驾驶室底面贴纵梁顶面的 CAB 区，货厢底面贴 BOX 区。卷帘货门朝后，驾驶室和货厢之间留 4 mm。',
      textEn: 'Build frame, cab and cargo box separately. Glue the cab floor over CAB and the cargo floor over BOX. Face the roll door to the rear and leave 4 mm between the cab and box.' },
    archWheelAssembly,
  ]
}

export const popTopCamper: PapercraftModelSchema = {
  version: '2.0',
  id: 'pop-top-camper',
  name: '升顶露营车',
  nameEn: 'Pop-top camper',
  category: 'vehicle',
  difficulty: 'medium',
  recommendedAge: '12+',
  estimatedTime: '55–80 分钟',
  description: '斜风挡、高顶帆布舱和带圆弧轮拱的独立底架。车顶固定升起。',
  descriptionEn: 'Sloping windscreen, fixed raised canvas roof and curved wheel arches with separately fitted tyres.',
  dimensions: { length: 124, width: 48, height: 71 },
  parts: [
    camperBody,
    camperRoof,
    underframe('camper-frame',11,16,[-40,41],56,8),
    ...insetWheels(16,-40,41)
  ],
  assemblySteps: [
    { text: '沿折线压折风挡和车顶边角，按接缝号闭合车壳。将底架上表面居中粘到车壳底面，前后各留 6 mm。',
      textEn: 'Score the windshield and roof corners, then close the camper shell by seam number. Centre the frame on the bottom, leaving 6 mm at each end.' },
    { text: '闭合升顶舱，将其整个底面粘到车顶 POP-TOP 区。短斜端朝车头，顶部保持固定升起。',
      textEn: 'Close the pop-top and glue its whole floor to the marked roof pad. Face the short sloped end forward. The roof stays fixed open.' },
    archWheelAssembly,
  ]
}

export const farmTractor: PapercraftModelSchema = {
  version: '2.0',
  id: 'farm-tractor',
  name: '农场拖拉机',
  nameEn: 'Farm tractor',
  category: 'vehicle',
  difficulty: 'medium',
  recommendedAge: '12+',
  estimatedTime: '65–90 分钟',
  description: '大后轮、小前轮、阶梯底盘、高顶驾驶室和独立立式排气管。',
  descriptionEn: 'Large rear tyres, small front tyres, stepped chassis, a tall cab and a separate upright exhaust.',
  dimensions: { length: 100, width: 54, height: 65 },
  parts: [
    profilePrism('tractor-chassis', '阶梯底盘 / Stepped chassis', 9, [[-50,22],[-9,22],[-9,14],[50,14],[50,28],[-50,28]],
      ['tractor_belly_r','tractor_frame','tractor_belly_f','tractor_frame','tractor_frame_top','tractor_frame']),
    tractorHood,
    profilePrism('tractor-cab', '高顶驾驶室 / Tractor cab', 15, [[-40,28],[-6,28],[-6,56],[-12,65],[-35,65],[-40,57]],
      ['tractor_cab_floor','tractor_cab_front','tractor_cab_windshield','tractor_cab_roof','tractor_cab_chamfer','tractor_cab_back']),
    decoratedBox('tractor-exhaust', '排气管 / Exhaust stack', [-3,3,44,59,10,18], 'tractor_exhaust', { top:'tractor_exhaust_top' }),
    ...fixedWheelPair('f',34,13,20,7,4,true),
    ...fixedWheelPair('r',-30,16,34,11,5,true)
  ],
  assemblySteps: [
    { text: '闭合阶梯底盘，较低的一段在前。发动机罩贴在底盘顶部 HOOD 区，高顶驾驶室贴 CAB 区。排气管底部粘到发动机罩顶的小方格。',
      textEn: 'Close the stepped chassis with its lower section forward. Glue the hood to HOOD and the tall cab to CAB on the top. Glue the exhaust to the small rectangle on the hood.' },
    wheelAssembly,
    { text: '小轮轴盒粘在较低的 F 平面，大轮轴盒粘在较高的 R 平面。先在桌面校正四轮落地，再等待胶干。',
      textEn: 'Glue the small-wheel axle to the low F plane and the large-wheel axle to the high R plane. Align all four treads on a flat table while the glue sets.' }
  ]
}
