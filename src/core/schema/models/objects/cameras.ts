import type { PapercraftModelSchema } from '../../papercraftSchema'
import type { Vertex } from '../transport/paperShapes'
import { mappedPanel } from '../transport/physicalParts'
import { circularRings, frontProfile, paintedBox, ringSolid } from './solids'

export const rangefinderLensSeat = { x: -8, y: 22, radius: 15 }
export const twinLensSeats = {
  viewing: { x: 0, y: 67, radius: 12 },
  taking: { x: 0, y: 36, radius: 15 }
}
export const rangefinderControls = {
  speed: { x: -27, z: -1, radius: 7.6 },
  advance: { x: 28, z: -2, radius: 8.1 }
}
export const twinLensControls = {
  focus: { y: 36, z: -4, radius: 9.6 },
  wind: { y: 70, z: 4, radius: 7.7 }
}

type LensSeat = typeof rangefinderLensSeat
type LensBand = [z: number, radius: number, surface: string, label: string]
type CameraPoint = [x: number, y: number]

const bevel = '过渡斜面 / Tapered collar'
const grip = '调焦围带 / Focus grip band'
const rim = '金属镜圈 / Metal rim band'
const ringFace = '镜圈正面 / Lens rim face'
const well = '内凹镜壁 / Recess wall'

function recessedLens(id: string, name: string, seat: LensSeat, start: number, bands: LensBand[], glass: string) {
  const contours = circularRings('front', [seat.x, seat.y],
    [[start, seat.radius], ...bands.map(([z, radius]): [number, number] => [z, radius])])
  const lens = ringSolid(id, name, contours,
    { start: 'camera-contact', end: glass, bands: bands.map(([, , slot]) => slot) },
    { start: '镜筒安装底盖 / Lens mounting cap', end: '凹入镜片 / Recessed lens disc', bands: bands.map(([, , , label]) => label) })

  const faceBand = bands.findIndex(([, , slot]) => slot.endsWith('-inscription'))
  const faceRadius = bands[faceBand - 1][1]
  for (const face of lens.faces) {
    if (!face.id.startsWith(`band-${faceBand}-`)) continue
    face.uvCoords = face.vertices3D.map(([x, y]) => [
      .5 + (x - seat.x) / (2 * faceRadius), .5 + (y - seat.y) / (2 * faceRadius)
    ])
  }
  return lens
}

function dial(
  id: string,
  name: string,
  [x, y, z]: Vertex,
  radius: number,
  depth: number,
  cap: string,
  axis: 'top' | 'side'
) {
  const contours = axis === 'top'
    ? circularRings('upright', [x, z], [[y, radius], [y + depth, radius]], 8)
    : circularRings('front', [0, y], [[x, radius], [x + depth, radius]], 8)
      .map(contour => contour.map(([offset, height, depth]): Vertex => [depth, height, z - offset]))
  return ringSolid(id, name, contours,
    { start: 'camera-contact', end: cap, bands: ['dial-grip'] })
}

const rangefinderBody: CameraPoint[] = [[-38, 0], [38, 0], [43, 5], [43, 42], [-43, 42], [-43, 5]]
const rangefinderPlate: CameraPoint[] = [[-43, 42], [43, 42], [43, 46], [39, 50], [-39, 50], [-43, 46]]

const metalTop = frontProfile('camera-top-plate', '削角银顶 / Beveled metal top', rangefinderPlate, -14.5, 14.5, {
  front: 'rf-metal-front', back: 'rf-metal-back',
  walls: ['camera-contact', 'rf-metal-side', 'rf-metal-bevel', 'rf-metal-top', 'rf-metal-bevel', 'rf-metal-side']
})
for (const face of metalTop.faces) {
  if (face.slotName === 'rf-metal-top') {
    face.uvCoords = face.vertices3D.map(([x, , z]) => [.5 + x / 78, .5 - z / 29])
  }
}

const { speed, advance } = rangefinderControls
const shoeProfile: CameraPoint[] = [[-5.5, 54.5], [-8, 54.5], [-8, 50], [8, 50], [8, 54.5], [5.5, 54.5]]

