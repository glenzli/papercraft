import type { PapercraftModelSchema, SchemaPart } from '../../../papercraftSchema'
import { circularRings, ringSolid } from '../../objects/solids'
import { chamferedRing, type Vertex } from '../paperShapes'
import { mappedPanel } from '../physicalParts'

type Point = [number, number]
const directions = [-1, 1] as const
const footOutline: Point[] = [[-6,-5], [6,-5], [8,-3], [8,3], [6,5], [-6,5], [-8,3], [-8,-3]]
const body = ringSolid('rotor-scout-body', '斜切仪器舱 / Chamfered instrument body',
  [
    { z: -23, halfWidth: 16, floor: 20, roof: 35 },
    { z: -15, halfWidth: 21, floor: 18, roof: 38 },
    { z: 17, halfWidth: 21, floor: 18, roof: 38 },
    { z: 24, halfWidth: 16, floor: 20, roof: 35 },
  ].map(section => chamferedRing({ ...section, lowerBevel: 4, upperBevel: 4 })),
  { start: 'mars-scout-aft', end: 'mars-scout-camera-panel', bands: ['mars-scout-chamfer', 'mars-scout-metal', 'mars-scout-chamfer'] },
  { start: '后端盖 / Rear cap', end: '相机端盖 / Camera cap', bands: ['后肩围带 / Rear shoulder', '仪器舱围带 / Body wrap', '前肩围带 / Front shoulder'] }
)
body.faces.find(face => face.id === 'band-1-0')!.slotName = 'mars-scout-keel'
body.faces.find(face => face.id === 'band-1-4')!.slotName = 'mars-scout-deck'
for (const side of [2, 6]) {
  const face = body.faces.find(item => item.id === `band-1-${side}`)!
  face.slotName = 'mars-scout-side'
  face.uvCoords = face.vertices3D.map(([,y,z]) => [side === 2 ? (17-z)/32 : (z+15)/32,(y-22)/12])
}

function landingGear(sign: -1 | 1, end: -1 | 1): SchemaPart[] {
  const key = `${sign > 0 ? 'R' : 'L'}${end > 0 ? 'F' : 'A'}`
  const square = (x: number, y: number, z: number) => [[-3.3,-3.3],[-3.3,3.3],[3.3,3.3],[3.3,-3.3]]
    .map(([dx,dz]): Vertex => [x+dx,y,z+dz])
  const leg = ringSolid(`mars-scout-leg-${key}`, `${key} 斜撑 / Landing strut`,
    [square(sign*25, 0, end*24), square(sign*13, 18, end*11)],
    { start: 'mars-scout-leg-end', end: 'mars-scout-leg-end', bands: ['mars-scout-leg'] })
  const name = `${key} 着陆脚 / Landing foot`
  const pad: SchemaPart = {
    id: `mars-scout-pad-${key}`, name, isAccessory: true,
    faces: [mappedPanel('foot', 'mars-scout-pad',
      [...footOutline].reverse().map(([x,z]): Vertex => [x+sign*25,0,z+end*24]), name)],
  }
  return [leg, pad]
}

const lens = ringSolid('mars-scout-lens', '前置地形相机 / Terrain camera',
  circularRings('front', [0, 27.5], [[24, 7.4], [29, 8], [34, 7.1]], 6),
  { start: 'mars-scout-camera-back', end: 'mars-scout-lens', bands: ['mars-scout-lens-rim', 'mars-scout-lens-rim'] },
  { start: '相机安装面 / Camera mount', end: '镜口 / Optic', bands: ['镜筒 / Lens barrel', '镜口斜边 / Optic bevel'] }
)

const mastZ = -1
function bearing(id: string, name: string, levels: [number, number][]): SchemaPart {
  return ringSolid(`mars-scout-${id}`, name, circularRings('upright', [0,mastZ], levels, 6),
    { start: 'mars-scout-bearing-face', end: 'mars-scout-bearing-face',
      bands: levels.slice(1).map((_, index) => index === 0 ? 'mars-scout-bearing' : 'mars-scout-mast') })
}

// Both blades and the hub form one continuous sheet. Their swept tips follow each other.
const bladeOutline: Point[] = [
  [-73,-6], [-66,-6], [-13,-4], [-8,-7], [7,-7], [14,-4],
  [64,-3], [74,0], [70,5], [63,6], [13,4], [8,7], [-7,7], [-14,4],
  [-64,3], [-74,0],
]

