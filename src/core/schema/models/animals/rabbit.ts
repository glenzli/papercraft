import { animalConsist, animalShell, level, withSeparateCaps } from './animalParts'
import type { Vertex } from '../transport/paperShapes'
import type { SchemaPart } from '../../papercraftSchema'

const isFront = (side: number) => side === 0 || side === 1 || side === 7

function withDetachedCap(part: SchemaPart, cap: 'start' | 'end', name: string): SchemaPart {
  return {
    ...part,
    unfoldRegions: [
      { id: cap, name, faces: [{ faceId: cap }] },
      { id: 'shell', name: part.name, faces: part.faces.filter(face => face.id !== cap).map(face => ({ faceId: face.id })) }
    ]
  }
}

const chest = {
  slot: 'rabbit-chest',
  project: ([x, y]: Vertex): [number, number] => [(x + 24) / 48, y / 55]
}
const backMount = {
  slot: 'rabbit-back-mount',
  project: ([x, y]: Vertex): [number, number] => [(x + 13.2) / 26.4, (y - 10) / 18]
}
const flankMount = {
  slot: 'rabbit-flank-mount',
  project: ([, y, z]: Vertex): [number, number] => [(z + 25.3) / 28.6, (y - 10) / 18]
}
const neckMount = {
  slot: 'rabbit-neck-mount',
  project: ([x, , z]: Vertex): [number, number] => [(x + 12) / 24, (z + 14) / 26]
}
const crown = {
  slot: 'rabbit-crown',
  project: ([x, , z]: Vertex): [number, number] => [(x + 12) / 24, (z + 2) / 18]
}
const body = withSeparateCaps(
  animalShell('rabbit-body', '圆背躯干 / Rounded body', [
    level(0, 18, 19, -4),
    level(10, 24, 26, -11),
    level(28, 24, 26, -11),
    level(43, 20, 22, -7),
    level(55, 12, 13, -1)
  ], (band, side) => {
    if (isFront(side)) return chest
    if (band === 1 && side === 4) return backMount
    if (band === 1 && (side === 2 || side === 6)) return flankMount
    return 'rabbit-fur'
  }, 'rabbit-floor', neckMount),
  { start: '身底 / Body floor', end: '头部安装面 / Head mount' }
)

const faceFur = {
  slot: 'rabbit-face',
  project: ([x, y]: Vertex): [number, number] => [(x + 18) / 36, (y - 55) / 28]
}
const head = withDetachedCap(
  animalShell('rabbit-head', '宽颊头部 / Rounded head', [
    level(55, 10, 10, 0),
    level(62, 15.6, 17, 9),
    level(71, 17.6, 18, 8),
    level(78, 15.5, 15, 8),
    level(83, 12, 9, 7)
  ], (_, side) => isFront(side) ? faceFur : 'rabbit-fur', 'animal-glue', crown),
  'start', '下颌安装面 / Neck contact'
)

// Wide top and base facets provide working space for the folds on the small accents.
function accentSection(z: number, centerX: number, w: number, bottom: number, height: number): Vertex[] {
  return [
    [centerX - .6 * w, bottom, z],
    [centerX + .6 * w, bottom, z],
    [centerX + w, bottom + height / 2, z],
    [centerX + .6 * w, bottom + height, z],
    [centerX - .6 * w, bottom + height, z],
    [centerX - w, bottom + height / 2, z]
  ]
}

const muzzleWidth = 6.8
const muzzleHeight = 9 * muzzleWidth / 8.2
const nose = {
  slot: 'rabbit-nose',
  project: ([x, y]: Vertex): [number, number] => [(x + muzzleWidth) / (2 * muzzleWidth), (y - 62.8) / muzzleHeight]
}
const muzzle = withDetachedCap(animalShell('rabbit-muzzle', '立体鼻口 / Sculpted muzzle', [
  accentSection(26, 0, 8.2, 62, 9),
  accentSection(35, 0, muzzleWidth, 62.8, muzzleHeight)
], (_, side) => side === 0 || side === 1 || side === 5 ? 'rabbit-muzzle-shadow' : 'rabbit-muzzle',
'animal-glue', nose), 'end', '鼻面 / Nose panel')

function ear(sign: number) {
  const height = sign < 0 ? 40 : 45
  const sway = sign < 0 ? 8.8 : 6.8
  const centerX = (y: number) => 6.2 + sway * (y - 83) / height
  const outline = [[-3.2, 0], [3.2, 0], [4.9, .27], [5.0, .76], [2.5, 1], [-2.4, 1], [-4.8, .78], [-4.6, .30]]
  const section = (baseZ: number): Vertex[] => outline.map(([x, progress]) => {
    const y = 83 + progress * height
    return [sign * (x + centerX(y)), y, baseZ - 4 * progress]
  })
  const lining = {
    slot: 'rabbit-ear-lining',
    project: ([x, y]: Vertex): [number, number] => [.5 + (sign * x - centerX(y)) / 12, (y - 83) / height]
  }
  return withSeparateCaps(
    animalShell(sign < 0 ? 'rabbit-left-ear' : 'rabbit-right-ear',
      sign < 0 ? '左长耳围边 / Left ear band' : '右长耳围边 / Right ear band',
      [section(5.1), section(11.9)], (_, side) => side === 0 ? 'animal-glue' : 'rabbit-fur', 'rabbit-fur', lining),
    sign < 0 ? { start: '左耳背 / Left ear back', end: '左耳内侧 / Left ear front' }
      : { start: '右耳背 / Right ear back', end: '右耳内侧 / Right ear front' }
  )
}

