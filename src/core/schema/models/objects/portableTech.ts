import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import type { Vertex } from '../transport/paperShapes'
import { circularRings, frontProfile, paintedBox, ringSolid } from './solids'

type Point = [number, number]

export const HANDHELD_LAYOUT = {
  centerWidth: 90,
  height: 80,
  gripWidth: 34,
  gripStart: 45,
  stickBaseRadius: 7,
  keyRadius: 5.2,
  screenMount: { halfWidth: 40, halfHeight: 26, corner: 7 },
  stickLeft: [-61, 56] as Point,
  stickRight: [61, 24] as Point,
  dpad: [-61, 23] as Point,
  keys: [
    { id: 'north', x: 61, y: 66 }, { id: 'east', x: 70, y: 55 },
    { id: 'south', x: 61, y: 44 }, { id: 'west', x: 52, y: 55 }
  ]
}

function rectangleRing(z: number, halfWidth: number, halfHeight: number, clipped: number): Vertex[] {
  const contour: Point[] = [
    [-halfWidth + clipped, -halfHeight], [halfWidth - clipped, -halfHeight],
    [halfWidth, -halfHeight + clipped], [halfWidth, halfHeight - clipped],
    [halfWidth - clipped, halfHeight], [-halfWidth + clipped, halfHeight],
    [-halfWidth, halfHeight - clipped], [-halfWidth, -halfHeight + clipped]
  ]
  return contour.map(([x, y]) => [x, HANDHELD_LAYOUT.height / 2 + y, z])
}

const { screenMount } = HANDHELD_LAYOUT
const handheldFrame = ringSolid('handheld-screen-frame', '凹入屏幕组件 / Recessed display module', [
  rectangleRing(9, screenMount.halfWidth, screenMount.halfHeight, screenMount.corner),
  rectangleRing(15, 38, 24, 6),
  rectangleRing(15, 32.5, 18.5, 5),
  rectangleRing(10, 32.5, 18.5, 5)
], {
  start: 'handheld-contact', end: 'handheld-screen',
  bands: ['handheld-screen-bevel', 'handheld-screen-rim', 'handheld-screen-well']
}, {
  start: '屏框底盖 / Frame mounting cap', end: '屏幕图案 / Display insert',
  bands: ['边框斜面 / Frame shoulder', '边框正面 / Front rim', '内凹屏壁 / Recess wall']
})

function grip(side: 'left' | 'right') {
  const profile: Point[] = [[45, 0], [65, 0], [73, 5], [79, 14], [79, 66], [73, 75], [67, 80], [45, 80]]
  const contour = side === 'right' ? profile : profile.map(([x, y]): Point => [-x, y]).reverse()
  return frontProfile(`handheld-grip-${side}`, side === 'left' ? '左握把 / Left grip' : '右握把 / Right grip', contour, -13, 9, {
    front: `handheld-grip-${side}`, back: 'handheld-grip-back',
    walls: Array<string>(8).fill('handheld-grip-edge')
  })
}

function thumbstick(side: 'left' | 'right', seat: Point) {
  const label = side === 'left' ? '左摇杆' : '右摇杆'
  const name = side === 'left' ? 'Left thumbstick' : 'Right thumbstick'
  // The single taper unfolds into an open strip. The separate caps carry their own tabs.
  return ringSolid(`handheld-stick-${side}`, `${label} / ${name}`,
    circularRings('front', seat, [[9, HANDHELD_LAYOUT.stickBaseRadius], [20, 9]], 8),
    { start: 'handheld-contact', end: 'handheld-stick-cap', bands: ['handheld-stick-grip'] },
    {
      start: `${label}底片 / ${name} base`,
      end: `${label}顶盖 / ${name} cap`,
      bands: [`${label}围带 / ${name} wrap`]
    })
}