function rotor(id: string, name: string, height: number, angle: number): SchemaPart {
  const cos = Math.cos(angle), sin = Math.sin(angle)
  const blade = [...bladeOutline].reverse()
  const face = mappedPanel('blade', 'mars-scout-blade', blade.map(([x,z]): Vertex =>
    [x*cos-z*sin,height,mastZ+x*sin+z*cos]), name)
  face.uvCoords = blade.map(([x,z]) => [(x+74)/148,(z+7)/14])
  return { id, name, isAccessory: true, faces: [face] }
}

const solarOutline: Point[] = [[-18,-12], [-22,-8], [-22,8], [-18,12], [18,12], [22,8], [22,-8], [18,-12]]
const solarPanel = mappedPanel('cells', 'mars-scout-solar',
  solarOutline.map(([x,z]): Vertex => [x,76,z+mastZ]), '光伏电池面 / Solar cells')
solarPanel.uvCoords = solarOutline.map(([x,z]) => [(x+22)/44,(z+12)/24])

const parts: SchemaPart[] = [
  body,
  ...directions.flatMap(sign => directions.flatMap(end => landingGear(sign,end))),
  lens,
  bearing('drive', '主电机与下轴 / Main drive and lower shaft', [[38,8],[45,8],[53,5.5]]),
  rotor('mars-scout-rotor-lower', '下层双叶旋翼 / Lower two-blade rotor', 53, .19),
  bearing('spacer', '旋翼间隔轴 / Rotor spacer', [[53,5.5],[59,5.5],[66,5.1]]),
  rotor('mars-scout-rotor-upper', '上层双叶旋翼 / Upper two-blade rotor', 66, .19 + Math.PI/2),
  bearing('solar-neck', '光伏板撑座 / Solar panel pedestal', [[66,5.1],[71,5.1],[76,5.5]]),
  { id: 'mars-scout-solar', name: '顶部光伏板 / Top solar panel', isAccessory: true, faces: [solarPanel] },
]
const allVertices = parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
const span = (axis: number) => Math.max(...allVertices.map(point => point[axis])) - Math.min(...allVertices.map(point => point[axis]))

export const marsRotorScout: PapercraftModelSchema = {
  version: '2.0',
  id: 'mars-rotor-scout',
  name: '火星旋翼探测器',
  nameEn: 'Mars rotor scout',
  category: 'spacecraft',
  difficulty: 'medium',
  recommendedAge: '12+',
  estimatedTime: '70–100 分钟',
  description: '交错的上下双旋翼下方，是斜切铜金仪器舱、前置地形相机和四条外张着陆腿，顶上覆蓝色光伏板。',
  descriptionEn: 'Staggered coaxial blades, a champagne-metal instrument body, four splayed landing struts, a terrain camera and a top solar panel.',
  dimensions: { length: span(2), width: span(0), height: span(1) },
  parts,
  assemblySteps: [
    { text: '把仪器舱三段围带依同号接缝围合，再粘前后端盖。圆形相机镜口朝前，镜筒底面贴前端盖上的虚线圈。', textEn: 'Join the three body wraps by seam number, fit both end caps, and glue the camera barrel over its front circle with the optic facing forward.' },
    { text: '四条方管向下外张。先把腿和着陆脚依编号粘成四组，再把腿的上端沿底面四角定位框粘牢。胶未干前在水平桌面校正四脚。', textEn: 'Close the four splayed tubes and align each lower end with its landing foot. Glue their upper ends to the guides on the underside, and level all four feet on a flat table before the glue sets.' },
    { text: '下轴、下旋翼、间隔轴、上旋翼、撑座由下到上叠贴。两张旋翼的圆心对准轴端，叶片互相垂直。可用余卡贴在叶片背面补强。', textEn: 'Stack the lower drive, lower blades, spacer, upper blades and pedestal in order. Centre the two blade hubs on the shaft and cross the blades at 90°. Back them with matching offcuts if desired.' },
    { text: '把光伏板的背面居中粘在撑座上，电池格朝上。拿取时抓住机身，避开长旋翼。', textEn: 'Centre the panel on its pedestal, with the cells up. Lift the finished scout by its body.' },
  ]
}
