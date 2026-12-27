import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { panel, type Vertex } from '../transport/paperShapes'
import { boxPart, mappedPanel } from '../transport/physicalParts'
import { circularRings, ringSolid } from './solids'

export const LILY_OF_THE_VALLEY_ID = 'lily-of-the-valley'
const seat = 24
const vase = ringSolid('lily-vase', 'A 青瓷瓶 / Celadon vase',
  circularRings('upright', [0,0], [[0,14],[5,18],[19,17],[29,11]], 6),
  { start: 'lily-vase-foot', end: 'lily-vase-rim', bands: ['lily-vase-foot','lily-vase-glaze','lily-vase-glaze'] })
vase.faces = vase.faces.filter(face => face.id !== 'end')
vase.isAccessory = true
for (const face of vase.faces) {
  if (face.slotName === 'lily-vase-glaze') face.uvCoords = face.uvCoords.map(([u], i) => [u, face.vertices3D[i][1] / 30])
}
const vaseSeat = boxPart('lily-vase-seat', 'A2 花茎托座 / Recessed seat', -6, 6, 0, seat, -6, 6, 'lily-vase-seat')

const stalkTop = 110
function stalkPoint(y: number, side: -1 | 1, width: number): Vertex {
  const height = (y-seat)/(stalkTop-seat)
  const span = (3.4-1.1*height)*width
  return [-1 + 14*height + side*span, y, -.2 - .62*span]
}
const stalk: SchemaPart = {
  id: 'lily-stalk', name: 'B 折脊花茎 / Folded stalk', isAccessory: true,
  faces: ([-1, 1] as const).flatMap(side => {
    const root = stalkPoint(seat,side,0), edge = stalkPoint(seat,side,1)
    const vertices = [root,edge,stalkPoint(stalkTop,side,1),stalkPoint(stalkTop,side,0)]
    const blade = mappedPanel('stem-' + side, 'lily-stalk', side < 0 ? vertices.reverse() : vertices)
    const foot = mappedPanel('foot-' + side, 'lily-stalk', [
      root,edge,[edge[0],seat,edge[2]-2],[root[0],seat,root[2]-2],
    ])
    return side === 1 ? [blade,foot] : [blade]
  }),
}

const leafOutline: [number, number][] = [[0,0],[.28,0],[.41,.08],[.67,.21],[.96,.40],[.86,.61],[.46,.80],[.15,.94],[0,1]]

function leaf(id: string, root: Vertex, tip: Vertex, widths: [Vertex, Vertex]): SchemaPart {
  const faces = widths.flatMap(([x, , z], i) => {
    const slot = i ? 'lily-leaf-dark' : 'lily-leaf-light'
    const outline = i ? [...leafOutline].reverse() : leafOutline
    const vertices = outline.map(([width, height]): Vertex => [
      root[0] + (tip[0] - root[0]) * height + width * x,
      root[1] + (tip[1] - root[1]) * height,
      root[2] + (tip[2] - root[2]) * height + width * z,
    ])
    const face = panel('blade-' + i, slot, vertices, outline.map(([w, h]) => [w, h]))
    if (i) return [face]
    const edge: Vertex = [root[0] + .28*x, root[1], root[2] + .28*z]
    const foot = mappedPanel('foot-' + i, 'lily-stalk', [
      root, edge, [edge[0]+1,seat,edge[2]-.7], [root[0]+1,seat,root[2]-.7],
    ])
    return [face, foot]
  })
  return { id: 'lily-leaf-' + id, name: 'C 叶片 / Leaf ' + id.toUpperCase(), faces, isAccessory: true }
}

const leaves = [
  leaf('left', [-3.65,seat,2.3], [-31,89,1.5], [[-5,0,11.8],[8,0,-7.4]]),
  leaf('right', [2.8,seat,2.7], [14,77,23], [[-11,0,4.5],[10,0,-3.4]]),
  leaf('back', [1.2,seat,-3.8], [-12,96,-21], [[7,0,5.4],[-7.7,0,1.2]]),
]

type Blossom = { name: string; x: number; y: number; z: number; scale: number; node: number }
const blossoms: Blossom[] = [
  { name: 'D1', x: 13, y: 54, z: 12, scale: 1.12, node: 68 },
  { name: 'D2', x: 20, y: 71, z: 8, scale: 1.02, node: 85 },
  { name: 'D3', x: 23, y: 88, z: -1, scale: .93, node: 100 },
  { name: 'D4', x: 27, y: 101, z: -9, scale: .84, node: stalkTop },
]

