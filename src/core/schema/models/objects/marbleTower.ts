import type { PapercraftModelSchema, SchemaFace, SchemaPart } from '../../papercraftSchema'
import type { Vertex } from '../transport/paperShapes'
import { mappedPanel } from '../transport/physicalParts'

type Station = {
  x: number
  y: number
  z: number
  dx: number
  dz: number
  halfWidth: number
  rail: number
}

const channelHalfWidth = 7.6
const railHeight = 10
const turnRadius = 16
const paperGauge = .24

function station(x: number, y: number, z: number, dx: number, dz: number, halfWidth=channelHalfWidth, rail=railHeight): Station {
  return { x,y,z,dx,dz,halfWidth,rail }
}

const lanes = [
  [station(-42,72,-32,1,0),station(42,59,-32,1,0)],
  [station(42,50,0,-1,0),station(-42,35,0,-1,0)],
  [station(-42,25,32,1,0),station(40,0,32,1,0)],
] as const

const entry = lanes[0][0]
const finish = station(68, 0, 32, 1, 0, 11.6, 12)

function turn(from: Station,to: Station,side: 1|-1): Station[] {
  const middleZ=(from.z+to.z)/2
  const bends=[-Math.PI/4,0,Math.PI/4].map((angle,i)=>
    station(from.x+side*turnRadius*Math.cos(angle),from.y+(to.y-from.y)*(i+1)/4,
      middleZ+turnRadius*Math.sin(angle),-side*Math.sin(angle),Math.cos(angle)))
  return [from,...bends,to]
}

const route = [
  { id:'upper',name:'A · 上层直槽 / Upper run',points:lanes[0] },
  { id:'return-east',name:'B · 右侧折返 / Right switchback',points:turn(lanes[0][1],lanes[1][0],1) },
  { id:'middle',name:'C · 中层直槽 / Middle run',points:lanes[1] },
  { id:'return-west',name:'D · 左侧折返 / Left switchback',points:turn(lanes[1][1],lanes[2][0],-1) },
  { id:'lower',name:'E · 下层直槽 / Lower run',points:lanes[2] },
  { id:'catch',name:'F · 接珠盘 / Catch tray',points:[lanes[2][1],station(48,0,32,1,0,11.6),finish] },
]

function channelEdge(point: Station, side: -1|1, top: boolean, jacket: boolean): Vertex {
  const halfWidth = point.halfWidth + (jacket ? paperGauge : 0)
  // The loading stop is the shared bonding face. The exposed catch keeps its jacket offset.
  const endShift = jacket && point === finish ? paperGauge : 0
  return [
    point.x + side * point.dz * halfWidth + endShift,
    point.y + (top ? point.rail : 0) + (top || !jacket ? paperGauge : 0),
    point.z - side * point.dx * halfWidth,
  ]
}

function paintedFace(id: string,slot: string,vertices: Vertex[],art: [number,number][]): SchemaFace {
  const face=mappedPanel(id,slot,vertices)
  face.uvCoords=art
  return face
}

function troughGroup(group: typeof route[number], jacket: boolean) {
  const shape = group.id.startsWith('return-') ? 'bend' : group.id
  const sections = group.points.length - 1
  const bed = jacket ? 'marble-jacket-bed' : 'marble-floor-' + shape
  const rail = jacket ? 'marble-jacket-rail' : 'marble-rail-' + shape
  return group.points.slice(0, -1).flatMap((start, i) => {
    const end = group.points[i + 1]
    const l0 = channelEdge(start, 1, false, jacket), r0 = channelEdge(start, -1, false, jacket)
    const l1 = channelEdge(end, 1, false, jacket), r1 = channelEdge(end, -1, false, jacket)
    const upperL0 = channelEdge(start, 1, true, jacket), upperR0 = channelEdge(start, -1, true, jacket)
    const upperL1 = channelEdge(end, 1, true, jacket), upperR1 = channelEdge(end, -1, true, jacket)
    const a = i / sections, b = (i + 1) / sections
    const id = group.id + '-' + i
    return [
      paintedFace(id + '-floor', bed, [l0,r0,r1,l1], [[0,a],[1,a],[1,b],[0,b]]),
      paintedFace(id + '-left', rail, [l0,l1,upperL1,upperL0], [[a,0],[b,0],[b,1],[a,1]]),
      paintedFace(id + '-right', rail, [r0,upperR0,upperR1,r1], [[1-a,0],[1-a,1],[1-b,1],[1-b,0]]),
    ]
  })
}

function endWall(section: Station, entrance: boolean, jacket: boolean): SchemaFace {
  const id = entrance ? 'loading-stop' : 'catching-stop'
  const vertices = [
    channelEdge(section,-1,false,jacket), channelEdge(section,1,false,jacket),
    channelEdge(section,1,true,jacket), channelEdge(section,-1,true,jacket),
  ]
  return mappedPanel(id, jacket ? 'marble-jacket-end' : 'marble-' + id, entrance ? vertices : vertices.reverse())
}

function trackLayer(jacket: boolean): SchemaPart {
  const zones = route.map(group => ({ ...group, faces: troughGroup(group, jacket) }))
  zones[0].faces.push(endWall(entry, true, jacket))
  zones[5].faces.push(endWall(finish, false, jacket))
  const faces = zones.flatMap(zone => zone.faces)
  // The graphite sleeve is a real second print. Its finished side faces outward.
  if (jacket) faces.forEach(face => face.indices.reverse())
  return {
    id: jacket ? 'marble-trough-jacket' : 'marble-continuous-trough',
    name: jacket ? '枪灰轨道外衬 / Graphite track sleeves' : '黄铜内槽 / Brass channel liners',
    isAccessory: true,
    faces,
    unfoldRegions: zones.map(zone => ({
      id: zone.id,
      name: zone.name + (jacket ? ' · 外层 / outer' : ' · 内层 / inner'),
      faces: zone.faces.map(face => ({ faceId: face.id })),
    })),
  }
}

