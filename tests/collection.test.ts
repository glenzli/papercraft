import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { createPaperModelMotion } from '../src/components/viewport3d/paperModelMotion'
import { buildTrainConsistCars } from '../src/core/models/consistManager'
import { cross3, dot3, intersectionArea, LENGTH_EPS, norm3, sub3 } from '../src/core/paper/geometry'
import { getPrintMarks } from '../src/core/paper/printMarks'
import type { PaperSurface, PaperTriangle } from '../src/core/paper/types'
import { AIRPORT_TOWER_ID } from '../src/core/schema/models/buildings/airportTower'
import { ARCHED_GLASSHOUSE_ID } from '../src/core/schema/models/buildings/archedGlasshouse'
import { CITY_TRANSIT, cityElevatedStation, cityRailViaduct } from '../src/core/schema/models/buildings/cityTransit'
import { FAN_STAY_FOOTBRIDGE_ID } from '../src/core/schema/models/buildings/fanStayFootbridge'
import { SETBACK_SKYSCRAPER_ID } from '../src/core/schema/models/buildings/setbackSkyscraper'
import { TWIN_CANOPY_ARENA_ID } from '../src/core/schema/models/buildings/twinCanopyArena'
import { COLLECTION_CONSISTS } from '../src/core/schema/models/collections'
import { CRANK_WHALE_ID, WHALE_AXLE, WHALE_GUIDE, WHALE_SHOE_Y, crankWhaleLift, crankWhaleMotionPart } from '../src/core/schema/models/objects/crankWhale'
import { LILY_OF_THE_VALLEY_ID } from '../src/core/schema/models/objects/lilyOfTheValley'
import { DETAILED_RESCUE_LAUNCH_ID } from '../src/core/schema/models/watercraft/rescueLaunchDetail'
import { BUTTERFLY_ANGLE, BUTTERFLY_GUIDE, FOLDWING_BUTTERFLY_ID } from '../src/core/schema/models/objects/foldwingButterfly'
import { SPIRAL_NAUTILUS_ID } from '../src/core/schema/models/objects/spiralNautilus'
import type { PapercraftModelSchema } from '../src/core/schema/papercraftSchema'
import { buildPapercraftZipPackage, parsePapercraftZipPackage } from '../src/core/schema/papercraftFormat'
import type { Point2D, Point3D, UnfoldedPart } from '../src/core/types'
import { packConsistToA4Pages } from '../src/core/unfoldEngine'
import { COLLECTION_THEMES } from '../src/texture/collectionLivery'
import { TextureBaker } from '../src/texture/textureBaker'

const structureJoints: Record<string, [string,string][]> = {
  [SETBACK_SKYSCRAPER_ID]: [
    ['skyscraper-crown','skyscraper-upper'], ['skyscraper-crown','skyscraper-roof'],
    ['skyscraper-lantern','skyscraper-roof'],
  ],
  [FAN_STAY_FOOTBRIDGE_ID]: [
    ['footbridge-fan-1','footbridge-deck'], ['footbridge-fan-1','footbridge-crossbeam'],
    ['footbridge-fan-2','footbridge-deck'], ['footbridge-fan-2','footbridge-crossbeam'],
  ],
  [ARCHED_GLASSHOUSE_ID]: [
    ['glasshouse-vault','glasshouse-base'], ['glasshouse-vault','glasshouse-portal-front'],
    ['glasshouse-vault','glasshouse-portal-middle'], ['glasshouse-vault','glasshouse-portal-rear'],
  ],
}

const structureCutLoops = new Map([
  ['skyscraper-crown',9],
  ['footbridge-fan-1',7], ['footbridge-fan-2',7],
  ['glasshouse-vault',17], ['glasshouse-portal-front',3], ['glasshouse-portal-rear',4],
  ['city-stop-screen',4], ['city-footbridge-rail-R1',7], ['city-footbridge-rail-R2',7],
  ['district-shop-cutfacade',4], ['district-plaza-tree-T1',3], ['district-plaza-tree-T2',3],
  ['cutwork-swallow-wing-C1',4], ['cutwork-swallow-wing-C2',4],
])

