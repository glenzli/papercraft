import { animalConsist, animalShell, wedgeBeak } from './animalParts'
import type { Vertex } from '../transport/paperShapes'

const outline = [
  [-16, 0], [16, 0], [26, 15], [29, 40], [26, 62], [24, 76], [12, 67], [-12, 67],
  [-24, 76], [-26, 62], [-29, 40], [-26, 15]
]
const section = (z: number): Vertex[] => outline.map(([x, y]) => [x, y, z])
const project = ([x, y]: Vertex): [number, number] => [(x + 29) / 58, y / 76]
const body = animalShell('owl-body', '带耳簇躯干 / Tufted body', [
  section(-18), section(20)
], (_, side) => side === 0 ? 'owl-bottom' : side === 2 || side === 10 ? 'owl-wing' : 'owl-fur',
{ slot: 'owl-back', project }, { slot: 'owl-front', project })

export const owlConsist = animalConsist({
  id: 'woodland-owl',
  name: '林地猫头鹰',
  nameEn: 'Woodland owl',
  description: '带双耳簇和扁平底足的猫头鹰，两枚圆形面盘中央有独立短喙。',
  descriptionEn: 'A flat-bottomed owl with two ear tufts, round facial discs and a separate short beak.',
  difficulty: 'easy',
  recommendedAge: '8+',
  estimatedTime: '25–40 分钟',
  parts: [body, wedgeBeak('owl-beak', '短喙 / Short beak', 20, 44, 4.5, 7, 8)],
  assemblySteps: [
    { text: '先压折耳簇尖角和两侧折面，再从头顶向下合拢前后片。底边保持水平。', textEn: 'Score the ear tuft tips and shoulder facets first. Join the front and back from the crown down, keeping the base flat.' },
    { text: '把短喙沿折线围合，在短喙宽端涂胶，贴到两枚面盘之间的虚线框。', textEn: 'Fold and close the short beak. Apply glue to its broad end and fit it inside the dashed rectangle between the facial discs.' }
  ]
})
