import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import { ringSolid } from '../objects/solids'
import type { Vertex } from '../transport/paperShapes'
import { boxPart, footprintSolid, mappedPanel } from '../transport/physicalParts'

export const SETBACK_SKYSCRAPER_ID = 'setback-skyscraper'

type Plan = { center: CutPoint; halfWidth: number; halfDepth: number; bevel: number }
const plaza: Plan = { center:[0,0], halfWidth:43, halfDepth:35, bevel:7 }
const podium: Plan = { center:[-2,-1], halfWidth:29, halfDepth:22, bevel:5 }
const main: Plan = { center:[-2,-1], halfWidth:20.5, halfDepth:15.8, bevel:4.5 }
const upper: Plan = { center:[-.8,-1], halfWidth:14.3, halfDepth:11.7, bevel:4.3 }
const [crownX,crownZ] = upper.center
const crownFoot: CutPoint[] = [[-11,9],[11,9],[11,-9],[-11,-9]].map(([x,z])=>[x+crownX,z+crownZ])
const crownBase: number = 150
const crownTop = 177
const streetTop = 6.8
const lobbyTop = 29.5
const mainTop = 111

function outline({ center:[x,z], halfWidth:w, halfDepth:d, bevel:c }: Plan): CutPoint[] {
  return [[x-w+c,z+d],[x+w-c,z+d],[x+w,z+d-c],[x+w,z-d+c],
    [x+w-c,z-d],[x-w+c,z-d],[x-w,z-d+c],[x-w,z+d-c]]
}

function deckUV([x,z]: CutPoint, plan: Plan): CutPoint {
  return [.5+(x-plan.center[0])/(2*plan.halfWidth),.5-(z-plan.center[1])/(2*plan.halfDepth)]
}

function step(id: string, name: string, plan: Plan, bottom: number, top: number, separateCaps = true): SchemaPart {
  const shell = footprintSolid('skyscraper-' + id,name,outline(plan),bottom,top,'skyline-under')
  for (const face of shell.faces) {
    if (face.id === 'top') {
      face.slotName = 'skyline-deck-' + id
      face.uvCoords = face.vertices3D.map(([x,,z])=>deckUV([x,z],plan))
    } else if (face.id.startsWith('wall-')) {
      const [a,b] = face.vertices3D
      const diagonal = a[0]!==b[0] && a[2]!==b[2]
      face.slotName = id==='plaza' ? 'skyline-foundation'
        : id==='lobby' && a[2]===plan.center[1]+plan.halfDepth && b[2]===a[2] ? 'skyline-door'
        : diagonal ? 'skyline-flute' : 'skyline-wall-' + id
      face.uvCoords = [[0,0],[1,0],[1,1],[0,1]]
    }
  }
  if (separateCaps) shell.unfoldRegions = [
    { id:'walls', name:name + ' 围带 / Wrap', faces:shell.faces.filter(face=>face.id.startsWith('wall-')).map(face=>({faceId:face.id})) },
    { id:'bottom', name:name + ' 底盖 / Floor', faces:[{faceId:'bottom'}] },
    { id:'top', name:name + ' 顶盖 / Terrace', faces:[{faceId:'top'}] },
  ]
  return shell
}

function crown(): SchemaPart {
  const height = crownTop-crownBase
  const faces = crownFoot.flatMap(([x0,z0],i) => {
    const next = (i+1)%crownFoot.length
    const [x1,z1] = crownFoot[next]
    const width = Math.hypot(x1-x0,z1-z0)
    const point = ([u,y]: CutPoint): Vertex => [x0+(x1-x0)*u/width,crownBase+y,z0+(z1-z0)*u/width]
    const holes = [.17,.56].map(start => {
      const left = start*width
      const right = left+.26*width
      return [[left,4.2],[right,4.2],[right,18.5],[right-1.3,22.3],[left+1.3,22.3],[left,18.5]] as CutPoint[]
    })
    const wall = cutPanel('arcade-' + i,'skyline-crown',[[0,0],[width,0],[width,height],[0,height]],holes,
      p=>point(p),([x,y])=>[x/width,y/height])
    const low = 3.4
    const high = width-3.4
    const dx = x0===x1 ? Math.sign(crownX-x0)*3.2 : 0
    const dz = z0===z1 ? Math.sign(crownZ-z0)*3.2 : 0
    const flanges = [0,height].map((y,side) => {
      const a = point([low,y]), b = point([high,y])
      const inset = ([x,h,z]: Vertex): Vertex => [x+dx,h,z+dz]
      return mappedPanel('crown-mount-' + i + '-' + side,'skyline-under',[a,b,inset(b),inset(a)])
    })
    return [wall,...flanges]
  })
  return { id:'skyscraper-crown', name:'E 八窗楼冠 / Eight-window crown', faces }
}

