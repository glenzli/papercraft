import { footprintSolid } from '../transport/physicalParts'
import { face, animalConsist, animalFlange, animalShell, level } from './animalParts'
import type { Vertex } from '../transport/paperShapes'

const underside = {
  slot: 'turtle-underside',
  project: ([x, , z]: Vertex): [number, number] => [(x + 24) / 48, (z + 34) / 68]
}
const shellTop = {
  slot: 'turtle-shell-top',
  project: ([x, , z]: Vertex): [number, number] => [(x + 30) / 60, (z + 42.5) / 85]
}
const shell = animalShell('turtle-shell', '多面龟壳 / Faceted shell', [
  level(10, 24, 34), level(19, 30, 42.5), level(32, 22, 22 * 17 / 12), level(39, 12, 17)
], (band) => band === 0 ? 'turtle-shell-rim' : shellTop, underside, shellTop)

const headOutline = [[25, 5], [39, 5], [45, 3], [54, 4], [60, 8], [59, 18], [52, 23], [43, 22], [38, 13], [34, 10], [25, 10]]
const headSection = (x: number): Vertex[] => headOutline.map(([z, y]) => [x, y, z])
const side = {
  slot: 'turtle-head',
  project: ([, y, z]: Vertex): [number, number] => [(z - 25) / 35, (y - 3) / 20]
}
const head = animalShell('turtle-head', '乌龟头颈 / Turtle head and neck', [headSection(-9), headSection(9)],
  (_, edge) => edge === 9 ? 'animal-glue' : 'turtle-skin', side, side)

const tail = animalFlange('turtle-tail', '龟尾 / Tail', 'turtle-skin',
  [[-4, 10, -34], [4, 10, -34], [3, 6.8, -42], [0, 4, -49], [-3, 6.8, -42]],
  [-4, 10, -26], [4, 10, -26])

function paddle(sign: number, front: boolean) {
  const z = front ? 18 : -18
  return footprintSolid(
    `turtle-${front ? 'front' : 'rear'}-${sign < 0 ? 'left' : 'right'}`,
    front ? '前足 / Front foot' : '后足 / Rear foot',
    [[11, -5], [34, -5], [34, 6], [11, 5]]
      .map(([x, offset]): [number, number] => [sign * x, z + (front ? offset : -offset)]),
    0, 10, 'turtle-foot'
  )
}

// Make each top foot marking point toward the real exposed end rather than alternating with winding.
const feet = [-1, 1].flatMap(sign => [true, false].map(front => {
  const foot = paddle(sign, front)
  const vertices = foot.faces[1].vertices3D
  foot.faces[1] = face('top', vertices, {
    slot: 'turtle-toes',
    project: ([x, , z]) => [(Math.abs(x) - 11) / 23, (z - (front ? 13 : -24)) / 11]
  })
  return foot
}))

export const turtleConsist = animalConsist({
  id: 'pond-turtle',
  name: '池塘小龟',
  nameEn: 'Pond turtle',
  description: '多边形甲片覆盖立体龟壳，四足落地，壳前伸出头颈。',
  descriptionEn: 'A solid shell with polygonal scutes, four grounded feet and a head reaching out in front.',
  difficulty: 'medium',
  recommendedAge: '10+',
  estimatedTime: '40–55 分钟',
  parts: [shell, head, ...feet, tail],
  assemblySteps: [
    { text: '先围好龟壳周边，再合拢壳顶和腹甲，腹甲有六处虚线粘贴区。', textEn: 'Join the shell rim first, then close the shell top and plastron. The plastron has six dashed mounting areas.' },
    { text: '把四足的平顶内端粘在腹甲对应位置，趾端向外。先在桌面上确认四足同时接触桌面。', textEn: 'Glue the flat inner top of each foot onto its matching plastron mark with its toes outward. Dry-fit on a table so all four feet touch.' },
    { text: '头颈后部平面粘在腹甲前端，眼睛露出壳外。将龟尾安装翼沿根部折起，粘在腹甲后端。', textEn: 'Glue the flat rear of the neck below the front of the shell with both eyes exposed. Fold the tail’s mounting flange at the root and glue it under the back of the shell.' }
  ]
})