function bloom({ name, x, y, z, scale }: Blossom): SchemaPart {
  const [lip, neck] = circularRings('upright', [x,z], [[y-7.7*scale,7.6*scale], [y,5.7*scale]], 6)
  const slot = name === 'D4' ? 'lily-bud' : 'lily-bell'
  const edge: [number, number][] = [[.11,.50],[.27,.87],[.48,1],[.70,.92],[.88,.55]]
  return { id: 'lily-bloom-' + name, name: name + ' 铃花 / Bell', isAccessory: true, faces: [
    mappedPanel('calyx', 'lily-calyx', neck),
    ...lip.map((a, i) => {
      const next = (i + 1) % lip.length, b = lip[next]
      // Scallops extend the wall in its plane. Each bell folds from a continuous cut edge.
      const fall = lerp(neck[i], neck[next], .5).map((value, axis) => (a[axis]+b[axis])/2-value)
      const scallop = edge.map(([along, curl]): Vertex => {
        const p = lerp(a,b,along)
        return [p[0]+fall[0]*.37*curl, p[1]+fall[1]*.37*curl, p[2]+fall[2]*.37*curl]
      })
      return panel('petal-' + i, slot, [a, ...scallop, b, neck[next], neck[i]],
        [[0,.27], ...edge.map(([u,curl]): [number,number] => [u,.27*(1-curl)]), [1,.27],[1,1],[0,1]])
    }),
  ] }
}

function lerp(a: Vertex, b: Vertex, t: number): Vertex {
  return [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t]
}

function pedicel({ name, x, y, z, node }: Blossom): SchemaPart {
  const blade = z >= 0 ? 1 : -1
  const a = stalkPoint(node,blade,.1), b = stalkPoint(node,blade,.9)
  const aFoot = stalkPoint(node-4,blade,.1), bFoot = stalkPoint(node-4,blade,.9)
  const mid = lerp(a,b,.5)
  const pair = (center: Vertex): [Vertex, Vertex] => [
    [center[0]+a[0]-mid[0],center[1],center[2]+a[2]-mid[2]],
    [center[0]+b[0]-mid[0],center[1],center[2]+b[2]-mid[2]],
  ]
  const [bendA,bendB] = pair([x-1.6, y+4.8, z-.3])
  // Turn the strip across the stalk at the calyx so the downward bend has a visible width.
  const calyxPair = (centerX: number): [Vertex, Vertex] => [
    [centerX-.8,y,z+.8], [centerX+.8,y,z-.8],
  ]
  const [tipA,tipB] = calyxPair(x+.5)
  const [glueA,glueB] = calyxPair(x-1.3)
  return { id: 'lily-pedicel-' + name, name: name + ' 花梗 / Stemlet', isAccessory: true, faces: [
    mappedPanel('stem-foot', 'lily-stalk', [a, b, bFoot, aFoot]),
    mappedPanel('arm', 'lily-stalk', [b,a,bendA,bendB]),
    mappedPanel('droop-upper', 'lily-stalk', [bendB,bendA,tipA]),
    mappedPanel('droop-lower', 'lily-stalk', [bendB,tipA,tipB]),
    mappedPanel('calyx-foot', 'lily-stalk', [tipB,tipA,glueA,glueB]),
  ] }
}

const parts = [vase, vaseSeat, stalk, ...leaves, ...blossoms.flatMap(item => [pedicel(item), bloom(item)])]
const vertices = parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
const span = (axis: 0 | 1 | 2) => Math.max(...vertices.map(p => p[axis])) - Math.min(...vertices.map(p => p[axis]))

export const lilyOfTheValley: PapercraftModelSchema = {
  version: '2.0', id: LILY_OF_THE_VALLEY_ID, name: '一页铃兰', nameEn: 'One-sheet lily of the valley',
  category: 'object', difficulty: 'medium', recommendedAge: '12+', estimatedTime: '45–70 分钟',
  description: '一张 A4 剪出折脉长叶、开口的六瓣小铃和一只青瓷小瓶。',
  descriptionEn: 'Fold veined leaves, six-lobed open bells and a small celadon vase from a single A4 cutting sheet.',
  dimensions: { length: span(2), width: span(0), height: span(1) }, parts,
  assemblySteps: [
    { text: '先围合 A 瓶身，将 A2 托座贴在瓶底中央。沿中线压折 B 花茎，将胶脚贴到托座顶部。',
      textEn: 'Close vase A and glue seat A2 to the center of its bottom. Score stalk B down the middle and glue its feet on top of the seat.' },
    { text: '沿中线压折三片 C 叶，从大到小分在花茎两侧，窄脚贴进瓶口，叶尖向外轻拨。',
      textEn: 'Score the center of each C leaf. Fan the leaves around the stalk and glue the narrow feet inside the rim.' },
    { text: '将 D1 到 D4 的小铃分别围合，保持六瓣下缘开口。把同号花梗的一端贴到小铃顶部，另一端依次从低到高贴到花茎，花口稍朝下。必要时先用余纸试卷最小的一朵。',
      textEn: 'Close bells D1 to D4, leaving the six-lobed rims open. Match each bell to its stemlet and glue the free ends to the stalk, low to high. Angle the bells downward. Try shaping the smallest bell with an offcut first if needed.' },
  ],
}