const cross: Point[] = [
  [-4, -12], [4, -12], [4, -4], [12, -4], [12, 4], [4, 4],
  [4, 12], [-4, 12], [-4, 4], [-12, 4], [-12, -4], [-4, -4]
]
const dpad = frontProfile('handheld-dpad', '立体方向键 / Raised directional pad',
  cross.map(([x, y]) => [x + HANDHELD_LAYOUT.dpad[0], y + HANDHELD_LAYOUT.dpad[1]]), 9, 14, {
    front: 'handheld-dpad-cap', back: 'handheld-contact', walls: Array<string>(12).fill('handheld-key-wall')
  })
dpad.unfoldRegions = [
  { id: 'front', name: '方向键正面 / D-pad top', faces: [{ faceId: 'front' }] },
  { id: 'back', name: '方向键底盖 / D-pad base', faces: [{ faceId: 'back' }] },
  { id: 'edge', name: '方向键围带 / D-pad band', faces: dpad.faces.filter(face => face.id.startsWith('wall-')).map(face => ({ faceId: face.id })) }
]
const body = paintedBox('handheld-body', '掌机中框 / Center chassis', [-45, 0, -9], [45, 80, 9], {
  bottom: 'handheld-body-bottom', top: 'handheld-body-top',
  walls: ['handheld-body-back', 'handheld-contact', 'handheld-body-front', 'handheld-contact']
})
for (const face of body.faces) {
  if (face.id === 'top' || face.id === 'bottom') {
    const direction = face.id === 'top' ? -1 : 1
    face.uvCoords = face.vertices3D.map(([x, , z]) => [.5 + x / HANDHELD_LAYOUT.centerWidth, .5 + direction * z / 18])
  }
}

const handheld: PapercraftModelSchema = {
  version: '2.0',
  id: 'modern-handheld-console',
  name: '双摇杆掌机',
  nameEn: 'Twin-stick handheld console',
  category: 'object',
  difficulty: 'hard',
  recommendedAge: '13+',
  estimatedTime: '85–115 分钟',
  description: '凹屏边框和独立双握把，带立体方向键、双摇杆与四枚分色按钮。',
  descriptionEn: 'Recessed display and separate grips, with two raised thumbsticks, a directional pad and four color-coded buttons.',
  dimensions: { length: 33, width: 158, height: 80 },
  parts: [
    body, grip('left'), grip('right'), handheldFrame,
    thumbstick('left', HANDHELD_LAYOUT.stickLeft), thumbstick('right', HANDHELD_LAYOUT.stickRight), dpad,
    ...HANDHELD_LAYOUT.keys.map(({ id, x, y }) => {
      const key = id.toUpperCase()
      return ringSolid(`handheld-key-${id}`, `按键 ${key} / ${key} button`,
        circularRings('front', [x, y], [[9, HANDHELD_LAYOUT.keyRadius], [14, HANDHELD_LAYOUT.keyRadius]], 6),
        { start: 'handheld-contact', end: `handheld-key-${id}`, bands: ['handheld-key-wall'] },
        {
          start: `${key} 底片 / ${key} button base`,
          end: `${key} 顶盖 / ${key} button cap`,
          bands: [`${key} 围带 / ${key} button wrap`]
        })
    })
  ],
  assemblySteps: [
    { text: '先闭合中框和左右握把。将握把的内侧直边对齐中框，正面同平，背面的握把略凸起。', textEn: 'Close the center chassis and both grips. Align their straight inner edges against the chassis, with the fronts flush and the grips projecting at the back.' },
    { text: '先在屏框内圈的废纸上开一个起剪孔，再沿内缘剪出开口。把屏壁与屏幕图案粘成内凹浅盘，接入屏框口缘。封好屏框底盖后，将整组放入中框正面的八边定位线。', textEn: 'Make a starter hole in the waste inside the frame rim, then cut along the inner outline. Join the inset walls and screen into a shallow tray and attach it to the rim. Close the mounting cap and glue the display module inside the clipped guide on the front.' },
    { text: '每只摇杆有围带、窄底片和宽顶盖。沿外轮廓剪下，预压虚线，用围带末端的粘合翼合拢。先装窄底片，再装宽顶盖，把粘合翼都贴在围带内侧。', textEn: 'Cut around the outside of each thumbstick wrap, small base and large cap. Score the dashed lines and close the wrap with its end tab. Fit the small base first and the large cap second, gluing their tabs to the inside of the wrap.' },
    { text: '先把方向键和四枚按键各自的围带围成一圈，再粘底片和顶盖。左摇杆贴在左握把上方，方向键贴在下方。右摇杆贴在右握把下方，按键按图案贴到上方定位圈。', textEn: 'Close the D-pad and button wraps before adding their bases and caps. Fit the left stick above the D-pad and the right stick below the button cluster. Match each button symbol to its upper-right guide.' },
    { text: '建议使用 180–200 g/m² 纸。先试摆确认两侧高度，再用薄胶固定按键和摇杆。', textEn: 'Use 180–200 gsm stock. Dry-fit both sides to check their height, then glue the buttons and sticks in place with a thin coat.' }
  ]
}

