import assert from 'node:assert/strict'
import { buildTrainConsistCars } from '../src/core/models/consistManager'
import { dot3, intersectionArea, sub3 } from '../src/core/paper/geometry'
import { getPrintMarks } from '../src/core/paper/printMarks'
import type { PaperSurface, PaperTriangle } from '../src/core/paper/types'
import { COLLECTION_CONSISTS } from '../src/core/schema/models/collections'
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

const cornerKey = (point: Point2D) => `${Math.round(point.x * 1e5)},${Math.round(point.y * 1e5)}`
const cutKey = (p1: Point2D, p2: Point2D) => [cornerKey(p1), cornerKey(p2)].sort().join('/')

function checkCutOutline(part: UnfoldedPart, modelId: string) {
  const slots = new Set(part.faces.flatMap(face => face.creases
    .filter(crease => part.kind === 'surface' && crease.type === 'cut' && !crease.edgeId)
    .map(crease => cutKey(crease.p1, crease.p2))))
  const endpoints = new Map<string, number>()
  for (const line of getPrintMarks(part).lines) {
    if (line.type !== 'cut' || slots.has(cutKey(line.p1, line.p2))) continue
    for (const key of [cornerKey(line.p1), cornerKey(line.p2)]) {
      endpoints.set(key, (endpoints.get(key) || 0) + 1)
    }
  }
  assert.ok(endpoints.size >= 3, `${modelId}/${part.id}: missing cut outline`)
  assert.ok([...endpoints.values()].every(degree => degree === 2), `${modelId}/${part.id}: outline has a gap or branch`)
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
    checkAttachmentGraph(paper.surfaces, consist.id)
    const vertices = paper.surfaces.flatMap(surface => surface.vertices)
    for (const [axis, dimension] of [['x', 'width'], ['y', 'height'], ['z', 'length']] as const) {
      const coordinates = vertices.map(vertex => vertex[axis])
      const extent = Math.max(...coordinates) - Math.min(...coordinates)
      assert.ok(Math.abs(extent - schema.dimensions[dimension]) < .15, `${consist.id}: ${dimension} is ${extent} mm`)
    }
    const pages = packConsistToA4Pages(cars)
    sheetCount += pages.length
    for (const page of pages) for (const placement of page.placements) checkCutOutline(placement.part, consist.id)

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
