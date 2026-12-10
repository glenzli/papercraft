import { ShapeUtils, Vector2 } from 'three'
import type { PapercraftModelSchema, SchemaFace, SchemaPart } from '../../../papercraftSchema'
import { circularRings, ringSolid } from '../../objects/solids'
import { panel, profilePrism, type Vertex } from '../paperShapes'
import { mappedPanel } from '../physicalParts'
import { decoratedBox } from './vehicleParts'

function spacecraft(model: Omit<PapercraftModelSchema, 'version' | 'category' | 'dimensions'>): PapercraftModelSchema {
  const vertices = model.parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
  const size = (axis: 0 | 1 | 2) => {
    const values = vertices.map(vertex => vertex[axis])
    return Math.max(...values)-Math.min(...values)
  }
  return { version:'2.0', category:'spacecraft', ...model, dimensions:{length:size(2),width:size(0),height:size(1)} }
}

type HeightRing = [height: number, apothem: number]

function verticalRings(x: number, sections: HeightRing[]): Vertex[][] {
  return sections.map(([y, apothem]) => Array.from({ length:8 }, (_, index): Vertex => {
    const angle = (2 * index + 1) * Math.PI / 8
    const radius = apothem / Math.cos(Math.PI/8)
    return [x + radius*Math.cos(angle),y,-radius*Math.sin(angle)]
  }))
}

function pointedShell(id: string, name: string, rings: Vertex[][], tip: Vertex, slots: string[], base: string, nose: string): SchemaPart {
  const solid = ringSolid(id, name, rings, {start:base,end:nose,bands:slots})
  const last = rings[rings.length-1]
  solid.faces = solid.faces.filter(face => face.id !== 'end')
  last.forEach((vertex,i) => {
    solid.faces.push(mappedPanel('tip-'+i,nose,[last[(i+1)%last.length],vertex,tip]))
  })
  return solid
}

const signs = [-1,1] as const
const connectorLevels = [43,82] as const

const rocketBody = pointedShell('orbital-twin-core','中央箭体 / Central body',
  verticalRings(0,[[0,18],[15,18],[112,18],[128,14],[152,14],[166,11]]),
  [0,188,0],
  ['orbital_twin_skirt','orbital_twin_barrel','orbital_twin_shoulder','orbital_twin_upper','orbital_twin_fairing'],
  'orbital_twin_floor','orbital_twin_nose')
for (const face of rocketBody.faces) {
  if (face.id==='band-1-1'||face.id==='band-1-5') face.slotName='orbital_twin_lettering'
  if (face.id==='band-1-3'||face.id==='band-1-7') face.slotName='orbital_twin_core_mount'
}

function booster(side: -1 | 1): SchemaPart[] {
  const suffix = side<0?'left':'right'
  const label = side<0?'左':'右'
  const outer = pointedShell('orbital-twin-booster-'+suffix,label+'助推筒 / '+suffix+' booster shell',
    verticalRings(side*34,[[0,10],[14,10],[95,10],[109,8.5],[116,7.5]]),
    [side*34,132,0],
    ['orbital_twin_booster_skirt','orbital_twin_booster','orbital_twin_booster_shoulder','orbital_twin_booster_shoulder'],
    'orbital_twin_booster_floor','orbital_twin_booster_nose')
  outer.faces.find(face => face.id==='band-1-'+(side<0?7:3))!.slotName='orbital_twin_booster_mount'
  const contacts = connectorLevels.map((height, i) => {
    const [left,right] = side<0?[-24,-18]:[18,24]
    return decoratedBox('orbital-twin-connector-'+suffix+'-'+(i+1),
      label+'连接座 '+(i+1)+' / '+suffix+' connector '+(i+1),
      [left,right,height,height+8,-3.75,3.75],'orbital_twin_connector',
      {'wall-1':'orbital_twin_contact','wall-3':'orbital_twin_contact'})
  })
  return [outer,...contacts]
}

