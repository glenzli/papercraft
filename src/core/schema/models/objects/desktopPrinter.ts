import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { boxPart, footprintSolid } from '../transport/physicalParts'
import { profilePrism } from '../transport/paperShapes'
import { circularRings, frontProfile, paintedBox, ringSolid } from './solids'

export const PRINTER_LAYOUT = {
  baseWidth: 100, baseDepth: 74, baseTop: 11,
  guideWidth: 58, plateWidth: 55, plateRear: -23.5, plateFront: 33,
  trayRear: -28, trayFront: 28, plateBottom: 20, plateTop: 24.7,
  sampleX: 8, sampleZ: 6,
} as const

const { baseWidth, baseDepth, baseTop, guideWidth, plateWidth, plateRear, plateFront,
  trayRear, trayFront, plateBottom, plateTop, sampleX, sampleZ } = PRINTER_LAYOUT

const chassis = footprintSolid('printer-chassis', '削角底架 / Beveled chassis',
  [[-46, -37], [46, -37], [50, -33], [50, 31], [44, 37], [-44, 37], [-50, 31], [-50, -33]],
  0, baseTop, 'printer-base-edge', [
    'printer-vent-rear', 'printer-base-edge', 'printer-vent-side', 'printer-base-edge',
    'printer-chassis-front', 'printer-base-edge', 'printer-vent-side', 'printer-base-edge',
  ])
const top = chassis.faces.find(face => face.id === 'top')!
top.slotName = 'printer-chassis-top'
top.uvCoords = top.vertices3D.map(([x, , z]) => [.5 + x / baseWidth, .5 - z / baseDepth])
const front = chassis.faces.find(face => face.slotName === 'printer-chassis-front')!
front.uvCoords = front.vertices3D.map(([x, y]) => [.5 + x / 88, y / baseTop])
chassis.unfoldRegions = [
  { id: 'deck', name: '机架顶板 / Chassis deck', faces: [{ faceId: 'top' }] },
  { id: 'bottom', name: '机架底板 / Chassis underside', faces: [{ faceId: 'bottom' }] },
  { id: 'left', name: '左围带 / Left chassis wrap', faces: [5, 6, 7, 0].map(i => ({ faceId: `wall-${i}` })) },
  { id: 'right', name: '右围带 / Right chassis wrap', faces: [1, 2, 3, 4].map(i => ({ faceId: `wall-${i}` })) },
]

const columnOutline: [number, number][] = [[34, 11], [46, 11], [47.5, 20], [43, 84], [39, 92], [33, 92], [34, 75]]
const columns = (['left', 'right'] as const).map(side => {
  const outline = side === 'right' ? columnOutline : columnOutline.map(([x, y]): [number, number] => [-x, y]).reverse()
  const part = frontProfile(`printer-column-${side}`, side === 'right' ? '右立柱 / Right gantry column' : '左立柱 / Left gantry column',
    outline, -14, -1, {
      front: `printer-post-${side}`, back: 'printer-frame', walls: outline.map(() => 'printer-post-edges'),
    })
  part.faces[0].uvCoords = part.faces[0].vertices3D.map(([x, y]) => [(Math.abs(x) - 33) / 14.5, (y - 11) / 81])
  part.unfoldRegions = [
    { id: 'front', name: '立柱面板 / Column face', faces: [{ faceId: 'front' }] },
    { id: 'rear', name: '立柱背板 / Column back', faces: [{ faceId: 'back' }] },
    { id: 'band', name: '立柱围带 / Column wrap', faces: part.faces.filter(face => face.id.startsWith('wall-')).map(face => ({ faceId: face.id })) },
  ]
  return part
})

const bridge = frontProfile('printer-gantry-bridge', '门架顶梁 / Gantry crosshead',
  [[-41, 92], [41, 92], [41, 97], [38, 101], [-38, 101], [-41, 97]], -17, 3,
  { front: 'printer-bridge-face', back: 'printer-frame', walls: Array<string>(6).fill('printer-frame') })
const rail = paintedBox('printer-x-rail', 'X 轴横轨 / X-axis rail', [-34, 55, -13], [34, 63, -1], {
  bottom: 'printer-frame', top: 'printer-rail-edge', walls: ['printer-frame', 'printer-frame', 'printer-linear-rail', 'printer-frame'],
})

const printHead = frontProfile('printer-printhead', '带风扇的喷头 / Fan-cooled printhead',
  [[1, 47], [16, 47], [22, 53], [22, 63], [18, 67], [0, 67], [-4, 63], [-4, 52]], -1, 12,
  { front: 'printer-printhead-front', back: 'printer-frame', walls: Array<string>(8).fill('printer-head-edge') })
