import { ShapeUtils, Vector2 } from 'three'
import type { ConsistCarItem } from '../../models/consistManager'
import { projectPhysicalMark } from '../../paper/interiorMarks'
import type { PaperTriangle } from '../../paper/types'
import { loadPapercraftFromSchema } from '../modelLoader'
import { mappedPanel } from '../models/transport/physicalParts'
import type { PapercraftModelSchema, SchemaAccessory, SchemaFace } from '../papercraftSchema'

export const RAIL_COUPLER_ID = 'rail-underfloor-coupler'
export const RAIL_COUPLER_GAP_MM = 8
const padDepth = 10
const padHalfWidth = 5
const neckHalfWidth = 3
const epsilon = 1e-5

interface Floor {
  y: number
  front: number
  rear: number
  direction: 1 | -1
  triangles: PaperTriangle[]
}

function flatFloor(car: ConsistCarItem): Floor | undefined {
  const body = car.modelData.paperModel?.surfaces[0]
  if (!body) return
  const y = Math.min(...body.vertices.map(vertex => vertex.y))
  const triangles = body.triangles.filter(triangle => triangle.normal.y < -.9999 &&
    triangle.vertices.every(vertex => Math.abs(vertex.y - y) < epsilon))
  if (!triangles.length) return
  const direction = car.rotationY === Math.PI ? -1 : 1
  const z = triangles.flatMap(triangle => triangle.vertices.map(vertex => direction * vertex.z))
  return { y, front: Math.max(...z), rear: Math.min(...z), direction, triangles }
}

function fitsPad(floor: Floor, end: number, towardInterior: 1 | -1): boolean {
  return [-padHalfWidth, 0, padHalfWidth].every(x =>
    [0, padDepth / 2, padDepth].every(depth => {
      const point = { x, y: floor.y, z: (end + depth * towardInterior) * floor.direction }
      return floor.triangles.some(triangle => {
        const uv = projectPhysicalMark(point, triangle)
        return uv && uv.x >= -epsilon && uv.y >= -epsilon && uv.x + uv.y <= 1 + epsilon
      })
    })
  )
}

const coupledSchemas = new WeakMap<PapercraftModelSchema, Map<Floor['direction'], PapercraftModelSchema>>()
const railPrintSchemas = new WeakMap<PapercraftModelSchema, PapercraftModelSchema>()

const retiredDrawbarSlits = new Map<string, { partId: string; floorZ?: number[]; layoutY?: number[] }>([
  ['cr400-head-master', { partId: 'cr400-master-head-body', floorZ: [-80, 80], layoutY: [66, 236] }],
  ['cr400-middle-master', { partId: 'cr400-master-mid-body', layoutY: [78, 218] }],
  ['haruka-281-pro-head', { partId: 'haruka-281-pro-head-body', floorZ: [-78] }],
  ['haruka-281-pro-middle', { partId: 'haruka-281-pro-middle-body', floorZ: [-78, 78] }],
  ['rapit-50000-pro-head', { partId: 'rapit-50000-pro-head-body', floorZ: [-78] }],
  ['rapit-50000-pro-middle', { partId: 'rapit-50000-pro-middle-body', floorZ: [-78, 78] }]
])

/** Match the former drawbar cuts by source geometry so other floor cuts stay printable. */
function withUnslottedFloor(schema: PapercraftModelSchema): PapercraftModelSchema {
  const slits = retiredDrawbarSlits.get(schema.id)
  if (!slits) return schema
  const cached = railPrintSchemas.get(schema)
  if (cached) return cached
  const body = schema.parts.find(part => part.id === slits.partId)
  if (!body) return schema
  const faces = body.faces.map(face => {
    if (face.slotName !== 'bottom') return face
    const cuts3D = face.cuts3D?.filter(([a, b]) => !(
      slits.floorZ?.includes(a[2]) && a[2] === b[2] && a[1] === 0 && b[1] === 0 &&
      Math.min(a[0], b[0]) === -4.5 && Math.max(a[0], b[0]) === 4.5
    ))
    const creases = face.creases?.filter(({ type, p1, p2 }) => !(
      type === 'cut' && slits.layoutY?.includes(p1.y) && p1.y === p2.y &&
      Math.min(p1.x, p2.x) === 28.5 && Math.max(p1.x, p2.x) === 37.5
    ))
    return cuts3D?.length === face.cuts3D?.length && creases?.length === face.creases?.length
      ? face : { ...face, cuts3D, creases }
  })
  const result = faces.every((face, index) => face === body.faces[index])
    ? schema : { ...schema, parts: schema.parts.map(part => part === body ? { ...part, faces } : part) }
  railPrintSchemas.set(schema, result)
  return result
}

