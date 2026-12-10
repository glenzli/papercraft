import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { mappedPanel, boxPart, translated } from '../transport/physicalParts'
import { profilePrism, type Vertex } from '../transport/paperShapes'
import { circularRings, frontProfile, ringSolid } from './solids'

const brushCentre = { x: 25, z: 22 }
const brush: SchemaPart = {
  id: 'vacuum-edge-brush',
  name: '三臂边刷 / Three-arm edge brush',
  isAccessory: true,
  faces: [mappedPanel('brush', 'vacuum-edge-brush', Array.from({ length: 3 }, (_, i) => {
    const angle = 2 * Math.PI * i / 3
    return [[0, 5], [.19, 17], [.38, 16], [.62, 6], [1.32, 5]].map(([offset, radius]): Vertex => [
      brushCentre.x + radius * Math.cos(angle + offset), 2, brushCentre.z + radius * Math.sin(angle + offset),
    ])
  }).flat())],
}

const vacuumChassis = ringSolid('vacuum-body', '斜边机身 / Beveled chassis',
  [[6, 40], [12, 45], [24, 45], [30, 43]].map(([y, halfWidth]) =>
    Array.from({ length: 12 }, (_, i): Vertex => {
      const angle = (2 * i + 1) * Math.PI / 12
      const radius = halfWidth / Math.cos(Math.PI / 12)
      return [radius * Math.cos(angle), y, -radius * Math.sin(angle)]
    })),
  { start: 'vacuum-floor', end: 'vacuum-top', bands: ['vacuum-lower', 'vacuum-bumper', 'vacuum-shoulder'] },
  { start: '底盘圆盖 / Underside disc', end: '机身顶盖 / Top lid', bands: ['底部斜缘 / Lower bevel', '防撞环 / Bumper', '上壳斜缘 / Upper bevel'] })
vacuumChassis.faces.find(face => face.id === 'band-1-2')!.slotName = 'vacuum-bumper-dock'

const robotVacuum: PapercraftModelSchema = {
  version: '2.0',
  id: 'robot-vacuum-dock',
  name: '扫地机器人与充电座',
  nameEn: 'Robot vacuum with dock',
  category: 'object',
  difficulty: 'hard',
  recommendedAge: '12+',
  estimatedTime: '65–95 分钟',
  description: '圆形机身配深灰防撞环、独立测距舱、底部边刷和车轮，机尾对接独立立式充电座。',
  descriptionEn: 'Round chassis with a graphite bumper, raised lidar turret, underside brush and wheels, plus an upright charging dock.',
  dimensions: { length: 118, width: 90, height: 52 },
  parts: [
    vacuumChassis,
    ringSolid('vacuum-lidar', '独立激光测距舱 / Lidar turret',
      circularRings('upright', [-4, 8], [[30, 13], [36, 13], [41, 10]], 8),
      { start: 'vacuum-mount', end: 'vacuum-lidar-top', bands: ['vacuum-lidar-window', 'vacuum-shoulder'] }),
    boxPart('vacuum-dust-cover', '集尘盒盖 / Dust compartment lid', -17, 17, 30, 35, -29, -13, 'vacuum-dust-cover'),
    ...[-30, 30].map(x => boxPart(`vacuum-drive-${x < 0 ? 'left' : 'right'}`, '驱动轮块 / Drive wheel block', x - 4, x + 4, 0, 6, -9, 7, 'vacuum-tread')),
    boxPart('vacuum-caster', '前导轮 / Guide roller', -4, 4, 0, 6, 23, 33, 'vacuum-tread'),
    boxPart('vacuum-brush-stem', '边刷安装座 / Brush mount', brushCentre.x - 3, brushCentre.x + 3, 2, 6, brushCentre.z - 3, brushCentre.z + 3, 'vacuum-tread'),
    brush,
    frontProfile('vacuum-dock-tower', '立式充电座 / Dock tower',
      [[-23, 0], [23, 0], [23, 46], [16, 52], [-16, 52], [-23, 46]], -73, -45,
      { front: 'vacuum-dock-front', back: 'vacuum-dock-back', walls: ['vacuum-mount', 'vacuum-dock-edge', 'vacuum-dock-edge', 'vacuum-dock-top', 'vacuum-dock-edge', 'vacuum-dock-edge'] }),
  ],
  assemblySteps: [
    { text: '按编号围合底缘、防撞环和上壳斜带，先封顶盖，再合底盖。让顶盖上的操作键朝机器人前部。', textEn: 'Join all three chassis bands by seam number, close the lid, then fit the underside. Face the controls toward the front.' },
    { text: '把测距舱粘到顶面圆区，集尘盒盖贴后方矩形区。翻过机身，对齐两只驱动轮块和中央前导轮，让三者底面共面。', textEn: 'Fit the lidar pod to the top circle and the dust lid to the rear rectangle. On the underside, set both drive blocks and the guide roller level on their guides.' },
    { text: '边刷是单张纸片，沿外轮廓剪下，印刷面向下。中心贴到机腹前右侧的安装座，不遮住前导轮。', textEn: 'Cut the three-arm brush in one piece and fit it artwork-side down. Bond the hub under the forward right mount, clear of the guide roller.' },
    { text: '将充电座和机器人都平放在桌面上，让机尾的定位框贴合充电座正面。需要连成一件时，在两者相贴的平面内薄涂胶。', textEn: 'Set the dock and the robot directly on a level table. Match the marked rear flat to the dock face. Glue their shared flat area for a joined display.' },
  ],
}