const headFront = printHead.faces[0]
headFront.uvCoords = headFront.vertices3D.map(([x, y]) => [(x + 4) / 26, (y - 47) / 20])

const nozzle = ringSolid('printer-nozzle', '铜色锥形喷嘴 / Tapered brass nozzle',
  circularRings('upright', [sampleX, sampleZ], [[40, 3.4], [47, 5.5]], 4),
  { start: 'printer-nozzle-tip', end: 'printer-metal', bands: ['printer-nozzle-band'] })

const cable = frontProfile('printer-cable-carrier', '折弯线缆护链 / Curved cable carrier',
  [[8, 67], [13, 67], [13, 73], [15, 79], [20, 83], [27, 86], [30, 92], [24, 92], [16, 86], [11, 81], [8, 74]],
  1, 6, { front: 'printer-cable-ribs', back: 'printer-frame', walls: Array<string>(11).fill('printer-cable-edge') })

const consolePart = profilePrism('printer-console', '斜面操作屏 / Angled control console', 11,
  [[37, 3], [48, 3], [48, 8], [42, 17], [37, 17]],
  ['printer-frame', 'printer-console-edge', 'printer-screen', 'printer-console-edge', 'printer-frame'])
for (const face of consolePart.faces) {
  face.vertices3D = face.vertices3D.map(([x, y, z]) => [x + 33, y, z])
  if (face.slotName.startsWith('side_')) face.slotName = 'printer-console-edge'
  if (face.slotName === 'printer-screen') face.uvCoords = face.vertices3D.map(([x, y]) => [(x - 22) / 22, (y - 8) / 9])
}

const guide = guideWidth / 2
const tray = frontProfile('printer-bed-tray', '开放式导向托盘 / Open-ended bed guides',
  [[-34, 17], [34, 17], [34, 24], [guide, 24], [guide, plateBottom], [-guide, plateBottom], [-guide, 24], [-34, 24]],
  trayRear, trayFront, { front: 'printer-bed-lip', back: 'printer-bed-lip', walls: [
    'printer-frame', 'printer-bed-edge', 'printer-bed-rim', 'printer-bed-edge', 'printer-bed-carrier',
    'printer-bed-edge', 'printer-bed-rim', 'printer-bed-edge',
  ] })
const plateHalf = plateWidth / 2
const plate = footprintSolid('printer-removable-plate', '抽拉式打印板 / Slide-out build plate',
  [[-plateHalf, plateRear], [plateHalf, plateRear], [plateHalf, 26], [9.5, 26], [7, plateFront],
    [-7, plateFront], [-9.5, 26], [-plateHalf, 26]], plateBottom, plateTop, 'printer-plate-edge')
const plateSurface = plate.faces.find(face => face.id === 'top')!
plateSurface.slotName = 'printer-build-surface'
plateSurface.uvCoords = plateSurface.vertices3D.map(([x, , z]) => [
  .5 + x / plateWidth, (plateFront - z) / (plateFront - plateRear),
])
plate.unfoldRegions = [
  { id: 'plate', name: '打印板面 / Build plate surface', faces: [{ faceId: 'top' }] },
  { id: 'underside', name: '打印板底 / Build plate underside', faces: [{ faceId: 'bottom' }] },
  { id: 'rim', name: '打印板围带 / Build plate edge', faces: plate.faces.filter(face => face.id.startsWith('wall-')).map(face => ({ faceId: face.id })) },
]

const sample = ringSolid('printer-sample-vase', '敞口层纹小花器 / Open layer-line vase',
  circularRings('upright', [sampleX, sampleZ], [[plateTop, 7.3], [29, 9.2], [33.2, 7.4], [38, 9.5], [38, 6.8], [29, 6.15]], 8),
  { start: 'printer-sample-layer', end: 'printer-sample-interior', bands: [
    'printer-sample-layer', 'printer-sample-layer', 'printer-sample-layer', 'printer-sample-rim', 'printer-sample-interior',
  ] }, {
    start: '花器底面 / Vase base', end: '凹底 / Recess floor', bands: [
      '下围带 / Lower band', '收腰围带 / Waist band', '上围带 / Upper band', '盆口边 / Mouth rim', '内壁 / Interior wrap',
    ],
  })

const spoolMount = frontProfile('printer-spool-holder', '料盘支座 / Spool holder',
  [[18, 101], [31, 101], [30, 111], [29, 121], [20, 121], [20, 110]], -15, -7,
  { front: 'printer-frame', back: 'printer-frame', walls: Array<string>(6).fill('printer-frame') })

