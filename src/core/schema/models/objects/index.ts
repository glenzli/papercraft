import type { PapercraftModelSchema } from '../../papercraftSchema'
import type { Vertex } from '../transport/paperShapes'
import { singleTransport } from '../transport/physicalParts'
import { rangefinderCamera, twinLensCamera } from './cameras'
import { clawMachine } from './clawMachine'
import { crankWhale } from './crankWhale'
import { DESK_OBJECTS } from './deskObjects'
import { foldwingButterfly } from './foldwingButterfly'
import { lilyOfTheValley } from './lilyOfTheValley'
import { marbleTower } from './marbleTower'
import { orrery } from './orrery'
import { paperParasol } from './paperForms'
import { PORTABLE_TECH } from './portableTech'
import { portableRadio } from './radio'
import { SMART_DEVICES } from './smartDevices'
import { ringSolid } from './solids'
import { spiralNautilus } from './spiralNautilus'

function hexRing(y: number, depthRadius: number): Vertex[] {
  const halfWidth = depthRadius * 13 / 15
  return [
    [-halfWidth, y, -depthRadius / 2], [0, y, -depthRadius], [halfWidth, y, -depthRadius / 2],
    [halfWidth, y, depthRadius / 2], [0, y, depthRadius], [-halfWidth, y, depthRadius / 2]
  ]
}

const lantern: PapercraftModelSchema = {
  version: '2.0',
  id: 'hexagonal-table-lantern',
  name: '六角桌灯',
  nameEn: 'Hexagonal table lantern',
  category: 'object',
  difficulty: 'medium',
  recommendedAge: '11+',
  estimatedTime: '40–55 分钟',
  description: '独立灯座、六面暖光窗、斜顶与顶钮组成的展示纸模。',
  descriptionEn: 'A display lantern with a separate base, six warm printed windows, a tapered roof and a top finial.',
  dimensions: { length: 60, width: 52, height: 94 },
  parts: [
    ringSolid('lantern-foot', '六角灯座 / Hexagonal base',
      [hexRing(0, 28), hexRing(6, 30), hexRing(12, 28)],
      { start: 'lantern-base', end: 'lantern-base-mount', bands: ['lantern-frame', 'lantern-brass'] },
      { start: '灯座底盖 / Base bottom cap', end: '灯座顶盖 / Base top cap', bands: ['灯座下沿 / Lower base band', '灯座金边 / Brass base band'] }),
    ringSolid('lantern-windows', '六扇灯窗 / Six window panels',
      [hexRing(12, 22), hexRing(62, 22)],
      { start: 'lantern-window-cap', end: 'lantern-window-cap', bands: ['lantern-window'] }),
    ringSolid('lantern-roof', '六坡灯盖 / Six-slope roof',
      [hexRing(62, 29), hexRing(69, 29), hexRing(84, 12)],
      { start: 'lantern-roof-mount', end: 'lantern-finial-mount', bands: ['lantern-roof-rim', 'lantern-roof'] }),
    ringSolid('lantern-finial', '灯顶钮 / Finial', [hexRing(84, 8), hexRing(94, 8)],
      { start: 'lantern-frame', end: 'lantern-finial-top', bands: ['lantern-brass'] })
  ],
  assemblySteps: [
    { text: '分别围合灯座的上下两道侧带并按同号接缝相接，再粘两张六角端盖。灯窗、灯盖与顶钮分别围合。', textEn: 'Wrap the two base bands separately, join matching seams and fit both hexagonal caps. Close the windows, roof and finial as separate pieces.' },
    { text: '沿灯座顶面的六角线对齐灯窗底部，再将灯盖倒扣试合，使灯盖底面的六角线与灯窗上缘对齐。', textEn: 'Center the windows on the base guide, then dry-fit the roof so its underside guide matches the top of the window section.' },
    { text: '最后把顶钮对齐灯盖顶面的标记后粘牢。', textEn: 'Glue the finial onto the roof guide.' }
  ]
}

export const OBJECT_CONSISTS = [crankWhale, lilyOfTheValley, paperParasol, foldwingButterfly, spiralNautilus, clawMachine, marbleTower, orrery, ...PORTABLE_TECH, ...SMART_DEVICES, rangefinderCamera, twinLensCamera, portableRadio, ...DESK_OBJECTS, lantern].map(schema =>
  singleTransport(schema, `${schema.id}-consist`, `${schema.id}-paper`)
)
