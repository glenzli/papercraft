import type { PapercraftModelSchema, SchemaPart } from '../../papercraftSchema'
import { boxPart, footprintSolid, translated } from '../transport/physicalParts'
import { panel } from '../transport/paperShapes'
import { circularRings, frontProfile, ringSolid } from './solids'

function chamferedDeck(id: string, name: string, halfWidth: number, halfDepth: number, bottom: number, top: number, wall: string, deck: string) {
  const bevel = 5
  const part = footprintSolid(id, name, [
    [-halfWidth + bevel, -halfDepth], [halfWidth - bevel, -halfDepth], [halfWidth, -halfDepth + bevel],
    [halfWidth, halfDepth - bevel], [halfWidth - bevel, halfDepth], [-halfWidth + bevel, halfDepth],
    [-halfWidth, halfDepth - bevel], [-halfWidth, -halfDepth + bevel],
  ], bottom, top, wall)
  const surface = part.faces[1].vertices3D
  part.faces[1] = panel('top', deck, surface, surface.map(([x, , z]) => [1 - (x + halfWidth) / (2 * halfWidth), (halfDepth - z) / (2 * halfDepth)]))
  return part
}

const turntableParts: SchemaPart[] = [
  chamferedDeck('turntable-cabinet', '胡桃木机座 / Walnut plinth', 62, 51, 4, 19, 'turntable-wood', 'turntable-deck'),
  ringSolid('turntable-platter', '带金属外沿的转盘 / Metal-edged platter', circularRings('upright', [-16, 0], [[19, 34], [22.5, 38], [27.5, 38]]),
    { start: 'turntable-mount', end: 'turntable-platter-top', bands: ['turntable-platter-edge', 'turntable-platter-edge'] },
    { start: '转盘底盖 / Platter base', end: '盘面 / Platter top', bands: ['转盘斜边 / Platter bevel', '转盘外沿 / Platter rim'] }),
  ringSolid('turntable-record', '唱片 / Vinyl disc', circularRings('upright', [-16, 0], [[27.5, 34], [32.5, 34]], 12),
    { start: 'turntable-mount', end: 'turntable-record-face', bands: ['turntable-rubber'] }),
  ringSolid('turntable-arm-pivot', '唱臂轴座 / Tonearm pivot', circularRings('upright', [45, -27], [[19, 8.5], [24, 8.5], [29, 6.5]], 8),
    { start: 'turntable-mount', end: 'turntable-metal', bands: ['turntable-rubber', 'turntable-platter-edge'] }),
  footprintSolid('turntable-arm', '折线唱臂 / Bent tonearm',
    [[41, -32], [48, -32], [49, -16], [39, 5], [25, 26], [19, 24], [34, 2], [42, -17]], 29, 34, 'turntable-metal'),
  boxPart('turntable-head', '唱头 / Cartridge', 16, 25, 25, 29, 20, 28, 'turntable-cartridge'),
  ringSolid('turntable-speed', '转速选择钮 / Speed selector', circularRings('upright', [43, 36], [[19, 6.5], [24, 6.5]], 8),
    { start: 'turntable-mount', end: 'turntable-speed-top', bands: ['turntable-rubber'] }),
  ...[-46, 46].flatMap(x => [-36, 36].map(z => boxPart(`turntable-foot-${x}-${z}`, '防震脚 / Isolation foot',
    x - 7, x + 7, 0, 4, z - 7, z + 7, 'turntable-rubber'))),
]

const turntable: PapercraftModelSchema = {
  version: '2.0',
  id: 'walnut-turntable',
  name: '胡桃木黑胶唱机',
  nameEn: 'Walnut vinyl turntable',
  category: 'object',
  difficulty: 'hard',
  recommendedAge: '13+',
  estimatedTime: '80–110 分钟',
  description: '倒角胡桃木机座、分层转盘和带唱头的立体弯折唱臂，配独立转速钮与防震脚。',
  descriptionEn: 'Chamfered walnut plinth, layered platter and bent tonearm with cartridge, alongside a speed selector and isolation feet.',
  dimensions: { length: 102, width: 124, height: 34 },
  parts: turntableParts,
  assemblySteps: [
    { text: '先闭合机座，再将四个防震脚粘在底部，距短边 16 毫米、长边 15 毫米处取中心。', textEn: 'Close the plinth. Centre the four feet 16 mm in from the short edges and 15 mm in from the long edges.' },
    { text: '分别围合转盘的斜边、外沿和唱片薄边。转盘底盖粘到机座盘面定位线内，再把唱片居中粘在转盘上。', textEn: 'Wrap the platter bevel, rim and thin record edge. Glue the platter to the deck guide, then centre the record on the platter.' },
    { text: '右后方圆区粘唱臂轴座。先把唱头贴到唱臂细端下方，唱臂的宽端压到轴座顶面；唱头停在唱片右侧。', textEn: 'Fit the pivot at the rear right. Glue the cartridge under the narrow end, then fit the wide end over the pivot. The cartridge parks to the right of the record.' },
    { text: '把转速钮固定在右前圆区。建议用 180–200 g/m² 纸，唱片、唱臂和旋钮均为固定展示件。', textEn: 'Glue the speed selector onto the front right round guide. Use 180–200 gsm stock. The record, arm and selector are fixed display pieces.' },
  ],
}