function hasContact(a: PaperTriangle, b: PaperTriangle): boolean {
  if (Math.abs(dot3(a.normal, b.normal)) < 1 - 1e-6) return false
  if (b.vertices.some(vertex => Math.abs(dot3(a.normal, sub3(vertex, a.vertices[0]))) > 1e-5)) return false
  const [u, v] = (['x', 'y', 'z'] as const).sort((x, y) => Math.abs(a.normal[x]) - Math.abs(a.normal[y]))
  const project = (vertex: Point3D) => ({ x: vertex[u], y: vertex[v] })
  return intersectionArea(a.vertices.map(project), b.vertices.map(project)) > 1e-3
}

function checkAttachmentGraph(surfaces: PaperSurface[], id: string) {
  const connected = new Set([surfaces[0]])
  for (const attached of connected) {
    for (const part of surfaces) {
      if (!connected.has(part) && attached.triangles.some(a => part.triangles.some(b => hasContact(a, b)))) {
        connected.add(part)
      }
    }
  }
  assert.deepEqual(surfaces.filter(part => !connected.has(part)).map(part => part.id), [], `${id}: detached component or zero-area glue contact`)
}

function interiorSlice(triangle: PaperTriangle, plane: PaperTriangle, axis: Point3D): number[] {
  const distances = triangle.vertices.map(vertex => dot3(plane.normal, sub3(vertex, plane.vertices[0])))
  if (Math.min(...distances) >= -LENGTH_EPS || Math.max(...distances) <= LENGTH_EPS) return []

  const projected = triangle.vertices.map(vertex => dot3(vertex, axis))
  const crossings: number[] = []
  for (const [index, start] of distances.entries()) {
    const next = (index + 1) % 3
    const end = distances[next]
    if (Math.abs(start) <= LENGTH_EPS) crossings.push(projected[index])
    else if (Math.abs(end) > LENGTH_EPS && start * end < 0) {
      crossings.push(projected[index] + (projected[next] - projected[index]) * start / (start - end))
    }
  }
  return crossings
}

function checkAssemblyClearance(surfaces: PaperSurface[]) {
  // A proper crossing passes through both face interiors. Glue overlaps and edge joins are allowed.
  for (const [index, first] of surfaces.entries()) {
    for (const second of surfaces.slice(index + 1)) {
      for (const a of first.triangles) for (const b of second.triangles) {
        const axis = cross3(a.normal, b.normal)
        const length = norm3(axis)
        if (length <= LENGTH_EPS) continue
        const sliceA = interiorSlice(a, b, axis)
        const sliceB = interiorSlice(b, a, axis)
        if (sliceA.length < 2 || sliceB.length < 2) continue
        const start = Math.max(Math.min(...sliceA), Math.min(...sliceB))
        const end = Math.min(Math.max(...sliceA), Math.max(...sliceB))
        assert.ok(end - start <= LENGTH_EPS * length,
          `${first.id}/${a.sourceFaceId} crosses ${second.id}/${b.sourceFaceId}`)
      }
    }
  }
}

function citySurfaces(id: string, x: number, z: number, y = 0): PaperSurface[] {
  const consist = COLLECTION_CONSISTS.find(model => model.id === `${id}-consist`)!
  return buildTrainConsistCars(consist,0)[0].modelData.paperModel!.surfaces.map(surface => ({
    ...surface,
    triangles: surface.triangles.map(triangle => ({
      ...triangle,
      vertices: triangle.vertices.map(vertex => ({x:vertex.x+x,y:vertex.y+y,z:vertex.z+z})) as PaperTriangle['vertices'],
    })),
  }))
}

const stationDeck = cityElevatedStation.parts[0].faces.find(face => face.id === 'top')!
const viaductDeck = cityRailViaduct.parts[0].faces.find(face => face.id === 'top')!
for (const deck of [stationDeck,viaductDeck]) {
  assert.deepEqual([...new Set(deck.vertices3D.map(([,y])=>y))],[CITY_TRANSIT.railDeckY])
  assert.deepEqual([...new Set(deck.vertices3D.map(([, ,z])=>z))].sort((a,b)=>a-b),[-CITY_TRANSIT.moduleLength/2,CITY_TRANSIT.moduleLength/2])
}
assert.ok(CITY_TRANSIT.liftInnerX > CITY_TRANSIT.streetHalfWidth)
assert.ok(CITY_TRANSIT.footbridgeUndersideY-CITY_TRANSIT.roadSurfaceY >= 30)
checkAssemblyClearance([
  ...citySurfaces('city-elevated-station',0,0),
  ...citySurfaces('city-rail-viaduct',0,-CITY_TRANSIT.moduleLength),
  ...citySurfaces('city-rail-viaduct',0,CITY_TRANSIT.moduleLength),
  ...citySurfaces('city-bus-stop',108,0),
  ...citySurfaces('city-footbridge',108,44),
  ...citySurfaces('district-commuter-railcar',-11,0,CITY_TRANSIT.railDeckY),
  ...citySurfaces('district-shuttle-minibus',118.5,-9,CITY_TRANSIT.roadSurfaceY),
  ...citySurfaces('district-corner-bookshop',183,-31),
  ...citySurfaces('district-pocket-park',177,98),
])

