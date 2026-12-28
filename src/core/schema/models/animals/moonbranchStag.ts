import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { cutPanel, foldedDeck, paperDimensions, type CutPoint } from '../objects/paperDecorParts'
import { wrappedProfile } from '../transport/expanded/workshopFolds'
import { mappedPanel } from '../transport/physicalParts'
import type { Vertex } from '../transport/paperShapes'

export const MOONBRANCH_STAG_ID='moonbranch-stag'
const antlerShape:CutPoint[]=[
  [-3,0],[3,0],[6,9],[15,13],[22,19],[29,23],[36,23],[41,26],[39,29],
  [32,27],[28,28],[31,34],[37,39],[36,42],[30,42],[25,36],[21,29],
  [16,26],[11,28],[7,35],[3,33],[5,24],[8,20],[3,16],[0,11],[-1.4,5],
]
const moonOpening:CutPoint[]=[
  [11.5,17.2],[14,16.1],[17.5,17.7],[20.7,20.6],[20.1,23.4],[17.7,24.4],
  [16.2,23.1],[16.4,21.1],[14.8,19.9],[11.7,19.4],
]

function antler(side:-1|1,back:boolean):SchemaPart {
  const code=(side<0?'L':'R')+(back?'2':'1')
  const place=([u,v]:CutPoint):Vertex=>[side*(4.9+.95*u),72+.97*v,26.6-.14*u-.19*v-(back?.54:0)]
  const from=place([-3,0]),to=place([3,0])
  const tab=(point:Vertex):Vertex=>[point[0],72,point[2]+(back?-3.9:4.8)]
  return {
    id:`moon-stag-antler-${code}`,name:`B${code} 月枝角 / Cutwork antler`,isAccessory:true,
    faces:[
      cutPanel('branch',back?'moon-stag-antler-back':'moon-stag-antler',antlerShape,[moonOpening],place,
        ([u,v])=>[(u+3)/44,v/42],(side<0)!==back),
      mappedPanel('antler-foot','moon-stag-glue',[to,from,tab(from),tab(to)]),
    ],
  }
}

const legsOutline:CutPoint[]=[
  [-30,5],[-24,5],[-22,21],[-17,25],[5,25],[12,5],[18,5],[13,24],[10,30],[-24,30],[-27,17],
]
function sideLegs(side:-1|1):SchemaPart {
  const outline=side<0?legsOutline:legsOutline.slice().reverse()
  const skins=[false,true].map(inside=>{
    const shape=inside?outline.slice().reverse():outline
    const skin=mappedPanel(inside?'legs-inside':'legs-outside','moon-stag-legs',shape.map(([z,y])=>[
      side*(7-(inside?.60+1.05*(y-5)/25:0)),y,z,
    ]))
    skin.uvCoords=shape.map(([z,y])=>[(z+30)/48,(y-5)/25])
    return skin
  })
  return {
    id:`moon-stag-legs-${side<0?'left':'right'}`,name:side<0?'C1 左侧连体鹿足 / Left leg sheet':'C2 右侧连体鹿足 / Right leg sheet',isAccessory:true,
    faces:[
      ...skins,
      mappedPanel('body-foot','moon-stag-glue',[[side*7,30,-24],[side*7,30,10],[side*5.35,30,10],[side*5.35,30,-24]]),
      ...[[-30,-24],[12,18]].map(([rear,front],i)=>mappedPanel(`hoof-foot-${i}`,'moon-stag-hoof',[
        [side*7,5,rear],[side*7,5,front],[side*11.4,5,front],[side*11.4,5,rear],
      ])),
    ],
  }
}

const body=wrappedProfile('moon-stag-body','A 体躯与长颈 / Folded stag body',[
  [-36,39],[-28,30],[12,30],[22,38],[23,49],[28,52],[33,55],[38,56],
  [38,64],[33,72],[22,72],[17,66],[15,56],[10,51],[-12,53],[-29,48],[-36,44],
],-8.4,8.4,{walls:[
  'moon-stag-edge','moon-stag-glue','moon-stag-edge','moon-stag-edge','moon-stag-edge',
  'moon-stag-edge','moon-stag-edge','moon-stag-edge','moon-stag-edge','moon-stag-glue',
  'moon-stag-edge','moon-stag-edge','moon-stag-edge','moon-stag-edge','moon-stag-edge','moon-stag-edge','moon-stag-edge',
],sides:'moon-stag-flank'},1,9)
for(const face of body.faces.filter(face=>face.slotName==='moon-stag-flank')) {
  face.uvCoords=face.vertices3D.map(([,y,z])=>[(z+36)/82,(y-30)/42])
}

