import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { chamferedRing, loftFaces, panel, mountedWing, type Vertex } from './paperShapes'
import { mappedPanel, singleTransport } from './physicalParts'

export const PROPELLER_WING_SPAN = 184
const wingAtlas = { slot: 'plane_wing', span: PROPELLER_WING_SPAN }

const contours = [
  { z: -74, halfWidth: 8, floor: 7, roof: 23, lowerBevel: 4, upperBevel: 4 },
  { z: -50, halfWidth: 12, floor: 3, roof: 27, lowerBevel: 6, upperBevel: 6 },
  { z: 24, halfWidth: 12, floor: 3, roof: 27, lowerBevel: 6, upperBevel: 6 },
  { z: 43, halfWidth: 11.8, floor: 4, roof: 27, lowerBevel: 5.2, upperBevel: 5.5 },
  { z: 59, halfWidth: 10.5, floor: 6.5, roof: 22.5, lowerBevel: 4.2, upperBevel: 4.5 },
  { z: 72, halfWidth: 9.6, floor: 7.1, roof: 22, lowerBevel: 3.5, upperBevel: 4 },
  { z: 80, halfWidth: 7.6, floor: 9, roof: 21.2, lowerBevel: 3.2, upperBevel: 3.4 },
].map(chamferedRing)

const faces = loftFaces(contours, (vertices, side, band) => {
  const top = side >= 3 && side <= 5
  const slot = side === 0 ? 'plane_belly' : top ? 'plane_roof' : side < 4 ? 'plane_right' : 'plane_left'
  const uv = vertices.map(([x, y, z]): [number, number] => {
    if (top || side === 0) return [top ? (x + 12) / 24 : (12 - x) / 24, (z + 80) / 160]
    return [side < 4 ? (z + 80) / 160 : (80 - z) / 160, (y - 3) / 24]
  })
  return panel(`shell-${band}-${side}`, slot, vertices, uv, '折面机身 / Fuselage')
})
faces.push(
  mappedPanel('rear', 'plane_tail_cap', [...contours[0]].reverse()),
  mappedPanel('nose', 'plane_cowl_cap', contours[contours.length - 1]),
)

function propellerCone(id: string, name: string, slot: string, rearZ: number, tipZ: number, rearHalf: number, tipHalf: number): SchemaPart {
  const ring = (z: number, h: number): Vertex[] => [
    [-h, 15.5 - h, z], [h, 15.5 - h, z], [h, 15.5 + h, z], [-h, 15.5 + h, z],
  ]
  const rear = ring(rearZ, rearHalf)
  const tip = ring(tipZ, tipHalf)
  return {
    id, name,
    faces: [
      mappedPanel('rear', slot, [...rear].reverse()),
      mappedPanel('tip', slot, tip),
      ...loftFaces([rear, tip], (vertices, side) => mappedPanel(`shell-${side}`, slot, vertices)),
    ],
  }
}

const bladeOutline:[number,number][]=[[-23,-1.5],[-20,-3],[-7,-2],[-4,-4],[4,-4],[7,-2],[20,-3],[23,-1.5],[23,1.5],[20,3],[7,2],[4,4],[-4,4],[-7,2],[-20,3],[-23,1.5]]
const blade:Vertex[]=bladeOutline.map(([x,y])=>{const a=Math.PI/15,root=Math.abs(x)===4;return [root?x:x*Math.cos(a)-y*Math.sin(a),15.5+(root?y:x*Math.sin(a)+y*Math.cos(a)),86]})
export const travelPlaneSchema:PapercraftModelSchema={
  version:'2.0',id:'travel-propeller-plane',name:'旅行螺旋桨飞机',nameEn:'Touring propeller plane',category:'aircraft',difficulty:'medium',recommendedAge:'12+',estimatedTime:'65–90 分钟',
  description:'宽展主翼、斜面风挡与收窄发动机罩，固定螺旋桨中央另有立体桨帽。',descriptionEn:'Broad tapered wings, a sloped windshield, and a separate spinner on the fixed propeller.',
  dimensions:{length:165,width:PROPELLER_WING_SPAN,height:47},
  parts:[
    {id:'plane-fuselage',name:'机身 / Fuselage',faces,unfoldRegions:[{id:'shell',name:'机身壳 / Fuselage shell',faces:faces.filter(f=>f.id.startsWith('shell')).map(f=>({faceId:f.id}))},{id:'nose',name:'机头端盖 / Nose cap',faces:[{faceId:'nose'}]},{id:'rear',name:'尾部端盖 / Tail cap',faces:[{faceId:'rear'}]}]},
    mountedWing('plane-left-wing','左主翼 / Left wing',-1,PROPELLER_WING_SPAN/2,20,-18,10,-16,wingAtlas),
    mountedWing('plane-right-wing','右主翼 / Right wing',1,PROPELLER_WING_SPAN/2,20,-18,10,-16,wingAtlas),
    mountedWing('plane-left-tail','左平尾 / Left tailplane',-1,41,-28,-44,-36,-50,wingAtlas),
    mountedWing('plane-right-tail','右平尾 / Right tailplane',1,41,-28,-44,-36,-50,wingAtlas),
    {id:'plane-fin',name:'垂直尾翼 / Fin',isAccessory:true,faces:[
      panel('fin','fin',[[0,27,-48],[0,27,-26],[0,50,-45]],[[0,0],[1,0],[.14,1]]),
      panel('mount','fin_mount',[[0,27,-26],[0,27,-48],[5,27,-48],[5,27,-26]],[[0,0],[1,0],[1,1],[0,1]],'安装翼 / Mounting flange')
    ]},
    propellerCone('plane-hub', '收窄轮毂 / Tapered hub', 'prop_hub', 80, 86, 4.5, 4),
    {id:'plane-propeller',name:'长双叶螺旋桨 / Long two-blade propeller',isAccessory:true,faces:[mappedPanel('propeller','propeller',blade)]},
    propellerCone('plane-spinner', '螺旋桨帽 / Spinner', 'prop_spinner', 86, 91, 3.9, 2.4),
  ],
  assemblySteps:[
    {text:'先压折斜风挡、发动机罩与下颌的短折线，沿机身侧缝围合。装上机头与尾部端盖，最后收底部接缝。',textEn:'Score the short windshield, cowling and chin folds before wrapping the fuselage. Fit the nose and tail caps, then close the belly seam last.'},
    {text:'左右主翼根部安装翼向上折 90°，沿机身 WING 标记粘贴；左右尾翼同样沿 TAIL 标记安装。仅在安装翼上涂胶。',textEn:'Fold wing mounting flanges up 90° and glue to WING marks on the fuselage; fit tailplanes at TAIL. Apply glue only to mounting flanges.'},
    {text:'垂直尾翼贴机顶 FIN 区。收窄轮毂的宽端粘机头、窄端粘桨叶中央，桨帽的宽端再从正面贴到同一中心。桨叶与机头相隔 6 mm，粘合后固定。',textEn:'Fit the fin at FIN. Glue the wide end of the tapered hub to the nose and its narrow end to the blade centre. Glue the spinner’s wide end to the same centre from the front. The blade stays fixed 6 mm ahead of the nose.'},
    {text:'建议使用 180–220 g/m² 纸，翼面可用同形余纸从背面补强。此模型只供展示，不能作为飞行玩具。',textEn:'Use 180–220 gsm stock; reinforce wings with matching offcuts if needed. This is a display model, not a flying toy.'}
  ]
}
export const travelPlaneConsist = singleTransport(travelPlaneSchema, 'travel-propeller-plane-consist', 'plane-sky')
