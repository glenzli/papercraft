import { detailedTrainBogies } from './detailedTrainBogies'

export function cr400Bogies(rearZ: number, frontZ: number, maxFlangeZ?: number) {
  return detailedTrainBogies('cr400', rearZ, frontZ, {
    foldX: 17.75,
    foldY: 9,
    flangeX: 19,
    flangeY: 12,
    maxFlangeZ,
  })
}
