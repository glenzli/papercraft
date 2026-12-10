import type { SchemaPart } from '../../papercraftSchema'
import { mappedPanel } from '../transport/physicalParts'
import type { Vertex } from '../transport/paperShapes'

export const TRAIN_BOGIE_STYLES = ['cr400', 'gse', 'haruka', 'rapit'] as const
export type TrainBogieStyle = typeof TRAIN_BOGIE_STYLES[number]
export const BOGIE_PANEL_SIZE = { length: 24, height: 9 } as const
export const BOGIE_WHEEL_GEOMETRY = { axleOffset: 7.3, radius: 4 } as const

interface SkirtFlange {
  foldX: number
  foldY: number
  flangeX: number
  flangeY: number
  minFlangeZ?: number
  maxFlangeZ?: number
  longitudinalSlope?: number
  faceFlare?: number
}

export function trainBogieSlots(style: TrainBogieStyle) {
  return { face: `${style}_bogie_face`, mount: `${style}_bogie_mount` }
}

const halfLength = BOGIE_PANEL_SIZE.length / 2
const { height } = BOGIE_PANEL_SIZE
const { axleOffset, radius } = BOGIE_WHEEL_GEOMETRY

function lowerWheelArc(axle: number): [number, number][] {
  return Array.from({ length: 7 }, (_, segment) => {
    const angle = Math.PI + segment * Math.PI / 6
    return [axle + radius * Math.cos(angle), radius * (1 + Math.sin(angle))]
  })
}

// The two arcs meet the rails at y=0 and share the original full-width skirt hinge.
const wheelOutline: [number, number][] = [
  [-halfLength, height], [-halfLength, 6.2],
  ...lowerWheelArc(-axleOffset),
  [-2.8, 5.2], [2.8, 5.2],
  ...lowerWheelArc(axleOffset),
  [halfLength, 6.2], [halfLength, height],
]

function bogiePanel(style: TrainBogieStyle, sign: -1 | 1, z: number, end: 'front' | 'rear', skirt: SkirtFlange): SchemaPart {
  const side = sign === -1 ? 'left' : 'right'
  const label = `${sign === -1 ? '左' : '右'}${end === 'front' ? '前' : '后'}轮组 / ${end === 'front' ? 'F' : 'R'}${sign === -1 ? 'L' : 'R'} bogie`
  const { foldX, foldY, flangeX, flangeY, longitudinalSlope = 0, faceFlare = 0 } = skirt
  const taper = (x: number, pointZ: number) => sign * (x + longitudinalSlope * (pointZ - z))
  const plate: Vertex[] = wheelOutline.map(([offset, y]) => [taper(foldX + faceFlare * (height - y), z + offset), foldY - height + y, z + offset])
  const z0 = Math.max(z - halfLength, skirt.minFlangeZ ?? -Infinity)
  const z1 = Math.min(z + halfLength, skirt.maxFlangeZ ?? Infinity)
  const mount: Vertex[] = [
    [taper(foldX, z0), foldY, z0], [taper(foldX, z1), foldY, z1],
    [taper(flangeX, z1), flangeY, z1], [taper(flangeX, z0), flangeY, z0],
  ]
  if (sign === 1) {
    plate.reverse()
    mount.reverse()
  }
  const slots = trainBogieSlots(style)
  const face = mappedPanel('side', slots.face, plate, label)
  face.uvCoords = plate.map(([, y, pz]) => [(pz - z + halfLength) / BOGIE_PANEL_SIZE.length, (y - foldY + height) / height])
  return {
    id: `${style}-bogie-${side}-${end}`,
    name: label,
    isAccessory: true,
    faces: [face, mappedPanel('mount', slots.mount, mount, '下裙贴翼 / Skirt flange')]
  }
}

export function detailedTrainBogies(style: TrainBogieStyle, rearZ: number, frontZ: number, rearSkirt: SkirtFlange, frontSkirt = rearSkirt): SchemaPart[] {
  return [
    bogiePanel(style, -1, rearZ, 'rear', rearSkirt),
    bogiePanel(style, 1, rearZ, 'rear', rearSkirt),
    bogiePanel(style, -1, frontZ, 'front', frontSkirt),
    bogiePanel(style, 1, frontZ, 'front', frontSkirt),
  ]
}
