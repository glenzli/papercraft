import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import type { Vertex } from '../transport/paperShapes'
import { boxPart, footprintSolid, mappedPanel } from '../transport/physicalParts'

export const ARCHED_GLASSHOUSE_ID = 'arched-glasshouse'
const floorY = 6.5
const halfLength = 42
const arch: CutPoint[] = [
  [-26,0],[-26,16],[-23,23],[-17,29],[-9,33],[0,34],[9,33],[17,29],[23,23],[26,16],[26,0],
]
const foundation: CutPoint[] = [[-31,-57],[31,-57],[37,-51],[37,51],[31,57],[-31,57],[-37,51],[-37,-51]]

function chamferedWindow(left: number, right: number, low: number, high: number, corner: number): CutPoint[] {
  return [[left+corner,low],[right-corner,low],[right,low+corner],[right,high-corner],
    [right-corner,high],[left+corner,high],[left,high-corner],[left,low+corner]]
}

function vaultedRoof(): SchemaPart {
  const facets = arch.slice(1).map(([nextX,nextY],i)=>{
    const [x,y] = arch[i]
    const length = Math.hypot(nextX-x,nextY-y)
    const point = ([z,s]: CutPoint): Vertex => [x+(nextX-x)*s/length,floorY+y+(nextY-y)*s/length,z]
    const ends: CutPoint[] = [[-halfLength,0],[halfLength,0],[halfLength,length],[-halfLength,length]]
    const onRidge = i===4 || i===5
    const windows = onRidge ? [] : [
      chamferedWindow(-37,-4,2.2,length-2.2,.75),
      chamferedWindow(4,37,2.2,length-2.2,.75),
    ]
    return cutPanel('facet-' + i,onRidge?'glasshouse-ridge':'glasshouse-frame',ends,windows,
      point,([z,s])=>[(z+halfLength)/(2*halfLength),s/length])
  })
  const feet = ([-1,1] as const).map(side=>mappedPanel('sill-foot-' + side,'glasshouse-glue',[
    [side*26,floorY,-halfLength],[side*26,floorY,halfLength],
    [side*23.2,floorY,halfLength],[side*23.2,floorY,-halfLength],
  ]))
  return { id:'glasshouse-vault', name:'B 拱顶与长窗 / Folded vault and windows', faces:[...facets,...feet] }
}

const doorNotch: CutPoint[] = [[6.7,0],[6.7,14],[4,18],[-4,18],[-6.7,14],[-6.7,0]]
const centralNotch: CutPoint[] = [[22,0],[22,14],[20,20],[15,26],[7,29],[0,30],
  [-7,29],[-15,26],[-20,20],[-22,14],[-22,0]]
const endWindows = [chamferedWindow(-21,-10,7.2,20,1.6),chamferedWindow(10,21,7.2,20,1.6)]

function portal(kind: 'front' | 'rear' | 'middle'): SchemaPart {
  const front = kind==='front'
  const middle = kind==='middle'
  const z = middle ? 0 : (front?1:-1)*(halfLength-.35)
  const direction = front ? -1 : 1
  const point = ([x,y]: CutPoint, depth=0): Vertex => [x,floorY+y,z+direction*depth]
  const form = front ? [...arch,...doorNotch] : middle ? [...arch,...centralNotch] : arch
  const openings = middle ? [] : front ? endWindows : [...endWindows,chamferedWindow(-6.7,6.7,9,23,2)]
  const footSegments = front ? [[-26,-6.7],[6.7,26]] : middle ? [[-26,-22],[22,26]] : [[-26,26]]
  const feet = footSegments.map(([left,right],index)=>mappedPanel('floor-foot-' + index,'glasshouse-glue',[
    point([right,0]),point([left,0]),point([left,0],3.2),point([right,0],3.2),
  ]))
  const roofFeet = [2,7].map(index=>{
    const [ax,ay] = arch[index]
    const [bx,by] = arch[index+1]
    const inset = (t: number): CutPoint => [ax+(bx-ax)*t,ay+(by-ay)*t]
    const a = inset(.12), b = inset(.88)
    return mappedPanel('roof-foot-' + index,'glasshouse-glue',[point(b),point(a),point(a,3.2),point(b,3.2)])
  })
  const name = front ? 'C1 入口山墙 / Entry gable'
    : middle ? 'C2 内拱撑 / Inner arch rib' : 'C3 后山墙 / Rear gable'
  return {
    id:'glasshouse-portal-' + kind, name,
    faces:[
      cutPanel('portal','glasshouse-portal',form,openings,p=>point(p),([x,y])=>[(x+26)/52,y/34],!front),
      ...feet,...roofFeet,
    ],
  }
}

