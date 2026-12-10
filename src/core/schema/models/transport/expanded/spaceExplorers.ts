import type { PapercraftModelSchema, SchemaPart } from '../../../papercraftSchema'
import { circularRings, ringSolid } from '../../objects/solids'
import { panel, profilePrism, type Vertex } from '../paperShapes'
import { mappedPanel, translated } from '../physicalParts'
import { decoratedBox } from './vehicleParts'

type Ring = [y: number, apothem: number]

function uprightRings(sections: Ring[], center: [number,number] = [0,0], sides = 8): Vertex[][] {
  const [cx, cz] = center
  return sections.map(([y, apothem]) => Array.from({ length: sides }, (_, index): Vertex => {
    const angle = (2 * index + 1) * Math.PI / sides
    const radius = apothem / Math.cos(Math.PI / sides)
    return [cx + radius * Math.cos(angle), y, cz - radius * Math.sin(angle)]
  }))
}

interface ArraySection {
  span: number
  y: number
  halfDepth: number
}

function solarWing(id: string, side: -1 | 1, sections: ArraySection[], cells: string[], mount: string): SchemaPart {
  const root = sections[0]
  const v = (section: ArraySection, edge: -1 | 1): Vertex => [side * section.span, section.y, edge * section.halfDepth]
  const sectionsFaces = sections.slice(1).map((far, index) => {
    const near = sections[index]
    const vertices = [v(near,-1), v(near,1), v(far,1), v(far,-1)]
    if (side < 0) vertices.reverse()
    const halfDepth = Math.max(near.halfDepth, far.halfDepth)
    return panel('array-' + (index + 1), cells[index], vertices, vertices.map(([x,,z]) => [
      (far.span - side * x) / (far.span - near.span), (z + halfDepth) / (2 * halfDepth),
    ]))
  })
  const [x, y] = v(root, -1)
  const flange: Vertex[] = [[x,y,-root.halfDepth],[x,y+7,-root.halfDepth],
    [x,y+7,root.halfDepth],[x,y,root.halfDepth]]
  if (side < 0) flange.reverse()
  return {
    id: id + (side < 0 ? '-left' : '-right'),
    name: side < 0 ? '左太阳翼 / Left solar wing' : '右太阳翼 / Right solar wing',
    isAccessory: true,
    faces: [...sectionsFaces, mappedPanel('flange', mount, flange)],
  }
}

function dish(id: string, name: string, center: [number,number], base: number, rim: number, inset: number, outer: number, slot: string): SchemaPart {
  const [inner, ring] = uprightRings([[base,inset],[rim,outer]], center)
  return {
    id, name, isAccessory: true,
    faces: [
      mappedPanel('center', slot + '_center', inner),
      ...inner.map((vertex, index) => {
        const next = (index + 1) % inner.length
        return mappedPanel('reflector-' + index, slot, [vertex, ring[index], ring[next], inner[next]])
      }),
    ],
  }
}

function explorer(model: Omit<PapercraftModelSchema, 'version' | 'category' | 'dimensions'>): PapercraftModelSchema {
  const vertices = model.parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
  const floor = Math.min(...vertices.map(([, y]) => y))
  const extent = (axis: 0 | 1 | 2) => {
    const coordinates = vertices.map(vertex => vertex[axis])
    return Math.max(...coordinates) - Math.min(...coordinates)
  }
  return {
    version: '2.0', category: 'spacecraft', ...model,
    parts: floor === 0 ? model.parts : model.parts.map(part => translated(part, -floor)),
    dimensions: { length: extent(2), width: extent(0), height: extent(1) },
  }
}

const sides = [-1,1] as const

