import type { PapercraftModelSchema } from '../../../papercraftSchema'
import { profilePrism } from '../paperShapes'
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
  text: '每只车轮先围合胎面，再粘外轮片，最后封上带字母的内轮片。轴盒封好后，将两端分别粘到同字母内轮片中心；胎面平边朝下。所有车轮为固定结构。',
  textEn: 'Close each tyre belt, fit the outer disc, then close with the lettered inner disc. Glue each end of the closed axle cage to the centre of its matching inner disc. Keep each flat tread face down. The wheels are fixed.'
}

export const boxTruck: PapercraftModelSchema = {
  version: '2.0',
  id: 'city-box-truck',
  name: '城市厢式货车',
  nameEn: 'City box truck',
  category: 'vehicle',
  difficulty: 'medium',
  recommendedAge: '12+',
  estimatedTime: '60–85 分钟',
  description: '直立驾驶室、画有卷帘货门的独立货厢，以及四只装在轴盒上的实体纸轮。',
  descriptionEn: 'Upright cab, separate cargo box with a printed roll-up door, and four paper wheels on axle cages.',
  dimensions: { length: 138, width: 50, height: 68 },
  parts: [
    decoratedBox('truck-frame', '纵梁 / Truck frame', [-13,13,14,22,-70,68], 'truck_frame',
      { top: 'truck_frame_top', bottom: 'truck_frame_bottom' }),
    profilePrism('truck-cab', '驾驶室 / Cab', 22, [[25,22],[68,22],[68,38],[61,53],[53,57],[25,57]],
      ['truck_cab_base','truck_front','truck_windshield','truck_visor','truck_cab_roof','truck_cab_back']),
    decoratedBox('truck-box', '卷帘货厢 / Roll-door cargo box', [-24,24,22,68,-70,21], 'truck_box',
      { top: 'truck_box_top', bottom: 'truck_box_base', 'wall-0': 'truck_box_doors', 'wall-1': 'truck_box_side', 'wall-3': 'truck_box_side' }),
    ...fixedWheelPair('f',48,17,20,8),
    ...fixedWheelPair('r',-44,17,20,8)
  ],
  assemblySteps: [
    { text: '分别闭合纵梁、驾驶室和货厢。驾驶室底面贴纵梁顶面的 CAB 区，货厢底面贴 BOX 区。卷帘货门朝后，驾驶室和货厢之间留 4 mm。',
      textEn: 'Build frame, cab and cargo box separately. Glue the cab floor over CAB and the cargo floor over BOX. Face the roll door to the rear and leave 4 mm between the cab and box.' },
    wheelAssembly,
    { text: '前轴、后轴分别粘在纵梁底面 F 和 R 横带上，再把四个轮胎平边放在桌面上校正。胶干后拿起。',
      textEn: 'Glue the front and rear axle cages onto F and R under the longitudinal frame. Align all four flat treads on a table before the glue sets.' }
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
  description: '斜风挡、高顶帆布舱和侧面露营窗，配独立底架与纸轮。车顶为固定升起状态。',
  descriptionEn: 'Sloping windshield, raised canvas sleeping roof, camping windows, and a separate wheeled chassis. The roof is fixed open.',
  dimensions: { length: 124, width: 48, height: 71 },
  parts: [
    profilePrism('camper-body', '折面车壳 / Faceted camper shell', 21,
      [[-62,22],[62,22],[62,33],[51,37],[35,54],[22,60],[-49,60],[-62,46]],
      ['camper_floor','camper_front','camper_hood','camper_windshield','camper_header',
        'camper_roof','camper_rear_window','camper_rear']),
    camperRoof,
    decoratedBox('camper-frame', '底架 / Camper frame', [-13,13,14,22,-58,58], 'camper_frame', { bottom: 'camper_frame_bottom' }),
    ...fixedWheelPair('f',41,17,20,7),
    ...fixedWheelPair('r',-40,17,20,7)
  ],
  assemblySteps: [
    { text: '沿折线压折风挡和车顶边角，按接缝号闭合车壳。将底架上表面居中粘到车壳底面，前后各留 4 mm。',
      textEn: 'Score the windshield and roof corners, then close the camper shell by seam number. Centre the frame on the bottom, leaving 4 mm at each end.' },
    { text: '闭合升顶舱，将其整个底面粘到车顶 POP-TOP 区。短斜端朝车头，顶部保持固定升起。',
      textEn: 'Close the pop-top and glue its whole floor to the marked roof pad. Face the short sloped end forward. The roof stays fixed open.' },
    wheelAssembly,
    { text: '将两只轴盒粘在底架底面 F、R 横带上，轮胎平边贴桌面对齐。',
      textEn: 'Glue the two axle cages to F and R under the frame and align their flat treads on a table.' }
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
    ...fixedWheelPair('f',34,13,20,7),
    ...fixedWheelPair('r',-30,16,34,11,5)
  ],
  assemblySteps: [
    { text: '闭合阶梯底盘，较低的一段在前。发动机罩贴在底盘顶部 HOOD 区，高顶驾驶室贴 CAB 区。排气管底部粘到发动机罩顶的小方格。',
      textEn: 'Close the stepped chassis with its lower section forward. Glue the hood to HOOD and the tall cab to CAB on the top. Glue the exhaust to the small rectangle on the hood.' },
    wheelAssembly,
    { text: '小轮轴盒粘在较低的 F 平面，大轮轴盒粘在较高的 R 平面。先在桌面校正四轮落地，再等待胶干。',
      textEn: 'Glue the small-wheel axle to the low F plane and the large-wheel axle to the high R plane. Align all four treads on a flat table while the glue sets.' }
  ]
}
