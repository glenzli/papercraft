import type { PapercraftModelSchema } from '../../papercraftSchema'
import { boxPart } from '../transport/physicalParts'
import { panel } from '../transport/paperShapes'
import { circularRings, frontProfile, ringSolid } from './solids'

export const radioLayout = {
  halfWidth: 54,
  floor: 5,
  roof: 66,
  halfDepth: 19,
  speaker: { x: -24, y: 34, radius: 20 },
  scale: { left: 2, right: 46, bottom: 39, top: 57 },
  tune: { x: 16, y: 25, radius: 8 },
  volume: { x: 39, y: 25, radius: 6.5 },
  feet: [-26, 26] as const,
}

const { halfWidth, floor, roof, halfDepth, speaker, scale, tune, volume, feet } = radioLayout

const body = frontProfile('radio-body', '削角机箱 / Beveled cabinet',
  [[-48, floor], [48, floor], [halfWidth, 11], [halfWidth, 56], [44, roof], [-44, roof], [-halfWidth, 56], [-halfWidth, 11]],
  -halfDepth, halfDepth, {
    front: 'radio-front',
    back: 'radio-back',
    walls: ['radio-floor', 'radio-bevel', 'radio-side', 'radio-bevel', 'radio-roof', 'radio-bevel', 'radio-side', 'radio-bevel'],
  }
)
const roofFace = body.faces.find(face => face.slotName === 'radio-roof')!
// Top artwork uses cabinet X across the radio and depth down the drawing.
body.faces[body.faces.indexOf(roofFace)] = panel(roofFace.id, roofFace.slotName, roofFace.vertices3D,
  roofFace.vertices3D.map(([x, , z]) => [1 - (x + 44) / 88, (z + halfDepth) / (2 * halfDepth)]), roofFace.name)

const handle = frontProfile('radio-handle', '折边提手 / Shaped carry handle',
  [[-33, roof], [-19, roof], [-19, 78], [-15, 81], [15, 81], [19, 78], [19, roof], [33, roof], [33, 79], [24, 88], [-24, 88], [-33, 79]],
  -5, 5, { front: 'radio-handle', back: 'radio-handle', walls: Array<string>(12).fill('radio-handle-edge') }
)
handle.unfoldRegions = [
  { id: 'front', name: '提手正面 / Handle front', faces: [{ faceId: 'front' }] },
  { id: 'back', name: '提手背面 / Handle back', faces: [{ faceId: 'back' }] },
  { id: 'belt', name: '提手带 / Handle belt', faces: handle.faces.slice(2).map(face => ({ faceId: face.id })) },
]

const speakerBody = ringSolid('radio-speaker', '扬声器与金属饰圈 / Speaker and metal bezel',
  circularRings('front', [speaker.x, speaker.y], [[19, 19], [24, speaker.radius], [29, 18]]),
  { start: 'radio-mount', end: 'radio-grille', bands: ['radio-speaker-edge', 'radio-bezel'] },
  { start: '扬声器底盖 / Speaker rear cap', end: '织纹网罩 / Woven speaker grille', bands: ['扬声器围带 / Speaker belt', '饰圈围带 / Bezel belt'] }
)

const display = frontProfile('radio-display', '凸起的调谐刻度窗 / Raised frequency display', [
  [scale.left + 4, scale.bottom], [scale.right - 4, scale.bottom], [scale.right, scale.bottom + 4],
  [scale.right, scale.top - 4], [scale.right - 4, scale.top], [scale.left + 4, scale.top],
  [scale.left, scale.top - 4], [scale.left, scale.bottom + 4],
], 19, 24, { front: 'radio-scale', back: 'radio-mount', walls: Array<string>(8).fill('radio-bezel') })

function dial(id: string, name: string, layout: { x: number; y: number; radius: number }, front: number) {
  const { x, y, radius } = layout
  return ringSolid(id, name, circularRings('front', [x, y], [[19, radius], [front, radius]], 8), {
    start: 'radio-mount',
    end: 'radio-knob-face',
    bands: ['radio-knob-band'],
  })
}

export const portableRadio: PapercraftModelSchema = {
  version: '2.0',
  id: 'portable-radio',
  name: '手提收音机',
  nameEn: 'Portable radio',
  category: 'object',
  difficulty: 'hard',
  recommendedAge: '13+',
  estimatedTime: '75–105 分钟',
  description: '削角搪瓷机箱，凸起织网扬声器、FM 刻度窗和两枚八面旋钮，背面有独立电池盖。',
  descriptionEn: 'Beveled enamel cabinet with a raised woven speaker, FM scale, two octagonal dials and a separate battery cover.',
  dimensions: { length: 52, width: 108, height: 88 },
  parts: [
    body,
    speakerBody,
    display,
    dial('radio-tuning-dial', '调谐旋钮 / Tuning dial', tune, 27),
    dial('radio-volume-dial', '音量旋钮 / Volume dial', volume, 25),
    handle,
    boxPart('radio-battery-cover', '背部电池盖 / Rear battery cover', -28, 28, 13, 36, -23, -19, 'radio-battery'),
    ...feet.map(x => boxPart(`radio-foot-${x < 0 ? 'left' : 'right'}`, '机底橡胶脚 / Cabinet foot', x - 8, x + 8, 0, floor, -9, 9, 'radio-foot')),
  ],
  assemblySteps: [
    { text: '逐一压折机箱的四个削角，先合正面，再闭合背面。两只机脚对齐底部虚线并粘平。', textEn: 'Pre-score the four cabinet bevels, then attach the front and close the back. Glue both feet flat on the underside guides.' },
    { text: '围合扬声器圆带和金属饰圈，按编号相接。织纹网罩朝外，先封底盖，再将扬声器粘到机箱左侧圆形定位线。', textEn: 'Close the speaker belt and metallic bezel, then pair the seam numbers. Fit the grille and rear cap before gluing the speaker to the left circle on the cabinet.' },
    { text: '合好刻度窗和两枚八面旋钮。刻度窗贴右上矩形区，大旋钮贴左下 TUNE 定位，小旋钮贴右下 VOL 定位。', textEn: 'Assemble the scale housing and both dials. Fit the scale on the right, the larger dial over TUNE and the smaller dial over VOL.' },
    { text: '沿提手缺口和外缘围合侧带，粘上前后片。让两个 14×10 毫米的脚掌落在机顶虚线内。背部电池盖对齐背面下方标记。', textEn: 'Wrap the handle belt around the outside and the opening, then fit both faces. Place its 14 × 10 mm feet on the roof guides. Glue the battery cover onto the lower rear guide.' },
    { text: '建议用 180–200 g/m² 纸，待所有连接处干透后再展示。旋钮、提手和电池盖都是固定展示件。', textEn: 'Use 180–200 gsm stock and allow all joints to dry. The dials, handle and battery cover are fixed display parts.' },
  ],
}