function checkCanopyMounts(surfaces: PaperSurface[]) {
  for (let number=1;number<=2;number++) {
    const roof = surfaces.find(surface=>surface.id===`arena-canopy-${number}`)!
    const stand = surfaces.find(surface=>surface.id===`arena-stand-B${number}`)!
    for (const end of ['a','b']) {
      const rib = surfaces.find(surface=>surface.id===`arena-rib-E${number}${end}`)!
      assert.ok(rib.triangles.some(face=>face.sourceFaceId==='roof-foot' && roof.triangles.some(panel=>hasContact(face,panel))),
        `${rib.id}: upper flange must meet the sloping roof`)
      assert.ok(rib.triangles.some(face=>face.sourceFaceId==='seat-foot' && stand.triangles.some(panel=>hasContact(face,panel))),
        `${rib.id}: lower foot must meet the highest tread`)
    }
  }
}

const extendedWatercraft: Record<string, { minRatio: number; bulkheads: [string, string][] }> = {
  'harbor-ferry': { minRatio: 4.2, bulkheads: [] },
  'feeder-container-ship': { minRatio: 6.3, bulkheads: [['cargo-hull-fore', 'cargo-hull-aft']] },
  'ocean-research-vessel': { minRatio: 5, bulkheads: [['research-hull-fore', 'research-hull-aft']] },
  'ocean-cruise-liner': {
    minRatio: 6.1,
    bulkheads: [['liner-hull-fore', 'liner-hull-aft'], ['liner-promenade-fore', 'liner-promenade-aft']],
  },
}

function checkExtendedWatercraft(schema: PapercraftModelSchema, design: typeof extendedWatercraft[string]) {
  assert.ok(schema.dimensions.length / schema.dimensions.width >= design.minRatio, `${schema.id}: hull proportions`)
  for (const [forward, aft] of design.bulkheads) {
    const profile = (id: string) => {
      const part = schema.parts.find(candidate => candidate.id === id)
      assert.ok(part, id)
      const face = part.faces.find(candidate => candidate.id === 'joint')
      assert.ok(face, `${id}: joining face`)
      assert.equal(face.slotName, 'ship-section-joint', `${id}: labelled joining face`)
      return face.vertices3D.map(point => JSON.stringify(point)).sort()
    }
    assert.deepEqual(profile(forward), profile(aft), `${schema.id}: fore and aft bulkheads must match across the full face`)
  }
}

