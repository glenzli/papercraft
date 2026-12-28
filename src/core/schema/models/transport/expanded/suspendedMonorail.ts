import type { PapercraftModelSchema, SchemaPart } from '../../../papercraftSchema'
import { finishedBox } from '../../buildings/cityTransit'
import { paperDimensions } from '../../objects/paperDecorParts'
import { chamferedRing, loftFaces, type Vertex } from '../paperShapes'
import { mappedPanel } from '../physicalParts'
import { foldedStrip } from './paperTrack'

export const SUSPENDED_MONORAIL = {
  id: 'lanwan-suspended-monorail',
  carLength: 124,
  halfBodyWidth: 14,
  bevel: 4.5,
  floor: 43,
  roof: 72,
  beamId: 'lanwan-beam',
  beamWallSlot: 'lanwan-beam-wall',
  beamLength: 184,
  beamHalfWidth: 9,
  beamBottom: 82,
  beamTop: 96,
  slotHalfWidth: 2.9,
  neckHalfWidth: 1.4,
  shoeHalfWidth: 6.5,
  shoeLength: 17,
  hangerCenters: [-30, 30],
  collarCenters: [-47, 47],
  collarLength: 14,
  collarLap: .2,
  pierCenters: [-63, 63],
  pierX: -31,
} as const

const design = SUSPENDED_MONORAIL
const bands = ['floor','skirt','side','shoulder','roof','shoulder','side','skirt']

function cabin(): SchemaPart {
  const halfLength = design.carLength / 2
  const rings = [-halfLength,-48,48,halfLength].map((z, index) => {
    const end = index === 0 || index === 3
    return chamferedRing({ z, halfWidth:end ? 10.9 : design.halfBodyWidth,
      floor:design.floor+(end ? 2.6 : 0),roof:design.roof-(end ? 8.3 : 0),lowerBevel:design.bevel,upperBevel:design.bevel })
  })
  const faces = loftFaces(rings,(vertices, side, band) => {
    const type = bands[side]
    const slot = type==='roof' && band!==1 ? 'windshield' : type
    const face = mappedPanel(`body-${band}-${side}`,`lanwan-${slot}`,vertices)
    if (type==='side') {
      const sign = side === 2 ? -1 : 1
      face.uvCoords = vertices.map(([,y,z])=>[.5+sign*z/design.carLength,(y-design.floor)/(design.roof-design.floor)])
    } else if (type==='roof' && band===1) {
      const roofWidth = 2*(design.halfBodyWidth-design.bevel)
      face.uvCoords = vertices.map(([x,,z])=>[.5+x/roofWidth,.5-z/96])
    }
    return face
  })
  const cap = (end: -1 | 1, points: Vertex[]) => {
    const face = mappedPanel(`end-${end}`,'lanwan-end',end<0 ? [...points].reverse() : points)
    face.uvCoords = face.vertices3D.map(([x,y])=>[.5+end*x/21.8,(y-45.6)/18.1])
    return face
  }
  const bodyBand = (band:number) => bands.map((_,side)=>({faceId:`body-${band}-${side}`}))
  return {id:'lanwan-cabin',name:'A 双端悬挂车厢 / Suspended railcar',
    faces:[...faces,cap(-1,rings[0]),cap(1,rings[3])],
    unfoldRegions:[
      {id:'center',name:'A1 车厢围带 / Cabin wrap',faces:bodyBand(1)},
      {id:'rear',name:'A2 端头 / Rear cab',faces:[...bodyBand(0),{faceId:'end--1'}]},
      {id:'front',name:'A3 端头 / Front cab',faces:[...bodyBand(2),{faceId:'end-1'}]},
    ],
  }
}

function hanger(center: number, index: number): SchemaPart {
  const {roof, beamBottom: seat, neckHalfWidth: neck, shoeHalfWidth: shoe, shoeLength} = design
  const lip = seat + 2.5
  return foldedStrip(`lanwan-hanger-${index+1}`,`H${index+1} 折叠吊架 / Folded sliding hanger`,
    center-shoeLength/2,center+shoeLength/2,[
      [-shoe,lip],[-shoe,seat],[-neck,seat],[-neck,roof],
      [neck,roof],[neck,seat],[shoe,seat],[shoe,lip],
    ],['lanwan-shoe','lanwan-shoe','lanwan-hanger','lanwan-hanger-pad','lanwan-hanger','lanwan-shoe','lanwan-shoe'])
}

export function lanwanSlottedBeam(id: string = design.beamId) {
  return foldedStrip(id,'B 底部开口箱梁 / Slotted overhead beam',
  -design.beamLength/2,design.beamLength/2,[
    [-design.slotHalfWidth,design.beamBottom],[-design.beamHalfWidth,design.beamBottom],
    [-design.beamHalfWidth,design.beamTop],[design.beamHalfWidth,design.beamTop],
    [design.beamHalfWidth,design.beamBottom],[design.slotHalfWidth,design.beamBottom],
  ],['lanwan-beam-ledge',design.beamWallSlot,'lanwan-beam-roof',design.beamWallSlot,'lanwan-beam-ledge'])
}