function ribProfile(x: number): Vertex[] {
  const [upper, middle, lower] = lanes.map(([start, end]) => (
    start.y + (end.y - start.y) * (x - start.x) / (end.x - start.x)
  ))
  const middleSeatStart = lanes[1][0].z - channelHalfWidth - paperGauge
  const lowerSeatStart = lanes[2][0].z - channelHalfWidth - paperGauge
  const profile = [
    // Three inclined mounting pads step down from the tallest shoulder.
    [0, -39], [upper - 10, -38], [upper, -35], [upper, -26],
    [upper - 4, -18], [middle + 4, -18], [middle, middleSeatStart], [middle, 5],
    [middle - 5, 14], [lower + 3, 14], [lower, lowerSeatStart], [lower, 36.5],
    // The underside rises into a wide opening between the flat front and rear feet.
    [0, 39], [0, 23.5], [5, 9], [17, 2], [22, -8],
    [20, -17], [12, -24], [0, -29],
  ]
  return profile.map(([y, z]) => [x, y, z])
}

const padFaces = new Set([2, 6, 10])

function supportRib(center: number, label: 'R1' | 'R2'): SchemaPart {
  const left = ribProfile(center - 5.5)
  const right = ribProfile(center + 5.5)
  const side = (id: string, vertices: Vertex[]) => paintedFace(
    id, 'marble-rib-' + label, vertices, vertices.map(([, y, z]) => [(z + 39) / 78, y / 73]),
  )
  const cheeks = [side('cheek-left', [...left].reverse()), side('cheek-right', right)]
  const flange = right.map((start, i) => {
    const j = (i + 1) % right.length
    const key = padFaces.has(i) ? 'marble-rib-pad' : 'marble-rib-edge'
    return paintedFace('flange-' + i, key, [start, left[i], left[j], right[j]], [[0,0],[1,0],[1,1],[0,1]])
  })
  return {
    id: 'marble-arch-' + label.toLowerCase(),
    name: label + ' 拱形支架 / Arched support',
    faces: [...cheeks, ...flange],
    unfoldRegions: [
      { id: 'left', name: label + ' 左侧片 / Left cheek', faces: [{ faceId: 'cheek-left' }] },
      { id: 'right', name: label + ' 右侧片 / Right cheek', faces: [{ faceId: 'cheek-right' }] },
      { id: 'upper', name: label + ' 上层折边 / Upper stepped edge', faces: flange.slice(0, 7).map(face => ({ faceId: face.id })) },
      { id: 'lower', name: label + ' 下层折边 / Lower stepped edge', faces: flange.slice(7, 13).map(face => ({ faceId: face.id })) },
      { id: 'arch', name: label + ' 拱洞与脚底 / Arch and feet', faces: flange.slice(13).map(face => ({ faceId: face.id })) },
    ],
  }
}

const parts = [trackLayer(false), trackLayer(true), supportRib(-27, 'R1'), supportRib(15, 'R2')]
const vertices=parts.flatMap(part=>part.faces.flatMap(face=>face.vertices3D))
const span=(axis: 0|1|2)=>{
  const values=vertices.map(vertex=>vertex[axis])
  return Math.round((Math.max(...values)-Math.min(...values))*10)/10
}

export const marbleTower: PapercraftModelSchema = {
  version:'2.0',
  id:'switchback-marble-tower',
  name:'折返弹珠塔',
  nameEn:'Switchback marble tower',
  category:'object',
  difficulty:'hard',
  recommendedAge:'14+',
  estimatedTime:'100–150 分钟',
  description:'黄铜色内槽连续折返两次，架在两片镂空拱座上。适配 7–8 毫米圆珠。',
  descriptionEn:'Three brass-toned runs switch back across a pair of open arches and guide a 7–8 mm marble into the catch tray.',
  dimensions:{length:span(2),width:span(0),height:span(1)},
  parts,
  assemblySteps:[
    {text:'分开剪出 A–F 的黄铜色内槽和同字母的枪灰色外衬。沿折线立起挡沿和端挡，把同字母件背面相贴，使印刷面分别朝内和朝外。连接条贴在两层之间。',textEn:'Cut the brass liners A–F and the graphite sleeves with the same letters. Fold the rails and end stops. Glue each pair back to back with both printed sides exposed, keeping the join strips between the layers.'},
    {text:'闭合 R1、R2 拱形支架。沿同号接缝把围边分别贴到两侧片上，保留拱洞，并使两端脚底平贴桌面。',textEn:'Close the R1 and R2 arched supports. Glue the flanges to the side cheeks at the matching seams. Leave each arch open and keep both feet flat on the table.'},
    {text:'以进珠口所在的一侧为左，从每条直槽左端量 15 毫米定位 R1，57 毫米定位 R2。试合直槽和两个转弯，把两拱的六处浅金斜面粘到槽底。滚动面接缝齐平，接珠盘贴桌面。',textEn:'With the loading end at your left, measure 15 mm from the left end of each straight run for R1 and 57 mm for R2. Dry-fit the runs and turns, then glue the six brass seats beneath the straight runs. Keep the rolling seams flush and the catch tray flat.'},
    {text:'胶干后，在平桌上从上端一次放一颗 7–8 毫米圆珠。若接缝有翘边，先压平或从槽底补强。',textEn:'When the glue is dry, place the tower on a level table and try one 7–8 mm marble from the upper end. Flatten any raised joints or reinforce them from below.'},
  ],
}
