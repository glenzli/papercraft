import type { SchemaPart } from '../../../papercraftSchema'
import { boxPart, wheelPart } from '../physicalParts'

type BoxBounds = [x0:number, x1:number, y0:number, y1:number, z0:number, z1:number]

/** Give side walls longitudinal U and vertical V, retaining the outward UV handedness. */
export function decoratedBox(id: string, name: string, bounds: BoxBounds, slot: string, slots: Record<string, string> = {}): SchemaPart {
  const box = boxPart(id, name, ...bounds, slot)
  for (const face of box.faces) {
    face.slotName = slots[face.id] ?? slot
    switch (face.id) {
      case 'wall-1':
      case 'top':
        face.uvCoords = face.uvCoords.map(([u,v]) => [1-v,u])
        break
      case 'wall-3':
      case 'bottom':
        face.uvCoords = face.uvCoords.map(([u,v]) => [v,1-u])
        break
    }
  }
  return box
}

/** A fixed axle cage with matching flat end caps and a separate closing disc for each tyre. */
export function fixedWheelPair(label: 'f' | 'm' | 'r', z: number, inner: number, diameter: number, depth: number, padHalfHeight = 4, rolled = false): SchemaPart[] {
  const row = label.toUpperCase(), centreY = diameter / 2
  const axle = decoratedBox(`axle-${label}`, `车轴盒 ${row} / Axle cage ${row}`,
    [-inner, inner, centreY-padHalfHeight, centreY+padHalfHeight, z-4, z+4], 'expanded_axle',
    { top: `axle_top_${label}`, 'wall-1': `axle_end_${label}r`, 'wall-3': `axle_end_${label}l` })
  const wheels = ([-1, 1] as const).map(side => {
    const wheel = wheelPart(`${label}${side < 0 ? 'l' : 'r'}`, side, inner, z, rolled)
    const mountX = side * inner
    for (const face of wheel.faces) {
      face.vertices3D = face.vertices3D.map(([x, y, vz]) => [mountX+(x-mountX)*depth/8, y*diameter/20, z+(vz-z)*diameter/20])
    }
    return wheel
  })
  return [axle, ...wheels]
}