const band = profilePrism('watch-band', '一体折面表带 / Faceted loop strap', 12, [
  [17, 75], [3, 86], [-15, 86], [-29, 78], [-36, 62], [-36, 41], [-28, 21], [-13, 8], [15, 8], [17, 27],
  [17, 34], [8, 16], [-11, 16], [-21, 24], [-28, 43], [-28, 60], [-22, 74], [-13, 78], [1, 78], [17, 68],
], [
  'watch-strap-outer', 'watch-strap-outer', 'watch-strap-outer', 'watch-strap-outer',
  'watch-strap-vent', 'watch-strap-vent', 'watch-strap-outer', 'watch-strap-seat', 'watch-strap-outer',
  'watch-mount', ...Array<string>(9).fill('watch-strap-inner'), 'watch-mount',
])
for (const face of band.faces.slice(0, 2)) face.slotName = 'watch-strap-side'

const smartWatch: PapercraftModelSchema = {
  version: '2.0',
  id: 'sport-smartwatch-dock',
  name: '运动智能手表',
  nameEn: 'Sport smartwatch',
  category: 'object',
  difficulty: 'hard',
  recommendedAge: '13+',
  estimatedTime: '65–95 分钟',
  description: '曲面表带、凸起玻璃面、实体表冠和侧键。表带下缘的平面可以直接落地。',
  descriptionEn: 'A curved loop strap, raised glass, separate crown and side button. The strap has a flat resting edge.',
  dimensions: { length: 70, width: 55, height: 78 },
  parts: [
    band,
    frontProfile('watch-case', '削角金属表壳 / Beveled metal case',
      [[-18, 27], [18, 27], [24, 33], [24, 69], [18, 75], [-18, 75], [-24, 69], [-24, 33]], 17, 29,
      { front: 'watch-case-seat', back: 'watch-case-sensors', walls: Array<string>(8).fill('watch-metal') }),
    frontProfile('watch-screen', '独立表面玻璃 / Raised display glass',
      [[-14, 31], [14, 31], [20, 37], [20, 65], [14, 71], [-14, 71], [-20, 65], [-20, 37]], 29, 34,
      { front: 'watch-display', back: 'watch-mount', walls: Array<string>(8).fill('watch-glass-edge') }),
    ringSolid('watch-crown', '滚花表冠 / Knurled crown',
      circularRings('front', [-23, 57], [[24, 6], [31, 6]], 8).map(ring => ring.map(([z, y, x]): Vertex => [x, y, -z])),
      { start: 'watch-mount', end: 'watch-crown-face', bands: ['watch-crown-band'] }),
    boxPart('watch-side-key', '独立侧键 / Side key', 24, 29, 39, 46, 19, 27, 'watch-key'),
  ].map(part => translated(part, -8)),
  assemblySteps: [
    { text: '从表带两个宽端旁开始压折，把外圈和内圈围成开放的腕带，再粘上左右侧片。表带的两个平头必须朝同一侧。', textEn: 'Start scoring next to the wide strap ends. Wrap the inner and outer bands into an open loop, then fit both side panels. Keep the two flat ends facing the same way.' },
    { text: '分别合好表壳和显示玻璃。显示玻璃贴正面，两个平头粘到表壳背面的上下定位区，保留腕带中空。', textEn: 'Close the metal case and display separately. Fit the display to the front, then bond both strap ends to the rear pads, leaving the loop hollow.' },
    { text: '滚花围带合成表冠并封口，把表冠贴在右侧上方，侧键在同侧靠下，两件都不要遮住玻璃。', textEn: 'Wrap the crown band and close its ends. Position the crown high on the right and the key below it, clear of the glass.' },
    { text: '将表带的宽平底直接放到桌面上，表面朝前。使用 180–200 g/m² 纸，待连接处干透再拿起。', textEn: 'Rest the watch on the broad flat section of the strap with the display facing forward. Use 180–200 gsm stock and let the joints set.' },
  ],
}

export const SMART_DEVICES = [robotVacuum, smartWatch]