const archOuter: Point[] = [
  [59, 72], [59, 88], [54, 105], [45, 120], [31, 132], [16, 140], [0, 144],
  [-16, 140], [-31, 132], [-45, 120], [-54, 105], [-59, 88], [-59, 72]
]
const archInner: Point[] = [
  [-47, 72], [-47, 86], [-42, 101], [-35, 113], [-24, 123], [-12, 129], [0, 132],
  [12, 129], [24, 123], [35, 113], [42, 101], [47, 86], [47, 72]
]
const archProfile = [...archOuter, ...archInner]
export const HEADBAND_STRIPE = archOuter.map(([x, y], index): Point => {
  const [insideX, insideY] = archInner[archInner.length - 1 - index]
  return [.5 + (x * .53 + insideX * .47) / 118, (144 - (y * .53 + insideY * .47)) / 72]
})
const padOuter = archInner.slice(3, 10).reverse()
const padInner: Point[] = [[-30, 106], [-19, 116], [-9, 122], [0, 125], [9, 122], [19, 116], [30, 106]]
const padProfile = [...padOuter, ...padInner]

function earContour(sign: number, axis: number, radiusY: number, radiusZ: number, inward = false): Vertex[] {
  const stretch = 1 / Math.cos(Math.PI / 12)
  const facing = inward ? -sign : sign
  return Array.from({ length: 12 }, (_, index) => {
    const angle = (index + .5) * Math.PI / 6
    return [sign * axis, 30 + radiusY * stretch * Math.sin(angle), -facing * radiusZ * stretch * Math.cos(angle)]
  })
}

function earAssembly(side: 'left' | 'right'): SchemaPart[] {
  const sign = side === 'left' ? -1 : 1
  const sideName = side === 'left' ? '左' : '右'
  const cup = ringSolid(`headphones-cup-${side}`, `${sideName}侧硬质耳罩 / ${side} outer cup`, [
    earContour(sign, 48, 26, 21),
    earContour(sign, 53, 30, 24),
    earContour(sign, 63, 30, 24),
    earContour(sign, 68, 27, 22)
  ], {
    start: 'headphones-contact', end: 'headphones-plate',
    bands: ['headphones-shell-chamfer', 'headphones-shell-band', 'headphones-shell-rim']
  })
  const outerPlate = cup.faces.find(face => face.id === 'end')!
  outerPlate.uvCoords = outerPlate.vertices3D.map(([, y, z]) => [.5 - sign * z / 44, (y - 3) / 54])

  const cushion = ringSolid(`headphones-cushion-${side}`, `${sideName}侧凹面耳垫 / ${side} recessed ear cushion`, [
    earContour(sign, 48, 26, 21, true),
    earContour(sign, 42.5, 28, 23, true),
    earContour(sign, 37.5, 28, 23, true),
    earContour(sign, 37.5, 22, 16, true),
    earContour(sign, 44, 19, 14.5, true)
  ], {
    start: 'headphones-contact', end: 'headphones-driver',
    bands: ['headphones-pad-bevel', 'headphones-pad-side', 'headphones-pad-lip', 'headphones-pad-well']
  }, {
    start: '耳垫安装底盖 / Cushion mounting cap', end: '凹入网面 / Recessed mesh',
    bands: ['耳垫外斜面 / Cushion bevel', '软垫围带 / Pad side', '软垫贴耳边 / Pad lip', '耳垫内壁 / Inner well']
  })

  const minX = Math.min(sign * 53, sign * 59)
  const maxX = Math.max(sign * 53, sign * 59)
  const slider = paintedBox(`headphones-slider-${side}`, `${sideName}侧连接铰链 / ${side} cup hinge`, [minX, 60, -5.5], [maxX, 72, 5.5], {
    bottom: 'headphones-contact', top: 'headphones-contact',
    walls: ['headphones-slider-metal', 'headphones-slider-metal', `headphones-slider-${side}`, 'headphones-slider-metal']
  })
  return [cup, cushion, slider]
}

