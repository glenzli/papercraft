import type { PapercraftModelSchema, SchemaFace, SchemaPart } from '../../papercraftSchema'
import { frontProfile, paintedBox } from '../objects/solids'
import { footprintSolid, mappedPanel } from '../transport/physicalParts'
import type { Vertex } from '../transport/paperShapes'

type Section = [x: number, y: number]

// The top edge rises into a broad crest before bending back up at the east eave.
const roofline: Section[] = [[-55, 37], [-44, 52], [-23, 61], [2, 62], [23, 51], [40, 42], [56, 45]]
const hallSection: Section[] = [[-55, 0], [56, 0], ...[...roofline].reverse()]
const rear = -39
const front = 32
const glazingPlane = 26
const sill = 6
const verge = 6
const pavingHeight = 5

function region(id: string, name: string, faces: SchemaFace[]) {
  return { id, name, faces: faces.map(face => ({ faceId: face.id })) }
}

function entranceHall(): SchemaPart {
  const hall = frontProfile('aquarium-hall', '入口水族展厅 / Aquarium entrance hall', hallSection, rear, front, {
    front: 'aq-stone', back: 'aq-service-wall',
    walls: ['aq-floor', 'aq-stone-side', ...roofline.slice(1).map(() => 'aq-roof-bed'), 'aq-stone-side'],
  })
  const facade = hall.faces[0].vertices3D
  const window = hallSection.map(([x, y]): Vertex => [-48 + (x + 55) * 97 / 111, y === 0 ? sill : y - verge, front])
  const glass = window.map(([x, y]): Vertex => [x, y, glazingPlane])
  const frame: SchemaFace[] = []
  const reveals: SchemaFace[] = []

  for (let i = 0; i < facade.length; i++) {
    const next = (i + 1) % facade.length
    const panel = mappedPanel(`frame-${i}`, 'aq-front-stone', [facade[i], facade[next], window[next], window[i]], '玻璃墙外框 / Glazing frame')
    panel.uvCoords = panel.vertices3D.map(([x, y]) => [(x + 55) / 111, y / 62])
    frame.push(panel)
    reveals.push(mappedPanel(`reveal-${i}`, 'aq-glazing-reveal', [window[i], window[next], glass[next], glass[i]], '内退折边 / Glazing reveal'))
  }
  const pane = mappedPanel('glazing', 'aq-hall-glass', glass, '通高玻璃幕墙 / Full-height glazed gallery')
  pane.uvCoords = glass.map(([x, y]) => [(x + 48) / 97, (y - sill) / 50])
  const [back, floor, east, ...wrap] = hall.faces.slice(1)
  const west = wrap.pop()!

  return {
    ...hall,
    faces: [pane, ...reveals, ...frame, back, floor, east, ...wrap, west],
    unfoldRegions: [
      region('entry-frame', '前立面石材框 / Stone front frame', frame),
      region('entry-glass', '幕墙与内退折边 / Glass and reveals', [pane, ...reveals]),
      region('shell-rear', '背立面 / Rear elevation', [back]),
      region('shell-floor', '展厅底板 / Hall floor', [floor]),
      region('east-wall', '东侧墙 / East wall', [east]),
      region('west-wall', '西侧墙 / West wall', [west]),
      region('shell-roof', '内层折板屋面 / Inner roof facets', wrap),
    ],
  }
}

function roof(): SchemaPart {
  const roofEdge = [[-60, 30.18], ...roofline, [61, 45.94]] as Section[]
  const thickness = 4.8
  const top = roofEdge.map(([x, y]): Section => [x, y + thickness]).reverse()
  const slopes = roofEdge.length - 1
  const labels = Array.from({ length: slopes }, () => 'aq-roof-soffit')
  const outer = frontProfile('aquarium-folded-roof', '外挑折板浪顶 / Overhanging folded roof', [...roofEdge, ...top], rear - 4, front + 8, {
    front: 'aq-eave', back: 'aq-eave', walls: [...labels, 'aq-eave', ...labels.map(() => 'aq-roof-metal'), 'aq-eave'],
  })
  const [frontEdge, rearEdge, ...walls] = outer.faces
  for (const face of walls.filter(face => face.slotName === 'aq-roof-metal')) {
    face.uvCoords = face.vertices3D.map(([x, , z]) => [(x + 60) / 121, (z - rear + 4) / (front - rear + 12)])
  }
  return {
    ...outer,
    unfoldRegions: [
      region('roof-outer-belt', '外层金属板 / Outer metal folds', walls.filter(face => face.slotName === 'aq-roof-metal')),
      region('roof-soffit-belt', '折板屋底 / Folded soffit', walls.filter(face => face.slotName === 'aq-roof-soffit')),
      region('roof-front-fascia', '前檐压边 / Front fascia', [frontEdge]),
      region('roof-rear-fascia', '后檐压边 / Rear fascia', [rearEdge]),
      ...walls.filter(face => face.slotName === 'aq-eave').map(face => region(face.id, '侧檐收口 / Side edge', [face])),
    ],
  }
}

