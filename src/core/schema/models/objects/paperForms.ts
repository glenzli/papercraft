import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { boxPart, mappedPanel } from '../transport/physicalParts'
import { panel } from '../transport/paperShapes'
import { paperDimensions } from './paperDecorParts'
import { circularRings, ringSolid } from './solids'

type Form = Omit<PapercraftModelSchema,'version'|'category'|'dimensions'>
const step = (text: string, textEn: string) => ({text,textEn})

function object(input: Form): PapercraftModelSchema {
  return {...input,version:'2.0',category:'object',dimensions:paperDimensions(input.parts)}
}

const parasolRings = circularRings('upright',[0,0],[[86,10],[65,60]])
const [inner,outer] = parasolRings
const parasolCanopy: SchemaPart = {
  id:'paper-parasol-canopy',name:'C 八瓣伞面 / Eight-panel canopy',isAccessory:true,
  faces:[
    mappedPanel('cap','parasol-ferrule',inner),
    ...inner.map((corner,i)=>{
      const next=(i+1)%inner.length
      return panel(`slope-${i}`,i%2===0?'parasol-panel-even':'parasol-panel-odd',
        [corner,outer[i],outer[next],inner[next]],[[0,1],[0,0],[1,0],[1,1]])
    }),
  ],
}

export const paperParasol = object({
  id:'eight-panel-paper-parasol',name:'八瓣油纸伞',nameEn:'Eight-panel paper parasol',
  description:'伞面由带筋线的八片扇区折出起伏，配长伞柄和八角座。浅纸色与深色雨纹都有可打印的涂装。',
  descriptionEn:'Eight scored panels form an open parasol canopy, with printed ribs, a slender shaft and an octagonal stand.',
  difficulty:'medium',recommendedAge:'11+',estimatedTime:'45–65 分钟',
  parts:[
    ringSolid('paper-parasol-base','A 八角底座 / Octagonal stand',circularRings('upright',[0,0],[[0,24],[6,24]]),
      {start:'parasol-foot',end:'parasol-base-mount',bands:['parasol-base-band']}),
    boxPart('paper-parasol-shaft','B 方杆伞柄 / Paper shaft',-3.3,3.3,6,86,-3.3,3.3,'parasol-wood'),
    parasolCanopy,
  ],
  assemblySteps:[
    step('闭合八角底座 A 和长方杆 B。让 B 直立，底端贴在 A 的方形中心框内。',
      'Close octagonal base A and shaft B. Fix the shaft upright inside the square center guide on the base.'),
    step('轻压 C 的八条伞筋折线，将扇面接缝在内侧合拢。中心的八角片保留水平，外围八个角在同一个高度。',
      'Score the eight canopy ribs on C and close the joining seam from inside. Keep the small octagonal crown flat and level the eight outside corners.'),
    step('让杆顶抵住 C 中心八角片背面，用少量胶固定。在固定前把伞面调正，桌面展示时八角座平放。',
      'Glue the top of the shaft to the underside of C’s flat crown. Center the canopy before the glue sets, keeping the stand flat.'),
  ],
})