const satellite = explorer({
  id: 'earth-observation-satellite',
  name: '地球观测卫星',
  nameEn: 'Earth observation satellite',
  difficulty: 'hard',
  recommendedAge: '14+',
  estimatedTime: '90–120 分钟',
  description: '金色热控舱、三折光伏翼、立体遥感镜头与浅盘天线。',
  descriptionEn: 'Gold thermal blankets, three-panel solar wings, a raised imaging barrel and a shallow dish.',
  parts: [
    decoratedBox('satellite-bus','隔热仪器舱 / Insulated instrument bus',[-25,25,39,73,-21,21],'satellite_blanket',{
      top:'satellite_deck',bottom:'satellite_bus_floor','wall-2':'satellite_imager_bulkhead',
      'wall-1':'satellite_solar_right','wall-3':'satellite_solar_left','wall-0':'satellite_service_face',
    }),
    ...sides.map(side => solarWing('satellite-wing',side,[
      { span:25,y:57,halfDepth:17 },
      { span:46,y:57,halfDepth:19 },
      { span:66,y:55,halfDepth:19 },
      { span:84,y:57,halfDepth:17 },
    ],['satellite_cells','satellite_cells','satellite_cells'],'satellite_array_mount')),
    ringSolid('satellite-imager','遥感镜筒 / Imager barrel',
      circularRings('front',[0,56],[[21,14],[26,14],[34.5,12.65],[40,12.65]]),
      { start:'satellite_optical_mount',end:'satellite_optics',bands:['satellite_optical_mount','satellite_optical_barrel','satellite_optical_rim'] }),
    decoratedBox('satellite-feed-arm','天线支杆 / Dish support',[10,18,73,84,-12,-4],'satellite_strut'),
    dish('satellite-dish','浅盘天线 / Shallow dish',[14,-8],84,91,6.5,13,'satellite_dish'),
  ],
  assemblySteps: [
    { text: '围合仪器舱，遥感镜筒的宽端对准舱体正面圆形定位线。先接三段镜筒环带，再闭合镜片端盖。', textEn: 'Close the bus and align the wide end of the imaging barrel with the circle on its front. Close the stepped bands before fitting the optical cap.' },
    { text: '左右太阳翼内端的安装边向上折 90°，分别贴舱体两侧标记。两条阵列之间的折线轻压，先试合外板角度并保持左右对称。', textEn: 'Fold the root flanges up 90° and glue them to the matching walls. Score the two array hinges lightly and dry-fit the outer panel angles symmetrically.' },
    { text: '天线支杆粘舱顶定位框，浅盘底部居中贴支杆顶。浅盘印刷面朝上，四周反射片沿边轻折，待胶干后再搬动。', textEn: 'Fit the mast on the equipment deck and centre the shallow dish on top. Keep the printed side up and score the reflector panels before handling.' },
    { text: '让仪器舱平底直接放在桌面上。等两侧翼根的胶固化后，再轻调外板角度。', textEn: 'Rest the model on the instrument bus floor. Let both wing roots set before gently aligning the outer panels.' },
  ],
})

const scopeTube = ringSolid('telescope-tube','带内凹主镜的镜筒 / Recessed optical tube',
  uprightRings([[15,17],[38,20],[92,20],[104,23],[128,23],[128,18.6],[115,17.4]], [0,0], 12),
  { start:'scope_aft_floor',end:'scope_mirror',
    bands:['scope_foil','scope_tube','scope_shoulder','scope_shroud','scope_lip','scope_interior'] },
  { start:'尾部端盖 / Aft cap', end:'下沉镜面 / Recessed mirror',
    bands:['底部设备舱 / Aft equipment skirt','主镜筒 / Main barrel','遮光筒收肩 / Shroud shoulder','遮光筒外壁 / Outer shroud','遮光筒口沿 / Aperture rim','遮光筒内壁 / Inner shroud'] })

const telescope = explorer({
  id: 'orbital-space-telescope',
  name: '轨道空间望远镜',
  nameEn: 'Orbital space telescope',
  difficulty: 'hard',
  recommendedAge: '14+',
  estimatedTime: '100–145 分钟',
  description: '分层金属镜筒、实际下沉的主镜、导星器与固定光伏翼。',
  descriptionEn: 'Stepped metal tube, a physically recessed mirror, a guide sensor and fixed solar wings.',
  parts: [
    scopeTube,
    decoratedBox('telescope-star-tracker','导星器 / Guide sensor',[-4.5,4.5,64,79,20,30],'scope_tracker',{'wall-2':'scope_tracker_face'}),
    ...sides.flatMap(side => {
      const [a,b] = side < 0 ? [-30,-20] : [20,30]
      return [
        decoratedBox('telescope-array-yoke-' + (side < 0 ? 'left' : 'right'),'光伏翼支座 / Array yoke',[a,b,49,60,-4,4],'scope_yoke'),
        solarWing('telescope-wing',side,[
          { span:30,y:53,halfDepth:4 },
          { span:39,y:53,halfDepth:15 },
          { span:58,y:55,halfDepth:16 },
          { span:75,y:54,halfDepth:15 },
        ],['scope_array_neck','scope_cells','scope_cells'],'scope_yoke_mount'),
      ]
    }),
  ],
  assemblySteps: [
    { text: '先围合设备舱、主镜筒和遮光筒外壁。保持十二个折面的接缝号相接，底盖最后合上。', textEn: 'Close the equipment skirt, main barrel and outer shroud. Match seam numbers across the twelve facets and fit the aft cap last.' },
    { text: '先把镜面与遮光筒内壁粘好，再从筒口放进外壁。口沿是平环，既连接内外壁也保留开口；镜面在口沿以下 13 mm。', textEn: 'Join the mirror to the inner shroud, then insert the assembly from the open end. Attach the flat rim between the inner and outer walls, leaving the mirror 13 mm down.' },
    { text: '两根支座贴筒身左右平面，底缘距主镜筒下边 11 mm。分别把太阳翼根部安装边向上折起，贴到支座外端。导星器贴筒身正面平面，朝向与两根支座互相垂直。', textEn: 'Glue both yokes to opposite flats, with their lower edges 11 mm above the base of the main barrel. Fold each array flange up and glue it to the outer end. Mount the guide sensor one quarter turn away from either yoke.' },
    { text: '将圆形尾盖平放在桌面上，镜口朝上。扶直镜筒，等太阳翼接缝干透后再移动。', textEn: 'Rest the circular aft cap on a level surface with the aperture up. Keep the tube upright until the array joints set.' },
  ],
})

