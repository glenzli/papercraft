import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { chamferedRing, loftFaces, panel, mountedWing, type Vertex } from './paperShapes'
import { mappedPanel, singleTransport } from './physicalParts'

export const PROPELLER_WING_SPAN = 184
export const PROPELLER_TAIL_MOUNT = { rear: -60, front: -41 }
const wingAtlas = { slot: 'plane_wing', span: PROPELLER_WING_SPAN }

const tailRoot = { z: PROPELLER_TAIL_MOUNT.rear, halfWidth: 8, floor: 7, roof: 24, lowerBevel: 3.4, upperBevel: 3.4 }
const tailShoulder = { z: -30, halfWidth: 12, floor: 3, roof: 27, lowerBevel: 6, upperBevel: 6 }
const contours = [
  { z: -74, halfWidth: 6.25, floor: 10, roof: 21.8, lowerBevel: 3.4, upperBevel: 3.4 },
  tailRoot,
  tailShoulder,
  { z: 24, halfWidth: 12, floor: 3, roof: 27, lowerBevel: 6, upperBevel: 6 },
  { z: 43, halfWidth: 11.8, floor: 4, roof: 27, lowerBevel: 5.2, upperBevel: 5.5 },
  { z: 59, halfWidth: 10.5, floor: 6.5, roof: 22.5, lowerBevel: 4.2, upperBevel: 4.5 },
  { z: 72, halfWidth: 9.6, floor: 7.1, roof: 22, lowerBevel: 3.5, upperBevel: 4 },
  { z: 80, halfWidth: 7.6, floor: 9, roof: 21.2, lowerBevel: 3.2, upperBevel: 3.4 },
].map(chamferedRing)

const faces = loftFaces(contours, (vertices, side, band) => {
  const top = side >= 3 && side <= 5
  const slot = side === 0 ? 'plane_belly' : top ? 'plane_tapered_roof' : side < 4 ? 'plane_tapered_right' : 'plane_tapered_left'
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

function tailSectionAt(z: number) {
  const fraction = (z - tailRoot.z) / (tailShoulder.z - tailRoot.z)
  return {
    width: tailRoot.halfWidth + fraction * (tailShoulder.halfWidth - tailRoot.halfWidth),
    roof: tailRoot.roof + fraction * (tailShoulder.roof - tailRoot.roof),
  }
}

function tailplane(side: -1 | 1): SchemaPart {
  const { rear, front } = PROPELLER_TAIL_MOUNT
  const x0 = side * tailSectionAt(rear).width
  const x1 = side * tailSectionAt(front).width
  const outline: Vertex[] = [[x1, 15, front], [side * 41, 15, -50], [side * 41, 15, -67], [x0, 15, rear]]
  const flange: Vertex[] = [[x0, 15, rear], [x1, 15, front], [x1, 20.4, front], [x0, 20.4, rear]]
  return {
    id: side < 0 ? 'plane-left-tail' : 'plane-right-tail',
    name: side < 0 ? '左平尾 / Left tailplane' : '右平尾 / Right tailplane',
    isAccessory: true,
    faces: [
      panel('wing', wingAtlas.slot, outline, outline.map(([x, , z]) => [.5 + x / wingAtlas.span, (z + 80) / 160])),
      panel('mount', 'wing_mount', flange, side < 0 ? [[1,0],[0,0],[0,1],[1,1]] : [[0,0],[1,0],[1,1],[0,1]], '安装翼 / Mounting flange'),
    ],
  }
}

const { rear: finRear, front: finFront } = PROPELLER_TAIL_MOUNT
const finRearHeight = tailSectionAt(finRear).roof
const finFrontHeight = tailSectionAt(finFront).roof
const bladeOutline:[number,number][]=[[-23,-1.5],[-20,-3],[-7,-2],[-4,-4],[4,-4],[7,-2],[20,-3],[23,-1.5],[23,1.5],[20,3],[7,2],[4,4],[-4,4],[-7,2],[-20,3],[-23,1.5]]
const blade:Vertex[]=bladeOutline.map(([x,y])=>{const a=Math.PI/15,root=Math.abs(x)===4;return [root?x:x*Math.cos(a)-y*Math.sin(a),15.5+(root?y:x*Math.sin(a)+y*Math.cos(a)),86]})
export const travelPlaneSchema:PapercraftModelSchema={
  version:'2.0',id:'travel-propeller-plane',name:'旅行螺旋桨飞机',nameEn:'Touring propeller plane',category:'aircraft',difficulty:'medium',recommendedAge:'12+',estimatedTime:'65–90 分钟',
  description:'宽展主翼、斜面风挡和渐收尾锥，平尾与垂尾靠近机尾。固定螺旋桨中央另有立体桨帽。',descriptionEn:'Broad wings, a sloped windscreen and tailplanes on a tapering tail, with a separate spinner on the fixed propeller.',
  dimensions:{length:165,width:PROPELLER_WING_SPAN,height:47},
  parts:[
    {id:'plane-fuselage',name:'机身 / Fuselage',faces,unfoldRegions:[{id:'shell',name:'机身壳 / Fuselage shell',faces:faces.filter(f=>f.id.startsWith('shell')).map(f=>({faceId:f.id}))},{id:'nose',name:'机头端盖 / Nose cap',faces:[{faceId:'nose'}]},{id:'rear',name:'尾部端盖 / Tail cap',faces:[{faceId:'rear'}]}]},
    mountedWing('plane-left-wing','左主翼 / Left wing',-1,PROPELLER_WING_SPAN/2,20,-18,10,-16,wingAtlas),
    mountedWing('plane-right-wing','右主翼 / Right wing',1,PROPELLER_WING_SPAN/2,20,-18,10,-16,wingAtlas),
    tailplane(-1), tailplane(1),
    {id:'plane-fin',name:'垂直尾翼 / Fin',isAccessory:true,faces:[
      panel('fin','fin',[[0,finRearHeight,finRear],[0,finFrontHeight,finFront],[0,50,-62]],[[0,0],[1,0],[.11,1]]),
      panel('mount','fin_mount',[[0,finFrontHeight,finFront],[0,finRearHeight,finRear],[4.5,finRearHeight,finRear],[4.5,finFrontHeight,finFront]],[[0,0],[1,0],[1,1],[0,1]],'安装翼 / Mounting flange')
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