const twinBoosterRocket = spacecraft({
  id:'twin-booster-orbital-rocket',
  name:'双助推器运载火箭',
  nameEn:'Twin-booster orbital rocket',
  difficulty:'hard',
  recommendedAge:'14+',
  estimatedTime:'85–115 分钟',
  description:'直立中央箭体配双侧助推筒。两侧分设上下连接座，三个筒体平底落地。',
  descriptionEn:'Upright central body and two side boosters with distinct upper and lower brackets and three flat lower edges.',
  parts:[rocketBody,...signs.flatMap(booster)],
  assemblySteps:[
    {text:'先压折中央箭体的围边和收肩，再粘上尖顶和底盖。把箭体放在平桌上检查底边。',textEn:'Score and close the central shell, then attach the pointed top and bottom cap. Check the bottom edge on a flat surface.'},
    {text:'分别围合左右助推筒。带两个粘接框的长面朝向中央，两个短尖顶向上。',textEn:'Close the two booster shells with their two marked contact pads facing the central body and the pointed ends facing up.'},
    {text:'先把四只连接座粘到中央箭体两侧对应的上下定位框。用平桌定高，再把左右助推筒粘牢，让三个底盖同时贴地。',textEn:'Fit the four brackets onto the two pairs of pads on the central shell. Use a flat surface to align and attach the two boosters so all three bottom caps touch it.'},
    {text:'等连接处胶干后直立摆放。此模型只用于固定展示。',textEn:'Stand the model upright when the brackets are dry. This model is for static display.'},
  ],
})

export const STATION_TRUSS_HALF = 92
export const STATION_ARRAY_MOUNTS = [-82,-60,60,82] as const
export const STATION_RADIATOR_MOUNT = 31
const stationTrussDepth = 6
const stationTrussTop = 41
const stationTrussBottom = 29

const stationCore = profilePrism('station-node', '核心节点舱及一体小脚 / Central node and integral feet', 14,
  [[-19,7],[-15,7],[-15,0],[-8,0],[-8,7],[8,7],[8,0],[15,0],[15,7],[19,7],[19,29],[-19,29]],
  ['station_node_bottom','station_feet','station_feet','station_feet','station_node_bottom','station_feet',
    'station_feet','station_feet','station_node_bottom','station_node_dock','station_core_truss_pad','station_node_dock'])
for (const face of stationCore.faces) {
  if (face.slotName.startsWith('side_')) face.slotName = 'station_node_side'
}

function trussSide(side: -1 | 1): SchemaFace {
  const z = side * stationTrussDepth
  const outline = [
    new Vector2(-STATION_TRUSS_HALF, stationTrussBottom), new Vector2(STATION_TRUSS_HALF, stationTrussBottom),
    new Vector2(STATION_TRUSS_HALF, stationTrussTop), new Vector2(-STATION_TRUSS_HALF, stationTrussTop),
  ]
  const holes = [-84,-60,-36,-12,12,36,60].flatMap(x => [
    [[x,38.6],[x,31.4],[x+8,31.4]],
    [[x+4,38.6],[x+16,38.6],[x+16,31.4]],
  ].map(hole => hole.map(([u, v]) => new Vector2(u, v))))
  const points = [...outline, ...holes.flat()]
  const indices = ShapeUtils.triangulateShape(outline, holes).flat()
  const [a, b, c] = indices.slice(0, 3).map(index => points[index])
  const normal = (b.x-a.x)*(c.y-a.y) - (b.y-a.y)*(c.x-a.x)
  if (normal * side < 0) {
    for (let i = 0; i < indices.length; i += 3) [indices[i+1], indices[i+2]] = [indices[i+2], indices[i+1]]
  }
  return {
    id: side < 0 ? 'aft-web' : 'fore-web',
    name: '三角镂空桁架侧板 / Open truss web',
    slotName: 'station_truss_web',
    vertices3D: points.map(({ x, y }) => [x, y, z]),
    vertices2D: [],
    uvCoords: points.map(({ x, y }) => [(1 + side*x/STATION_TRUSS_HALF)/2, (y-stationTrussBottom)/(stationTrussTop-stationTrussBottom)]),
    indices,
  }
}

function trussDeck(y: number): Vertex[] {
  return [
    [-STATION_TRUSS_HALF,y,-stationTrussDepth],[-STATION_TRUSS_HALF,y,stationTrussDepth],
    [STATION_TRUSS_HALF,y,stationTrussDepth],[STATION_TRUSS_HALF,y,-stationTrussDepth],
  ]
}

const stationTruss: SchemaPart = {
  id: 'station-integrated-truss',
  name: '通长镂空桁架 / Integrated open truss',
  isAccessory: true,
  faces: [
    mappedPanel('top', 'station_truss_deck', trussDeck(stationTrussTop)),
    trussSide(-1), trussSide(1),
    mappedPanel('bottom', 'station_truss_web', trussDeck(stationTrussBottom).reverse()),
  ],
}

const moduleAxisY = 18
const octagonAngle = Math.PI / 8
const octagonInset = Math.cos(octagonAngle)

