import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { createPaperModelMotion } from '../src/components/viewport3d/paperModelMotion'
import { buildTrainConsistCars } from '../src/core/models/consistManager'
import { dot3, intersectionArea, sub3 } from '../src/core/paper/geometry'
import { getPrintMarks } from '../src/core/paper/printMarks'
import type { PaperSurface, PaperTriangle } from '../src/core/paper/types'
import { COLLECTION_CONSISTS } from '../src/core/schema/models/collections'
import { CRANK_WHALE_ID, WHALE_AXLE, WHALE_GUIDE, WHALE_SHOE_Y, crankWhaleLift, crankWhaleMotionPart } from '../src/core/schema/models/objects/crankWhale'
import { LILY_OF_THE_VALLEY_ID } from '../src/core/schema/models/objects/lilyOfTheValley'
import { BUTTERFLY_ANGLE, BUTTERFLY_GUIDE, FOLDWING_BUTTERFLY_ID } from '../src/core/schema/models/objects/foldwingButterfly'
import { SPIRAL_NAUTILUS_ID } from '../src/core/schema/models/objects/spiralNautilus'
import type { PapercraftModelSchema } from '../src/core/schema/papercraftSchema'
import { buildPapercraftZipPackage, parsePapercraftZipPackage } from '../src/core/schema/papercraftFormat'
import type { Point2D, Point3D, UnfoldedPart } from '../src/core/types'
import { packConsistToA4Pages } from '../src/core/unfoldEngine'
import { COLLECTION_THEMES } from '../src/texture/collectionLivery'
import { TextureBaker } from '../src/texture/textureBaker'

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
    if (schema.id === FOLDWING_BUTTERFLY_ID) checkButterflyMotion(schema)
    const vertices = paper.surfaces.flatMap(surface => surface.vertices)
    for (const [axis, dimension] of [['x', 'width'], ['y', 'height'], ['z', 'length']] as const) {
      const coordinates = vertices.map(vertex => vertex[axis])
      const extent = Math.max(...coordinates) - Math.min(...coordinates)
      assert.ok(Math.abs(extent - schema.dimensions[dimension]) < .15, `${consist.id}: ${dimension} is ${extent} mm`)
    }
    const pages = packConsistToA4Pages(cars)
    if (schema.id === LILY_OF_THE_VALLEY_ID) assert.equal(pages.length, 1, 'Lily must fit one A4 cut sheet')
    if (schema.id === FOLDWING_BUTTERFLY_ID || schema.id === SPIRAL_NAUTILUS_ID) {
      assert.equal(pages.length,2,consist.id + ': two A4 cutting sheets')
    }
    sheetCount += pages.length
    for (const page of pages) for (const { part } of page.placements) {
      const loops = part.sourcePartId?.startsWith('butterfly-wing-') ? 7 : part.sourcePartId === 'nautilus-front' ? 12 : undefined
      checkCutOutline(part,consist.id,loops)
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