export const rangefinderCamera: PapercraftModelSchema = {
  version: '2.0',
  id: 'rangefinder-camera',
  name: '复古旁轴相机',
  nameEn: 'Vintage rangefinder camera',
  category: 'object',
  difficulty: 'hard',
  recommendedAge: '12+',
  estimatedTime: '70–100 分钟',
  description: '独立拉丝银顶、实体前后取景窗、双拨盘和带刻字镜圈的内凹十二面镜头。',
  descriptionEn: 'Brushed metal top, raised front and rear finders, twin controls, and a recessed twelve-sided lens with an inscribed rim.',
  dimensions: { length: 61, width: 86, height: 56 },
  parts: [
    frontProfile('camera-body', '蒙皮机身 / Leatherette body', rangefinderBody, -14.5, 14.5, {
      front: 'rf-body-front', back: 'rf-body-back',
      walls: ['rf-floor', 'rf-bevel', 'rf-body-side', 'camera-contact', 'rf-body-side', 'rf-bevel']
    }),
    metalTop,
    recessedLens('camera-lens', '十二面内凹镜头 / Recessed twelve-sided lens', rangefinderLensSeat, 14.5, [
      [19, 17, 'lens-shoulder', bevel],
      [30.5, 17, 'lens-knurl', grip],
      [34.5, 15.5, 'lens-shoulder', bevel],
      [41.5, 15.5, 'lens-metal-rim', rim],
      [41.5, 12, 'rf-lens-inscription', ringFace],
      [36.5, 12, 'lens-inner-wall', well]
    ], 'rf-lens-glass'),
    paintedBox('camera-front-finder', '前取景窗 / Front finder', [17, 43, 14.5], [33, 48.5, 19.5], {
      bottom: 'finder-housing', top: 'finder-housing',
      walls: ['camera-contact', 'finder-housing', 'rf-finder-wide', 'finder-housing']
    }),
    paintedBox('camera-rear-finder', '后目镜 / Rear eyepiece', [17, 43, -19.5], [31, 48.5, -14.5], {
      bottom: 'finder-housing', top: 'finder-housing',
      walls: ['rf-eyepiece', 'finder-housing', 'camera-contact', 'finder-housing']
    }),
    dial('camera-speed-dial', '快门速度拨盘 / Shutter-speed dial', [speed.x, 50, speed.z], speed.radius, 6, 'rf-speed-top', 'top'),
    dial('camera-advance-dial', '卷片拨盘 / Film advance dial', [advance.x, 50, advance.z], advance.radius, 6, 'rf-advance-top', 'top'),
    {
      id: 'camera-shoe', name: '折边热靴 / Folded accessory shoe', isAccessory: true,
      faces: shoeProfile.slice(0, -1).map(([x, y], index) => {
        const [nextX, nextY] = shoeProfile[index + 1]
        return mappedPanel(`shoe-${index}`, index === 2 ? 'shoe-groove' : 'shoe-metal',
          [[x, y, 6], [nextX, nextY, 6], [nextX, nextY, -6], [x, y, -6]])
      })
    }
  ],
  assemblySteps: [
    { text: '分别封好深色机身和银色顶盖。对齐相同的长边，把银顶整片贴在机身顶面，底角两道削边留在机身下方。', textEn: 'Close the dark body and silver top separately. Match the long edges and glue the entire top plate onto the body, with both beveled body corners at the bottom.' },
    { text: '依次围合镜筒座圈、调焦围带和前镜圈。把内壁与镜片先粘成凹杯，再从前侧装入镜圈并按编号接合，最后封底盖。', textEn: 'Wrap the mount collars, focus band and front metal rim in order. Join the inner wall and printed glass into a recessed cup, fit the cup to the front rim by seam number, and close the mounting cap last.' },
    { text: '将镜筒底盖对准正面定位线，镜筒中心在机身中心左方 8 毫米。让两枚长方形取景窗覆盖银顶前后对应的安装位。', textEn: 'Align the lens cap with its pattern at the front, 8 mm left of center. Fit the two rectangular finder pieces onto their positions on the front and back of the metal top.' },
    { text: '按顶面标记安装快门拨盘和卷片拨盘。沿热靴纸片两侧折出带内翻沿的凹槽，只把中间的平底贴在机身顶面。拨盘固定展示。', textEn: 'Fit the shutter-speed and advance dials to their marked pads. Fold the sides and inward lips of the shoe into a channel, and glue only its central flat base to the top. The controls are fixed for display.' }
  ]
}

const twinBody: CameraPoint[] = [[-27, 0], [27, 0], [32, 5], [32, 89], [28, 93], [-28, 93], [-32, 89], [-32, 5]]
const twinLensBoard: CameraPoint[] = [[-19, 14], [19, 14], [24, 19], [24, 81], [20, 85], [-20, 85], [-24, 81], [-24, 19]]
const twinHousing = frontProfile('tlr-body', '立式机身 / Upright housing', twinBody, -24, 24, {
  front: 'tlr-body-front', back: 'tlr-body-back',
  walls: ['tlr-floor', 'tlr-body-bevel', 'tlr-side-right', 'tlr-body-bevel', 'tlr-top', 'tlr-body-bevel', 'tlr-side-left', 'tlr-body-bevel']
})
for (const face of twinHousing.faces) {
  if (face.slotName === 'tlr-top') {
    face.uvCoords = face.vertices3D.map(([x, , z]) => [.5 + x / 56, .5 - z / 48])
  } else if (face.slotName === 'tlr-side-right' || face.slotName === 'tlr-side-left') {
    face.uvCoords = face.vertices3D.map(([x, y, z]) => [.5 - Math.sign(x) * z / 48, (y - 5) / 84])
  }
}