const headphones: PapercraftModelSchema = {
  version: '2.0',
  id: 'wireless-over-ear-headphones',
  name: '无线头戴式耳机',
  nameEn: 'Wireless over-ear headphones',
  category: 'object',
  difficulty: 'hard',
  recommendedAge: '14+',
  estimatedTime: '95–130 分钟',
  description: '弧形折面头梁、独立头垫与连接铰链，配带内凹网面的立体双耳罩。',
  descriptionEn: 'Faceted arch with separate crown padding and hinges, plus two built-up cups with recessed mesh ear cushions.',
  dimensions: { length: 48, width: 136, height: 144 },
  parts: [
    frontProfile('headphones-headband', '折面弧顶头梁 / Faceted arch headband', archProfile, -11, 11, {
      front: 'headphones-band-front', back: 'headphones-band-front', walls: archProfile.map((_, i) =>
        i < archOuter.length - 1 ? 'headphones-band-outerside' : 'headphones-band-underside')
    }),
    frontProfile('headphones-crown-pad', '头顶软垫 / Crown padding', padProfile, -8, 8, {
      front: 'headphones-crown-pad', back: 'headphones-crown-pad', walls: Array<string>(padProfile.length).fill('headphones-pad-side')
    }),
    ...earAssembly('left'), ...earAssembly('right')
  ],
  assemblySteps: [
    { text: '预压头梁折线，先合外弧与两面，再闭合内弧。短软垫的外弧贴入头梁内侧中央，尖端不要贴到两侧铰链位置。', textEn: 'Pre-score the arch, close the outer curve and both faces, then close the inside of the band. Glue the shorter crown pad to the center of the inside curve, clear of the end hinges.' },
    { text: '逐只围合耳罩硬壳。先把耳垫内壁和网面粘成凹杯，再将其装进耳垫口缘。最后把已封底的软垫贴在耳罩内侧，网面朝头梁中心。', textEn: 'Wrap and close each hard cup. Join the inner pad walls and mesh into a recess, then glue it to the pad lip. Fit the closed cushion to the inside of its cup, with the mesh facing the headband center.' },
    { text: '让铰链平贴耳罩顶部的宽平面，并把带 L 或 R 的一面朝前。试合两侧后，再把铰链上端贴到头梁底部，确保两侧等高。', textEn: 'Set the hinges flush on the flat cup tops with L and R facing forward. Dry-fit both sides, then glue the hinge tops to the ends of the arch and check that the cups sit at the same height.' },
    { text: '建议使用 180–200 g/m² 纸。等头梁与耳罩连接处干透再拿起模型，铰链为固定展示件。', textEn: 'Use 180–200 gsm stock. Let the headband and cup joints dry before lifting the model. The hinges are fixed for display.' }
  ]
}

export const PORTABLE_TECH = [handheld, headphones]
