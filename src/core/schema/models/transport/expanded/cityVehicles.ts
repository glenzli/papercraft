import type { PapercraftModelSchema, SchemaPart } from '../../../papercraftSchema'
import { CITY_TRANSIT } from '../../buildings/cityTransit'
import { paperDimensions } from '../../objects/paperDecorParts'
import { foldedWheelRelief } from '../busWheelReliefs'
import { profilePrism } from '../paperShapes'

export const CITY_VEHICLE_MOUNTS = {
  train: { wheelCenters: [-34,34], wheelHalfWidth: CITY_TRANSIT.trackGauge/2, wheelHalfLength: 10, bodyHalfLength: 56, bodyHalfWidth: 9 },
  bus: { wheelCenters: [-16,16], wheelHalfWidth: 7.8, wheelHalfLength: 4.4, bodyHalfLength: 29, bodyHalfWidth: 8.0 },
}

type Vehicle = keyof typeof CITY_VEHICLE_MOUNTS
const step = (text: string, textEn: string) => ({ text, textEn })
const floorY = 6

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
      face.uvCoords = face.vertices3D.map(([x,y]) => [.5+x/(2*bodyHalfWidth),(y-min)/(max-min)])
    }
  }
  return part
}

function trainWheelUnits() {
  const {wheelCenters,wheelHalfWidth,wheelHalfLength} = CITY_VEHICLE_MOUNTS.train
  return wheelCenters.map((z,i) => {
    const l = wheelHalfLength
    const part = profilePrism(`district-train-wheel-${i+1}`,`W${i+1} 轮架 / Wheel unit`,wheelHalfWidth,
      [[z-l,0],[z+l,0],[z+l,floorY],[z-l,floorY]])
    for (const [n,face] of part.faces.entries()) face.slotName = `district-train-wheel-${n<2 ? 'side' : 'rim'}`
    return part
  })
}

function model(input: Omit<PapercraftModelSchema, 'version' | 'dimensions'>): PapercraftModelSchema {
  return {...input,version:'2.0',dimensions:paperDimensions(input.parts)}
}

const trainParts: SchemaPart[] = [
  shell('train','A 双端驾驶室车身 / Double-ended railcar',
    [[-56,6],[56,6],[56,15],[51,22],[-51,22],[-56,15]],
    ['district-train-floor','district-train-end','district-train-windshield','district-train-roof','district-train-windshield','district-train-end']),
  ...trainWheelUnits(),
]

export const districtRailcar = model({
  id: 'district-commuter-railcar', name: '站前双端通勤电车', nameEn: 'Junction commuter railcar', category: 'commuter',
  description: '站前街区的双端电车，长 112 毫米，斜风挡和两组独立轮架对准 9 毫米印刷轨距。',
  descriptionEn: 'A 112 mm double-ended car for the station district, with sloped glazing and separate bogies aligned to the printed 9 mm gauge.',
  difficulty: 'easy', recommendedAge: '10+', estimatedTime: '30–45 分钟', parts: trainParts,
  assemblySteps: [
    step('预压两端的斜风挡线，沿编号闭合 A 车身，保留车顶和门窗腰线的连续轮廓。',
      'Score both sloping windshield folds and close body A by matching the seam numbers. Keep the roof and window belt aligned.'),
    step('合起 W1、W2 轮架，使两片印有车轮的短侧朝外。平顶面分别贴车底的 W1、W2 框。',
      'Close W1 and W2, with the printed wheels facing outward. Fit their flat top faces to the matching pads under the car.'),
    step('按 100% 原尺寸打印。成品可摆到新城站或拼接高架的任一股轨道上，车体与站台边缘保留空隙。',
      'Print at 100%. Set the folded car on either track of the Junction station or modular viaduct, with clearance beside the platform.'),
  ],
})

export const districtShuttleBus = model({
  id: 'district-shuttle-minibus', name: '街区接驳小巴', nameEn: 'District shuttle minibus', category: 'bus',
  description: '站前街区的小巴。双段斜风挡下是圆弧车轮，四片折轮分别贴在车身侧面的轮位。',
  descriptionEn: 'A station district shuttle with a two-part windscreen and four rounded relief wheels mounted at the arches on the body sides.',
  difficulty: 'easy', recommendedAge: '10+', estimatedTime: '25–40 分钟',
  parts: [
    shell('bus','A 斜窗车身 / Sloped minibus shell',
      [[-29,4.8],[29,4.8],[29,13],[27,20],[23,23],[-25,23],[-29,19]],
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
