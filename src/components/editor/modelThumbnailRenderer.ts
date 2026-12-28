import * as THREE from 'three'
import { buildTrainConsistCars } from '../../core/models/consistManager'
import type { PaperSurface, PaperTriangle } from '../../core/paper/types'
import type { TrainModelConsist } from '../../core/schema/consistSchema'
import { loadPapercraftFromSchema } from '../../core/schema/modelLoader'
import { HARBOR_CAR_INSIDE_ROOF_GLUE } from '../../core/schema/models/transport/expanded/harborCars'
import { TextureBaker, type BakeOptions } from '../../texture/textureBaker'
import type { TextureTheme } from '../../texture/types'

export const MODEL_THUMBNAIL_WIDTH = 960
export const MODEL_THUMBNAIL_HEIGHT = 540
const background = 0xedf2f6
const modelScale = 0.01
const thumbnailAngles: Partial<Record<string, [number, number, number]>> = {
  'corner-coffee-kiosk-consist': [1.18, 0.36, 0.68],
  'rapit-50000-pro-consist': [1.10, 0.41, 0.63],
  'gliding-manta-consist': [.38, 1.02, 1],
  'pleated-peacock-consist': [.31, .26, 1],
  'moonbranch-stag-consist': [.78, .30, 1.05],
  'starlight-drifter-consist': [.45, .14, 1],
}

interface PreviewCar {
  surfaces: PaperSurface[]
  role: string
  index: number
  offset: number
  rotation: number
}

function previewCars(consist: TrainModelConsist): PreviewCar[] {
  if (consist.assembly?.type === 'articulated' || consist.carDefinitions.tender) {
    return buildTrainConsistCars(consist, 0).map(car => ({
      surfaces: car.modelData.paperModel?.surfaces ?? [],
      role: car.carType,
      index: car.carIndex,
      offset: car.spacingOffsetZ,
      rotation: car.rotationY ?? 0,
    }))
  }

  // Keep the lead car large enough to distinguish liveries and cab shapes on the card.
  const model = loadPapercraftFromSchema(consist.carDefinitions.head.schema)
  return [{ surfaces: model.paperModel?.surfaces ?? [], role: 'head', index: 0, offset: 0, rotation: 0 }]
}

function contactShadow() {
  const size = 96
  const pixels = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = 2 * x / (size - 1) - 1
      const dy = 2 * y / (size - 1) - 1
      const radiusSquared = dx * dx + dy * dy
      const ambient = Math.max(0, 1 - radiusSquared)
      const inner = Math.max(0, 1 - 1.7 * radiusSquared)
      pixels.set([30, 43, 56, Math.round(68 * ambient * ambient + 40 * inner * inner)], (y * size + x) * 4)
    }
  }

  const map = new THREE.DataTexture(pixels, size, size)
  map.colorSpace = THREE.SRGBColorSpace
  map.magFilter = THREE.LinearFilter
  map.minFilter = THREE.LinearFilter
  map.needsUpdate = true
  const material = new THREE.MeshBasicMaterial({ map, depthWrite: false, transparent: true, toneMapped: false })
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
  shadow.rotation.x = -Math.PI / 2
  return shadow
}

function createStage() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(MODEL_THUMBNAIL_WIDTH, MODEL_THUMBNAIL_HEIGHT, false)
  renderer.toneMapping = THREE.NeutralToneMapping
  const anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(background)
  const key = new THREE.DirectionalLight(0xfff9ef, 1.8)
  key.position.set(1, 6, 4)
  const rim = new THREE.DirectionalLight(0xe4efff, 0.5)
  rim.position.set(3, 3, -4)
  const fill = new THREE.HemisphereLight(0xf7faff, 0xd9d7d2, 1.1)
  const shadow = contactShadow()
  scene.add(key, rim, fill, shadow)

  return { renderer, scene, shadow, anisotropy, camera: new THREE.OrthographicCamera() }
}

type PreviewStage = ReturnType<typeof createStage>
let stage: PreviewStage | null | undefined

function getStage() {
  if (stage === undefined) {
    try {
      stage = createStage()
    } catch {
      stage = null
    }
  }
  return stage
}

function frameModel({ camera, shadow }: PreviewStage, model: THREE.Group, modelId: string) {
  const bounds = new THREE.Box3().setFromObject(model, true)
  if (bounds.isEmpty()) return false

  const size = bounds.getSize(new THREE.Vector3())
  const center = bounds.getCenter(new THREE.Vector3())
  const distance = Math.max(1, size.length() * 2)
  const view = new THREE.Vector3(...(thumbnailAngles[modelId] ?? [0.94, 0.73, 1])).normalize()
  camera.position.copy(center).addScaledVector(view, distance)
  camera.lookAt(center)
  camera.updateMatrixWorld()

  // Fit the projected paper itself so long vehicles and sparse parts fill the image naturally.
  const projection = new THREE.Box2()
  const vertex = new THREE.Vector3()
  const point = new THREE.Vector2()
  model.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return
    const positions = object.geometry.getAttribute('position')
    for (let i = 0; i < positions.count; i++) {
      vertex.fromBufferAttribute(positions, i).applyMatrix4(object.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
      projection.expandByPoint(point.set(vertex.x, vertex.y))
    }
  })

  const projectedSize = projection.getSize(new THREE.Vector2())
  const projectedCenter = projection.getCenter(new THREE.Vector2())
  const aspect = MODEL_THUMBNAIL_WIDTH / MODEL_THUMBNAIL_HEIGHT
  const halfHeight = Math.max(projectedSize.y, projectedSize.x / aspect) / 1.64
  camera.left = projectedCenter.x - halfHeight * aspect
  camera.right = projectedCenter.x + halfHeight * aspect
  camera.bottom = projectedCenter.y - halfHeight * 1.06
  camera.top = projectedCenter.y + halfHeight * 0.94
  camera.near = 0.001
  camera.far = distance * 2.5
  camera.updateProjectionMatrix()

  const margin = Math.max(size.x, size.z) * 0.18
  shadow.scale.set(size.x + margin, size.z + margin, 1)
  shadow.position.set(center.x, bounds.min.y - 0.002, center.z)
  return true
}

