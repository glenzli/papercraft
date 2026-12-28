import { METROPOLIS_BUILDINGS } from './metropolisDistrict'
import { JIHAI_LANDMARK_BUILDINGS } from './jihaiLandmarks'
import { JIHAI_NEIGHBORHOOD_BUILDINGS } from './jihaiNeighborhoods'
import { DESTINATION_BUILDINGS } from './destinationPieces'
import { CONSTRUCTION_BUILDINGS } from './constructionWorks'
import { INKSTONE_BUILDINGS } from './inkstonePark'
import { PRECISION_BUILDINGS } from './precisionWorks'
import { STRINGBAY_BUILDINGS } from './stringbayMonorail'
import { TINGWAN_BUILDINGS } from './tingwanAirport'
import { HARBOR_BLOCK_BUILDINGS } from './harborBlocks'
import { HARBOR_DISTRICT_BUILDINGS } from './harborDistricts'
import { HARBOR_CITY_BUILDINGS } from './harborCity'
import { harborCurveRoad } from './harborCurveRoad'
import { harborRoadTurn } from './harborRoadTurn'
import { URBAN_DISTRICT_BUILDINGS } from './urbanDistrict'
import type { PapercraftModelSchema, SchemaFace, SchemaPart } from '../../papercraftSchema'
import { profilePrism, type Vertex } from '../transport/paperShapes'
import { mappedPanel, singleTransport } from '../transport/physicalParts'
import { airportTower } from './airportTower'
import { archedGlasshouse } from './archedGlasshouse'
import { cityBusStop, cityElevatedStation, cityFootbridge, cityRailViaduct } from './cityTransit'
import { LARGE_CITY_BUILDINGS } from './cityDistrictKit'
import { cityStraightTrack, cityCurvedTrack, cityTrackRiser, cityRailTerminal, citySingleRailBridge, citySlimRiser, cityCantileverRiser } from '../transport/expanded/cityRail'
import { coffeeKiosk } from './coffeeKiosk'
import { fanStayFootbridge } from './fanStayFootbridge'
import { setbackSkyscraper } from './setbackSkyscraper'
import { districtBookshop, districtPocketPark } from './stationDistrict'
import { twinCanopyArena } from './twinCanopyArena'

type Profile = [x: number, y: number][]
type Ring = [height: number, radius: number]

/** The section is counterclockwise when looking at the front (+Z) wall. */
function sectionShell(id: string, name: string, depth: number, outline: Profile, slots: string[], endSlots = ['front', 'back']): SchemaPart {
  const halfDepth = depth / 2
  const halfWidth = Math.max(...outline.map(([x]) => Math.abs(x)))
  const height = Math.max(...outline.map(([, y]) => y))
  const front = outline.map(([x, y]): Vertex => [x, y, halfDepth])
  const back = outline.map(([x, y]): Vertex => [x, y, -halfDepth])
  const faces = [
    mappedPanel('front', endSlots[0], front, '正面 / Front'),
    mappedPanel('back', endSlots[1], [...back].reverse(), '背面 / Rear')
  ]
  faces[0].uvCoords = front.map(([x, y]) => [0.5 + x / (2 * halfWidth), y / height])
  faces[1].uvCoords = faces[1].vertices3D.map(([x, y]) => [0.5 - x / (2 * halfWidth), y / height])

  for (let i = 0; i < outline.length; i++) {
    const next = (i + 1) % outline.length
    const vertices = [front[i], back[i], back[next], front[next]]
    const slot = slots[i]
    const panel = mappedPanel(`section-${i}`, slot, vertices, name)
    const low = Math.min(outline[i][1], outline[next][1])
    const high = Math.max(outline[i][1], outline[next][1])
    if (high > low) {
      const direction = slot === 'wall-right' ? -1 : 1
      panel.uvCoords = vertices.map(([, y, z]) => [0.5 + direction * z / depth, (y - low) / (high - low)])
    }
    faces.push(panel)
  }
  return { id, name, faces }
}