function hoodContour(y: number, x: number, z: number, corner: number): Vertex[] {
  const profile: CameraPoint[] = [
    [-x + corner, -z], [x - corner, -z], [x, -z + corner], [x, z - corner],
    [x - corner, z], [-x + corner, z], [-x, z - corner], [-x, -z + corner]
  ]
  return profile.map(([width, depth]) => [width, y, -depth])
}

const waistFinder = ringSolid('tlr-waist-finder', '开口腰平取景罩 / Open waist-level finder', [
  hoodContour(93, 21, 16, 3),
  hoodContour(99, 24, 18, 4),
  hoodContour(115, 26, 20, 5),
  hoodContour(115, 20, 14, 4),
  hoodContour(99, 18, 12, 3)
], {
  start: 'camera-contact', end: 'tlr-focus-screen',
  bands: ['tlr-hood-base', 'tlr-hood-shell', 'tlr-hood-rim', 'tlr-hood-inner']
}, {
  start: '取景罩底盖 / Finder mounting cap', end: '磨砂对焦屏 / Ground-glass screen',
  bands: ['罩底斜边 / Finder shoulder', '取景罩外壁 / Outer hood', '罩口上缘 / Finder lip', '取景罩内壁 / Inner hood']
})

const { focus, wind } = twinLensControls

export const twinLensCamera: PapercraftModelSchema = {
  version: '2.0',
  id: 'twin-lens-reflex-camera',
  name: '复古双反相机',
  nameEn: 'Vintage twin-lens reflex camera',
  category: 'object',
  difficulty: 'hard',
  recommendedAge: '14+',
  estimatedTime: '100–140 分钟',
  description: '上下独立镜头、两枚内凹镜片、带磨砂屏的开口腰平取景罩与实体侧拨盘。',
  descriptionEn: 'Separate viewing and taking lenses with recessed glass, a hollow waist-level finder with ground glass, and raised side dials.',
  dimensions: { length: 72, width: 72, height: 115 },
  parts: [
    twinHousing,
    frontProfile('tlr-lens-board', '镜头安装板 / Raised lens board', twinLensBoard, 24, 29, {
      front: 'tlr-board-front', back: 'camera-contact',
      walls: Array<string>(8).fill('tlr-board-edge')
    }),
    recessedLens('tlr-viewing-lens', '上方取景镜头 / Upper viewing lens', twinLensSeats.viewing, 29, [
      [33, 13, 'lens-shoulder', bevel],
      [41, 13, 'lens-metal-rim', rim],
      [41, 9.5, 'tlr-view-inscription', ringFace],
      [37, 9.5, 'lens-inner-wall', well]
    ], 'tlr-view-glass'),
    recessedLens('tlr-taking-lens', '下方摄影镜头 / Lower taking lens', twinLensSeats.taking, 29, [
      [33.5, 16.5, 'lens-shoulder', bevel],
      [42, 16.5, 'lens-knurl', grip],
      [48, 16.5, 'lens-metal-rim', rim],
      [48, 12.5, 'tlr-taking-inscription', ringFace],
      [43, 12.5, 'lens-inner-wall', well]
    ], 'tlr-taking-glass'),
    waistFinder,
    dial('tlr-focus-dial', '对焦转轮 / Focus dial', [32, focus.y, focus.z], focus.radius, 8, 'tlr-focus-top', 'side'),
    dial('tlr-wind-dial', '卷片旋钮 / Winding dial', [32, wind.y, wind.z], wind.radius, 6, 'tlr-wind-top', 'side')
  ],
  assemblySteps: [
    { text: '先拼立式机身和薄镜头板。让镜头板的八角外框盖住机身正面安装线，长方向保持竖直。', textEn: 'Close the upright body and thin lens board first. Align the board over the clipped outline on the front, keeping its long dimension vertical.' },
    { text: '两个镜筒分别围合，把镜片先粘到内壁底端，再将凹杯接入各自的前镜圈。短镜筒装上位，带调焦围带的长镜筒装下位。', textEn: 'Wrap both barrels separately. Join each glass disc to its inner wall before fitting the recessed cup into the matching rim. Fit the shorter viewing lens above the longer taking lens with the focus grip.' },
    { text: '先围合取景罩外壁。把磨砂屏粘到内壁下缘，再把内壁和口圈装入外壁，最后封底盖。罩口保持开口。', textEn: 'Close the outside of the finder hood. Attach the ground-glass screen at the base of the inner wall, then join the inner wall and lip to the outer hood. Close the mounting cap last and leave the top clear.' },
    { text: '将取景罩对准机顶的削角轮廓，大调焦轮贴在机身右侧下方，小卷片钮贴在同侧上方。先试对齐再涂胶，旋钮为固定展示件。', textEn: 'Match the finder cap to the clipped outline on top. Glue the large focus dial low on the right side and the smaller winding dial higher up. Dry-fit both fixed controls before gluing.' }
  ]
}
