import { boxPart } from '../transport/physicalParts'
import { animalConsist, animalFlange, animalShell, bodySection, withSeparateCaps } from './animalParts'
import type { Vertex } from '../transport/paperShapes'

const torso = animalShell('fox-body', '狐狸躯干 / Fox body', [
  bodySection(-37, 9, 19, 18), bodySection(-22, 14, 15, 24),
  bodySection(20, 15, 15, 25), bodySection(34, 10, 19, 20)
], (_, side) => side === 0 ? {
  slot: 'fox-belly',
  project: ([x, , z]: Vertex): [number, number] => [(x + 15) / 30, (z + 37) / 71]
} : side === 1 || side === 7 ? 'fox-underfur' : 'fox-fur', 'fox-tail-position', 'fox-head-position')
const body = withSeparateCaps(torso, { start: '尾部安装面 / Tail mount', end: '头部安装面 / Head mount' })

const profile = {
  slot: 'fox-profile',
  project: ([, y, z]: Vertex): [number, number] => [(z - 34) / 26, (y - 22) / 27]
}
const crown = {
  slot: 'fox-crown',
  project: ([x, , z]: Vertex): [number, number] => [(x + 9) / 18, (z - 34) / 12]
}
const head = animalShell('fox-head', '尖吻头部 / Tapered head', [
  bodySection(34, 12, 22, 27), bodySection(46, 11, 25, 24), bodySection(60, 6, 27, 15, .5)
], (band, side) => side === 4 ? (band === 0 ? crown : 'fox-fur') : side === 0 ? 'fox-underfur' : profile,
'animal-glue', 'fox-nose')

function ear(sign: number) {
  return animalFlange(
    sign < 0 ? 'fox-left-ear' : 'fox-right-ear',
    sign < 0 ? '左尖耳 / Left pointed ear' : '右尖耳 / Right pointed ear',
    { slot: 'fox-ear', project: ([x, y]) => [(sign * x - 2) / 11, (y - 49) / 16] },
    [[sign * 2, 49, 42], [sign * 7, 49, 42], [sign * 13, 65, 42], [sign * 6, 61, 42]],
    [sign * 2, 49, 36], [sign * 7, 49, 36], sign < 0
  )
}

const tailShell = animalShell('fox-tail', '蓬松长尾 / Bushy tail', [
  bodySection(-37, 7, 21, 14, .5), bodySection(-48, 10, 23, 18),
  bodySection(-65, 9, 30, 16), bodySection(-84, 5, 32, 16, .5)
], (band) => band === 2 ? 'fox-tail-tip' : 'fox-fur', 'animal-glue', 'fox-tail-tip')
const tail = withSeparateCaps(tailShell, { start: '尾根 / Tail root', end: '尾尖 / Tail tip' })

function leg(sign: number, front: boolean) {
  const [x0, x1] = sign < 0 ? [-10, -3] : [3, 10]
  const rootZ = front ? 12 : -22
  const legName = front ? '前腿 / Foreleg' : '后腿 / Hindleg'
  const part = boxPart(`fox-${front ? 'fore' : 'hind'}-${sign < 0 ? 'left' : 'right'}`, legName, x0, x1, 0, 15, rootZ, rootZ + 8, 'fox-leg')
  part.faces[1].slotName = 'animal-glue'
  return part
}

export const foxConsist = animalConsist({
  id: 'red-fox',
  name: '赤狐',
  nameEn: 'Red fox',
  description: '四条深色腿支撑折面身躯，有独立尖耳、收尖口鼻和蓬松白尾尖。',
  descriptionEn: 'A faceted fox on four dark legs, with separate pointed ears, a tapered muzzle and a bushy white tail tip.',
  difficulty: 'medium',
  recommendedAge: '12+',
  estimatedTime: '55–75 分钟',
  parts: [body, head, ear(-1), ear(1), tail, ...[-1, 1].flatMap(sign => [leg(sign, true), leg(sign, false)])],
  assemblySteps: [
    { text: '沿接缝号码闭合躯干、头部、尾巴与四条腿，先留各部分的大端作为最后封口。', textEn: 'Close the body, head, tail and each leg by seam number. Leave a broad end open to complete each piece last.' },
    { text: '把四条腿的标记端贴在腹部四个虚线框内。待胶干前先让四足在桌面上找平。', textEn: 'Glue the marked ends of the four legs within the belly outlines. Set the fox down on a flat surface while the glue sets so all four feet align.' },
    { text: '仅在躯干前部虚线框内涂胶，贴合头部后端，尖吻在上方伸出。将耳根安装翼向后折，粘在头顶两处框内，深色耳内侧朝前。', textEn: 'Apply glue to the marked area on the body’s front and attach the head there with its muzzle raised. Fold the ear mounting flanges back into the two crown outlines, with the dark interiors forward.' },
    { text: '尾巴深橙色宽端贴在躯干后部虚线框内，让白色尾尖向斜上方伸出。', textEn: 'Glue the broad orange tail root within the body’s rear outline, with the white tip pointing up and back.' }
  ]
})
