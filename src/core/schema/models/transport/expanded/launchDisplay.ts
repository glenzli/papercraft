import type { PapercraftModelSchema, SchemaPart } from '../../../papercraftSchema'
import { circularRings, ringSolid } from '../../objects/solids'
import { mappedPanel, translated } from '../physicalParts'

const booster = ringSolid('launch-booster', '一级主箭体 / First-stage barrel',
  circularRings('upright', [0, 0], [[18, 17], [25, 18.5], [104, 18.5], [112, 18.1]], 8),
  { start: 'launch_base_floor', end: 'launch_joint', bands: ['launch_lower_skirt', 'launch_booster_wall', 'launch_booster_top'] },
  { start: '箭底 / Booster floor', end: '一级接合盖 / Interstage pad', bands: ['底部裙边 / Lower skirt', '主箭体围带 / Barrel wrap', '箭体上环 / Upper ring'] })
for (const face of booster.faces) {
  if (face.id === 'band-1-6' || face.id === 'band-1-2') face.slotName = 'launch_booster_marked'
}

const payloadRings = circularRings('upright', [0, 0],
  [[161, 14.6], [171, 17.2], [181, 17.2], [194, 14.9], [203, 10.4], [209, 6.5]], 8)
const fairing = ringSolid('launch-fairing', '多段整流罩 / Stepped payload fairing', payloadRings,
  { start: 'launch_joint', end: 'launch_fairing_skin', bands: ['launch_fairing_root', ...Array<string>(4).fill('launch_fairing_skin')] })
const tipRing = payloadRings[payloadRings.length - 1]
fairing.faces = fairing.faces.filter(face => face.id !== 'end').concat(tipRing.map((vertex, i) =>
  mappedPanel(`tip-${i}`, 'launch_fairing_skin', [vertex, tipRing[(i + 1) % tipRing.length], [0, 215, 0]])))
fairing.unfoldRegions = [
  { id: 'guide', name: '整流罩底盖 / Fairing attachment cap', faces: [{ faceId: 'start' }] },
  { id: 'shell', name: '整流罩外壳 / Fairing shell', faces: fairing.faces.slice(1).map(face => ({ faceId: face.id })) },
]

const bellCentres: [number, number][] = [[-10.5, 0], [10.5, 0], [0, -10.5], [0, 10.5]]
const displayBells: SchemaPart[] = bellCentres.map((centre, i) => ringSolid(
  `launch-display-bell-${i + 1}`, `底部喷口样件 ${i + 1} / Display bell ${i + 1}`,
  circularRings('upright', centre, [[7, 5.4], [12, 5.4], [18, 4.8]], 6),
  { start: 'launch_bell_face', end: 'launch_joint', bands: ['launch_bell_rim', 'launch_bell_shell'] },
))

export const orbitalRocket: PapercraftModelSchema = {
  version: '2.0',
  id: 'orbital-display-rocket',
  name: '轨道运载火箭展示模型',
  nameEn: 'Orbital launch vehicle display',
  category: 'spacecraft',
  difficulty: 'hard',
  recommendedAge: '13+',
  estimatedTime: '90–125 分钟',
  description: '208 毫米细长箭体，带收窄级间和分段整流罩，由四个独立纸制喷口样件托起。',
  descriptionEn: 'A slender 208 mm model with a tapered interstage and stepped fairing, resting on four separate paper bell details.',
  dimensions: { length: 37, width: 37, height: 208 },
  parts: [
    booster,
    ringSolid('launch-interstage', '收窄级间段 / Tapered interstage',
      circularRings('upright', [0, 0], [[112, 18.1], [125, 14.6]], 8),
      { start: 'launch_joint', end: 'launch_joint', bands: ['launch_interstage_shell'] }),
    ringSolid('launch-upper-stage', '上面级 / Upper stage',
      circularRings('upright', [0, 0], [[125, 14.6], [161, 14.6]], 8),
      { start: 'launch_joint', end: 'launch_joint', bands: ['launch_upper_wall'] }),
    fairing,
    ...displayBells,
  ].map(part => translated(part, -7)),
  assemblySteps: [
    { text: '分别闭合一级围带、级间锥段和上面级，先逐片对准相邻端盖，再将三段由下到上叠粘，保持棱线对直。', textEn: 'Close the booster, tapered interstage and upper stage separately. Align their matching caps and stack them bottom to top with the facet edges aligned.' },
    { text: '由整流罩的宽端开始预折，收拢顶部三角面。封好底盖后，将整流罩贴到上面级的八角端面。', textEn: 'Start scoring the fairing at the wider end and bring the tip triangles together. Close its mounting cap and glue it to the octagonal upper stage.' },
    { text: '四个底部样件分别围合。深色端面朝下，将窄端盖贴到一级箭体底面的四个圆形标记。', textEn: 'Build each of the four decorative bells with its dark face down. Fit the narrower caps over the four guides under the booster.' },
    { text: '在平桌上轻放箭体，确认四个样件同时着地，再扶直等胶干。', textEn: 'Check that all four bells rest on a level table, then hold the model upright until the glue sets.' },
  ],
}