const legDirections = [
  { tag:'A', dx:0, dz:1, root:28, facet:5 },
  { tag:'B', dx:1, dz:0, root:29, facet:7 },
  { tag:'C', dx:0, dz:-1, root:27, facet:1 },
  { tag:'D', dx:-1, dz:0, root:29, facet:3 },
]

type DeckSection = [y: number, width: number, rear: number, front: number, corner: number]

function deckRings(sections: DeckSection[]): Vertex[][] {
  return sections.map(([y,w,rear,front,c]) => [
    [w,y,rear+c],[w-c,y,rear],[-w+c,y,rear],[-w,y,rear+c],
    [-w,y,front-c],[-w+c,y,front],[w-c,y,front],[w,y,front-c],
  ])
}

function splitOctagonalBand(part: SchemaPart, bandId: string, names: [string,string]) {
  part.unfoldRegions = part.unfoldRegions?.flatMap(region => region.id === bandId ? [
    { id:region.id+'-a',name:names[0],faces:region.faces.slice(0,4) },
    { id:region.id+'-b',name:names[1],faces:region.faces.slice(4) },
  ] : [region])
}

const descentStage = ringSolid('lander-descent-stage','倒角设备平台 / Chamfered equipment deck',
  deckRings([[21,23,-23,23,7],[28,29,-27,28,10],[37,29,-27,28,10],[42,25,-24,24,8]]),
  { start:'lander_stage_bottom',end:'lander_stage_top',
    bands:['lander_stage_skirt','lander_stage_foil','lander_stage_shoulder'] },
  { start:'设备台底盖 / Deck floor',end:'设备台顶盖 / Deck lid',
    bands:['下沿围带 / Lower bevel','设备台围带 / Deck walls','上沿围带 / Upper bevel'] })
// Half bevels fit the same two A4 sheets as the other new pieces at full scale.
splitOctagonalBand(descentStage, 'band-0', ['下沿围带 A / Lower bevel A','下沿围带 B / Lower bevel B'])
splitOctagonalBand(descentStage, 'band-2', ['上沿围带 A / Upper bevel A','上沿围带 B / Upper bevel B'])
for (const { facet, tag } of legDirections) {
  descentStage.faces.find(face => face.id === 'band-1-' + facet)!.slotName = 'lander_stage_leg_' + tag.toLowerCase()
}
descentStage.faces.find(face => face.id === 'band-1-5')!.slotName = 'lander_stage_forward'

const cabin = ringSolid('lander-ascent-cabin','宽肩斜窗乘员舱 / Broad sloped-window crew cabin',
  deckRings([[42,14,-13,14,4],[48,20,-19,24,6],[55,20,-21,24,6],[69,14,-17,13,5.2],[74,11,-13,10,4.3]]),
  { start:'lander_cabin_bottom',end:'lander_cabin_roof',
    bands:['lander_cabin_base','lander_cabin_wall','lander_cabin_shoulder','lander_cabin_crown'] },
  { start:'乘员舱底盖 / Cabin floor',end:'乘员舱顶盖 / Cabin roof',
    bands:['舱底围带 / Cabin base skirt','舱壁围带 / Cabin walls','斜窗围带 / Window panels','舱顶围带 / Cabin crown'] })
cabin.faces.find(face => face.id === 'band-2-5')!.slotName = 'lander_cabin_windshield'
for (const facet of [4,6]) {
  cabin.faces.find(face => face.id === 'band-2-' + facet)!.slotName = 'lander_cabin_corner_window'
}

const bell = ringSolid('lander-bell','内凹发动机喷口 / Recessed display bell',
  uprightRings([[16.5,5.9],[11,7],[11,11.5],[21,7.5]]),
  { start:'lander_bell_opening',end:'lander_bell_mount',
    bands:['lander_bell_inside','lander_bell_lip','lander_bell_shell'] },
  { start:'喷口凹底盖 / Recess floor',end:'喷口安装盖 / Bell mount cap',
    bands:['喷口内壁 / Recess walls','喷口口沿 / Bell rim','喷口外壁 / Outer bell wall'] })
