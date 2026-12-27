import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import type { Vertex } from '../transport/paperShapes'
import { footprintSolid, mappedPanel } from '../transport/physicalParts'

export const TWIN_CANOPY_ARENA_ID = 'twin-canopy-arena'
const deckTop = 6
const halfWidth = 52
const halfLength = 66
const outline: CutPoint[] = [
  [-halfWidth,-55],[-41,-halfLength],[41,-halfLength],[halfWidth,-55],
  [halfWidth,55],[41,halfLength],[-41,halfLength],[-halfWidth,55],
]

type StandPlan = {
  code: string
  position: 'side' | 'end'
  sign: -1 | 1
  halfSpan: number
  front: number
  rows: number
  tread: number
  rise: number
}

const sideStands: StandPlan[] = ([-1, 1] as const).map((sign,index) => ({
  code:'B' + (index+1), position:'side', sign, halfSpan:42, front:24, rows:4, tread:6, rise:2.2,
}))
const endStands: StandPlan[] = ([-1, 1] as const).map((sign,index) => ({
  code:'C' + (index+1), position:'end', sign, halfSpan:20, front:44, rows:3, tread:6, rise:2.1,
}))
const stands = [...sideStands,...endStands]
const backOf = (plan: StandPlan) => plan.front + plan.rows*plan.tread
const topOf = (plan: StandPlan) => deckTop + (plan.rows+1)*plan.rise

function standPoint(plan: StandPlan, across: number, y: number, along: number): Vertex {
  const { sign } = plan
  return plan.position === 'side' ? [sign*across,y,sign*along] : [-sign*along,y,sign*across]
}

function standProfile(plan: StandPlan): CutPoint[] {
  const { front, rows, tread, rise } = plan
  const profile: CutPoint[] = [[front,deckTop],[backOf(plan),deckTop]]
  for (let row=rows-1;row>=0;row--) {
    const low = front+row*tread
    const height = deckTop+(row+2)*rise
    profile.push([low+tread,height],[low,height])
  }
  return profile
}

function stand(plan: StandPlan): SchemaPart {
  const { code, halfSpan, position, rows } = plan
  const profile = standProfile(plan)
  const slots = ['arena-under','arena-concourse-' + code]
  for (let row=rows;row>=1;row--) {
    const topWalk = position==='side' && row===rows
    slots.push(topWalk ? 'arena-upper-walk' : `arena-seat-${position}-${row}`,'arena-riser')
  }
  const near = profile.map(([x,y])=>standPoint(plan,x,y,halfSpan))
  const far = profile.map(([x,y])=>standPoint(plan,x,y,-halfSpan))
  const belt = profile.map((_,index) => {
    const next = (index+1)%profile.length
    const section = mappedPanel('band-' + index,slots[index],[near[index],far[index],far[next],near[next]])
    section.uvCoords = [[0,0],[1,0],[1,1],[0,1]]
    return section
  })
  belt[0].cutEdges = [[2,3]]
  return {
    id:'arena-stand-' + code, name:code + ' 风琴折看台 / Accordion stand', faces:belt,
  }
}

function cheek(plan: StandPlan, end: -1 | 1): SchemaPart {
  const profile = standProfile(plan)
  const suffix = end<0 ? 'a' : 'b'
  const along = end*(plan.halfSpan-.35)
  const point = ([x,y]: CutPoint, inset=0) => standPoint(plan,x,y,along-end*inset)
  const side = mappedPanel('stepped-edge','arena-cheek',profile.map(p=>point(p)))
  // The rear bottom corner sees every step. A fan from it avoids collinear ears.
  const perimeter = [...profile.keys()].slice(2).concat(0)
  side.indices = perimeter.slice(1).flatMap((next,index) =>
    end>0 ? [1,perimeter[index],next] : [1,next,perimeter[index]])
  return {
    id:`arena-cheek-${plan.code}-${suffix}`, name:`${plan.code}${suffix} 端板 / End cheek`,
    faces:[side,mappedPanel('base-foot','arena-under',[
      point(profile[1]),point(profile[0]),point(profile[0],4.5),point(profile[1],4.5),
    ])],
  }
}

const base = footprintSolid('arena-platform','A 球场与底座 / Court platform',outline,0,deckTop,'arena-base-edge')
const floor = base.faces.find(face=>face.id==='top')!
floor.slotName = 'arena-court'
floor.uvCoords = floor.vertices3D.map(([x,,z])=>[.5+x/(2*halfWidth),.5-z/(2*halfLength)])

function canopy(plan: StandPlan, index: number): SchemaPart {
  const height = topOf(plan)
  const back = backOf(plan)
  const profile: CutPoint[] = [
    [back-1.8,0],[back,0],[back,12],[42,17],[34,15],[27,10.5],
  ]
  const slots = ['arena-under','arena-canopy-wall','arena-canopy-fascia','arena-canopy-top','arena-canopy-inner']
  const faces = profile.slice(1).map(([b,by],i) => {
    const [a,ay] = profile[i]
    const face = mappedPanel('roof-' + i,slots[i],[
      standPoint(plan,a,height+ay,plan.halfSpan),standPoint(plan,a,height+ay,-plan.halfSpan),
      standPoint(plan,b,height+by,-plan.halfSpan),standPoint(plan,b,height+by,plan.halfSpan),
    ])
    face.uvCoords = [[0,0],[1,0],[1,1],[0,1]]
    return face
  })
  return { id:'arena-canopy-' + (index+1), name:`D${index+1} 折翼顶棚 / Folded canopy`, faces }
}

