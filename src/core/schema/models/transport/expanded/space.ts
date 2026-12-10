import type { PapercraftModelSchema, SchemaPart } from '../../../papercraftSchema'
import { footprintSolid, mappedPanel } from '../physicalParts'
import { loftFaces, type Vertex } from '../paperShapes'
import { fixedWheelPair } from './vehicleParts'

const chassisTop = 19
const cabinRoof = 34
const cameraSeat = 51
const solarRootX = 18
const solarRootLow = -34
const solarRootHigh = 18
const solarRootY = 29
const solarSpan = 45

const roverFrame = footprintSolid('rover-frame', '低轮廓底架 / Low-profile chassis', [
  [-8, -54], [8, -54], [14, -46], [14, 40], [9, 54], [-9, 54], [-14, 40], [-14, -46]
], 13.5, chassisTop, 'survey_chassis',
['survey_chassis_rear', 'survey_chassis', 'survey_chassis', 'survey_chassis', 'survey_chassis_front', 'survey_chassis', 'survey_chassis', 'survey_chassis'])

const frameFloor = roverFrame.faces.find(face => face.id === 'bottom')!
frameFloor.slotName = 'survey_chassis_floor'
frameFloor.uvCoords = frameFloor.vertices3D.map(([x, , z]) => [(x + 14) / 28, (z + 54) / 108])

function shoulderSection(z: number, halfWidth: number, floor: number, roof: number, bevel: number): Vertex[] {
  return [
    [-halfWidth, floor, z], [halfWidth, floor, z], [halfWidth, roof - bevel, z],
    [halfWidth - bevel, roof, z], [bevel - halfWidth, roof, z], [-halfWidth, roof - bevel, z]
  ]
}

const deckSections = [
  shoulderSection(-46, 12.5, chassisTop, 27.6, 3.4),
  shoulderSection(-36, 18, chassisTop, cabinRoof, 5),
  shoulderSection(24, 18, chassisTop, cabinRoof, 5),
  shoulderSection(40, 14.5, chassisTop, 31, 4),
  shoulderSection(47, 10.5, 20, 28.6, 3.3)
]
const deckBands = loftFaces(deckSections, (vertices, side, band) => {
  const straightSide = band === 1 && (side === 1 || side === 5)
  const slot = side === 0 ? 'survey_deck_bottom'
    : side === 3 ? 'survey_deck_roof'
    : side === 2 || side === 4 ? 'survey_deck_shoulder'
    : straightSide ? (side === 1 ? 'survey_deck_right' : 'survey_deck_left')
    : 'survey_deck_flank'
  const face = mappedPanel(`deck-${band}-${side}`, slot, vertices)
  if (side === 3) face.uvCoords = vertices.map(([x, , z]) => [(13 - x) / 26, (z + 46) / 93])
  if (straightSide) face.uvCoords = vertices.map(([, y, z]) => [
    side === 1 ? (24 - z) / 60 : (z + 36) / 60,
    (y - chassisTop) / (solarRootY - chassisTop)
  ])
  return face
})
const roverDeck: SchemaPart = {
  id: 'rover-deck', name: '折面设备舱 / Faceted equipment pod',
  faces: [
    ...deckBands,
    mappedPanel('rear', 'survey_deck_aft', [...deckSections[0]].reverse()),
    mappedPanel('nose', 'survey_deck_nose', deckSections[deckSections.length - 1])
  ],
  unfoldRegions: [
    { id: 'aft', name: '舱尾 / Pod tail', faces: [{ faceId: 'rear' }, ...deckBands.slice(0, 6).map(face => ({ faceId: face.id }))] },
    { id: 'deck', name: '舱身 / Equipment pod', faces: deckBands.slice(6, 12).map(face => ({ faceId: face.id })) },
    { id: 'nose', name: '斜切舱首 / Tapered nose', faces: [{ faceId: 'nose' }, ...deckBands.slice(12).map(face => ({ faceId: face.id }))] }
  ]
}

function roverAxle(label: 'f' | 'm' | 'r', z: number) {
  return fixedWheelPair(label, z, 18, 20, 10, 3.5).map(part => ({
    ...part,
    faces: part.faces.map(face => ({
      ...face,
      slotName: face.slotName === 'wheel_hub' ? 'survey_wheel_hub'
        : face.id.startsWith('tread-') ? 'survey_tread'
        : `survey_${face.slotName}`
    }))
  }))
}

/** The swept outside corners and inclined wing share a single straight fold with the latching flange. */
function solarArray(side: 1 | -1): SchemaPart {
  const left = side < 0
  const panelVertices = [
    [solarRootX, solarRootLow], [39, -39], [solarSpan, -34],
    [solarSpan, 7], [36, 15], [solarRootX, solarRootHigh]
  ].map(([x, z]): Vertex => [side * x, solarRootY - (x - solarRootX) / 15, z])
  const flange: Vertex[] = [
    [side * solarRootX, solarRootY, solarRootLow], [side * solarRootX, solarRootY, solarRootHigh],
    [side * solarRootX, solarRootY - 6, solarRootHigh], [side * solarRootX, solarRootY - 6, solarRootLow]
  ]
  const name = left ? '左太阳能翼 / Left solar array' : '右太阳能翼 / Right solar array'
  const solar = mappedPanel('solar-panel', 'survey_solar_panel', left ? panelVertices : panelVertices.reverse(), name)
  solar.uvCoords = solar.vertices3D.map(([x, , z]) => [(Math.abs(x) - solarRootX) / (solarSpan - solarRootX), (z + 39) / 57])
  return {
    id: left ? 'rover-array-left' : 'rover-array-right', name,
    faces: [
      solar,
      mappedPanel('flange', 'survey_solar_flange', left ? flange : flange.reverse())
    ]
  }
}