function withFloorConnector(schema: PapercraftModelSchema, floor: Floor): PapercraftModelSchema {
  const variants = coupledSchemas.get(schema) ?? new Map<Floor['direction'], PapercraftModelSchema>()
  const cached = variants.get(floor.direction)
  if (cached) return cached
  const edge = floor.rear
  const next = edge - RAIL_COUPLER_GAP_MM
  const far = next - padDepth
  const near = edge + padDepth
  const outline: [number, number][] = [
    [-padHalfWidth, far], [padHalfWidth, far], [padHalfWidth, next], [neckHalfWidth, next],
    [neckHalfWidth, edge], [padHalfWidth, edge], [padHalfWidth, near], [-padHalfWidth, near],
    [-padHalfWidth, edge], [-neckHalfWidth, edge], [-neckHalfWidth, next], [-padHalfWidth, next]
  ]
  if (floor.direction === -1) outline.reverse()
  const name = '车底连接片 / Underfloor link'
  const connector = {
    id: RAIL_COUPLER_ID,
    name,
    isAccessory: true,
    faces: [mappedPanel('strip', 'coupler', outline.map(([x,z]) => [x, floor.y, z * floor.direction]), name)]
  }
  const result = { ...schema, parts: [...schema.parts, connector] }
  variants.set(floor.direction, result)
  coupledSchemas.set(schema, variants)
  return result
}

/** Use the real mating floor edges to position each joint and put one link on its leading car. */
export function attachRailCouplers(cars: ConsistCarItem[]): ConsistCarItem[] {
  if (cars.length < 2) return cars
  const floors = cars.map(flatFloor)
  if (!floors.every((floor, index) => floor && (
    index === 0 || fitsPad(floor, floor.front, -1) && Math.abs(floor.y - floors[index - 1]!.y) < epsilon
  ) && (index === floors.length - 1 || fitsPad(floor, floor.rear, 1)))) return cars

  let offsetMm = cars[0].spacingOffsetZ / .01
  return cars.map((car, index) => {
    const floor = floors[index]!
    if (index) offsetMm += floors[index - 1]!.rear - RAIL_COUPLER_GAP_MM - floor.front
    const floorSchema = withUnslottedFloor(car.schema)
    const schema = index < cars.length - 1 ? withFloorConnector(floorSchema, floor) : floorSchema
    const modelData = schema === car.schema
      ? car.modelData
      : { ...loadPapercraftFromSchema(schema), name: car.modelData.name }
    return { ...car, schema, modelData, spacingOffsetZ: offsetMm * .01 }
  })
}

// Retained for imported assemblies which used the legacy loose connectors.
function drawbarFace(number:number,positionZ:number):SchemaFace {
  const outline:[number,number][]=[[-9,-14],[9,-14],[9,-8],[3,-8],[3,8],[9,8],[9,14],[-9,14],[-9,8],[-3,8],[-3,-8],[-9,-8]]
  return {id:`coupler_tongue_${number}`,name:`工字活动牵引挂钩 (${number})`,slotName:'coupler',
    vertices3D:outline.map(([x,z])=>[x,1,z+positionZ]),vertices2D:outline.map(([x,z])=>[x+10+(number-1)*22,z+16]),
    uvCoords:outline.map(([x,z])=>[(x+9)/18,(14-z)/28]),indices:ShapeUtils.triangulateShape(outline.map(([x,y])=>new Vector2(x,y)),[]).flat()}
}
const drawbars=[drawbarFace(1,-22),drawbarFace(2,22)]
export const couplerDrawbarAccessory:SchemaAccessory={
  id:'coupler_drawbar_pair',name:'T型活动牵引挂钩 (2枚)',slotName:'coupler',position3D:[0,2,0],
  vertices3D:drawbars.flatMap(f=>f.vertices3D),uvCoords:drawbars.flatMap(f=>f.uvCoords),
  indices:drawbars.flatMap((f,i)=>f.indices.map(v=>v+i*12)),faces:drawbars,
  layout2D:{x:170,y:70,width:44,height:30}
}
