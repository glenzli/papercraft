import type { SchemaFace, SchemaPart } from '../../papercraftSchema'
import { mappedPanel } from '../transport/physicalParts'
import type { Vertex } from '../transport/paperShapes'

export const D51_DRIVER_FACE_SLOT = 'd51_driver_relief'
export const D51_DRIVER_PAD_SLOT = 'd51_driver_relief_pad'
export const D51_DRIVER_AXLES = [5, 22, 39, 56]
export const D51_DRIVER_RADIUS = 7.4
export const D51_DRIVER_RAISE = 1.35
export const D51_DRIVER_TOP = 15.1
export const D51_DRIVER_FRONT = D51_DRIVER_AXLES[D51_DRIVER_AXLES.length - 1] + D51_DRIVER_RADIUS
export const D51_DRIVER_REAR = D51_DRIVER_AXLES[0] - D51_DRIVER_RADIUS
const bodySide = 19
const padTop = 11.2

function driverFace(x: number, sign: -1 | 1, name: string): SchemaFace {
  const zStops = D51_DRIVER_AXLES.flatMap(z => [z - D51_DRIVER_RADIUS, z + D51_DRIVER_RADIUS])
  const vertices3D: Vertex[] = [
    [x, D51_DRIVER_TOP, D51_DRIVER_REAR],
    ...zStops.map((z): Vertex => [x, D51_DRIVER_RADIUS, z]),
    [x, D51_DRIVER_TOP, D51_DRIVER_FRONT]
  ]
  const indices: number[] = []
  const triangle = (a: number, b: number, c: number) => {
    if (sign < 0) indices.push(a, b, c)
    else indices.push(a, c, b)
  }
  // Keep one full upper fold. Split the lower beam edge where it meets each wheel.
  for (let index = 1; index <= zStops.length; index++) triangle(0, index, index + 1)

  for (const [wheelIndex, z] of D51_DRIVER_AXLES.entries()) {
    const start = 1 + 2 * wheelIndex
    let previous = vertices3D.length
    for (let index = 1; index < 8; index++) {
      const angle = Math.PI + index * Math.PI / 8
      const arcIndex = vertices3D.length
      vertices3D.push([x, D51_DRIVER_RADIUS * (1 + Math.sin(angle)), z + D51_DRIVER_RADIUS * Math.cos(angle)])
      if (index > 1) triangle(start, previous, arcIndex)
      previous = arcIndex
    }
    triangle(start, previous, start + 1)
  }
  return {
    id: 'drivers', name, slotName: D51_DRIVER_FACE_SLOT, vertices3D, vertices2D: [], indices,
    uvCoords: vertices3D.map(([, y, z]) => [
      (z - D51_DRIVER_REAR) / (D51_DRIVER_FRONT - D51_DRIVER_REAR), y / D51_DRIVER_TOP,
    ])
  }
}

function driverSide(sign: -1 | 1): SchemaPart {
  const side = sign < 0 ? 'left' : 'right'
  const name = sign < 0 ? '左侧四轴动轮 / Left driving wheels' : '右侧四轴动轮 / Right driving wheels'
  const x = sign * (bodySide + D51_DRIVER_RAISE)
  const wallX = sign * bodySide
  const bridge: Vertex[] = [
    [x, D51_DRIVER_TOP, D51_DRIVER_REAR], [x, D51_DRIVER_TOP, D51_DRIVER_FRONT],
    [wallX, padTop, D51_DRIVER_FRONT], [wallX, padTop, D51_DRIVER_REAR],
  ]
  const pad: Vertex[] = [
    [wallX, padTop, D51_DRIVER_REAR], [wallX, padTop, D51_DRIVER_FRONT],
    [wallX, 6.2, D51_DRIVER_FRONT], [wallX, 6.2, D51_DRIVER_REAR],
  ]
  if (sign === 1) {
    bridge.reverse()
    pad.reverse()
  }
  return {
    id: `d51-drivers-${side}`, name, isAccessory: true,
    faces: [
      driverFace(x, sign, name),
      mappedPanel('bridge', D51_DRIVER_PAD_SLOT, bridge, '内折立边 / Relief fold'),
      mappedPanel('mount', D51_DRIVER_PAD_SLOT, pad, '车侧贴翼 / Mounting tab'),
    ]
  }
}

export const d51DriverReliefs = [driverSide(-1), driverSide(1)]