const annex = frontProfile('aquarium-research-wing', '东侧研究展廊 / East research pavilion',
  [[56, 0], [86, 0], [86, 15], [78, 24], [56, 28]], -30, 20, {
    front: 'aq-annex-glass', back: 'aq-stone-side',
    walls: ['aq-floor', 'aq-annex-side', 'aq-annex-metal', 'aq-annex-metal', 'aq-stone-side'],
  })

const promenade = footprintSolid('aquarium-promenade', '滨水入口铺地 / Waterfront entrance terrace',
  [[-48, front], [52, front], [52, 42], [42, 56], [-40, 56], [-48, 46]], 0, pavingHeight, 'aq-paving-edge')
promenade.faces[1].slotName = 'aq-paving'
promenade.faces[1].uvCoords = promenade.faces[1].vertices3D.map(([x, , z]) => [(x + 48) / 100, (z - front) / 24])

const canopy = paintedBox('aquarium-entry-canopy', '入口挑檐 / Entrance portico canopy', [-32, 25, glazingPlane], [32, 29, 49], {
  bottom: 'aq-roof-soffit', top: 'aq-canopy-metal', walls: ['aq-canopy-edge', 'aq-canopy-edge', 'aq-entrance-sign', 'aq-canopy-edge'],
})
const sign = canopy.faces.find(face => face.slotName === 'aq-entrance-sign')!
sign.uvCoords = sign.vertices3D.map(([x, y]) => [(x + 32) / 64, (y - 25) / 4])

const pillars = [-26, 26].map((x, i) => paintedBox(`aquarium-portico-pier-${i + 1}`, `入口柱 ${i + 1} / Portico pier ${i + 1}`,
  [x - 2.4, pavingHeight, 42], [x + 2.4, 25, 46.8], {
    bottom: 'aq-floor', top: 'aq-floor', walls: ['aq-column', 'aq-column', 'aq-column', 'aq-column'],
  }))

const parts = [entranceHall(), roof(), annex, promenade, canopy, ...pillars]
const vertices = parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
const span = (axis: 0 | 1 | 2) => Math.max(...vertices.map(v => v[axis])) - Math.min(...vertices.map(v => v[axis]))

export const waterfrontAquarium: PapercraftModelSchema = {
  version: '2.0', id: 'waterfront-aquarium', category: 'building',
  name: '滨水海洋馆', nameEn: 'Waterfront aquarium',
  description: '折板浪顶跨在内退玻璃展厅上方。东侧有独立研究展廊，双柱门廊连到滨水铺地。',
  descriptionEn: 'An asymmetric folded roof shelters a recessed glazed hall, a separate research pavilion and a two-pier portico by the promenade.',
  difficulty: 'hard', recommendedAge: '12+', estimatedTime: '90–120 分钟',
  dimensions: { length: span(2), width: span(0), height: span(1) }, parts,
  assemblySteps: [
    { text: '沿石材外框的内轮廓剪出幕墙开口。先折好玻璃四周的内退折边，再从框后按同号接缝贴上。合拢侧墙、背墙、底板和内层折板屋面。',
      textEn: 'Cut the glazing opening out of the stone frame. Score the glass reveals and fit them behind the frame by matching seam numbers. Close the side walls, rear wall, floor and inner roof.' },
    { text: '分别预折外屋顶上下两条折板，顺着同号接缝粘好檐边。先从一侧试合，确认屋脊与全部变坡线对齐，再将外屋顶粘在内层屋面上。',
      textEn: 'Score the upper and lower outer roof folds separately and join the matching fascia seams. Dry-fit from one end, then align the crest and each change of pitch before gluing the roof down.' },
    { text: '将低矮研究展廊的高墙贴在展厅右侧，展廊前端比主立面后退 12 毫米。滨水铺地的直边贴在幕墙外框脚下，底面与展厅齐平。',
      textEn: 'Fit the tallest face of the research pavilion to the hall’s right wall, 12 mm back from its front. Glue the straight edge of the promenade to the bottom of the glazing frame, level with the hall floor.' },
    { text: '把两支门廊柱贴在铺地定位线内，柱间中心距 52 毫米。把挑檐放在柱顶上，让标牌朝外，再将挑檐后缘贴在玻璃幕墙上。',
      textEn: 'Seat the portico piers on the two paving marks, 52 mm centre to centre. Set the canopy on the piers with the sign facing out and fit its back edge against the glazing.' },
  ],
}
