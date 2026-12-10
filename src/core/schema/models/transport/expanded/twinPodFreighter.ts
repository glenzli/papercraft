import { ShapeUtils, Vector2 } from 'three'
import type { PapercraftModelSchema, SchemaFace, SchemaPart } from '../../../papercraftSchema'
import { circularRings, ringSolid } from '../../objects/solids'
import { chamferedRing, profilePrism, type Vertex } from '../paperShapes'
import { boxPart, mappedPanel } from '../physicalParts'

type Point = [number, number]
type Section = [z: number, halfWidth: number, floor: number, roof: number, bevel: number]
type Side = -1 | 1
const sides = [-1, 1] as const
const trussRear = -50
const trussFront = 48
const trussSide = 8
const trussBottom = 10
const trussTop = 29
const podCenter = 35
const podInner = 19

function shell(id: string, name: string, sections: Section[], front: string, rear: string, bands: string[], offset = 0): SchemaPart {
  return ringSolid(id, name, sections.map(([z,halfWidth,floor,roof,bevel]) =>
    chamferedRing({ z,halfWidth,floor,roof,lowerBevel:bevel,upperBevel:bevel })
      .map(([x,y,position]): Vertex => [x+offset,y,position])),
  { start: rear, end: front, bands },
  { start: '后端 / Rear cap', end: '前端 / Fore cap', bands: bands.map((_,i) => `围带 ${i+1} / Wrap ${i+1}`) })
}

function web(side: Side): SchemaFace {
  const polygon = (points: Point[]) => points.map(([z,y]) => new Vector2(z,y))
  const boundary = polygon([[trussRear,trussBottom],[trussFront,trussBottom],[trussFront,trussTop],[trussRear,trussTop]])
  const openings = [-44,-27,-10,7,24].flatMap(z => [
    polygon([[z,15],[z+6,15],[z,24]]),
    polygon([[z+10,15],[z+13,24],[z+4,24]]),
  ])
  const vertices = [...boundary,...openings.flat()]
  const indices = ShapeUtils.triangulateShape(boundary,openings).flat()
  const [a,b,c] = indices.slice(0,3).map(index => vertices[index])
  const incomingX = (b.y-a.y)*(c.x-a.x)-(b.x-a.x)*(c.y-a.y)
  if (incomingX*side<0) {
    for (let i=0;i<indices.length;i+=3) [indices[i+1],indices[i+2]]=[indices[i+2],indices[i+1]]
  }
  return {
    id: side === -1 ? 'port-web' : 'starboard-web', name: '镂空侧腹板 / Open truss web', slotName: 'freighter-web',
    vertices3D: vertices.map(({ x,y }) => [side*trussSide,y,x]), vertices2D: [],
    uvCoords: vertices.map(({ x,y }) => [(x-trussRear)/(trussFront-trussRear),(y-trussBottom)/(trussTop-trussBottom)]),
    indices,
  }
}
const deck = (y: number): Vertex[] => [
  [-trussSide,y,trussRear],[-trussSide,y,trussFront],[trussSide,y,trussFront],[trussSide,y,trussRear],
]
const truss: SchemaPart = {
  id: 'freighter-spine', name: '镂空通长桁架 / Open longitudinal truss', isAccessory: true,
  faces: [
    mappedPanel('top','freighter-spine-deck',deck(trussTop)),
    mappedPanel('bottom','freighter-spine-deck',deck(trussBottom).reverse()),
    web(-1),web(1),
    mappedPanel('front','freighter-steel',[[8,10,48],[8,29,48],[-8,29,48],[-8,10,48]]),
    mappedPanel('rear','freighter-steel',[[-8,10,-50],[-8,29,-50],[8,29,-50],[8,10,-50]]),
  ],
}

function sideBox(id: string, name: string, side: Side, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, slot: string) {
  return boxPart(id,name,side===-1 ? -x1 : x0,side===-1 ? -x0 : x1,y0,y1,z0,z1,slot)
}

// The channels open toward the nose. Each pod's two tongues rest on the lower
// ledges. The 7 mm vertical gap gives 1.5 mm clearance above the tongues.
function dockingRails(side: Side): SchemaPart[] {
  const key = side===-1 ? 'A' : 'B'
  const ledges = [[-37,-17],[12,32]].flatMap(([z0,z1],i) => [
    sideBox(`freighter-${key}-ledge-${i}`, `${key}${i+1} 下滑轨 / Lower rail`, side, 8,18.7,10,15,z0,z1,'freighter-saddle'),
    sideBox(`freighter-${key}-guide-${i}`, `${key}${i+1} 上导轨 / Upper rail`, side, 8,18.7,22,29,z0,z1,'freighter-saddle'),
  ])
  return [...ledges, sideBox(`freighter-${key}-stop`, `${key} 货位尾挡 / Aft slot stop`, side, 13,18.7,15,22,-37,-32,'freighter-steel')]
}

function cargo(side: Side): SchemaPart[] {
  const key = side===-1 ? 'A' : 'B'
  const cargoSlot = `freighter-pod-${key}`
  const box = shell(`freighter-cargo-${key}`, `${key} 号斜角货舱 / Cargo pod ${key}`,
    [[-44,11.5,6,23,5],[-34,16,0,29,5],[33,16,0,29,5],[44,10.5,6,23,5]],
    cargoSlot+'-bulkhead',cargoSlot+'-bulkhead',[cargoSlot+'-corner',cargoSlot+'-corner',cargoSlot+'-corner'],side*podCenter)
  for (const face of box.faces) {
    if (face.id === 'band-1-2' || face.id === 'band-1-6') {
      const outside = face.id==='band-1-2' ? side===1 : side===-1
      face.slotName = cargoSlot+(outside ? '-outer' : '-inner')
      face.uvCoords = face.vertices3D.map(([,y,z]) => [face.id==='band-1-2' ? (33-z)/67 : (z+34)/67,(y-5)/19])
    } else if (face.id === 'band-1-4') {
      face.slotName = cargoSlot+'-top'
      face.uvCoords = face.vertices3D.map(([x,,z]) => [(x-side*podCenter+11)/22,(z+34)/67])
    }
  }
  const tongues = [[-32,-21],[17,28]].map(([z0,z1],i) =>
    sideBox(`freighter-${key}-tongue-${i}`, `${key}${i+1} 货舱滑舌 / Cargo tongue`, side, 13.5,podInner,15,20.5,z0,z1,'freighter-saddle'))
  return [box,...tongues]
}