const muzzle:SchemaPart={id:'moon-stag-muzzle',name:'A2 收尖吻部 / Tapered muzzle',isAccessory:true,faces:[
  mappedPanel('nose','moon-stag-nose',[[-2.9,58,46.7],[2.9,58,46.7],[2.9,62.4,46.7],[-2.9,62.4,46.7]]),
  mappedPanel('bridge','moon-stag-edge',[[-2.9,62.4,46.7],[2.9,62.4,46.7],[4.4,64,38],[-4.4,64,38]]),
  mappedPanel('chin','moon-stag-edge',[[2.9,58,46.7],[-2.9,58,46.7],[-4.4,56.1,38],[4.4,56.1,38]]),
  mappedPanel('cheek-left','moon-stag-edge',[[-2.9,58,46.7],[-2.9,62.4,46.7],[-4.8,63.6,38],[-4.8,56.6,38]]),
  mappedPanel('cheek-right','moon-stag-edge',[[2.9,62.4,46.7],[2.9,58,46.7],[4.8,56.6,38],[4.8,63.6,38]]),
  mappedPanel('bridge-foot','moon-stag-edge',[[4.4,64,38],[-4.4,64,38],[-3.5,62,38],[3.5,62,38]]),
  mappedPanel('chin-foot','moon-stag-edge',[[-4.4,56.1,38],[4.4,56.1,38],[3.5,58.1,38],[-3.5,58.1,38]]),
]}
const ears:SchemaPart={id:'moon-stag-ears',name:'A3 连体双耳 / Paired ears',isAccessory:true,faces:[
  mappedPanel('ear-root','moon-stag-edge',[[-4.4,72,22.8],[-4.4,72,25.3],[4.4,72,25.3],[4.4,72,22.8]]),
  ...([-1,1] as const).map(side=>{
    const tip:Vertex=[side*10.8,77,17]
    const root:Vertex=[side*4.4,72,22.8],end:Vertex=[side*4.4,72,25.3]
    const ear:Vertex[]=[root,end,[side*8,72+5*(8-4.4)/(10.8-4.4),21.05],tip]
    return mappedPanel(`ear-${side}`,'moon-stag-ear',side<0?ear:ear.reverse())
  }),
]}
const base=foldedDeck('moon-stag-base','D 月台纸座 / Moonlit plinth',[
  [-25,-38],[25,-38],[32,-29],[32,27],[25,37],[-25,37],[-32,27],[-32,-29],
],5,0,'moon-stag-deck','moon-stag-edge')
const top=base.faces[0]
top.uvCoords=top.vertices3D.map(([x,,z])=>[(x+32)/64,(z+38)/75])
const parts=[body,muzzle,ears,antler(-1,false),antler(1,false),antler(-1,true),antler(1,true),sideLegs(-1),sideLegs(1),base]

export const moonbranchStag:PapercraftModelSchema={
  id:MOONBRANCH_STAG_ID,version:'2.0',category:'animal',name:'月枝鹿',nameEn:'Moonbranch stag',
  description:'原创幻想鹿。两副枝角层叠成月弧，月窗真正裁空。侧身用点线绘出星图，两侧鹿足各一整片。',
  descriptionEn:'An original fantasy stag with layered moonbranch antlers and two cut-through crescent windows. Fine constellation marks cross its flanks and each side has a one-piece pair of legs.',
  difficulty:'medium',recommendedAge:'12+',estimatedTime:'45–70 分钟',parts,dimensions:paperDimensions(parts),
  assemblySteps:[
    {text:'围合 A 的长围带并塞好两侧贴翼。把 A2 窄鼻的短翼粘在面部，A3 的横桥粘在头顶后沿。D 的矮边向下折。',
      textEn:'Close the wrap of A and tuck both cheek flanges inside. Fit the tapered muzzle A2 and glue the bridge of ears A3 to the rear of the crown. Fold down the sides of D.'},
    {text:'将 C1、C2 沿腹下贴翼对折，两面花色朝外。上翼贴腹下，四个宽蹄脚对齐底台印框。',
      textEn:'Fold each C leg pair around its top bridge so the printed faces point out. Glue the bridges beneath the belly and align all four hooves with the deck marks.'},
    {text:'先裁开四片 B 的月窗。左右分别把同侧角的两片背靠背粘合，留出根脚。把根脚向相反方向压平，分别贴在头顶两边，月窗朝前。',
      textEn:'Cut the crescent window in each B piece before cutting its outline. Glue the matching left and right pairs back to back, keeping their root feet free. Spread the feet on the crown with the crescents facing forward.'},
  ],
}