const spoolX = 24.5
const spoolY = 122
const spoolFlanges = ([-7, 7] as const).map((depth, index) => {
  const spool = ringSolid(`printer-spool-flange-${index + 1}`, index === 0 ? '料盘后片 / Rear spool flange' : '料盘前片 / Front spool flange',
    circularRings('front', [spoolX, spoolY], [[depth, 15], [depth + 4.5, 15]], 12),
    { start: 'printer-spool-face', end: 'printer-spool-face', bands: ['printer-spool-lip'] }, {
      start: '法兰安装片 / Flange mounting disk', end: '法兰外片 / Outer flange disk', bands: ['料盘盘缘 / Flange rim'],
    })
  for (const face of spool.faces.filter(face => face.slotName === 'printer-spool-face')) {
    face.uvCoords = face.vertices3D.map(([x, y]) => [.5 + (x - spoolX) / 30, .5 + (y - spoolY) / 30])
  }
  return spool
})
const winding = ringSolid('printer-filament-winding', '橙色耗材卷 / Wound orange filament',
  circularRings('front', [spoolX, spoolY], [[-2.5, 11.4], [7, 11.4]], 12),
  { start: 'printer-frame', end: 'printer-frame', bands: ['printer-filament'] }, {
    start: '卷芯后盖 / Rear winding cap', end: '卷芯前盖 / Front winding cap', bands: ['耗材围带 / Filament wrap'],
  })

const parts: SchemaPart[] = [
  chassis, ...columns, bridge, rail, printHead, nozzle, cable, consolePart,
  boxPart('printer-bed-drive', '热床中央滑台 / Central bed drive', -12, 12, baseTop, 17, -25, 26, 'printer-rail-edge'),
  tray,
  boxPart('printer-bed-stop', '打印板后挡 / Rear plate stop', -guide, guide, plateBottom, 24, -28, -24, 'printer-bed-rim'),
  plate, sample, spoolMount, ...spoolFlanges, winding,
]

export const desktopPrinter: PapercraftModelSchema = {
  version: '2.0', id: 'desktop-3d-printer', category: 'object', difficulty: 'hard',
  name: '桌面 3D 打印机', nameEn: 'Desktop 3D printer', recommendedAge: '14+', estimatedTime: '90–125 分钟',
  description: '开放式门架露出横轨、风扇喷头和铜色喷嘴。带纹理的料盘独立组装，正面的打印板可以手动抽出，上面是一只可取下的橙色小花器。',
  descriptionEn: 'An open gantry exposes its rail, cooling fan and brass-colored nozzle. Assemble a wound spool and pull out the build plate with its removable orange vase sample.',
  dimensions: { width: baseWidth, length: 85, height: spoolY + 15 }, parts,
  assemblySteps: [
    { text: '先围合底架的两条围带并装上下板。左右立柱分别加盖，按底架上标记站直，把亮线朝外，再装顶梁。', textEn: 'Join the two chassis wraps and close the floor and deck. Close both columns, stand them on the deck guides with the light stripes facing out, and fit the crosshead.' },
    { text: '将横轨水平贴在两立柱内侧，横轨细槽朝前。将喷头背面固定在轨道前缘，铜色锥喷嘴粘于喷头下方。把护链下端贴喷头顶，上端贴顶梁底面。', textEn: 'Glue the rail squarely between the columns with its fine groove facing forward. Attach the printhead to its front, fit the brass-colored nozzle underneath, and join the cable carrier between the head and the underside of the crosshead.' },
    { text: '把中央滑台贴到机架中间。围合托盘并将它贴平在滑台上，保持两侧导向唇平行。后挡贴在凹槽后端，前端须留通。单独围合打印板，握前舌试抽。打印板底部不要涂胶。', textEn: 'Glue the central drive in the middle of the deck. Close the tray, then mount it flat on the drive with its guide lips parallel. Glue the stop at the rear and leave the front open. Close the build plate separately and test sliding it by its front tab. Keep its underside free of glue.' },
    { text: '按同号围合花器的外圈与凹口，将它放在打印板的标记上。把操作屏粘到前右端，斜面向上。料盘支座贴顶梁，先将耗材卷夹在两张法兰之间，再把后盘粘到支座。', textEn: 'Join the vase exterior and recessed mouth by seam number and set it on the mark on the build plate. Glue the console to the front-right edge with its screen up. Attach the spool support to the crosshead, sandwich the winding between the flange disks, and glue the rear flange to the holder.' },
  ],
}