function roofLayer(id: string, name: string, depth: number, profile: Profile, thickness: number, roofSlot: string | string[]): SchemaPart {
  const top = profile.map(([x, y]): [number, number] => [x, y + thickness]).reverse()
  const slopes = profile.slice(1)
  const topSlots = typeof roofSlot === 'string' ? slopes.map(() => roofSlot) : roofSlot
  const sleeve = sectionShell(id, name, depth, [...profile, ...top],
    [...slopes.map(() => 'roof-bed'), 'roof-eave', ...topSlots, 'roof-eave'])
  return { ...sleeve, faces: sleeve.faces.slice(2) }
}

function mixVertex(from: Vertex, to: Vertex, t: number): Vertex {
  return [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, from[2] + (to[2] - from[2]) * t]
}

/** Fold four pre-mitred rims and one broad glue flange behind a shallow relief. */
function foldedTrim(id: string, name: string, outer: Vertex[], inner: Vertex[], rimSlot: string, frontSlot = rimSlot, topSlot = rimSlot): SchemaPart {
  const faces = [mappedPanel('finish', frontSlot, outer, name)]
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length
    const start = mixVertex(inner[i], inner[j], .08)
    const end = mixVertex(inner[j], inner[i], .08)
    faces.push(mappedPanel(`rim-${i}`, i === 2 ? topSlot : rimSlot, [outer[j], outer[i], start, end], name))
    if (i === 0) {
      const rearLeft = mixVertex(inner[3], inner[2], .08)
      const rearRight = mixVertex(inner[2], inner[3], .08)
      faces.push(mappedPanel('mount', rimSlot, [end, start, mixVertex(start, rearLeft, .75), mixVertex(end, rearRight, .75)], '贴面 / Glue flange'))
    }
  }
  return { id, name, faces }
}

function frontTrim(id: string, name: string, [x0, x1, y0, y1, z0, z1]: [number, number, number, number, number, number],
  rimSlot: string, frontSlot = rimSlot, topSlot = rimSlot, upperMountZ = z0): SchemaPart {
  const outer: Vertex[] = [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]
  const inner: Vertex[] = [[x0, y0, z0], [x1, y0, z0], [x1, y1, upperMountZ], [x0, y1, upperMountZ]]
  return foldedTrim(id, name, outer, inner, rimSlot, frontSlot, topSlot)
}

function withRecessedGable(shell: SchemaPart): SchemaPart {
  const front = shell.faces[0].vertices3D
  const opening: Vertex[] = [[-18, 8, 30], [18, 8, 30], [0, 46, 30]]
  const glass: Vertex[] = opening.map(([x, y, z]) => [x, y, z - 6])
  const pane = mappedPanel('glazing', 'aframe-glass', glass, '内嵌玻璃 / Recessed glazing')
  pane.uvCoords = glass.map(([x, y]) => [.5 + x / 36, (y - 8) / 38])
  const faces: SchemaFace[] = [pane]
  for (let i = 0; i < front.length; i++) {
    const j = (i + 1) % front.length
    const frame = mappedPanel(`frame-${i}`, 'aframe-front-frame', [front[i], front[j], opening[j], opening[i]], '山墙木框 / Timber frame')
    frame.uvCoords = frame.vertices3D.map(([x, y]) => [.5 + x / 58, y / 55])
    faces.push(frame, mappedPanel(`jamb-${i}`, 'aframe-jamb', [opening[i], opening[j], glass[j], glass[i]], '玻璃凹口 / Glazing reveal'))
  }
  return { ...shell, faces: [...faces, ...shell.faces.slice(1)] }
}

/** Regular octagon with the given apothem, with one wall facing +Z. */
function octagon([y, radius]: Ring): Vertex[] {
  const corner = radius * (Math.SQRT2 - 1)
  return [
    [corner, y, radius], [-corner, y, radius], [-radius, y, corner], [-radius, y, -corner],
    [-corner, y, -radius], [corner, y, -radius], [radius, y, -corner], [radius, y, corner]
  ]
}