function stationRings(sections: [number, number][], axis?: -1 | 1): Vertex[][] {
  return circularRings('front', [0,0], sections.map(([position, apothem]) => [position, apothem / octagonInset]), 8)
    .map(ring => ring.map(([x, y, z]): Vertex => {
      const u = x*octagonInset - y*Math.sin(octagonAngle)
      const v = moduleAxisY + y*octagonInset + x*Math.sin(octagonAngle)
      return axis ? [axis*z,v,-axis*u] : [u,v,z]
    }))
}

function stationModule(id: string, name: string, rings: Vertex[][], slots: { start: string; end: string; bands: string[] }) {
  return ringSolid('station-'+id, name, rings, slots, {
    start: name + ' · A', end: name + ' · B',
    bands: slots.bands.map((_, i) => name + ' · ' + (i+1)),
  })
}

const mainLab = stationModule('main-lab', '主实验舱 / Main laboratory',
  stationRings([[19,11],[53,11]]),
  {start:'station_coupling',end:'station_coupling',bands:['station_lab_barrel']})
mainLab.faces.find(face => face.id === 'band-0-1')!.slotName = 'station_lab_cupola_pad'
mainLab.faces.find(face => face.id === 'band-0-0')!.slotName = 'station_lab_mark'
mainLab.faces.find(face => face.id === 'band-0-2')!.slotName = 'station_lab_mark'

const foreDock = stationModule('docking-module', '前向对接转接舱 / Forward docking adapter',
  stationRings([[53,11],[61,8.5],[73,8.5],[73,5.9],[67,5.9]]),
  {start:'station_coupling',end:'station_port_center',
    bands:['station_module_collar','station_port_shell','station_port_rim','station_port_chamber']})

const serviceModule = stationModule('service', '后部服务舱 / Aft service module',
  stationRings([[-53,8.3],[-44,11],[-19,11]]),
  {start:'station_coupling',end:'station_coupling',bands:['station_module_collar','station_service_barrel']})

const cargoModule = stationModule('cargo', '后向补给舱 / Aft logistics module',
  stationRings([[-80,6.4],[-72,9.8],[-60,9.8],[-53,8.3]]),
  {start:'station_lab_bulkhead',end:'station_coupling',bands:['station_cargo_foil','station_cargo_barrel','station_module_collar']})

const portLab = stationModule('port-lab', '左舷实验舱 / Port laboratory',
  stationRings([[14,6.8],[21,10.2],[49,10.2],[54,7.8]], -1),
  {start:'station_coupling',end:'station_side_port_face',bands:['station_module_collar','station_port_lab','station_module_collar']})

const airlock = stationModule('airlock', '右舷气闸舱 / Starboard airlock',
  stationRings([[14,6.8],[21,9.1],[39,9.1],[46,7.2]], 1),
  {start:'station_coupling',end:'station_side_port_face',bands:['station_module_collar','station_airlock_barrel','station_port_shell']})

const cupolaRings = circularRings('upright', [0,0], [[29,4.7],[37.4,7.2]], 6)
  .map(ring => ring.map(([x,y,z]): Vertex => [x*Math.sqrt(3)/2 + z/2, y, 39 + z*Math.sqrt(3)/2 - x/2]))
const cupola = stationModule('cupola', '六面观景舱 / Cupola', cupolaRings,
  {start:'station_coupling',end:'station_cupola_crown',bands:['station_cupola_windows']})

interface WingSection {
  z: number
  y: number
  halfWidth: number
}

function stationWing(id: string, name: string, x: number, side: -1 | 1, sections: WingSection[], flangeTop: number, slots: string[]) {
  const corner = (row: WingSection, edge: -1 | 1): Vertex => [x + edge*row.halfWidth, row.y, side*row.z]
  const a = corner(sections[0], -1)
  const b = corner(sections[0], 1)
  const flange: Vertex[] = [b,[b[0],flangeTop,b[2]],[a[0],flangeTop,a[2]],a]
  if (side < 0) flange.reverse()
  return {
    id: 'station-'+id, name, isAccessory: true,
    faces: [
      ...sections.slice(1).map((far, i) => {
        const near = sections[i]
        const halfWidth = Math.max(near.halfWidth, far.halfWidth)
        const vertices = [corner(near,-1),corner(far,-1),corner(far,1),corner(near,1)]
        if (side < 0) vertices.reverse()
        return panel('panel-'+(i+1), slots[i], vertices,
          vertices.map(([vx,,vz]) => [(x+halfWidth-vx)/(2*halfWidth), (side*vz-near.z)/(far.z-near.z)]))
      }),
      mappedPanel('flange','station_array_contact',flange),
    ],
  } satisfies SchemaPart
}

const arrayLetters = ['A','B','C','D','E','F','G','H']