// Split the flat lip through two opposite seams so its interior is accessible to scissors.
splitOctagonalBand(bell, 'band-1', ['喷口口沿 A / Bell rim A','喷口口沿 B / Bell rim B'])

function landingGear({tag,dx,dz,root}: typeof legDirections[number]): SchemaPart[] {
  const key = tag.toLowerCase()
  const leg = profilePrism('lander-leg-' + key,'主着陆腿 ' + tag + ' / Main leg ' + tag,3.6,
    [[root,31],[50.8,5],[57.4,5],[root,37]], ['lander_leg_edge','lander_leg_joint','lander_leg_edge','lander_leg_joint'])
  const brace = profilePrism('lander-brace-' + key,'内斜撑 ' + tag + ' / Inner brace ' + tag,2.5,
    [[17,21],[22.3,21],[50.1,5],[45.2,5]], ['lander_leg_joint','lander_brace_shell','lander_leg_joint','lander_brace_shell'])
  for (const part of [leg, brace]) {
    for (const face of part.faces) {
      if (face.slotName.startsWith('side_')) face.slotName = part === leg ? 'lander_leg_side' : 'lander_brace_shell'
      face.vertices3D = face.vertices3D.map(([x,y,z]) => [x * dz + z * dx, y, -x * dx + z * dz])
    }
  }
  const pad = ringSolid('lander-pad-' + key,'脚盘 ' + tag + ' / Footpad ' + tag,
    uprightRings([[0,10],[5,8.5]], [53.5 * dx,53.5 * dz]),
    { start:'lander_pad_bottom',end:'lander_pad_top_' + key,bands:['lander_pad_bevel'] })
  return [leg,brace,pad]
}

const lander = explorer({
  id: 'lunar-lander',
  name: '月面着陆器',
  nameEn: 'Lunar lander',
  difficulty: 'hard',
  recommendedAge: '14+',
  estimatedTime: '110–150 分钟',
  description: '宽肩斜窗乘员舱、浅金设备平台、内凹喷口与四组带斜撑的落地脚盘。',
  descriptionEn: 'Silver crew cabin with sloped glazing, a pale-gold equipment deck, recessed bell and four braced landing feet.',
  parts: [
    descentStage,
    cabin,
    decoratedBox('lander-power-bay','供电设备箱 / Power bay',[-17,-8,29,36,28,34],'lander_bay_foil',{'wall-2':'lander_bay_connector'}),
    decoratedBox('lander-instrument-bay','仪器箱 / Instrument bay',[8,17,29,36,28,34],'lander_bay_graphite',{'wall-2':'lander_bay_controls'}),
    bell,
    ...legDirections.flatMap(landingGear),
    decoratedBox('lander-dish-mast','通信天线立柱 / Dish mast',[-9,-1,74,83,-4,4],'lander_mast'),
    dish('lander-dish','通信反射盘 / Communications reflector',[-5,0],83,90,6.5,12,'lander_dish'),
  ],
  assemblySteps: [
    { text: '先接好设备台上、下沿围带各自的 A、B 两片。将设备台和乘员舱的各道围带合成环，按接缝编号逐层相接，再装端盖。乘员舱居中贴平台，双窗朝 A 面。两个设备箱分别贴 A 面的定位框。', textEn: 'Join the A and B halves of each deck bevel. Close each band into a ring, stack the deck and cabin bands in order by seam number, then fit their caps. Centre the cabin with the double windshield facing A and fit both equipment boxes to the guides on face A.' },
    { text: '将喷口凹底盖和内壁接好，拼合两片口沿并连接内外壁，最后装安装盖。窄端朝上，居中贴在平台底部。', textEn: 'Join the recess floor to the inner wall. Join the two rim halves and attach the inner and outer walls, then fit the mounting cap. Centre the bell under the deck with its narrow end up.' },
    { text: '四条长着陆腿的竖直端分别贴 A–D 框，四条短斜撑的平端分别贴同方向的平台底面。', textEn: 'Glue the four main legs to faces A–D. Fit the horizontal ends of the four braces under the matching sides.' },
    { text: '每只脚盘有里外两个定位框。短斜撑粘内框，长着陆腿粘外框。合胶前放在平桌上确认四个脚盘同时贴地。', textEn: 'Use the inner pad for the short brace and the outer pad for the main leg. Dry-fit on a level table so all four footpads sit flat.' },
    { text: '天线立柱对准舱顶偏左的定位框，浅盘底部粘在立柱顶部，反射片印刷面朝上。', textEn: 'Glue the antenna mast at the offset roof mark and centre the dish floor on top, reflector artwork facing up.' },
  ],
})

export const SPACE_EXPLORERS = [satellite,telescope,lander]