function octagonalShell(
  id: string, name: string, levels: Ring[], slotAt: (band: number, side: number) => string,
  bottomSlot = 'base', topSlot = 'cap'
): SchemaPart {
  const contours = levels.map(octagon)
  const faces = [
    mappedPanel('bottom', bottomSlot, contours[0], '底面 / Bottom cap'),
    mappedPanel('top', topSlot, [...contours[contours.length - 1]].reverse(), '顶面 / Top cap')
  ]
  for (let band = 0; band < contours.length - 1; band++) {
    const low = contours[band]
    const high = contours[band + 1]
    for (let side = 0; side < low.length; side++) {
      const next = (side + 1) % low.length
      const panel = mappedPanel(
        `band-${band}-${side}`, slotAt(band, side), [low[next], low[side], high[side], high[next]], name
      )
      panel.uvCoords = [[0, 0], [1, 0], [1, 1], [0, 1]]
      faces.push(panel)
    }
  }
  return { id, name, faces }
}

function withSeparateTop(part: SchemaPart, capName: string): SchemaPart {
  return {
    ...part,
    unfoldRegions: [
      { id: 'body', name: part.name, faces: part.faces.filter(face => face.id !== 'top').map(face => ({ faceId: face.id })) },
      { id: 'cap', name: capName, faces: [{ faceId: 'top' }] }
    ]
  }
}

/** Each projecting band unfolds as one belt, with room for tabs along both long edges. */
function withBandNets(part: SchemaPart, names: string[]): SchemaPart {
  return {
    ...part,
    unfoldRegions: [
      { id: 'floor', name: '底板 / Floor', faces: [{ faceId: 'bottom' }] },
      ...names.map((name, band) => ({
        id: `band-${band}`, name,
        faces: part.faces.filter(face => face.id.startsWith(`band-${band}-`)).map(face => ({ faceId: face.id })),
      })),
      { id: 'cap', name: '盖板 / Cap', faces: [{ faceId: 'top' }] },
    ],
  }
}

const cottageRoofThickness = 2.4
const cottageRoofY = (x: number) => 52 - 19 * Math.abs(x) / 27

function chimneyCoping(): SchemaPart {
  const outline = (y: number): Vertex[] => [[11, y, 2], [23, y, 2], [23, y, -12], [11, y, -12]]
  return foldedTrim('cottage-chimney-cap', '烟囱压顶 / Chimney coping', outline(62), outline(60), 'chimney-coping-edge', 'chimney-coping')
}

function cottageChimney(): SchemaPart {
  const footprint: [number, number][] = [[12, -11], [22, -11], [22, 1], [12, 1]]
  const lower = footprint.map(([x, z]): Vertex => [x, cottageRoofY(x) + cottageRoofThickness, z])
  const upper = footprint.map(([x, z]): Vertex => [x, 60, z])
  const faces: SchemaFace[] = [
    mappedPanel('bottom', 'base', lower, '斜底 / Sloped foot'),
    mappedPanel('top', 'chimney-cap', [...upper].reverse(), '烟囱盖 / Chimney cap')
  ]
  for (let i = 0; i < footprint.length; i++) {
    const j = (i + 1) % footprint.length
    const panel = mappedPanel(`brick-${i}`, 'chimney-brick', [lower[j], lower[i], upper[i], upper[j]])
    panel.uvCoords = [[0, 0], [1, 0], [1, 1], [0, 1]]
    faces.push(panel)
  }
  return { id: 'cottage-chimney', name: '砖烟囱 / Brick chimney', faces }
}

function lanternRail(): SchemaPart {
  const lower = octagon([83, 20.5])
  const upper = octagon([89, 20.5])
  const feet = octagon([83, 17.8])
  const faces: SchemaFace[] = []
  for (let i = 0; i < lower.length; i++) {
    const j = (i + 1) % lower.length
    const rail = mappedPanel(`rail-${i}`, 'lantern-rail', [lower[j], lower[i], upper[i], upper[j]], '栏杆 / Railing')
    rail.uvCoords = [[0, 0], [1, 0], [1, 1], [0, 1]]
    faces.push(rail, mappedPanel(`rail-mount-${i}`, 'lantern-rail-mount',
      [lower[i], lower[j], mixVertex(feet[j], feet[i], .13), mixVertex(feet[i], feet[j], .13)], '栏杆贴翼 / Railing flange'))
  }
  return { id: 'lighthouse-rail', name: '观灯廊栏杆 / Gallery railing', faces, isAccessory: true }
}