function projectorReel(id: string, name: string, y: number, z: number, radius: number) {
  const rings = circularRings('front', [-z, y], [[29, radius], [34, radius], [39, radius]], 12)
    .map(ring => ring.map(([u, h, x]): [number, number, number] => [x, h, -u]))
  return ringSolid(id, name, rings, { start: 'projector-reel-back', end: 'projector-reel-face', bands: ['projector-reel-rim', 'projector-film'] },
    { start: '卷盘内片 / Inner reel face', end: '卷盘外片 / Outer reel face', bands: ['盘缘 / Reel edge', '胶片围带 / Film belt'] })
}

const projectorHousing = frontProfile('projector-housing', '放映机机身 / Projector housing',
  [[-22, 8], [22, 8], [22, 54], [16, 62], [-16, 62], [-22, 54]], -33, 30,
  { front: 'projector-front', back: 'projector-rear', walls: ['projector-base', 'projector-right', 'projector-edge', 'projector-roof', 'projector-edge', 'projector-side'] })
const projectorRight = projectorHousing.faces.find(face => face.slotName === 'projector-right')!
projectorHousing.faces[projectorHousing.faces.indexOf(projectorRight)] = panel(projectorRight.id, projectorRight.slotName, projectorRight.vertices3D,
  projectorRight.vertices3D.map(([, y, z]) => [(z + 33) / 63, (y - 8) / 46]))

const projector: PapercraftModelSchema = {
  version: '2.0',
  id: 'twin-reel-film-projector',
  name: '双盘电影放映机',
  nameEn: 'Twin-reel film projector',
  category: 'object',
  difficulty: 'hard',
  recommendedAge: '14+',
  estimatedTime: '90–120 分钟',
  description: '双卷盘、独立支撑架、三段镜筒和带散热栅的深色放映机身。',
  descriptionEn: 'Twin film reels on separate uprights, a three-stage lens barrel and a dark vented housing.',
  dimensions: { length: 91, width: 61, height: 101 },
  parts: [
    projectorHousing,
    boxPart('projector-feed-arm', '供片卷盘支架 / Feed reel upright', 22, 29, 39, 91, -26, -16, 'projector-upright'),
    boxPart('projector-takeup-arm', '收片卷盘支架 / Take-up reel upright', 22, 29, 39, 82, 16, 26, 'projector-upright'),
    projectorReel('projector-feed-reel', '供片卷盘 / Feed reel', 89, -21, 20),
    projectorReel('projector-takeup-reel', '收片卷盘 / Take-up reel', 77, 21, 17),
    ringSolid('projector-lens', '三段镜筒 / Three-stage lens barrel',
      circularRings('front', [0, 37], [[30, 12], [38, 12], [45, 10], [50, 11.5]]),
      { start: 'projector-base', end: 'projector-glass', bands: ['projector-lens-band', 'projector-lens-metal', 'projector-lens-band'] },
      { start: '镜筒底盖 / Lens cap', end: '镜片 / Lens glass', bands: ['镜身 / Lens barrel', '缩径圈 / Focus ring', '前沿 / Front rim'] }),
    ringSolid('projector-control', '侧面控制钮 / Control dial',
      circularRings('front', [18, 19], [[22, 6.5], [27, 6.5]], 6).map(ring => ring.map(([z, y, x]): [number, number, number] => [x, y, -z])),
      { start: 'projector-base', end: 'projector-control-face', bands: ['projector-lens-band'] }),
  ].map(part => translated(part, -8)),
  assemblySteps: [
    { text: '先围合机身，平底直接放在桌面上。带圆形定位线的一端朝前，留出镜筒安装位置。', textEn: 'Close the housing and rest its flat underside on the table. Face the circular lens guide forward.' },
    { text: '将三道镜筒围带按编号相接，依次封住镜片和后端盖。把镜筒贴合机身正面的圆形安装线。', textEn: 'Join the three lens bands by seam number, then fit the glass and rear cap. Align the barrel with the circle on the front.' },
    { text: '两根支架贴机身右侧标记，高支架在后。每只卷盘先围合饰边与胶片围带，再闭合两张圆片，将内侧盘心贴到支架外端。', textEn: 'Glue both uprights to the right side, taller one to the rear. Join each reel edge to its film belt, close both faces, then attach the inner hub to the upright.' },
    { text: '装好右侧小控制钮。先干摆检查卷盘之间的间隙，再粘牢摆件。推荐用 180–200 g/m² 纸。', textEn: 'Fit the small right-hand control. Dry-fit both reels to check clearance before gluing. Use 180–200 gsm stock.' },
  ],
}