function checkCrankWhale(schema: PapercraftModelSchema, surfaces: PaperSurface[]) {
  const fixed = surfaces.filter(surface => !crankWhaleMotionPart(surface.id))
  const follower = surfaces.filter(surface => crankWhaleMotionPart(surface.id) === 'follower')
  const shaftAndHandle = surfaces.filter(surface => [
    'whale-rotor-shaft', 'whale-rotor-arm', 'whale-rotor-grip',
  ].includes(surface.id))
  checkAttachmentGraph(fixed, schema.id + '/frame')
  checkAttachmentGraph(follower, schema.id + '/follower')
  checkAttachmentGraph(shaftAndHandle, schema.id + '/shaft')

  const cam = schema.parts.find(part => part.id === 'whale-rotor-cam')!
  const shoe = surfaces.find(surface => surface.id === 'whale-follower-shoe')!
  const shoeZ = shoe.vertices.map(vertex => vertex.z)
  const camOutline = cam.faces.filter(face => face.id.startsWith('band-')).flatMap(face => face.vertices3D)
  const lift: number[] = []
  for (let degrees = 0; degrees <= 360; degrees += 5) {
    const angle = degrees * Math.PI / 180
    const points = camOutline.map(([, y, z]) => {
      const dy = y-WHALE_AXLE.y, dz = z-WHALE_AXLE.z
      return {
        y: WHALE_AXLE.y + dy*Math.cos(angle) - dz*Math.sin(angle),
        z: WHALE_AXLE.z + dy*Math.sin(angle) + dz*Math.cos(angle),
      }
    })
    const top = Math.max(...points.map(point => point.y))
    const contact = points.filter(point => Math.abs(point.y-top) < 1e-6)
    assert.ok(Math.abs(top - WHALE_SHOE_Y - crankWhaleLift(angle)) < 1e-6)
    assert.ok(top < WHALE_GUIDE.bottom && Math.min(...points.map(point => point.y)) > 8)
    assert.ok(contact.every(point => point.z > Math.min(...shoeZ) && point.z < Math.max(...shoeZ)))
    lift.push(top)
  }
  const stroke = Math.max(...lift) - Math.min(...lift)
  assert.ok(stroke >= 13 && stroke <= 13.5, 'The faceted cam provides about 13 mm of travel')
  assert.ok(WHALE_AXLE.bearingRadius * Math.cos(Math.PI / 12) > Math.SQRT2 * WHALE_AXLE.halfShaft)
  assert.ok(WHALE_GUIDE.bore - WHALE_GUIDE.stem >= .8)
  for (const face of [...cam.faces.filter(face => face.id === 'start' || face.id === 'end'),
    ...schema.parts.filter(part => part.id.endsWith('collar')).flatMap(part => part.faces)]) {
    assert.ok(face.vertices3D.slice(-4).every(([,y,z]) => (
      Math.abs(Math.abs(y-WHALE_AXLE.y)-WHALE_AXLE.halfShaft) < 1e-6
      && Math.abs(Math.abs(z-WHALE_AXLE.z)-WHALE_AXLE.halfShaft) < 1e-6
    )), 'Cam and collars are keyed to the square shaft')
  }
}

function checkButterflyMotion(schema: PapercraftModelSchema) {
  const parent = new Group()
  const motion = createPaperModelMotion(schema.id,parent,1)!
  const post = schema.parts.find(part => part.id === 'butterfly-slider')!
  const postVertices = post.faces.flatMap(face => face.vertices3D)
  const moved = (id: string, face: string, point: [number,number,number]) => {
    const vector = new Vector3(...point)
    return motion.groupFor(id,face)?.localToWorld(vector) ?? vector
  }
  for (let angle=BUTTERFLY_ANGLE.min; angle<=BUTTERFLY_ANGLE.max; angle++) {
    motion.setValue(angle)
    const postY = postVertices.map(point => moved(post.id,'top',point).y)
    assert.ok(Math.min(...postY)>8, 'The post stays above the deck')
    const overlap = Math.min(BUTTERFLY_GUIDE.top,Math.max(...postY))
      - Math.max(BUTTERFLY_GUIDE.bottom,Math.min(...postY))
    assert.ok(overlap>1, 'The paper sleeve guides the post throughout the travel')
    for (const side of ['L','R']) {
      const id = 'butterfly-link-' + side
      const source = schema.parts.find(part => part.id===id)!.faces.find(face => face.id==='link')!
      for (const [i,point] of source.vertices3D.entries()) {
        const hinge = i<2 ? 'wing-tab' : 'slider-tab'
        const beamPoint = moved(id,'link',point)
        assert.ok(beamPoint.distanceTo(moved(id,hinge,point))<1e-6, 'Each folded hinge stays closed during actuation')
        if (i<2) {
          assert.ok(beamPoint.distanceTo(moved('butterfly-wing-' + side,'inner-wing',point))<1e-6)
        } else {
          assert.ok(beamPoint.distanceTo(moved(post.id,'top',point))<1e-6)
          assert.ok(beamPoint.y-4.2>BUTTERFLY_GUIDE.top, 'Link feet clear the guide')
        }
      }
    }
  }
}

const cornerKey = (point: Point2D) => `${Math.round(point.x * 1e5)},${Math.round(point.y * 1e5)}`
const cutKey = (p1: Point2D, p2: Point2D) => [cornerKey(p1), cornerKey(p2)].sort().join('/')