const domeLevels: Ring[] = [[33, 32], [46, 28], [56, 19], [62, 9]]

function observatoryShutter(id: string, name: string, lower: Ring, upper: Ring): SchemaPart {
  // Each folded strip lies on a single roof pitch and butts against the next strip.
  const profile: [number, number][] = [[-7.5, 0], [7.5, 0], [7.5, 1.6], [5.5, 3.5], [4, .75], [-4, .75], [-5.5, 3.5], [-7.5, 1.6]]
  const slots = ['shutter-foot', 'shutter-edge', 'shutter-rail', 'shutter-dark', 'shutter-slit', 'shutter-dark', 'shutter-rail', 'shutter-edge']
  const [base, top] = [lower, upper].map(([y, z]) => profile.map(([x, offset]): Vertex => [x, y, z + offset]))
  const faces: SchemaFace[] = []
  for (let i = 0; i < profile.length; i++) {
    const j = (i + 1) % profile.length
    const face = mappedPanel(`channel-${i}`, slots[i], [base[j], base[i], top[i], top[j]], name)
    face.uvCoords = [[0, 0], [1, 0], [1, 1], [0, 1]]
    faces.push(face)
  }
  return { id, name, faces }
}

type BuildingDetails = Omit<PapercraftModelSchema, 'version' | 'category' | 'dimensions'>

function building(details: BuildingDetails) {
  const vertices = details.parts.flatMap(part => part.faces.flatMap(face => face.vertices3D))
  const span = (axis: 0 | 1 | 2) => {
    const values = vertices.map(vertex => vertex[axis])
    return Math.max(...values) - Math.min(...values)
  }
  const schema: PapercraftModelSchema = {
    ...details, version: '2.0', category: 'building',
    dimensions: { length: span(2), width: span(0), height: span(1) }
  }
  return singleTransport(schema, `${schema.id}-consist`, `${schema.id}-paper`)
}

const cottage = building({
  id: 'gable-cottage', name: '山墙小屋', nameEn: 'Gabled cottage',
  description: '外挑的双层陶瓦屋檐、带压顶的砖烟囱、门前石阶和两只立体窗下花箱。',
  descriptionEn: 'A clay-tile roof with projecting eaves, capped brick chimney, stone doorstep and separate flower boxes.',
  difficulty: 'medium', recommendedAge: '10+', estimatedTime: '40–55 分钟',
  parts: [
    sectionShell('cottage-shell', '小屋墙体与屋面 / Cottage shell', 58,
      [[-27, 0], [27, 0], [27, 33], [0, 52], [-27, 33]],
      ['base', 'wall-right', 'roof-chimney', 'roof', 'wall-left']),
    roofLayer('cottage-eaves', '外挑瓦顶 / Overhanging tile roof', 70,
      [[-33, cottageRoofY(33)], [0, 52], [33, cottageRoofY(33)]], cottageRoofThickness, ['cottage-tile-chimney', 'cottage-tile']),
    cottageChimney(),
    chimneyCoping(),
    frontTrim('cottage-doorstep', '门前石阶 / Stone doorstep', [-8, 10, 0, 2.7, 29, 35], 'cottage-stone'),
    frontTrim('cottage-flowers-left', '左窗花箱 / Left window box', [-19.5, -8, 9, 12.4, 29, 34.5], 'cottage-planter', 'cottage-planter', 'cottage-flowers'),
    frontTrim('cottage-flowers-right', '右窗花箱 / Right window box', [10, 21.5, 9, 12.4, 29, 34.5], 'cottage-planter', 'cottage-planter', 'cottage-flowers'),
  ],
  assemblySteps: [
    { text: '合拢墙体和底板。将外挑瓦顶的屋脊压准，粘在内层屋面上，四边各留出 6 毫米。',
      textEn: 'Close the walls and floor. Align the ridges and glue the tile roof over the inner roof, leaving 6 mm of overhang at each side and end.' },
    { text: '从正门看，在右坡的定位框贴上烟囱，斜底较高的一侧朝屋脊。烟囱立稳后居中贴好压顶。',
      textEn: 'Facing the front door, fit the chimney to the marked rectangle on the right slope, uphill edge toward the ridge. Centre the coping over it.' },
    { text: '门前石阶与房底齐平。两只花箱分别贴在前窗窗台下，花草印面朝上。',
      textEn: 'Fit the doorstep level with the floor. Glue a flower box under each front sill with the flowers facing up.' },
  ]
})

