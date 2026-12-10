import { footprintSolid } from '../transport/physicalParts'
import { animalConsist, animalFlange, animalShell, level, wedgeBeak, withSeparateCaps } from './animalParts'

const front = {
  slot: 'penguin-front',
  project: ([x, y]: [number, number, number]): [number, number] => [(x + 20) / 40, (y - 6) / 67]
}
const wingMount = {
  slot: 'penguin-wing-mount',
  project: ([, y, z]: [number, number, number]): [number, number] => [(z + 9) / 18, (y - 20) / 21]
}

const torso = animalShell(
  'penguin-body', '企鹅躯干 / Penguin body',
  [level(6, 13, 10), level(20, 20, 15), level(41, 16, 13), level(58, 16, 13), level(73, 8, 6)],
  (band, side) => {
    if (band === 1 && (side === 2 || side === 6)) return wingMount
    return side === 0 || side === 1 || side === 7 ? front : 'penguin-back'
  },
  'animal-glue', 'penguin-back'
)
const body = withSeparateCaps(torso, { start: '躯干底板 / Body floor', end: '企鹅头顶 / Crown' }, [
  { name: '身片 A / Body panel A', sides: [0, 1, 2, 3] },
  { name: '身片 B / Body panel B', sides: [4, 5, 6, 7] }
])

const feet = footprintSolid('penguin-feet', '双脚底座 / Two-foot base', [
  [-15, -11], [15, -11], [18, 10], [14, 21], [6, 22], [0, 15], [-6, 22], [-14, 21], [-18, 10]
], 0, 6, 'penguin-feet')

function flipper(sign: number) {
  const sideAt = (y: number) => sign * (20 - (y - 20) * 4 / 21)
  const bladeAt = (y: number) => sideAt(37) + sign * (37 - y) * .46
  return animalFlange(
    sign < 0 ? 'penguin-left-wing' : 'penguin-right-wing',
    sign < 0 ? '左鳍翼 / Left flipper' : '右鳍翼 / Right flipper', 'penguin-flipper',
    [[sideAt(37), 37, 6], [sideAt(37), 37, -6], [bladeAt(20), 20, -13], [bladeAt(13), 13, -10], [bladeAt(18), 18, 0]],
    [sideAt(30), 30, 6], [sideAt(30), 30, -6], sign > 0
  )
}

export const penguinConsist = animalConsist({
  id: 'little-penguin',
  name: '小企鹅',
  nameEn: 'Little penguin',
  description: '有白色肚皮、橙色小喙和两片外伸鳍翼的站立企鹅。',
  descriptionEn: 'Standing penguin with a white belly, a small orange bill and two outstretched flippers.',
  difficulty: 'medium',
  recommendedAge: '10+',
  estimatedTime: '35–50 分钟',
  parts: [body, feet, wedgeBeak('penguin-bill', '橙色小喙 / Orange bill', 13, 48, 5, 7, 9), flipper(-1), flipper(1)],
  assemblySteps: [
    { text: '沿编号闭合企鹅躯干。将平底对准双脚底座的中央，两个橙色脚尖朝向白色肚皮。', textEn: 'Close the body by seam number. Centre the flat body bottom on the foot base with both orange toes facing the white belly.' },
    { text: '将小喙围成折面短锥，宽端粘在双眼下方的虚线框内。', textEn: 'Fold the bill into its short faceted cone. Glue the broad end within the dashed outline below the eyes.' },
    { text: '将鳍翼的安装翼折回，贴在左右侧虚线框内。鳍尖朝下、向背后伸出；标记面朝外。', textEn: 'Fold back each flipper’s mounting flange and glue it inside the matching side outline. Point flipper tips down and back with the printed sides facing out.' }
  ]
})
