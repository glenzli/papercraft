import type { SchemaPart } from '../../papercraftSchema'
import { mappedPanel } from './physicalParts'
import type { Vertex } from './paperShapes'

export const BUS_WHEEL_FACE_SLOT = 'bus_wheel_relief'
export const BUS_WHEEL_PAD_SLOT = 'bus_wheel_relief_pad'

export const BUS_WHEEL_RADIUS = 8.3
export const BUS_WHEEL_AXLE_Y = 3.8
export const BUS_WHEEL_RELIEF = 1.6
const foldHalfSpan = 4.3
const wheelTop = BUS_WHEEL_AXLE_Y + Math.sqrt(BUS_WHEEL_RADIUS ** 2 - foldHalfSpan ** 2)
const padTop = wheelTop - 3.4
const padBottom = 1.8

export type BusWheelLayout = {
  length: number
  halfWidth: number
  bodyHeight: number
  axles: readonly { label: 'F' | 'M' | 'R'; z: number }[]
}

export const cityBusWheels: BusWheelLayout = {
  length: 150, halfWidth: 20, bodyHeight: 44,
  axles: [{ label: 'F', z: 42 }, { label: 'R', z: -42 }]
}
export const articulatedFrontWheels: BusWheelLayout = {
  length: 110, halfWidth: 20, bodyHeight: 44,
  axles: [{ label: 'F', z: 29 }, { label: 'M', z: -35 }]
}
export const articulatedRearWheels: BusWheelLayout = {
  length: 105, halfWidth: 20, bodyHeight: 44,
  axles: [{ label: 'R', z: -17 }]
}
export const doubleDeckerBusWheels: BusWheelLayout = {
  length: 135, halfWidth: 18, bodyHeight: 56,
  axles: [{ label: 'F', z: 43 }, { label: 'M', z: -32 }, { label: 'R', z: -51 }]
}

export function busWheelLayout(consistId: string | undefined, isTail: boolean): BusWheelLayout | undefined {
  switch (consistId) {
    case 'city-bus-consist': return cityBusWheels
    case 'articulated-bus-consist': return isTail ? articulatedRearWheels : articulatedFrontWheels
    case 'double-decker-bus-consist': return doubleDeckerBusWheels
  }
}

export function busWheelDimensions(layout: BusWheelLayout, bodyTop = layout.bodyHeight) {
  return {
    length: layout.length,
    width: 2 * (layout.halfWidth + BUS_WHEEL_RELIEF),
    height: bodyTop + BUS_WHEEL_RADIUS - BUS_WHEEL_AXLE_Y
  }
}

function wheelRelief(halfWidth: number, sign: -1 | 1, { z, label }: BusWheelLayout['axles'][number]): SchemaPart {
  const partLabel = `${label}${sign < 0 ? 'L' : 'R'}`
  const name = `轮片 ${partLabel} / Wheel ${partLabel}`
  const contactX = sign * halfWidth
  const rimX = contactX + sign * BUS_WHEEL_RELIEF
  const z0 = z - foldHalfSpan
  const z1 = z + foldHalfSpan
  const start = Math.acos(foldHalfSpan / BUS_WHEEL_RADIUS)
  const profile: Vertex[] = Array.from({ length: 19 }, (_, index) => {
    if (index === 0) return [rimX, wheelTop, z1]
    if (index === 18) return [rimX, wheelTop, z0]
    const angle = start - (Math.PI + 2 * start) * index / 18
    return [rimX, BUS_WHEEL_AXLE_Y + BUS_WHEEL_RADIUS * Math.sin(angle), z + BUS_WHEEL_RADIUS * Math.cos(angle)]
  })
  // The broad bridge folds down behind the wheel to create relief with two scores.
  const bridge: Vertex[] = [
    [rimX, wheelTop, z1], [rimX, wheelTop, z0],
    [contactX, padTop, z0], [contactX, padTop, z1],
  ]
  const pad: Vertex[] = [
    [contactX, padTop, z1], [contactX, padTop, z0],
    [contactX, padBottom, z0], [contactX, padBottom, z1],
  ]
  if (sign < 0) {
    profile.reverse()
    bridge.reverse()
    pad.reverse()
  }
  const wheel = mappedPanel('wheel', BUS_WHEEL_FACE_SLOT, profile, name)
  wheel.uvCoords = profile.map(([, y, wheelZ]) => [
    .5 + (wheelZ - z) / (2 * BUS_WHEEL_RADIUS),
    .5 + (y - BUS_WHEEL_AXLE_Y) / (2 * BUS_WHEEL_RADIUS),
  ])
  return {
    id: `bus-relief-${partLabel.toLowerCase()}`, name, isAccessory: true,
    faces: [
      wheel,
      mappedPanel('bridge', BUS_WHEEL_PAD_SLOT, bridge, '内折立边 / Relief fold'),
      mappedPanel('mount', BUS_WHEEL_PAD_SLOT, pad, '背贴翼 / Mounting tab'),
    ]
  }
}

export function busWheelReliefs(layout: BusWheelLayout): SchemaPart[] {
  return layout.axles.flatMap(axle => [
    wheelRelief(layout.halfWidth, -1, axle),
    wheelRelief(layout.halfWidth, 1, axle),
  ])
}

export const busWheelAssemblyStep = {
  text: '剪下独立轮片，沿两条折线把窄立边与贴翼折到印花面后方。按车身下沿的轮位标记粘贴，轮面朝外；只在贴翼背面涂胶，保持各轮底缘齐平。',
  textEn: 'Cut the wheel panels. Score both hinges to tuck the narrow bridge and glue tab behind the printed tyre. Fit each tab at its side-panel mark, wheels outward and bottom edges aligned. Apply glue only to the backs of the tabs.'
}