function roofRing(y: number, width: number, depth: number): Vertex[] {
  return [[-width,depth],[width,depth],[width,-depth],[-width,-depth]].map(([x,z])=>[crownX+x,y,crownZ+z])
}

const crownRoof = ringSolid('skyscraper-roof','G 收坡金顶 / Bevelled crest',[
  roofRing(crownTop,13,11),roofRing(187,8.5,6.5),
],{ start:'skyline-under', end:'skyline-roof', bands:['skyline-roof'] })

const parts = [
  step('plaza','A 街角广场 / Corner plaza',plaza,0,streetTop,false),
  step('lobby','B 门厅裙房 / Lobby podium',podium,streetTop,lobbyTop),
  step('main','C 主塔 / Main shaft',main,lobbyTop,mainTop),
  step('upper','D 上塔 / Upper shaft',upper,mainTop,crownBase),
  crown(),
  boxPart('skyscraper-lantern','F 内灯室 / Inner lantern',crownX-4,crownX+4,crownBase,crownTop,crownZ-3.4,crownZ+3.4,'skyline-lantern'),
  crownRoof,
]

function guide(points: CutPoint[], plan: Plan): CutPoint[] {
  return points.map(point=>{
    const [u,v] = deckUV(point,plan)
    return [u,1-v]
  })
}

export const SKYLINE_ART = {
  plaza:guide(outline(podium),plaza),
  lobby:guide(outline(main),podium),
  main:guide(outline(upper),main),
  upper:guide(crownFoot,upper),
}

export const setbackSkyscraper: PapercraftModelSchema = {
  version:'2.0', id:SETBACK_SKYSCRAPER_ID, name:'退台摩天楼', nameEn:'Setback skyscraper',
  category:'building', difficulty:'hard', recommendedAge:'12+', estimatedTime:'65–90 分钟',
  description:'三层退台把靛蓝窗带收向香槟金楼冠，八扇镂空冠窗内隐约露出琥珀色灯室。',
  descriptionEn:'Three setbacks rise through indigo glazing to a champagne crown. Eight cutout windows reveal an amber lantern inside.',
  dimensions:paperDimensions(parts), parts,
  assemblySteps:[
    { text:'合拢 A 街角广场，保持底面平整。B 裙房、C 主塔、D 上塔分别沿八角压折围合，按接缝编号装好各自底盖和顶盖。',
      textEn:'Close plaza A and keep it flat. Score the eight corners of B, C and D. Close each sleeve and fit its numbered floor and terrace caps.' },
    { text:'B 门厅朝人行横道贴进广场定位框。沿上一层的虚线框依次贴 C、D，让三圈露台都露在外面。',
      textEn:'Face lobby B toward the crossing and glue it into the plaza guide. Stack C and D in the dashed outlines, leaving all three terraces visible.' },
    { text:'先裁出 E 楼冠的八扇窗。四面合拢后把下胶脚贴在 D 顶部虚线框内。把折好的 F 灯室居中贴在冠架里面。',
      textEn:'Cut all eight crown windows before closing E. Glue the lower feet inside the dashed outline on D. Fold lantern F and centre it inside the crown.' },
    { text:'围合 G 收坡金顶，居中贴到 E 的上胶脚与 F 顶面。待各层胶合干透再扶起整塔。',
      textEn:'Close crest G and glue it over the upper crown feet and lantern top. Let the joints set before standing the tower upright.' },
  ],
}