const bridge = shell('freighter-bridge','短楔状驾驶舱 / Tapered command cabin',
  [[48,12,10,29,5],[64,12.5,10,32,5],[78,11,13,30,5],[88,8.5,15,29,4.5]],
  'freighter-fore-visor','freighter-steel',['freighter-bridge-shell','freighter-bridge-shell','freighter-fore-visor'])
for (const face of bridge.faces) {
  if (['band-1-2','band-1-3','band-1-5','band-1-6'].includes(face.id)) face.slotName='freighter-bridge-visor'
}
const engineRoom = shell('freighter-engine-room','尾部动力机舱 / Aft engineering block',
  [[-73,28,5,30,6],[-60,25,5,35,6],[-50,13,10,30,5]],
  'freighter-steel','freighter-engine-plate',['freighter-engine-shell','freighter-engine-shell'])
for (const face of engineRoom.faces) if (face.id==='band-0-2' || face.id==='band-0-6') face.slotName='freighter-vent'

function nozzle(side: Side): SchemaPart {
  const key = side===-1 ? 'L' : 'R'
  const chamber = ringSolid(`freighter-thruster-${key}`, `${key} 内凹尾喷口 / Recessed exhaust`,
    circularRings('front',[side*14,17],[[-86,7.5],[-96,8.5],[-96,14],[-83,11],[-73,9]],8),
    {start:'freighter-exhaust-core',end:'freighter-engine-plate',
      bands:['freighter-exhaust-inner','freighter-exhaust-lip','freighter-nozzle','freighter-vent']},
    {start:'内喷口盖 / Recess cap',end:'安装盖 / Mounting cap',
      bands:['内壁 / Recess wall','外缘 / Rim','尾罩 / Flared bell','尾罩根部 / Bell neck']})
  return chamber
}

function skid(id: string, name: string, half: number, points: Point[]): SchemaPart {
  const part = profilePrism(id,name,half,points,points.map(()=>'freighter-keel'))
  for (const face of part.faces) face.slotName='freighter-keel'
  return part
}

const parts = [
  truss, bridge, engineRoom, ...sides.map(nozzle),
  skid('freighter-fore-keel','驾驶舱下方滑橇 / Forward landing skid',7,[[52,0],[61,0],[63,10],[50,10]]),
  skid('freighter-aft-keel','动力舱下方滑橇 / Aft landing skid',12,[[-70,0],[-58,0],[-55,5],[-72,5]]),
  ...sides.flatMap(side => [...dockingRails(side),...cargo(side)]),
]
const allVertices=parts.flatMap(part=>part.faces.flatMap(face=>face.vertices3D))
const span=(axis: number) => Math.max(...allVertices.map(point=>point[axis]))-Math.min(...allVertices.map(point=>point[axis]))

export const twinPodFreighter: PapercraftModelSchema = {
  version:'2.0', id:'twin-pod-deep-space-freighter', name:'双舱深空货船', nameEn:'Twin-pod deep-space freighter',
  category:'spacecraft', difficulty:'hard', recommendedAge:'14+', estimatedTime:'130–180 分钟',
  description:'镂空中轴连接短楔形驾驶舱和双尾喷口，橙色与蓝绿色货舱分别沿两侧轨道滑入，货舱可从前方抽出。',
  descriptionEn:'A skeletal spine joins a wedge bridge and twin recessed exhausts. Orange and teal pods fit the side rails and slide out toward the nose.',
  dimensions:{ length:span(2),width:span(0),height:span(1) },
  parts,
  assemblySteps:[
    { text:'先刻出桁架两侧标出的三角孔，再压折并围合。把浅色驾驶舱接到前端，尾部动力舱接到后端。两只滑橇各自贴到相应舱段下方。', textEn:'Cut the triangular openings in the two webs, then score and close the truss. Add the light wedge bridge at the forward end and the engine block aft. Fit the skids beneath those two shells.' },
    { text:'分别围合两个尾喷口的内壁、外缘与外罩。凹口朝后，窄端整面与动力舱尾面贴合。', textEn:'Close the inner walls, rims and fairings of both exhausts. Face the recesses aft and glue each narrow mounting cap flush to the engine plate.' },
    { text:'将 A、B 侧的上下滑轨粘到桁架相应侧，按同号配成两对。用尺核对上下滑轨之间的 7 毫米净空，最后把尾挡粘在后滑轨的后端。', textEn:'Match each lower rail to its numbered upper rail on the same side. Use a ruler to check the 7 mm open slot between them. Keep that channel clear and glue the stop at the aft end of the aft rails.' },
    { text:'分别折好橙色 A 舱与蓝绿 B 舱，将同号滑舌贴到货舱朝内的一面。待胶干后托住货舱，从驾驶舱一侧将滑舌对准导槽向后推至尾挡。取下时沿原路抽出。', textEn:'Close the orange A pod and teal B pod separately and glue their numbered tongues to the inboard faces. Once dry, support each pod by hand and slide its tongues aft into the rails until they meet the stop. Pull forward to remove.' },
  ],
}