export function lanwanBeamCollar(center: number, index: number, prefix = 'lanwan'): SchemaPart {
  const x = design.beamHalfWidth + design.collarLap
  const foot = design.beamBottom + 1.2
  return foldedStrip(`${prefix}-collar-${index+1}`,`F${index+1} 定宽箍 / Beam collar`,
    center-design.collarLength/2,center+design.collarLength/2,[
      [-x,foot],[-x,design.beamTop],[x,design.beamTop],[x,foot],
    ],['lanwan-collar-side','lanwan-collar-cap','lanwan-collar-side'])
}

export function lanwanPylon(center: number, index: number, prefix = 'lanwan'): SchemaPart[] {
  const n = index + 1
  const {pierX:x,beamTop:y} = design
  const accessories = [
    finishedBox(`${prefix}-foot-${n}`,`C${n} 宽底台 / Wide foundation`,
      [x-13,x+51,0,4,center-13,center+13],{walls:'lanwan-foot-edge',top:'lanwan-foot-top',bottom:'lanwan-neutral'}),
    finishedBox(`${prefix}-pillar-${n}`,`D${n} 箱形立柱 / Box pylon`,
      [x-6,x+6,4,y,center-7,center+7],{walls:'lanwan-pylon',top:'lanwan-neutral',bottom:'lanwan-neutral'}),
    finishedBox(`${prefix}-arm-${n}`,`E${n} 悬臂横梁 / Cantilever`,
      [x-8,11,y,y+10,center-7,center+7],{walls:'lanwan-arm',top:'lanwan-neutral',bottom:'lanwan-neutral'}),
  ]
  return accessories.map(part=>({...part,isAccessory:true}))
}

const parts = [cabin(), ...design.hangerCenters.map(hanger), lanwanSlottedBeam(),
  ...design.collarCenters.map((center,index)=>lanwanBeamCollar(center,index)),
  ...design.pierCenters.flatMap((center,index)=>lanwanPylon(center,index))]

export const suspendedMonorail: PapercraftModelSchema = {
  version:'2.0',id:design.id,name:'岚湾悬挂单轨',nameEn:'Lanwan suspended monorail',
  category:'commuter',difficulty:'hard',recommendedAge:'14+',estimatedTime:'90–120 分钟',
  dimensions:paperDimensions(parts),parts,
  description:'双端车厢悬在开缝箱梁下方。两个纸吊架从梁端滑入，托翼落在箱梁内侧，两座悬臂桥墩把车厢悬空。',
  descriptionEn:'A double-ended car hangs beneath a slotted box beam. Two paper hangers enter at the end, their shoes rest on internal ledges, and twin cantilever pylons hold the car above the ground.',
  assemblySteps:[
    {text:'按 100% 原尺寸打印。先合拢 A1 车厢围带，再折 A2、A3 两个端头，按编号接到 A1 两端。车顶两个 H 定位框朝上。',
      textEn:'Print at 100%. Close cabin wrap A1, then fold end cabs A2 and A3 and match their numbered seams to A1. Keep both roof H marks facing up.'},
    {text:'把 H1、H2 折成窄颈和两侧托翼。最外两边向上折作加强边；中间窄贴脚贴进车顶对应框。胶只涂车顶这一面。',
      textEn:'Fold H1 and H2 into a narrow neck and two shoes. Turn up the outer stiffeners and glue only the narrow bridge to its marked position on the roof.'},
    {text:'B 的两侧直壁向下折，两条下缘向内折平，留出 5.8 毫米宽的通槽。F1、F2 折成倒 U 形，从外面套在梁顶标线处，贴牢顶面和两侧，让梁壁保持平行。',
      textEn:'Fold the beam walls down and turn both lower ledges in to leave a 5.8 mm slot. Fold F1 and F2 into upside-down U collars, then glue them around the outside at the marked spots to keep the walls parallel.'},
    {text:'把 D1、D2 和 E1、E2 折成方盒，立柱粘在 C1、C2 的定位框上。',
      textEn:'Close D1, D2, E1 and E2 into boxes and fix the pylons to their marked positions on C1 and C2.'},
    {text:'把 E1、E2 放在立柱顶面，让两根悬臂伸向中间。B 梁顶的两处定位框粘在悬臂底下，通槽朝下。把底台摆平，让两根立柱保持平行，等胶干透。',
      textEn:'Set E1 and E2 on the pylons with both arms reaching inward. Glue the marked roof of B under the arms with the slot down. Keep both foundations flat and the pylons parallel until the glue dries.'},
    {text:'一手按住底台，把两只吊架的托翼从 B 的开放端依次送入。窄颈穿过梁底通槽，托翼留在梁内。车可沿原路取下。',
      textEn:'Hold the foundation and feed the two hangers into the open beam end one at a time. The necks pass through the slot and the shoes stay inside. Withdraw the car through the same end.'},
  ],
}