function forepaw(sign: number) {
  const centerX = sign * 6.45
  const outline = [[15, 0], [28, 0], [29, 6], [24, 11], [19, 21], [15, 29]]
  const section = (x: number): Vertex[] => outline.map(([z, y]) => [centerX + x, y, z])
  const toes = {
    slot: 'rabbit-toes',
    project: ([x, , z]: Vertex): [number, number] => [(x - centerX + 3.4) / 6.8, (z - 15) / 14]
  }
  return animalShell(sign < 0 ? 'rabbit-left-forepaw' : 'rabbit-right-forepaw',
    sign < 0 ? '左前爪 / Left forepaw' : '右前爪 / Right forepaw',
    [section(-3.4), section(3.4)], (_, side) => {
      if (side === 5) return 'animal-glue'
      return side === 2 || side === 3 ? toes : 'rabbit-muzzle-shadow'
    }, 'rabbit-muzzle', 'rabbit-muzzle')
}

function haunch(sign: number) {
  const section = (x: number, depth: number, bottom: number, height: number) => level(0, depth, height / 2)
    .map(([z, , y]): Vertex => [sign * x, bottom + height / 2 + y, z - 11])
  const haunchFur = {
    slot: 'rabbit-haunch',
    project: ([, y, z]: Vertex): [number, number] => [(z + 30) / 38, y / 34]
  }
  return withSeparateCaps(
    animalShell(sign < 0 ? 'rabbit-left-haunch' : 'rabbit-right-haunch',
      sign < 0 ? '左后腿 / Left hind leg' : '右后腿 / Right hind leg', [
        section(24, 13.35, 10, 18),
        section(27, 18.5, 0, 34),
        section(32, 16.2, 0, 31),
        section(35, 12.5, 5, 20)
      ], (_, side) => side === 0 || side === 1 || side === 7 ? 'rabbit-muzzle-shadow' : 'rabbit-fur',
    'animal-glue', haunchFur),
    { start: '臀腿内侧 / Hip contact', end: '臀腿外片 / Outer haunch' }
  )
}

const tail = withSeparateCaps(animalShell('rabbit-tail', '短绒尾 / Cottontail', [
  accentSection(-37, 4, 6, 16, 12),
  accentSection(-44, 6, 9.5, 14, 19),
  accentSection(-52, 8, 5.1, 20, 10.2)
], (band, side) => band === 0 || side === 0 ? 'rabbit-muzzle-shadow' : 'rabbit-muzzle',
'animal-glue', 'rabbit-muzzle'), { start: '尾根 / Tail root', end: '尾尖 / Tail tip' }, [
  { name: '尾背 / Tail top', sides: [2, 3, 4] },
  { name: '尾腹 / Tail underside', sides: [0, 1, 5] }
])

export const rabbitConsist = animalConsist({
  id: 'meadow-rabbit',
  name: '草地长耳兔',
  nameEn: 'Meadow rabbit',
  description: '坐姿长耳兔，有宽颊立体口鼻、双色长耳、落地四足和偏向一侧的短绒尾。',
  descriptionEn: 'A sitting rabbit with rounded cheeks, a sculpted muzzle, two-tone ears, four grounded feet and a cottontail.',
  difficulty: 'hard',
  recommendedAge: '14+',
  estimatedTime: '80–110 分钟',
  parts: [body, head, muzzle, ear(-1), ear(1), forepaw(-1), forepaw(1), haunch(-1), haunch(1), tail],
  assemblySteps: [
    { text: '预压折线，先围合躯干，再按编号合上身底和颈部安装面。奶油色胸腹朝前。', textEn: 'Score the folds, shape the body shell, then close the base and neck mount by seam number. Keep the cream chest facing forward.' },
    { text: '闭合两个后腿和两个前爪，将平贴面分别对准腰侧和胸前两组虚线框。在平桌上试合，让后腿底边和前爪同时落地。', textEn: 'Close the hind legs and forepaws. Align their flat contacts with the dashed hip and chest guides. Dry-fit on a table so the hind legs and forepaws all touch the surface.' },
    { text: '合好头部和立体鼻口，把鼻口宽端粘在双眼下方的框中，再把头部平底沿颈部标记粘到身体上。', textEn: 'Close the head and muzzle. Glue the broad muzzle base within the mark below the eyes, then glue the flat neck contact to the marked body top.' },
    { text: '把两只长耳的围边贴上各自的耳背和粉色耳面，再将平根贴在头顶标记处。粉色耳面朝前。', textEn: 'Attach each ear band to its back and pink front, then fit its flat root to the crown mark with the pink face forward.' },
    { text: '最后把短尾宽端贴在后背标记处，让绒白尾尖稍向右伸。等待各接点干透再移动。', textEn: 'Glue the broad tail root at the mark on the back, with the cream tip angled slightly right. Let all joints dry before moving the rabbit.' }
  ]
})
