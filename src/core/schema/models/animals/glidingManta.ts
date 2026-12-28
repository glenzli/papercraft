import type { PapercraftModelSchema, SchemaFace, SchemaPart } from '../../papercraftSchema'
import { foldedDeck, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import { mappedPanel } from '../transport/physicalParts'
import { wrappedProfile } from '../transport/expanded/workshopFolds'
import type { Vertex } from '../transport/paperShapes'

export const GLIDING_MANTA_ID = 'gliding-manta'
export const MANTA_WING_SPAN = 156
export const MANTA_ART_BOUNDS = { rear: -34, front: 48 }
const backHeight = 45
const bellyHeight = 41
const centreHalfWidth = 12
const leading = 32
const trailing = -31
const sheets = [
  { x: -78, y: 39 }, { x: -60, y: 48 }, { x: -37, y: 52 }, { x: -12, y: backHeight },
  { x: 12, y: backHeight }, { x: 36, y: 44 }, { x: 59, y: 36 }, { x: 78, y: 35 },
]

const rightLobe: CutPoint[] = [[12,32],[12,35],[11.2,39.7],[9.5,42.4],[7.6,43],[5.8,42.2],[6.3,39.9],[7.1,36.1],[4.5,32]]
const bellyCentre: CutPoint[] = [[-12,trailing],[12,trailing],[12,leading],[-12,leading]]
const backCentre: CutPoint[] = [
  [-12,trailing],[12,trailing],...rightLobe,...rightLobe.slice().reverse().map(([x,z]):CutPoint=>[-x,z]),
]

function edgeZ(x: number, isFront: boolean) {
  const t = (Math.abs(x) - centreHalfWidth) / (MANTA_WING_SPAN/2 - centreHalfWidth)
  return isFront ? leading - 32*t**2.3 - 1.4*t : trailing + 25.6*(1-(1-t)**2.2)
}

/** Straight spanwise sections keep both skins developable. The cut outline carries the curves. */
function wings(underside: boolean): SchemaFace[] {
  const slot = underside ? 'manta-belly' : 'manta-back'
  const heights = sheets.map(({x,y})=>underside ? (Math.abs(x)===centreHalfWidth ? bellyHeight : y-.55) : y)
  const stations = [0]
  for (let i=1;i<sheets.length;i++) {
    stations.push(stations[i-1]+Math.hypot(sheets[i].x-sheets[i-1].x,heights[i]-heights[i-1]))
  }
  return sheets.slice(0,-1).map(({x},band)=>{
    const right=sheets[band+1].x
    const points = x===-centreHalfWidth
      ? (underside ? bellyCentre.slice() : backCentre.slice())
      : [...Array.from({length:5},(_,i)=>{
        const at=x+(right-x)*i/4
        return [at,edgeZ(at,false)] as CutPoint
      }),...Array.from({length:5},(_,i)=>{
        const at=right-(right-x)*i/4
        return [at,edgeZ(at,true)] as CutPoint
      })]
    if(!underside)points.reverse()
    const along=(at:number)=>(at-x)/(right-x)
    const face=mappedPanel(`wing-${band}`,slot,points.map(([at,z])=>[
      at,heights[band]+along(at)*(heights[band+1]-heights[band]),z,
    ]))
    const {rear,front}=MANTA_ART_BOUNDS
    face.uvCoords=points.map(([at,z])=>[.5+at/MANTA_WING_SPAN,(z-rear)/(front-rear)])
    face.vertices2D=points.map(([at,z])=>[stations[band]+along(at)*(stations[band+1]-stations[band]),-z])
    return face
  })
}

function bellyRim(id:string,left:number,right:number,z:number,towardCentre:number) {
  const rim=mappedPanel(`${id}-rim`,id==='head'?'manta-mouth':'manta-back-edge',[
    [left,backHeight,z],[right,backHeight,z],[right,bellyHeight,z],[left,bellyHeight,z],
  ])
  rim.uvCoords=rim.vertices3D.map(([x,y])=>[(x-left)/(right-left),(y-bellyHeight)/(backHeight-bellyHeight)])
  return [rim,mappedPanel(`${id}-glue`,'manta-pale',[
    [left,bellyHeight,z],[right,bellyHeight,z],
    [right,bellyHeight,z+3.5*towardCentre],[left,bellyHeight,z+3.5*towardCentre],
  ])]
}

const tailSections = [
  { x:0,z:trailing,y:43,half:3.45 },
  { x:-2,z:-48,y:43.8,half:2.68 },
  { x:.8,z:-65,y:45.5,half:2.02 },
  { x:6.2,z:-81,y:44.4,half:1.37 },
  { x:12,z:-93,y:39.8,half:.94 },
]
const tail: SchemaPart = {
  id:'manta-whip-tail',name:'C 卷弧细尾 / Curved whip tail',isAccessory:true,
  faces:[
    ...tailSections.slice(0,-1).map((from,index)=>{
      const next=tailSections[index+1]
      const at=({x,y,z,half}:typeof from,side:-1|1):Vertex=>[x+half*side,y,z]
      const face=mappedPanel(`bend-${index}`,'manta-tail',[at(from,-1),at(from,1),at(next,1),at(next,-1)])
      face.rollGroup='manta-tail-curl'
      face.uvCoords=face.vertices3D.map(([, ,z],i)=>[i===0||i===3?0:1,(z+93)/(93+trailing)])
      return face
    }),
    mappedPanel('tail-foot','manta-back-edge',[
      [3.45,43,trailing],[-3.45,43,trailing],[-3.45,45,trailing],[3.45,45,trailing],
    ]),
  ],
}

const cradle=wrappedProfile('manta-wave-support','E 波形纸托 / Wave cradle',[
  [-22,5],[8,5],[5,11],[-4,16],[-7,21],[-5,27],[4,32],[7,41],[-5,41],[-9,35],[-18,27],[-20,20],[-17,14],[-24,9],
],-5,5,{walls:'manta-base-edge',sides:'manta-cradle'},0,7)

const base=foldedDeck('manta-base','D 水纹底台 / Shallow-water base',[
  [-28,-29],[-18,-35],[23,-35],[35,-25],[35,12],[24,22],[-23,22],[-35,12],[-35,-20],
],5,0,'manta-base-top','manta-base-edge')
const deck=base.faces[0]
deck.uvCoords=deck.vertices3D.map(([x,,z])=>[(x+35)/70,(z+35)/57])

const parts:SchemaPart[]=[
  {id:'manta-dorsal-skin',name:'A 深色背翼 / Dorsal wing sheet',faces:[...wings(false),...bellyRim('head',-4.5,4.5,leading,-1),...bellyRim('tail',-12,12,trailing,1)]},
  {id:'manta-ventral-skin',name:'B 淡色腹翼 / Ventral wing sheet',faces:wings(true),isAccessory:true},
  tail,base,cradle,
]

export const glidingManta:PapercraftModelSchema={
  id:GLIDING_MANTA_ID,version:'2.0',category:'animal',
  name:'逐浪蝠鲼',nameEn:'Gliding manta ray',
  description:'弧形翼缘、向前伸出的双头鳍和轻轻侧倾的翼面。深色背翼与浅色腹翼两张纸贴合，腹面印有五对鳃缝。',
  descriptionEn:'Two forward cephalic lobes and curved wing edges frame a gentle bank. Separate dark dorsal and pale ventral sheets give the belly five pairs of printed gill slits.',
  difficulty:'medium',recommendedAge:'12+',estimatedTime:'40–65 分钟',parts,dimensions:paperDimensions(parts),
  assemblySteps:[
    {text:'先剪 A、B 整片外沿。沿长折线预折，宽翼根留缓弧，翼尖顺着折线向下收。A 的双头鳍可用圆笔轻轻向下带弧。',
      textEn:'Cut A and B around their full outlines. Score the long folds gently, then let the broad roots arch and the tips dip. Curl the two forward lobes lightly around a pencil.'},
    {text:'把 A 前后两条窄边向腹侧折，两张翼片的印刷面朝外。先把 B 中部粘在 A 的前后贴翼上，再将两边薄翼缘一小段一小段贴合。',
      textEn:'Turn A’s narrow front and rear rims toward the belly. With both printed faces outward, attach the middle of B to the two rim flanges, then glue the thin wing edges in short sections.'},
    {text:'沿尾长方向用圆笔预弯 C，只在尾根短脚涂胶，粘在 A 的后缘窄面上。尾尖顺势偏向一侧。',
      textEn:'Curve C lengthwise with a pencil and glue only its short root tab to the rear rim of A. Let the tip sweep slightly to one side.'},
    {text:'D 的矮边向下折，再围合 E。把 E 宽脚粘在底台框内，窄顶粘在腹面留白框内。胶干前从正面试摆，保留一高一低的游弋姿态。',
      textEn:'Fold the short edges of D down and close E. Glue the broad foot of E inside the deck mark and the narrow top against the blank rectangle under the belly. Check the slight bank before the glue sets.'},
  ],
}