function checkCutOutline(part: UnfoldedPart, modelId: string, expectedLoops?: number) {
  const slots = new Set(part.faces.flatMap(face => face.creases
    .filter(crease => part.kind === 'surface' && crease.type === 'cut' && !crease.edgeId)
    .map(crease => cutKey(crease.p1, crease.p2))))
  const endpoints = new Map<string, number>()
  const neighbors = expectedLoops ? new Map<string,string[]>() : undefined
  for (const line of getPrintMarks(part).lines) {
    if (line.type !== 'cut' || slots.has(cutKey(line.p1, line.p2))) continue
    const a = cornerKey(line.p1), b = cornerKey(line.p2)
    for (const [key,neighbor] of [[a,b],[b,a]]) {
      endpoints.set(key, (endpoints.get(key) || 0) + 1)
      if (neighbors) {
        const links = neighbors.get(key)
        if (links) links.push(neighbor)
        else neighbors.set(key,[neighbor])
      }
    }
  }
  assert.ok(endpoints.size >= 3, `${modelId}/${part.id}: missing cut outline`)
  assert.ok([...endpoints.values()].every(degree => degree === 2), `${modelId}/${part.id}: outline has a gap or branch`)
  if (neighbors) {
    let loops = 0
    while (neighbors.size) {
      const pending = [neighbors.keys().next().value!]
      for (const vertex of pending) {
        pending.push(...(neighbors.get(vertex) ?? []))
        neighbors.delete(vertex)
      }
      loops++
    }
    assert.equal(loops,expectedLoops,`${modelId}/${part.id}: number of physical cut loops`)
  }
}

// Exercise every authored canvas slot through the same bake entry point as preview and PDF.
const previousDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
const paintCounts = new WeakMap<HTMLCanvasElement, { fills: number; base: string }>()
Object.defineProperty(globalThis, 'document', {
  configurable: true,
  value: {
    createElement: () => {
      const stats = { fills: 0, base: '' }
      const context = {
        fillStyle: '',
        fillRect() {
          if (stats.fills++ === 0) stats.base = this.fillStyle
        },
        fill: () => { stats.fills++ },
        stroke: () => { stats.fills++ },
        createLinearGradient: () => ({ addColorStop() {} }),
      }
      const target = new Proxy(context, { get: (object, key) => Reflect.get(object, key) ?? (() => {}) })
      const canvas = { getContext: () => target } as HTMLCanvasElement
      paintCounts.set(canvas, stats)
      return canvas
    },
  },
})