const ribOutline: CutPoint[] = [[43.2,0],[46,0],[46,7.8],[42,17],[34,15],[29.5,12.1],[36,10.3],[40.5,6.8]]
const ribOpening: CutPoint[] = [[36.3,12.2],[40.8,13.9],[42.8,11.8],[43,8.2],[39.4,10.3]]
const ribStation = 33
const flangeDepth = 3.8

function rib(plan: StandPlan, index: number, end: -1 | 1): SchemaPart {
  const along = end*ribStation
  const name = `E${index+1}${end<0?'a':'b'}`
  const point = ([x,y]: CutPoint, inset=0) => standPoint(plan,x,topOf(plan)+y,along-end*inset)
  const flange = (id: string, a: CutPoint, b: CutPoint) => mappedPanel(id,'arena-under',[
    point(b),point(a),point(a,flangeDepth),point(b,flangeDepth),
  ])
  return {
    id:'arena-rib-' + name, name:name + ' 镂空撑肋 / Cutout rib',
    faces:[
      cutPanel('web','arena-rib',ribOutline,[ribOpening],p=>point(p),([x,y])=>[(x-29.5)/16.5,y/17],end>0),
      flange('seat-foot',ribOutline[0],ribOutline[1]),
      flange('roof-foot',ribOutline[3],ribOutline[4]),
    ],
  }
}

const parts = [
  base,
  ...stands.flatMap(plan=>[stand(plan),cheek(plan,-1),cheek(plan,1)]),
  ...sideStands.map(canopy),
  ...sideStands.flatMap((plan,index) => ([-1,1] as const).map(end=>rib(plan,index,end))),
]

const upperWalk = sideStands[0]
const walkFront = backOf(upperWalk)-upperWalk.tread
const nearRibU = (upperWalk.halfSpan-ribStation)/(2*upperWalk.halfSpan)
const ribWidthU = flangeDepth/(2*upperWalk.halfSpan)

export const ARENA_ART = {
  halfWidth, halfLength,
  ribFeet: [nearRibU,1-nearRibU-ribWidthU].map(u => [
    u,(ribOutline[0][0]-walkFront)/upperWalk.tread,ribWidthU,(ribOutline[1][0]-ribOutline[0][0])/upperWalk.tread,
  ] as [number,number,number,number]),
  mounts: stands.map(plan=>({
    code:plan.code,
    corners:[
      [plan.front,-plan.halfSpan],[backOf(plan),-plan.halfSpan],
      [backOf(plan),plan.halfSpan],[plan.front,plan.halfSpan],
    ].map(([x,along])=>{
      const [width,,length] = standPoint(plan,x,deckTop,along)
      return [width,length] as CutPoint
    }),
  })),
}

export const twinCanopyArena: PapercraftModelSchema = {
  version:'2.0', id:TWIN_CANOPY_ARENA_ID, name:'双翼体育馆', nameEn:'Twin-canopy arena',
  category:'building', difficulty:'hard', recommendedAge:'14+', estimatedTime:'85–115 分钟',
  description:'四段风琴折看台围住木色球场，两片折翼顶棚由四根镂空纸肋撑起。',
  descriptionEn:'Four accordion-fold stands surround a maple court. Four cutout paper ribs support the two folded canopies.',
  dimensions:paperDimensions(parts), parts,
  assemblySteps:[
    { text:'先合上 A 球场底座，让球场面保持平整。按定位框分清长边 B1、B2 和两端 C1、C2。',
      textEn:'Close court platform A and keep the playing surface flat. Match B1 and B2 to the long sides and C1 and C2 to the ends.' },
    { text:'交替压出看台的山折和谷折。把同号端板稍塞入看台两端，宽胶脚贴住底片内侧，再合上看台背面的底缝。最低一排朝球场，四组看台贴进对应定位框。',
      textEn:'Alternate the mountain and valley folds. Inset matching cheeks at both ends, glue their wide feet inside the floor, and close the lower rear seam. Set each stand in its guide with the lowest row toward the court.' },
    { text:'将 D1、D2 沿长折线起出屋面折角。先把后侧窄胶脚贴在 B1、B2 最高一阶的后缘，让顶棚向球场挑出。',
      textEn:'Score the long facets on D1 and D2. Glue each narrow rear foot to the back of the highest row on B1 or B2, with the canopy projecting toward the court.' },
    { text:'先裁出四根 E 撑肋的内窗，再裁外缘。把同号的两根平胶脚贴进最高一阶两端的虚线框，斜胶翼贴屋面内侧。等胶干再翻转模型。',
      textEn:'Cut the four E rib openings before trimming the outlines. Glue the matching flat feet into the dashed guides on the highest row and the angled flanges under the canopy. Let the glue set before turning the model.' },
  ],
}