const barnRoofThickness = 2.4
const barnRoofY = (x: number) => Math.abs(x) <= 22 ? 57 - 9 * Math.abs(x) / 22 : 48 - 2 * (Math.abs(x) - 22)

const barn = building({
  id: 'gambrel-barn', name: '折坡红谷仓', nameEn: 'Gambrel barn',
  description: '四段折坡金属屋顶带通风小塔和分层檐板，正面装有凸起的交叉撑滑门。',
  descriptionEn: 'A four-slope standing-seam roof with a louvered cupola, projecting eaves and raised cross-braced sliding doors.',
  difficulty: 'medium', recommendedAge: '10+', estimatedTime: '40–55 分钟',
  parts: [
    sectionShell('barn-shell', '谷仓主体 / Barn shell', 62,
      [[-30, 0], [30, 0], [30, 32], [22, 48], [0, 57], [-22, 48], [-30, 32]],
      ['base', 'wall-right', 'roof-lower', 'roof', 'roof', 'roof-lower', 'wall-left']),
    roofLayer('barn-eaves', '折坡金属瓦顶 / Standing-seam gambrel roof', 72,
      [-32.5, -22, 0, 22, 32.5].map(x => [x, barnRoofY(x)]), barnRoofThickness, 'barn-metal-roof'),
    sectionShell('barn-cupola', '通风小塔 / Ventilating cupola', 17,
      [[-9, barnRoofY(9) + barnRoofThickness], [0, 57 + barnRoofThickness], [9, barnRoofY(9) + barnRoofThickness], [9, 68], [0, 73], [-9, 68]],
      ['roof-bed', 'roof-bed', 'barn-cupola-vent', 'barn-metal-roof', 'barn-metal-roof', 'barn-cupola-vent'],
      ['barn-cupola-gable', 'barn-cupola-gable']),
    frontTrim('barn-door', '双滑门 / Double sliding doors', [-19, 19, 2, 29, 31, 34.2], 'barn-door-edge', 'barn-sliding-door'),
  ],
  assemblySteps: [
    { text: '按编号合拢墙体和底板，再闭合四段内层屋面。把金属瓦顶对准屋脊和两条变坡线粘上，前后各留 5 毫米。',
      textEn: 'Join the numbered wall seams, close the floor and inner roof, then match the ridge and both pitch changes on the outer roof. Leave 5 mm at each end.' },
    { text: '通风小塔的内凹底跨在屋脊中间，通风格朝两侧。滑门居中贴在正墙上，下缘距地面 2 毫米。',
      textEn: 'Seat the cupola astride the middle of the ridge with the louvers facing the sides. Centre the sliding doors on the front wall, 2 mm above ground.' },
  ]
})

function cabinPorch(): SchemaPart {
  const deck = profilePrism('a-frame-porch', '双层前廊 / Stepped timber porch', 24,
    [[30, 0], [49, 0], [49, 2], [43, 2], [43, 4], [30, 4]],
    ['base', 'deck-end', 'deck-tread', 'deck-end', 'deck-tread', 'deck-end'])
  const faces = deck.faces.slice(3).map(face => ({
    ...mappedPanel(face.id, face.slotName, face.vertices3D, face.name), uvCoords: face.uvCoords,
  }))
  return { ...deck, faces }
}