const mastFoot: Vertex[] = [[-5, cabinRoof, 8], [5, cabinRoof, 8], [5, cabinRoof, 18], [-5, cabinRoof, 18]]
const mastHead: Vertex[] = [[-3.9, cameraSeat, 12], [3.9, cameraSeat, 12], [3.9, cameraSeat, 20], [-3.9, cameraSeat, 20]]
const roverMast: SchemaPart = {
  id: 'rover-mast', name: '前倾相机桅杆 / Swept camera mast',
  faces: [
    mappedPanel('bottom', 'survey_mast_joint', mastFoot),
    mappedPanel('top', 'survey_mast_joint', [...mastHead].reverse()),
    ...mastFoot.map((vertex, index) => {
      const next = (index + 1) % mastFoot.length
      return mappedPanel(`mast-${index}`, 'survey_mast', [mastFoot[next], vertex, mastHead[index], mastHead[next]])
    })
  ]
}

function cameraSection(z: number, halfWidth: number, roof: number): Vertex[] {
  const foot = halfWidth - 3.8
  return [
    [-foot, cameraSeat, z], [foot, cameraSeat, z], [halfWidth, 55.1, z],
    [halfWidth, roof, z], [-halfWidth, roof, z], [-halfWidth, 55.1, z]
  ]
}
const cameraSections = [cameraSection(9, 9.5, 60.5), cameraSection(24, 11.7, 62)]
const cameraWalls = loftFaces(cameraSections, (vertices, side) => mappedPanel(
  `camera-side-${side}`, side === 0 ? 'survey_mast_joint' : 'survey_camera_shroud', vertices
))
const roverCamera: SchemaPart = {
  id: 'rover-camera', name: '双目相机壳 / Stereo camera housing',
  faces: [
    mappedPanel('rear', 'survey_camera_shroud', [...cameraSections[0]].reverse()),
    mappedPanel('front', 'survey_camera_mounts', cameraSections[1]),
    ...cameraWalls
  ],
  unfoldRegions: [
    { id: 'cover', name: '双目前板 / Stereo faceplate', faces: [{ faceId: 'front' }] },
    { id: 'shroud', name: '相机壳 / Camera shroud', faces: [{ faceId: 'rear' }, ...cameraWalls.map(face => ({ faceId: face.id }))] }
  ]
}

function lensBarrel(sign: 1 | -1): SchemaPart {
  const x = sign * 5.65
  const y = 56.25
  const rings = [[24, 4.7], [29, 4.7]].map(([z, radius]) => Array.from({ length: 6 }, (_, i): Vertex => {
    const angle = i * Math.PI / 3
    return [x + radius * Math.cos(angle), y + radius * Math.sin(angle), z]
  }))
  const glass = mappedPanel('front', 'survey_lens_glass', rings[1])
  glass.uvCoords = glass.vertices3D.map(([px, py]) => [.5 + (px - x) / 9.4, .5 + (py - y) / 9.4])
  return {
    id: sign < 0 ? 'rover-lens-left' : 'rover-lens-right',
    name: sign < 0 ? '左镜筒 / Left lens barrel' : '右镜筒 / Right lens barrel',
    faces: [
      mappedPanel('back', 'survey_mast_joint', [...rings[0]].reverse()),
      glass,
      ...loftFaces(rings, (vertices, side) => mappedPanel(`lens-wall-${side}`, 'survey_lens_case', vertices))
    ]
  }
}

export const surveyRover: PapercraftModelSchema = {
  version: '2.0',
  id: 'lunar-survey-rover',
  name: '月面勘察车',
  nameEn: 'Lunar survey rover',
  category: 'spacecraft',
  difficulty: 'hard',
  recommendedAge: '14+',
  estimatedTime: '90–120 分钟',
  description: '六个宽胎各自落地，低底架托住斜切设备舱、两片后掠太阳能翼和双镜筒相机。',
  descriptionEn: 'Six separate wide tyres support a low chassis, tapered equipment pod, swept solar wings and twin-barrel camera.',
  dimensions: { length: 108, width: 90, height: 62 },
  parts: [
    roverFrame,
    roverDeck,
    ...roverAxle('f', 38),
    ...roverAxle('m', 0),
    ...roverAxle('r', -38),
    solarArray(-1),
    solarArray(1),
    roverMast,
    roverCamera,
    lensBarrel(-1),
    lensBarrel(1)
  ],
  assemblySteps: [
    { text: '分段折合设备舱，压好肩线与收尖车头，再合拢薄底架。设备舱居中贴在底架上，车头的大箭头朝前。',
      textEn: 'Close the equipment pod in sections, scoring the shoulders and tapered nose, then close the low chassis. Centre the pod on top with the large nose arrow facing forward.' },
    { text: '把轮胎围带粘成八边形，再装两端轮片。按内侧标号装到轴盒，沿底板的三对标记接合。六个胎面平边都要贴桌面。',
      textEn: 'Close each tyre belt into an octagon, then fit its two wheel discs. Match the inner labels to the axle cages and glue at the three underside marks. Set all six flat tread faces on the table.' },
    { text: '沿翼根折线把 6 mm 安装翼向下折，贴到设备舱两侧的虚线框，令深蓝电池片朝上，翼尖轻微向下。',
      textEn: 'Fold each 6 mm root tab down along its score and glue it to the matching side outline. Face the blue cells up and let the wing tips angle slightly down.' },
    { text: '把桅杆底部粘到舱顶框内，让桅杆顶部向车头倾斜。贴合相机壳，再把两只镜筒的宽端粘到相机前面的圆形标记。',
      textEn: 'Fit the mast foot to the roof outline with its top leaning forward. Attach the camera housing and glue the lens barrels onto the two front circles.' }
  ]
}
