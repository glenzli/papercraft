import type { SchemaPart } from '../../papercraftSchema'
import { mappedPanel } from './physicalParts'
import type { Vertex } from './paperShapes'

export const BUS_WHEEL_FACE_SLOT = 'bus_wheel_relief'
export const BUS_WHEEL_PAD_SLOT = 'bus_wheel_relief_pad'

export const BUS_WHEEL_RADIUS = 8.3
export const BUS_WHEEL_AXLE_Y = 3.8
export const BUS_WHEEL_RELIEF = 1.6
const foldHalfSpan = 4.3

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

interface WheelRelief {
  radius: number
  axleY: number
  relief: number
  hingeHalfWidth: number
  bridgeDrop: number
  padBottom: number
  wheelSlot: string
  padSlot: string
  partPrefix: string
}

const standardWheel: WheelRelief = {
  radius: BUS_WHEEL_RADIUS, axleY: BUS_WHEEL_AXLE_Y, relief: BUS_WHEEL_RELIEF,
  hingeHalfWidth: foldHalfSpan, bridgeDrop: 3.4, padBottom: 1.8,
  wheelSlot: BUS_WHEEL_FACE_SLOT, padSlot: BUS_WHEEL_PAD_SLOT, partPrefix: 'bus-relief',
}

export function foldedWheelRelief(halfWidth: number, sign: -1 | 1, z: number, label: string, geometry = standardWheel): SchemaPart {
  const partLabel = `${label}${sign < 0 ? 'L' : 'R'}`
  const name = `轮片 ${partLabel} / Wheel ${partLabel}`
  const {radius,axleY,relief,hingeHalfWidth,bridgeDrop,padBottom,wheelSlot,padSlot,partPrefix}=geometry
  const contactX = sign * halfWidth
  const rimX = contactX + sign * relief
  const z0 = z - hingeHalfWidth
  const z1 = z + hingeHalfWidth
  const wheelTop = axleY + Math.sqrt(radius**2-hingeHalfWidth**2)
  const padTop = wheelTop-bridgeDrop
  const start = Math.acos(hingeHalfWidth / radius)
  const profile: Vertex[] = Array.from({ length: 19 }, (_, index) => {
    if (index === 0) return [rimX, wheelTop, z1]
    if (index === 18) return [rimX, wheelTop, z0]
    const angle = start - (Math.PI + 2 * start) * index / 18
    return [rimX, axleY + radius * Math.sin(angle), z + radius * Math.cos(angle)]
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
  const wheel = mappedPanel('wheel', wheelSlot, profile, name)
  wheel.uvCoords = profile.map(([, y, wheelZ]) => [
    .5 + (wheelZ - z) / (2 * radius),
    .5 + (y - axleY) / (2 * radius),
  ])
  return {
    id: `${partPrefix}-${partLabel.toLowerCase()}`, name, isAccessory: true,
    faces: [
      wheel,
      mappedPanel('bridge', padSlot, bridge, '内折立边 / Relief fold'),
      mappedPanel('mount', padSlot, pad, '背贴翼 / Mounting tab'),
    ]
  }
}

export function busWheelReliefs(layout: BusWheelLayout): SchemaPart[] {
  return layout.axles.flatMap(({z,label}) => [
    foldedWheelRelief(layout.halfWidth, -1, z, label),
    foldedWheelRelief(layout.halfWidth, 1, z, label),
  ])
}

export const busWheelAssemblyStep = {
  text: '剪下独立轮片，沿两条折线把窄立边与贴翼折到印花面后方。按车身下沿的轮位标记粘贴，轮面朝外；只在贴翼背面涂胶，保持各轮底缘齐平。',
  textEn: 'Cut the wheel panels. Score both hinges to tuck the narrow bridge and glue tab behind the printed tyre. Fit each tab at its side-panel mark, wheels outward and bottom edges aligned. Apply glue only to the backs of the tabs.'
}
