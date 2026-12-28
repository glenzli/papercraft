import type { SchemaPart } from '../../../papercraftSchema'
import { mappedPanel } from '../physicalParts'

/** Sweep an open, foldable strip along Z. Consecutive bands share a score line. */
export function foldedStrip(
  id: string, name: string, rear: number, front: number,
  profile: [number, number][], slots: string[],
): SchemaPart {
  return {
    id, name, isAccessory: true,
    faces: profile.slice(0, -1).map(([x, y], index) => {
      const [nextX, nextY] = profile[index + 1]
      const face = mappedPanel(`band-${index}`, slots[index], [
        [x, y, rear], [x, y, front], [nextX, nextY, front], [nextX, nextY, rear],
      ])
      face.uvCoords = [[0,0],[1,0],[1,1],[0,1]]
      return face
    }),
  }
}