const plinth = footprintSolid('glasshouse-base','A 温室地台 / Glasshouse platform',foundation,0,floorY,'glasshouse-base-edge')
const deck = plinth.faces.find(face=>face.id==='top')!
deck.slotName = 'glasshouse-floor'
deck.uvCoords = deck.vertices3D.map(([x,,z])=>[.5+x/74,.5-z/114])
const planterTop = floorY+6
const centers = [-16.5,16.5]

function planter(x: number, index: number): SchemaPart {
  const body = boxPart('glasshouse-bed-' + (index+1),`D${index+1} 苗床 / Raised bed`,
    x-4.6,x+4.6,floorY,planterTop,-27,27,'glasshouse-terracotta')
  body.faces.find(face=>face.id==='top')!.slotName = 'glasshouse-soil'
  return body
}

function seedlings(x: number, index: number): SchemaPart {
  const fronds: CutPoint[] = [[19,9.2],[11.3,12.2],[3.7,10.5],[-4,12.8],[-11.7,10.2],[-19.2,9.7]]
  const outline: CutPoint[] = [
    [-23,0],[23,0],[23,2.8],
    ...fronds.flatMap(([z,height]): CutPoint[] => [
      [z+3.3,2.8],[z+2.8,height*.60],[z+1.4,height*.88],[z-.25,height],
      [z-1.65,height*.82],[z-2.7,height*.53],[z-3.3,2.8],
    ]),
    [-23,2.8],
  ]
  const point = ([z,y]: CutPoint, inset=0): Vertex => [x+inset,planterTop+y,z]
  return {
    id:'glasshouse-greens-' + (index+1), name:`E${index+1} 苗叶剪影 / Seedling strip`,
    faces:[
      cutPanel('leaves','glasshouse-leaves',outline,[],p=>point(p),([z,y])=>[(z+23)/46,y/13],index===1),
      mappedPanel('bed-foot','glasshouse-soil',[point([23,0]),point([-23,0]),point([-23,0],3.6),point([23,0],3.6)]),
    ],
  }
}

const parts = [plinth,vaultedRoof(),portal('front'),portal('middle'),portal('rear'),
  ...centers.map(planter),...centers.map(seedlings)]
export const GLASSHOUSE_ART = {
  mounts:parts.flatMap(part=>part.faces
    .filter(face=>face.id.startsWith('floor-foot-') || face.id.startsWith('sill-foot-') ||
      (part.id.startsWith('glasshouse-bed-') && face.id==='bottom'))
    .map(face=>face.vertices3D.map(([x,,z])=>[x,z] as CutPoint))),
}

export const archedGlasshouse: PapercraftModelSchema = {
  version:'2.0', id:ARCHED_GLASSHOUSE_ID, name:'拱窗植物温室', nameEn:'Arched glasshouse',
  category:'building', difficulty:'hard', recommendedAge:'14+', estimatedTime:'75–110 分钟',
  description:'整张开窗纸折出连续拱顶，三道门架支撑跨间。透过窗格可以看到陶土苗床和两条苗叶剪影。',
  descriptionEn:'One perforated sheet folds into a barrel vault. Three arches support it above terracotta growing beds and two cut-paper rows of seedlings.',
  dimensions:paperDimensions(parts), parts,
  assemblySteps:[
    { text:'先闭合 A 地台。把 D1、D2 苗床贴在地台两侧的定位框里，剪好 E1、E2 叶片剪影，把底部胶脚贴在苗床中线上。',
      textEn:'Close platform A. Glue D1 and D2 into the bed guides and fold the feet of the seedling strips E1 and E2 onto the bed centrelines.' },
    { text:'B 拱顶先裁掉十六个内窗，保留窗间纸筋，再沿线逐格压折。最上面两格保留浅色脊顶，两端窄脚朝内。',
      textEn:'Cut the sixteen openings in B before trimming and scoring the outer sheet. Keep the bridges between windows and turn the two sill feet inward.' },
    { text:'裁好 C1 入口、C2 内拱撑和 C3 后山墙。先把底脚分别贴在地台的前线、中线和后线上，正面让开口朝前方铺路。',
      textEn:'Cut entry C1, inner rib C2 and rear gable C3. Glue their floor feet at the front, middle and rear guides, with the open doorway facing the path.' },
    { text:'从一侧开始把 B 的窗脚贴到地台两条长线。让弧面逐格靠拢三个门架，将短胶翼贴到相应屋面内侧，再粘另一侧窗脚。',
      textEn:'Glue one long sill of B to the platform first. Bring the facets over the three arches, fit their short flanges under the roof, and secure the second sill.' },
  ],
}