const cabin = building({
  id: 'a-frame-cabin', name: 'A 字形山林木屋', nameEn: 'A-frame cabin',
  description: '伸出前后山墙的深色双坡顶、向内凹进的通高玻璃和一级一台的木制前廊。',
  descriptionEn: 'A deep overhanging roof frames recessed full-height glazing and a stepped timber porch.',
  difficulty: 'medium', recommendedAge: '10+', estimatedTime: '35–50 分钟',
  parts: [
    withRecessedGable(sectionShell('a-frame-shell', 'A 型木屋主体 / A-frame shell', 60,
      [[-29, 0], [29, 0], [0, 55]], ['base', 'roof', 'roof'])),
    roofLayer('a-frame-eaves', '外挑立缝屋顶 / Overhanging standing-seam roof', 68,
      [[-29, 0], [0, 55], [29, 0]], 1.8, 'aframe-metal-roof'),
    cabinPorch(),
  ],
  assemblySteps: [
    { text: '先将前山墙三段窗洞折边朝内折，让玻璃退到木框后方。沿编号粘合前后山墙和两面屋坡。',
      textEn: 'Fold all three window reveals inward so the glazing sits behind the timber frame. Join the gables and roof slopes by seam number.' },
    { text: '合上底板后叠装外层屋坡，前后各挑出 4 毫米。把前廊的高边贴在玻璃下方，底面与木屋齐平。',
      textEn: 'Close the floor and fit the outer roof with 4 mm of overhang at each end. Glue the taller edge of the porch below the glazing, level with the cabin floor.' },
  ]
})

const lighthouse = building({
  id: 'harbor-lighthouse', name: '港口八角灯塔', nameEn: 'Harbor lighthouse',
  description: '收分的八角塔身托起外挑观灯廊、环形栏杆和八面灯窗，入口另有石阶。',
  descriptionEn: 'A tapered octagonal tower with a projecting gallery, fitted railing, eight glazed lantern faces and an entrance step.',
  difficulty: 'hard', recommendedAge: '12+', estimatedTime: '55–75 分钟',
  parts: [
    withSeparateTop(octagonalShell('lighthouse-tower', '塔身 / Tower', [[0, 24], [8, 22], [71, 14]],
      (band, side) => band === 0 ? 'stone' : side === 0 ? 'tower-door' : 'tower-stripe', 'base', 'tower-cap'),
    '塔顶盖 / Tower cap'),
    withBandNets(octagonalShell('lighthouse-gallery', '外挑观灯廊 / Projecting gallery', [[71, 14], [77, 21], [83, 21]],
      band => band === 0 ? 'gallery-corbel' : 'gallery-edge', 'gallery-foot', 'gallery-deck'),
    ['外挑廊托 / Corbel', '廊沿 / Gallery fascia']),
    octagonalShell('lighthouse-lantern', '灯室 / Lantern', [[83, 13.5], [101, 13.5]],
      () => 'lantern-window', 'gallery-foot', 'cap'),
    lanternRail(),
    withBandNets(octagonalShell('lighthouse-roof', '灯室屋顶 / Lantern roof', [[101, 19], [107, 19], [118, 6]],
      band => band === 1 ? 'lantern-roof' : 'lantern-roof-rim', 'lantern-roof-under', 'lantern-roof-rim'),
    ['灯顶檐口 / Lantern eaves', '红顶斜面 / Sloping red roof']),
    frontTrim('lighthouse-step', '塔门石阶 / Entrance step', [-5, 5, 0, 3, 24, 29], 'stone', 'stone', 'stone', 23.25),
  ],
  assemblySteps: [
    { text: '预折塔身的八道竖缝和塔脚斜面，围合塔壁后封上塔顶和底板。把塔脚压平，检查能够直立。',
      textEn: 'Score the eight tower corners and the sloping plinth. Close the tapered walls and fit both caps, keeping the base flat.' },
    { text: '观灯廊的窄底与塔顶齐边，灯室居中贴在环廊上，八条边朝向一致。环绕廊面外缘贴好栏杆，贴翼朝内。',
      textEn: 'Match the gallery’s narrow underside to the tower cap. Centre the lantern on the gallery with all eight sides aligned, then fit the railing around the outer edge with its flanges inward.' },
    { text: '用红顶底面虚线对准灯室顶缘。把石阶的斜背贴在塔门下方，底面与塔脚齐平。',
      textEn: 'Use the dashed guide under the roof to line up the lantern cap. Fit the sloped back of the step under the tower door and level its floor with the base.' },
  ]
})