try {
  let sheetCount = 0
  for (const consist of COLLECTION_CONSISTS) {
    const cars = buildTrainConsistCars(consist, 0)
    assert.equal(cars.length, 1, consist.id)
    const { modelData, schema } = cars[0]
    const paper = modelData.paperModel!
    const theme = COLLECTION_THEMES.find(item => item.targetConsistIds?.includes(consist.id))!
    assert.equal(theme.id, consist.defaultThemeId)
    assert.ok(schema.assemblySteps?.length && schema.assemblySteps.every(step => step.text && step.textEn), consist.id)
    assert.ok(paper.diagnostics.every(item => item.severity === 'info'), `${consist.id}: unexpected geometry diagnostics`)
    for (const surface of paper.surfaces.filter(surface => !surface.isAccessory)) {
      assert.ok(surface.edges.every(edge => edge.faces.length === 2), `${consist.id}/${surface.id}: open shell`)
    }
    if (schema.id === CRANK_WHALE_ID) checkCrankWhale(schema, paper.surfaces)
    else checkAttachmentGraph(paper.surfaces, consist.id)
    const joints = structureJoints[schema.id]
    const ship = extendedWatercraft[schema.id]
    if (ship) checkExtendedWatercraft(schema, ship)
    if (joints || ship || [LILY_OF_THE_VALLEY_ID,AIRPORT_TOWER_ID,TWIN_CANOPY_ARENA_ID,DETAILED_RESCUE_LAUNCH_ID,
      'cutwork-paper-swallow','eight-panel-paper-parasol'].includes(schema.id)) {
      checkAssemblyClearance(paper.surfaces)
    }
    if (joints) for (const [attached,support] of joints) {
      const feet = paper.surfaces.find(surface=>surface.id===attached)!
      const base = paper.surfaces.find(surface=>surface.id===support)!
      assert.ok(feet.triangles.some(a=>base.triangles.some(b=>hasContact(a,b))), `${attached} must meet ${support}`)
    }
    if (schema.id === TWIN_CANOPY_ARENA_ID) checkCanopyMounts(paper.surfaces)
    if (['swiftwing-test-aircraft','orbital-shuttle-display'].includes(schema.id)) {
      assert.ok(schema.dimensions.length >= 1.4 * schema.dimensions.width, `${schema.id}: fuselage profile`)
    }
    if (schema.id === FOLDWING_BUTTERFLY_ID) checkButterflyMotion(schema)
    const vertices = paper.surfaces.flatMap(surface => surface.vertices)
    for (const [axis, dimension] of [['x', 'width'], ['y', 'height'], ['z', 'length']] as const) {
      const coordinates = vertices.map(vertex => vertex[axis])
      const extent = Math.max(...coordinates) - Math.min(...coordinates)
      assert.ok(Math.abs(extent - schema.dimensions[dimension]) < .15, `${consist.id}: ${dimension} is ${extent} mm`)
    }
    const pages = packConsistToA4Pages(cars)
    if (schema.id === 'coast-rescue-launch') {
      assert.equal(schema.parts.length,3,'The beginner launch should keep its three assemblies')
      assert.equal(pages.length,2,'The beginner launch should still use two cut sheets')
    }
    if (schema.id === LILY_OF_THE_VALLEY_ID) assert.equal(pages.length, 1, 'Lily must fit one A4 cut sheet')
    if (joints) assert.equal(pages.length,2,consist.id + ': two A4 cutting sheets')
    if (schema.id === FOLDWING_BUTTERFLY_ID || schema.id === SPIRAL_NAUTILUS_ID) {
      assert.equal(pages.length,2,consist.id + ': two A4 cutting sheets')
    }
    if (schema.id === AIRPORT_TOWER_ID || schema.id === TWIN_CANOPY_ARENA_ID) {
      assert.equal(pages.length,2,consist.id + ': two A4 cutting sheets')
      if (schema.id === AIRPORT_TOWER_ID) {
        assert.equal(paper.parts.filter(part=>part.faces.some(face=>face.textureSlot==='tower-glazing')).length,1,
          'The control cab glazing should fold from one continuous belt')
      } else {
        assert.equal(paper.parts.filter(part=>part.kind==='surface' && part.sourcePartId?.startsWith('arena-stand-')).length,4,
          'Each arena stand should have one continuous accordion strip')
      }
    }
    sheetCount += pages.length
    for (const page of pages) for (const { part } of page.placements) {
      const oneOpening = part.kind === 'surface' &&
        (part.sourcePartId === 'tower-antenna' || part.sourcePartId?.startsWith('arena-rib-'))
      const loops = oneOpening ? 2 : part.sourcePartId?.startsWith('butterfly-wing-') ? 7
        : part.sourcePartId === 'nautilus-front' ? 12 : undefined
      const openings = part.kind==='surface' && part.sourcePartId ? structureCutLoops.get(part.sourcePartId) : undefined
      const rescueRail = part.kind === 'surface' && part.sourcePartId?.startsWith('rescue-detail-rail-')
      checkCutOutline(part,consist.id,rescueRail ? 4 : openings ?? loops)
    }

    const surfaceSlots = new Set(paper.surfaces.flatMap(surface => surface.triangles.map(triangle => triangle.textureSlot)))
    const baker = new TextureBaker()
    const customColors = { ...theme.colors, primary: '#13579b' }
    baker.bake({
      theme, consistId: consist.id, surfaceSlots, useCustomColors: true, customColors,
      customText: { enabled: false, kidName: '', destination: '', trainNumber: '' },
    })
    let detailedSlots = 0
    for (const slot of surfaceSlots) {
      const canvas = baker.getSurfaceCanvas(slot, 'head', 0)
      assert.ok(canvas, `${consist.id}: missing texture ${slot}`)
      const stats = paintCounts.get(canvas)!
      assert.equal(stats.base, customColors.primary, `${consist.id}: palette did not reach ${slot}`)
      if (stats.fills > 1) detailedSlots++
    }
    assert.ok(detailedSlots > 0, `${consist.id}: no model artwork was painted`)

    const zipped = await buildPapercraftZipPackage(consist, [theme])
    const roundTrip = await parsePapercraftZipPackage(await zipped.arrayBuffer())
    assert.ok(roundTrip.success, roundTrip.error)
    assert.equal(roundTrip.consist?.defaultThemeId, theme.id)
    assert.deepEqual(roundTrip.consist?.carDefinitions.head.schema, JSON.parse(JSON.stringify(schema)))
    assert.equal(roundTrip.bundledThemes?.[0].nameEn, theme.nameEn)
  }
  console.log(`PASS collection: ${COLLECTION_CONSISTS.length} illustrated models on ${sheetCount} A4 cut sheets, closed outlines, fitted components and package round trips`)
} finally {
  if (previousDocument) Object.defineProperty(globalThis, 'document', previousDocument)
  else Reflect.deleteProperty(globalThis, 'document')
}