async function renderThumbnail(consist: TrainModelConsist, theme: TextureTheme, signal: AbortSignal): Promise<string | null> {
  const stage = getStage()
  if (!stage || stage.renderer.getContext().isContextLost()) return null

  const cars = previewCars(consist)
  const surfaceSlots = new Set(cars.flatMap(car => car.surfaces.flatMap(s => s.triangles.map(face => face.textureSlot))))
  const baker = new TextureBaker()
  const options: BakeOptions = {
    theme,
    category: consist.category,
    consistId: consist.id,
    surfaceSlots,
    customText: { enabled: false, kidName: '', trainNumber: '', destination: '' },
  }
  baker.bake(options)
  const artwork = baker.getPendingArtwork()
  if (artwork) {
    const loaded = await artwork
    if (signal.aborted) return null
    if (loaded) baker.bake(options)
  }

  const model = new THREE.Group()
  const geometries = new Set<THREE.BufferGeometry>()
  const textures = new Map<HTMLCanvasElement, THREE.CanvasTexture>()
  const materials = new Set<THREE.Material>()
  const paperBack = new THREE.MeshStandardMaterial({ color: 0xf8fafc, side: THREE.BackSide })
  materials.add(paperBack)

  try {
    for (const car of cars) {
      const group = new THREE.Group()
      group.position.z = car.offset
      group.rotation.y = car.rotation
      model.add(group)

      for (const surface of car.surfaces) {
        const printedOnOneSide = surface.edges.some(edge => edge.faces.length === 1)
        const facesBySlot = new Map<string, PaperTriangle[]>()
        for (const face of surface.triangles) {
          if (face.textureSlot === HARBOR_CAR_INSIDE_ROOF_GLUE) continue
          const faces = facesBySlot.get(face.textureSlot)
          if (faces) faces.push(face)
          else facesBySlot.set(face.textureSlot, [face])
        }

        for (const [slot, faces] of facesBySlot) {
          const geometry = new THREE.BufferGeometry()
          geometries.add(geometry)
          const positions = faces.flatMap(face => face.vertices.flatMap(p => [p.x * modelScale, p.y * modelScale, p.z * modelScale]))
          const uvs = faces.flatMap(face => face.uvs.flatMap(p => [p.x, p.y]))
          geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
          geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
          geometry.computeVertexNormals()

          const canvas = baker.getSurfaceCanvas(slot, car.role, car.index)
          let map = canvas ? textures.get(canvas) : undefined
          if (canvas && !map) {
            map = new THREE.CanvasTexture(canvas)
            map.colorSpace = THREE.SRGBColorSpace
            map.minFilter = THREE.LinearMipmapLinearFilter
            map.anisotropy = stage.anisotropy
            textures.set(canvas, map)
          }
          const material = new THREE.MeshStandardMaterial({
            map: map ?? null,
            color: map ? 0xffffff : theme.colors.primary,
            side: printedOnOneSide ? THREE.FrontSide : THREE.DoubleSide,
            roughness: 0.84,
          })
          materials.add(material)
          group.add(new THREE.Mesh(geometry, material))
          if (printedOnOneSide) group.add(new THREE.Mesh(geometry, paperBack))
        }
      }
    }

    if (!frameModel(stage, model, consist.id)) return null
    stage.scene.add(model)
    stage.renderer.render(stage.scene, stage.camera)
    const image = stage.renderer.domElement.toDataURL('image/webp', 0.94)
    return image === 'data:,' ? null : image
  } finally {
    stage.scene.remove(model)
    geometries.forEach(geometry => geometry.dispose())
    textures.forEach(texture => texture.dispose())
    materials.forEach(material => material.dispose())
  }
}

const cache = new WeakMap<TrainModelConsist, WeakMap<TextureTheme, string>>()
const pending = new Set<() => void>()
let scheduled = false

function scheduleThumbnail() {
  if (scheduled || pending.size === 0) return
  scheduled = true

  const next = () => {
    const job = pending.values().next().value
    if (job) {
      pending.delete(job)
      job()
    }
    scheduled = false
    scheduleThumbnail()
  }

  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(next, { timeout: 250 })
  else window.setTimeout(next, 16)
}

export function getModelThumbnail(consist: TrainModelConsist, theme: TextureTheme, signal: AbortSignal): Promise<string | null> {
  if (typeof window === 'undefined' || signal.aborted) return Promise.resolve(null)

  let byTheme = cache.get(consist)
  if (!byTheme) {
    byTheme = new WeakMap()
    cache.set(consist, byTheme)
  }
  const existing = byTheme.get(theme)
  if (existing) return Promise.resolve(existing)

  return new Promise(resolve => {
    const cancel = () => {
      pending.delete(job)
      resolve(null)
    }
    const job = async () => {
      try {
        const image = byTheme.get(theme) ?? await renderThumbnail(consist, theme, signal)
        if (image && !signal.aborted) byTheme.set(theme, image)
        resolve(signal.aborted ? null : image)
      } catch {
        resolve(null)
      } finally {
        signal.removeEventListener('abort', cancel)
      }
    }
    signal.addEventListener('abort', cancel, { once: true })
    pending.add(job)
    scheduleThumbnail()
  })
}