function stationPowerPair(x: number, index: number) {
  const yoke = decoratedBox('station-array-yoke-'+(index+1), '太阳翼转接座 '+(index+1)+' / Array yoke '+(index+1),
    [x-6.5,x+6.5,stationTrussTop,49,-stationTrussDepth,stationTrussDepth], 'station_power_yoke',
    {'wall-0':'station_yoke_side','wall-2':'station_yoke_side'})
  const sections = [
    { z:stationTrussDepth,y:43,halfWidth:6.3 }, {z:16,y:43,halfWidth:8.2},
    {z:46,y:45,halfWidth:8.2}, {z:78,y:43.5,halfWidth:8.2},
  ]
  const cellSlot = Math.abs(x) > 70 ? 'station_pv_copper' : 'station_pv_blue'
  const arrays = signs.map((side, wing) => {
    const letter = arrayLetters[2*index+wing]
    return stationWing('array-'+letter.toLowerCase(), '太阳能翼 '+letter+' / Solar array '+letter,
      x, side, sections, 49, ['station_array_root',cellSlot,cellSlot])
  })
  return [yoke, ...arrays]
}

function stationRadiators(side: -1 | 1) {
  const x = side*STATION_RADIATOR_MOUNT
  const label = side < 0 ? 'P' : 'S'
  const yoke = decoratedBox('station-radiator-yoke-'+label, '散热翼支座 '+label+' / Radiator mount '+label,
    [x-7,x+7,stationTrussTop,46,-stationTrussDepth,stationTrussDepth], 'station_power_yoke')
  const sections = [
    {z:stationTrussDepth,y:42,halfWidth:6}, {z:20,y:43.7,halfWidth:7.6}, {z:36,y:45.8,halfWidth:7.6},
  ]
  return [yoke,...signs.map((wing, index) => {
    const title = label + (index+1)
    return stationWing('radiator-'+title, '散热翼 '+title+' / Radiator '+title, x, wing, sections, 46,
      ['station_radiator','station_radiator'])
  })]
}

const modularStation = spacecraft({
  id:'modular-orbital-station',
  name:'模块化轨道空间站',
  nameEn:'Modular orbital station',
  difficulty:'hard',
  recommendedAge:'14+',
  estimatedTime:'150–210 分钟',
  description:'核心节点串联主实验舱、服务舱、补给舱、侧向实验舱和气闸，另有观景舱、内凹对接环、八片太阳翼及四片散热翼。',
  descriptionEn:'Central node, two laboratories, service and logistics modules, an airlock, a cupola and a recessed docking port, with eight solar wings and four radiators.',
  parts:[
    stationCore, stationTruss, mainLab, foreDock, serviceModule, cargoModule, portLab, airlock, cupola,
    ...STATION_ARRAY_MOUNTS.flatMap(stationPowerPair), ...signs.flatMap(stationRadiators),
  ],
  assemblySteps:[
    {text:'围合核心节点舱，保留与舱壳一体的两段脚。用平桌检查两脚同时落地。',textEn:'Close the central node with the two feet retained on the shell. Check both feet on a flat table.'},
    {text:'按编号围合各舱段。主实验舱背接核心舱正面，前端粘带凹口的对接转接舱；在主实验舱顶部定位框粘观景舱。',textEn:'Roll the module shells by seam number. Glue the main laboratory to the front of the node and add the recessed docking adapter. Fit the cupola to the marked pad on the lab roof.'},
    {text:'把服务舱与补给舱依次装在核心舱后端。左舷装第二实验舱，右舷装较短的气闸，两者的窄端朝核心舱。',textEn:'Fit the service and logistics modules in order behind the node. Seat the second laboratory on the port side and the shorter airlock on the starboard side, narrow ends in.'},
    {text:'沿三角孔的实线镂空桁架，压折后闭合纵向接缝。将桁架底面中央粘在核心舱顶，带四个定位框的一面向上。',textEn:'Cut out the triangles along their solid outlines, score the truss, and close its long seam. Glue the centre of the truss onto the node roof with the four array marks facing up.'},
    {text:'从左到右依次装四个太阳翼支座，依次粘 A/B、C/D、E/F、G/H，成对朝向前后。把四片浅色散热翼贴在较靠近中心的支座，留出中间舱段。',textEn:'Fit the four solar mounts from left to right, with A/B, C/D, E/F and G/H extending fore and aft in pairs. Add the four light radiator panels to the inner mounts, keeping the central modules clear.'},
  ],
})

export const ORBITAL_STRUCTURES = [twinBoosterRocket, modularStation]