const observatory = building({
  id: 'hilltop-observatory', name: '山顶圆顶天文台', nameEn: 'Hilltop observatory',
  description: '有石砌勒脚和挑檐的八角底座，铜顶装有真正凹进的观测槽和两侧导轨。',
  descriptionEn: 'A faceted copper dome with a recessed shutter channel and raised rails sits on an octagonal stone drum with a projecting cornice.',
  difficulty: 'hard', recommendedAge: '12+', estimatedTime: '55–75 分钟',
  parts: [
    withBandNets(octagonalShell('observatory-drum', '石砌底座 / Stone drum', [[0, 33.5], [6.5, 33.5], [26.5, 32], [33, 33.2]],
      (band, side) => band === 1 ? (side === 0 ? 'observatory-door' : 'observatory-wall') : 'observatory-cornice', 'base', 'drum-cap'),
    ['勒脚 / Plinth', '八角石墙 / Octagonal stone wall', '挑檐 / Cornice']),
    octagonalShell('observatory-dome', '铜顶 / Copper dome', domeLevels,
      () => 'dome-panel', 'dome-foot', 'dome-crown'),
    observatoryShutter('observatory-shutter', '观测槽下段 / Lower shutter channel', [36, 32 - 3 * 4 / 13], domeLevels[1]),
    observatoryShutter('observatory-shutter-upper', '观测槽上段 / Upper shutter channel', domeLevels[1], domeLevels[2]),
    frontTrim('observatory-step', '拱门石阶 / Entrance step', [-8, 8, 0, 3, 33.5, 39.5], 'observatory-cornice'),
  ],
  assemblySteps: [
    { text: '先合拢八角石墙、勒脚和底板。铜顶居中贴在石墙顶板上，让石檐均匀露在外面。',
      textEn: 'Close the octagonal stone walls, plinth and floor. Centre the copper dome on the drum cap so the cornice projects evenly.' },
    { text: '分别折出观测槽上下两段的导轨，深色槽朝外。把两段底面贴在拱门上方的对应铜顶斜面上，再让接头对齐。',
      textEn: 'Fold the rails on each shutter section with the dark channel facing out. Fit each section to its matching roof slope above the door and align their ends.' },
    { text: '石阶对准拱门居中粘在勒脚上，让台阶和天文台底面同时落地。',
      textEn: 'Centre the step on the plinth beneath the door so both the step and the drum rest flat.' },
  ]
})

export const BUILDING_CONSISTS = [
  coffeeKiosk, cottage, barn, cabin, lighthouse, observatory,
  ...[airportTower,twinCanopyArena,setbackSkyscraper,fanStayFootbridge,archedGlasshouse,cityElevatedStation,cityRailViaduct,cityBusStop,cityFootbridge,
    districtBookshop,districtPocketPark, ...LARGE_CITY_BUILDINGS, ...HARBOR_CITY_BUILDINGS, harborCurveRoad, harborRoadTurn, ...URBAN_DISTRICT_BUILDINGS, ...METROPOLIS_BUILDINGS, ...JIHAI_LANDMARK_BUILDINGS, ...JIHAI_NEIGHBORHOOD_BUILDINGS, ...DESTINATION_BUILDINGS, ...HARBOR_BLOCK_BUILDINGS, ...HARBOR_DISTRICT_BUILDINGS,
    ...PRECISION_BUILDINGS, ...INKSTONE_BUILDINGS, ...TINGWAN_BUILDINGS, ...STRINGBAY_BUILDINGS, ...CONSTRUCTION_BUILDINGS,
    cityStraightTrack, cityCurvedTrack, cityTrackRiser, cityRailTerminal, citySingleRailBridge, citySlimRiser, cityCantileverRiser]
    .map(schema=>singleTransport(schema,`${schema.id}-consist`,`${schema.id}-paper`)),
]
