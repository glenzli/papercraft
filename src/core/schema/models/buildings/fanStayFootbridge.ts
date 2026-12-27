import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import type { Vertex } from '../transport/paperShapes'
import { boxPart, footprintSolid, mappedPanel } from '../transport/physicalParts'

export const FAN_STAY_FOOTBRIDGE_ID = 'fan-stay-footbridge'
const ground = 6.5
const deckBottom = 13
const deckTop = 20
const towerTop = 59
const crossbeamTop = 66
const towerHalf: CutPoint = [12.75,19.5]
const towerSpan: CutPoint = [-19,-7]
const abutmentSpan: CutPoint[] = [[-72,-59],[59,72]]
const riverOutline: CutPoint[] = [[-24,-82],[24,-82],[31,-75],[31,75],[24,82],[-24,82],[-31,75],[-31,-75]]

function top(part: SchemaPart, slot: string, halfWidth: number, halfDepth: number) {
  const panel = part.faces.find(face=>face.id==='top')!
  panel.slotName = slot
  panel.uvCoords = panel.vertices3D.map(([x,,z])=>[.5+x/(2*halfWidth),.5-z/(2*halfDepth)])
}

const base = footprintSolid('footbridge-river','A 双岸与河床 / River display base',riverOutline,0,ground,'footbridge-base-edge')
top(base,'footbridge-river',31,82)
const footings = abutmentSpan.map(([lo,hi],i)=>boxPart('footbridge-abutment-' + (i+1),
  `B${i+1} 岸台 / Abutment`,-15,15,ground,deckBottom,lo,hi,'footbridge-concrete'))
const deck = boxPart('footbridge-deck','C 折箱桥面 / Folded deck',-12,12,deckBottom,deckTop,-74,74,'footbridge-deck-edge')
top(deck,'footbridge-walkway',12,74)

const towerLegs = [
  boxPart('footbridge-leg-1','D1 桥塔立柱 / Pylon column',-towerHalf[1],-towerHalf[0],ground,towerTop,...towerSpan,'footbridge-pylon'),
  boxPart('footbridge-leg-2','D2 桥塔立柱 / Pylon column',towerHalf[0],towerHalf[1],ground,towerTop,...towerSpan,'footbridge-pylon'),
]
const crossbeam = boxPart('footbridge-crossbeam','D3 桥塔横梁 / Pylon crossbeam',-20,20,towerTop,crossbeamTop,...towerSpan,'footbridge-beam')

const low: CutPoint = [-64,64]
const high: CutPoint = [-17,-9]
const panelHeight = towerTop-deckTop
const fanOpenings = [[.04,.145],[.202,.307],[.364,.469],[.526,.631],[.688,.793],[.850,.956]]

function fanCoordinate(t: number, height: number): CutPoint {
  const lowZ = low[0]+(low[1]-low[0])*t
  const highZ = high[0]+(high[1]-high[0])*t
  return [lowZ+(highZ-lowZ)*height,height*panelHeight]
}

function stayPanel(side: -1 | 1, index: number): SchemaPart {
  const outline: CutPoint[] = [fanCoordinate(0,0),fanCoordinate(1,0),fanCoordinate(1,1),fanCoordinate(0,1)]
  const openings = fanOpenings.map(([from,to],i) => {
    const rise = i%2 ? .73 : .77
    return [
      fanCoordinate(from,.082),fanCoordinate(to,.082),fanCoordinate(to,rise-.047),
      fanCoordinate(to-.018,rise),fanCoordinate(from+.018,rise),fanCoordinate(from,rise-.047),
    ]
  })
  const along = 11.25
  const point = ([z,y]: CutPoint, inset=0): Vertex => [side*(along-inset),deckTop+y,z]
  const flange = (id: string, a: CutPoint, b: CutPoint, inset: number) =>
    mappedPanel(id,'footbridge-pads',[point(b),point(a),point(a,inset),point(b,inset)])
  return {
    id:'footbridge-fan-' + (index+1), name:`E${index+1} 扇形斜索 / Cutwork stay fan`,
    faces:[
      cutPanel('stays','footbridge-stays',outline,openings,p=>point(p),([z,y])=>[(z-low[0])/(low[1]-low[0]),y/panelHeight],side>0),
      flange('deck-foot',outline[0],outline[1],3.6),
      flange('tower-foot',outline[2],outline[3],3.7),
    ],
  }
}

const parts = [base,...footings,deck,...towerLegs,crossbeam,...([-1,1] as const).map(stayPanel)]
export const FOOTBRIDGE_ART = {
  landings:abutmentSpan.map(([lo,hi])=>[-15,lo,30,hi-lo] as [number,number,number,number]),
  pylons:([-1,1] as const).map(side=>[
    side<0?-towerHalf[1]:towerHalf[0], towerSpan[0], towerHalf[1]-towerHalf[0], towerSpan[1]-towerSpan[0],
  ] as [number,number,number,number]),
}

export const fanStayFootbridge: PapercraftModelSchema = {
  version:'2.0', id:FAN_STAY_FOOTBRIDGE_ID, name:'河湾斜拉步行桥', nameEn:'Riverbend fan-stay footbridge',
  category:'building', difficulty:'hard', recommendedAge:'12+', estimatedTime:'65–90 分钟',
  description:'双柱桥塔撑起珊瑚红纸索。两张扇形索片各有六扇镂空，下面是折箱桥面和清蓝河湾。',
  descriptionEn:'Twin pylons frame two coral-red cut-paper stay fans, each with six openings, above a folded box deck and a clear blue river.',
  dimensions:paperDimensions(parts), parts,
  assemblySteps:[
    { text:'围合 A 河湾底座，把 B1、B2 岸台贴进两岸的宽框。折好 C 桥面，居中贴在两个岸台上。',
      textEn:'Close river base A. Fit B1 and B2 inside the broad bank guides, then centre the folded box deck C on the abutments.' },
    { text:'把 D1、D2 立柱贴进桥面两侧的窄定位框。横梁 D3 居中贴到两根柱顶，等它稳固后再装斜索。',
      textEn:'Fit pylon columns D1 and D2 into the narrow guides beside the deck. Centre crossbeam D3 across the tops and let it set before fitting the stays.' },
    { text:'E1、E2 每张先裁六个内窗，再裁外缘，保留窗间的纸索。两张索片分别立在桥面两边，长胶脚向内贴在桥面边线内。',
      textEn:'Cut the six openings in each of E1 and E2 before cutting the outlines. Keep the paper stays between openings. Stand one fan on each edge with its long foot facing into the deck.' },
    { text:'两片索带的短胶脚都向内折，贴到横梁底面。待胶干再拿动桥面，搬动时托住底座。',
      textEn:'Fold both short feet inward and bond them under the crossbeam. Let the joints dry and lift the model by its base.' },
  ],
}