const grinder: PapercraftModelSchema = {
  version: '2.0',
  id: 'hand-crank-coffee-grinder',
  name: '手摇咖啡磨',
  nameEn: 'Hand-crank coffee grinder',
  category: 'object',
  difficulty: 'hard',
  recommendedAge: '13+',
  estimatedTime: '75–105 分钟',
  description: '木盒、凸出抽屉与拉钮、分段斜壁豆仓，上方有独立轴座和弯柄。',
  descriptionEn: 'Wooden cabinet with a raised drawer front, pull, tapered bean hopper, separate shaft and bent crank.',
  dimensions: { length: 73, width: 70, height: 116 },
  parts: [
    chamferedDeck('grinder-base', '削角底座 / Chamfered base', 35, 30, 0, 12, 'grinder-dark-wood', 'grinder-base-top'),
    frontProfile('grinder-body', '木制机身 / Wooden cabinet',
      [[-31, 12], [31, 12], [31, 49], [24, 56], [-24, 56], [-31, 49]], -27, 27,
      { front: 'grinder-front', back: 'grinder-back', walls: ['grinder-dark-wood', 'grinder-wood', 'grinder-dark-wood', 'grinder-cabinet-top', 'grinder-dark-wood', 'grinder-wood'] }),
    frontProfile('grinder-drawer', '独立抽屉面 / Separate drawer front',
      [[-19, 20], [19, 20], [24, 25], [24, 36], [19, 41], [-19, 41], [-24, 36], [-24, 25]], 27, 36,
      { front: 'grinder-drawer-face', back: 'grinder-dark-wood', walls: Array<string>(8).fill('grinder-dark-wood') }),
    ringSolid('grinder-pull', '抽屉拉钮 / Drawer pull', circularRings('front', [0, 30.5], [[36, 6.5], [43, 6.5]], 8),
      { start: 'grinder-dark-wood', end: 'grinder-brass-top', bands: ['grinder-brass'] }),
    ringSolid('grinder-hopper', '斜壁豆仓 / Beveled bean hopper', circularRings('upright', [0, -2], [[56, 19], [64, 22], [79, 25], [84, 23]]),
      { start: 'grinder-mount', end: 'grinder-hopper-seat', bands: ['grinder-brass', 'grinder-enamel', 'grinder-brass'] },
      { start: '豆仓底盖 / Hopper base', end: '豆仓顶沿 / Hopper rim', bands: ['金属脚圈 / Metal foot band', '斜壁仓体 / Tapered hopper', '豆仓口沿 / Hopper lip'] }),
    ringSolid('grinder-lid', '豆仓上盖 / Hopper lid', circularRings('upright', [0, -2], [[84, 22], [89, 16]]),
      { start: 'grinder-mount', end: 'grinder-lid-top', bands: ['grinder-enamel'] }),
    ringSolid('grinder-shaft', '手摇轴座 / Crank shaft', circularRings('upright', [0, -2], [[89, 6.5], [96, 6.5]], 8),
      { start: 'grinder-mount', end: 'grinder-brass-top', bands: ['grinder-brass'] }),
    footprintSolid('grinder-crank', '弯折手摇柄 / Offset crank',
      [[-5, -7], [10, -7], [23, 2], [29, 2], [30, 13], [20, 13], [6, 2], [-5, 2]], 96, 101, 'grinder-brass'),
    ringSolid('grinder-grip', '木制手柄 / Wooden grip', circularRings('upright', [24, 8], [[101, 5.1], [106, 6.3], [111, 6.3], [116, 5.2]], 6),
      { start: 'grinder-dark-wood', end: 'grinder-wood', bands: ['grinder-dark-wood', 'grinder-wood', 'grinder-dark-wood'] }),
  ],
  assemblySteps: [
    { text: '闭合削角底座和机身，将机身底面居中粘在底座上。抽屉面粘到正面下方标记，拉钮对齐抽屉正中。', textEn: 'Close both wooden sections and centre the cabinet on its base. Fit the drawer front to the lower cabinet mark, then centre the pull.' },
    { text: '按编号围合豆仓的底圈、斜壁和口沿，保持开口方向一致，最后封口。豆仓贴机顶圆线，上盖扣在豆仓上。', textEn: 'Wrap the hopper foot, tapered wall and rim by seam number, keeping their openings aligned. Fit both caps. Centre the hopper on the cabinet and glue the lid over it.' },
    { text: '先固定上盖中心轴座，再把手摇柄宽端平贴其上。木制手柄粘到外端圆区，靠近轴座的一端留空。', textEn: 'Attach the shaft to the lid centre and glue the broad end of the crank flat on top. Fit the wooden grip on the free outer end.' },
    { text: '建议用 180–200 g/m² 纸。手摇部件与抽屉是固定件，待胶干透后再拿起。', textEn: 'Use 180–200 gsm stock and give the glue time to set. The crank and drawer are fixed display parts.' },
  ],
}

export const DESK_OBJECTS = [turntable, projector, grinder]
