// 3D 交互视口 (支持 360° 自由旋转、多节连结构建、PBR 车体与精细贴图预览)
import React, { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
// @ts-ignore
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { ConsistCarItem } from '../../core/models/consistManager'
import { modelCategoryGroup } from '../../core/models/catalog'
import type { PaperTriangle } from '../../core/paper/types'
import { GLIDING_MANTA_ID } from '../../core/schema/models/animals/glidingManta'
import { PLEATED_PEACOCK_ID } from '../../core/schema/models/animals/pleatedPeacock'
import { MOONBRANCH_STAG_ID } from '../../core/schema/models/animals/moonbranchStag'
import { STARLIGHT_DRIFTER_ID } from '../../core/schema/models/animals/starlightDrifter'
import { CRANK_WHALE_ID } from '../../core/schema/models/objects/crankWhale'
import { FOLDWING_BUTTERFLY_ID } from '../../core/schema/models/objects/foldwingButterfly'
import { SPIRAL_NAUTILUS_ID } from '../../core/schema/models/objects/spiralNautilus'
import { TRAIN_BOGIE_STYLES, trainBogieSlots } from '../../core/schema/models/pro/detailedTrainBogies'
import { DISTRICT_RAIL_DISPLAY } from '../../core/schema/models/transport/expanded/cityVehicles'
import { HARBOR_CAR_INSIDE_ROOF_GLUE } from '../../core/schema/models/transport/expanded/harborCars'
import { SUSPENDED_MONORAIL } from '../../core/schema/models/transport/expanded/suspendedMonorail'
import { HK_TRAM_AXLES } from '../../core/schema/models/consistHKTram'
import { TextureBaker } from '../../texture/textureBaker'
import { RotateCw, Layers } from 'lucide-react'
import { useI18n } from '../../i18n'
import { createPaperModelMotion, paperMotionControl, type PaperModelMotion } from './paperModelMotion'

const defaultRailHalfGauge = 0.16
const railHeight = 0.02
const bogieFaceSlots = new Set([...TRAIN_BOGIE_STYLES.map(style => trainBogieSlots(style).face), 'district-train-wheel-side', HK_TRAM_AXLES.wheelSlot])

function viewDirection(modelId: string) {
  if (modelId === CRANK_WHALE_ID) return new THREE.Vector3(4,1.1,1.8)
  if (modelId === FOLDWING_BUTTERFLY_ID) return new THREE.Vector3(.8,3.9,4.5)
  if (modelId === SPIRAL_NAUTILUS_ID) return new THREE.Vector3(1.5,1.15,4.2)
  if (modelId === GLIDING_MANTA_ID) return new THREE.Vector3(1.4,3.4,3.2)
  if (modelId === PLEATED_PEACOCK_ID) return new THREE.Vector3(1.35,1.0,4.4)
  if (modelId === MOONBRANCH_STAG_ID) return new THREE.Vector3(2.7,1.25,3.7)
  if (modelId === STARLIGHT_DRIFTER_ID) return new THREE.Vector3(1.6,.35,4.0)
  return new THREE.Vector3(3,2,3)
}

function fitDistance(fov: number, aspect: number, radius: number) {
  const vertical = THREE.MathUtils.degToRad(fov) / 2
  const horizontal = Math.atan(Math.tan(vertical) * aspect)
  return Math.max(1, radius / Math.sin(Math.min(vertical, horizontal)) * 1.1)
}

function setCameraRange(camera: THREE.PerspectiveCamera, controls: OrbitControls, distance: number) {
  camera.far = Math.max(60, distance * 5)
  controls.maxDistance = Math.max(20, distance * 3)
}

function disposeTree(root: THREE.Object3D) {
  const materials = new Set<THREE.Material>()
  const geometries = new Set<THREE.BufferGeometry>()
  root.traverse(object => {
    const mesh = object as THREE.Mesh
    if (mesh.geometry) geometries.add(mesh.geometry)
    if (mesh.material) {
      for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        materials.add(material)
      }
    }
  })
  geometries.forEach(geometry => geometry.dispose())
  materials.forEach(material => material.dispose())
}

interface PaperMaterial {
  material: THREE.MeshStandardMaterial
  car: ConsistCarItem
  slot: string
}

export interface PaperPlacement {
  x: number
  y: number
  z: number
  rotation: number
  baker: TextureBaker
}

function viewportColor(isLight: boolean, isCity: boolean) {
  return isLight ? 0xf1f5f9 : isCity ? 0x18181b : 0x090d16
}

function placementCorners(root: THREE.Group, indices?: readonly number[]) {
  const children = indices ? indices.map(index => root.children[index]) : root.children
  return children.flatMap(child => {
    const { min, max } = new THREE.Box3().setFromObject(child)
    const corners: THREE.Vector3[] = []
    for (const x of [min.x, max.x]) for (const y of [min.y, max.y]) for (const z of [min.z, max.z]) {
      corners.push(new THREE.Vector3(x, y, z))
    }
    return corners
  })
}

function cityFrame(corners: THREE.Vector3[], direction: THREE.Vector3, fov: number, aspect: number) {
  const right = new THREE.Vector3(0, 1, 0).cross(direction).normalize()
  const up = direction.clone().cross(right)
  const coordinates = corners.map(corner => new THREE.Vector3(corner.dot(right), corner.dot(up), corner.dot(direction)))
  const center = new THREE.Box3().setFromPoints(coordinates).getCenter(new THREE.Vector3())
  const slope = Math.tan(THREE.MathUtils.degToRad(fov / 2)) / 1.09
  function fitDistanceToCenter() {
    let distance = 1
    for (const point of coordinates) {
      const span = Math.max(Math.abs(point.y - center.y), Math.abs(point.x - center.x) / aspect)
      distance = Math.max(distance, point.z - center.z + span / slope)
    }
    return distance
  }
  // Perspective enlarges the near edge. Center the projected silhouette on the tabletop.
  for (let pass = 0; pass < 2; pass++) {
    const distance = fitDistanceToCenter()
    const projection = coordinates.map(point => {
      const depth = distance + center.z - point.z
      return new THREE.Vector3((point.x - center.x) / depth, (point.y - center.y) / depth, 0)
    })
    const offset = new THREE.Box3().setFromPoints(projection).getCenter(new THREE.Vector3())
    center.x += offset.x * distance
    center.y += offset.y * distance
  }
  const distance = fitDistanceToCenter()
  return {
    distance,
    target: right.multiplyScalar(center.x).addScaledVector(up, center.y).addScaledVector(direction, center.z),
  }
}

interface Scene3DProps {
  cars: ConsistCarItem[]
  focusedCarIndex: number
  baker?: TextureBaker
  placements?: readonly PaperPlacement[]
  framePlacements?: readonly number[]
  bakeTick?: number
  artworkReady?: boolean
  themeMode?: 'light' | 'dark'
}

export const Scene3D: React.FC<Scene3DProps> = ({
  cars,
  focusedCarIndex,
  baker,
  placements,
  framePlacements,
  bakeTick = 0,
  artworkReady = true,
  themeMode = 'dark'
}) => {
  const { t } = useI18n()
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const controlsRef = useRef<OrbitControls | null>(null)
  const trainRootGroupRef = useRef<THREE.Group | null>(null)
  const requestRenderRef = useRef<(() => void) | null>(null)
  const frameRadiusRef = useRef<number>()
  const frameCornersRef = useRef<THREE.Vector3[]>()
  const renderedModelRef = useRef<{ cars: ConsistCarItem[]; focusedCarIndex: number; placements?: readonly PaperPlacement[]; artwork: PaperMaterial[] }>()
  const artworkTextures = useRef(new Map<HTMLCanvasElement, THREE.CanvasTexture>())
  const motionRef = useRef<PaperModelMotion>()
  const motionValues = useRef(new Map<string,number>())

  const ambientLightRef = useRef<THREE.AmbientLight | null>(null)
  const mainLightRef = useRef<THREE.DirectionalLight | null>(null)
  const railGroupRef = useRef<THREE.Group | null>(null)
  const gridHelperRef = useRef<THREE.GridHelper | null>(null)

  const [isWireframe, setIsWireframe] = useState(false)
  const [autoRotate, setAutoRotate] = useState(false)

  const isLight = themeMode === 'light'
  const isCity = placements !== undefined
  const modelId = cars.length === 1 ? cars[0].schema.id : ''
  const motionControl = paperMotionControl(modelId)

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current
    const width = container.clientWidth
    const height = container.clientHeight

    const scene = new THREE.Scene()
    const bgColor = viewportColor(isLight, isCity)
    scene.background = new THREE.Color(bgColor)
    scene.fog = isCity ? null : new THREE.FogExp2(bgColor, 0.06)
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60)
    camera.position.set(3.0, 2.2, 3.4)
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = isCity ? THREE.NeutralToneMapping : THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = isLight ? 1.05 : 1.2
    rendererRef.current = renderer

    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.maxDistance = 20
    controls.minDistance = 0.5
    controls.target.set(0, 0.22, 0)
    controlsRef.current = controls

    const ambientLight = new THREE.AmbientLight(0xffffff, isLight ? 1.6 : 1.3)
    scene.add(ambientLight)
    ambientLightRef.current = ambientLight

    const mainLight = new THREE.DirectionalLight(0xffffff, isLight ? 1.8 : 2.2)
    mainLight.position.set(6, 10, 6)
    mainLight.castShadow = true
    mainLight.shadow.mapSize.width = 1024
    mainLight.shadow.mapSize.height = 1024
    // Keep the shadow lookup clear of the visible side of thin paper faces.
    mainLight.shadow.bias = -0.0002
    mainLight.shadow.normalBias = 0.015
    scene.add(mainLight)
    mainLightRef.current = mainLight

    if (isCity) {
      scene.add(mainLight.target)
      mainLight.shadow.mapSize.set(1536, 1536)
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.ShadowMaterial({ opacity: .20 }))
      floor.rotation.x = -Math.PI / 2
      floor.position.y = -.009
      floor.receiveShadow = true
      scene.add(floor)
    }

    const fillLight = new THREE.DirectionalLight(isCity ? 0xf8fdff : 0x93c5fd, isCity ? .50 : .8)
    fillLight.position.set(-6, 5, -6)
    scene.add(fillLight)

    const gridColor1 = isLight ? 0xcfd8dc : 0x334155
    const gridColor2 = isLight ? 0xe2e8f0 : 0x1e293b
    const grid = new THREE.GridHelper(24, 48, gridColor1, gridColor2)
    grid.position.y = -0.005
    grid.visible = !isCity
    scene.add(grid)
    gridHelperRef.current = grid

    const railGroup = new THREE.Group()
    scene.add(railGroup)
    railGroupRef.current = railGroup

    const railMat = new THREE.MeshStandardMaterial({ color: isLight ? 0x94a3b8 : 0x475569, roughness: 0.3 })
    const railGeo = new THREE.BoxGeometry(0.03, railHeight, 24)
    const railLeft = new THREE.Mesh(railGeo, railMat)
    railLeft.position.set(-defaultRailHalfGauge, railHeight / 2, 0)
    railGroup.add(railLeft)

    const railRight = new THREE.Mesh(railGeo, railMat)
    railRight.position.set(defaultRailHalfGauge, railHeight / 2, 0)
    railGroup.add(railRight)

    const trainRootGroup = new THREE.Group()
    scene.add(trainRootGroup)
    trainRootGroupRef.current = trainRootGroup

    let frameId: number | null = null
    const requestRender = () => {
      if (frameId === null) frameId = requestAnimationFrame(render)
    }
    const render = () => {
      frameId = null
      // Damping emits a change event while the camera is still moving.
      controls.update()
      renderer.render(scene, camera)
      if (controls.autoRotate) requestRender()
    }
    requestRenderRef.current = requestRender
    controls.addEventListener('change', requestRender)
    requestRender()

    const handleResize = () => {
      if (!containerRef.current) return
      const w = containerRef.current.clientWidth
      const h = containerRef.current.clientHeight
      if (!w || !h) return
      const previousAspect = camera.aspect
      camera.aspect = w / h
      const radius = frameRadiusRef.current
      if (radius !== undefined && previousAspect !== camera.aspect) {
        const direction = camera.position.clone().sub(controls.target).normalize()
        const fit = (aspect: number) => frameCornersRef.current
          ? cityFrame(frameCornersRef.current, direction, camera.fov, aspect).distance
          : fitDistance(camera.fov, aspect, radius)
        const previousFit = fit(previousAspect)
        const distance = fit(camera.aspect)
        // Retain the current orbit and user zoom relative to the fitted distance.
        camera.position.sub(controls.target).multiplyScalar(distance / previousFit).add(controls.target)
        setCameraRange(camera, controls, distance)
      }
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
      requestRender()
    }
    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(container)

    return () => {
      if (frameId !== null) cancelAnimationFrame(frameId)
      requestRenderRef.current = null
      resizeObserver.disconnect()
      controls.removeEventListener('change', requestRender)
      controls.dispose()
      disposeTree(scene)
      artworkTextures.current.forEach(texture => texture.dispose())
      artworkTextures.current.clear()
      renderedModelRef.current = undefined
      frameRadiusRef.current = undefined
      frameCornersRef.current = undefined
      renderer.dispose()
      container.innerHTML = ''
    }
  }, [isCity])

  useEffect(() => {
    if (!sceneRef.current || !rendererRef.current) return

    const bgColor = viewportColor(isLight, isCity)
    sceneRef.current.background = new THREE.Color(bgColor)
    sceneRef.current.fog = isCity ? null : new THREE.FogExp2(bgColor, 0.06)

    rendererRef.current.toneMappingExposure = isLight ? 1.05 : 1.2

    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = isLight ? 1.6 : 1.3
    }
    if (mainLightRef.current) {
      mainLightRef.current.intensity = isLight ? 1.8 : 2.2
    }
    requestRenderRef.current?.()
  }, [isLight, isCity])

  useEffect(() => {
    if (!artworkReady || !trainRootGroupRef.current) return
    const renderedModel = renderedModelRef.current
    if (renderedModel?.cars === cars && renderedModel.focusedCarIndex === focusedCarIndex && renderedModel.placements === placements) return

    const trainRoot = trainRootGroupRef.current
    disposeTree(trainRoot)
    trainRoot.clear()
    motionRef.current = undefined
    const scale = 0.01
    trainRoot.position.y = 0
    const rails = railGroupRef.current
    if (rails && isCity) rails.visible = false
    if (rails && !isCity) {
      const reference = focusedCarIndex === -1 ? cars[0] : cars.find(car => car.carIndex === focusedCarIndex)
      const faces = reference?.schema.parts.flatMap(part => part.faces) ?? []
      const hasPaperTrack = faces.some(face=>face.slotName===DISTRICT_RAIL_DISPLAY.trackSlot || face.slotName===SUSPENDED_MONORAIL.beamWallSlot)
      rails.visible = cars.length > 0 && modelCategoryGroup(cars[0].schema.category) === 'rail' && !hasPaperTrack
      const wheelVertices = faces.filter(face => bogieFaceSlots.has(face.slotName)).flatMap(face => face.vertices3D)
      let halfGauge = defaultRailHalfGauge
      if (rails.visible && wheelVertices.length > 0) {
        const treadY = Math.min(...wheelVertices.map(([, y]) => y))
        const contacts = wheelVertices.filter(([, y]) => Math.abs(y - treadY) < 1e-6)
        halfGauge = contacts.reduce((sum, [x]) => sum + Math.abs(x), 0) * scale / contacts.length
        trainRoot.position.y = railHeight - treadY * scale
      }
      const [leftRail, rightRail] = rails.children
      leftRail.position.x = -halfGauge
      rightRail.position.x = halfGauge
    }
    const artwork: PaperMaterial[] = []
    for (const car of cars) {
      if (focusedCarIndex !== -1 && focusedCarIndex !== car.carIndex) continue
      const carGroup = new THREE.Group()
      const placement = placements?.[car.carIndex]
      if (placement) carGroup.position.set(placement.x * scale, placement.y * scale, placement.z * scale)
      else carGroup.position.z = focusedCarIndex === -1 ? car.spacingOffsetZ : 0
      carGroup.rotation.y = placement?.rotation ?? car.rotationY ?? (car.carType === 'tail' ? Math.PI : 0)
      trainRoot.add(carGroup)
      const motion = createPaperModelMotion(modelId,carGroup,scale)
      if (motion) motionRef.current = motion
      const batches = new Map<string,{ slot: string; parent: THREE.Group; faces: PaperTriangle[]; openSheet: boolean; surfaceId: string }>()
      for (const surface of car.modelData.paperModel?.surfaces || []) {
        const openSheet = surface.edges.some(edge => edge.faces.length === 1)
        for (const face of surface.triangles) {
          // The print includes the glue wings behind the assembled roof skin.
          if (face.textureSlot === HARBOR_CAR_INSIDE_ROOF_GLUE) continue
          const parent = motion?.groupFor(surface.id, face.sourceFaceId) ?? carGroup
          const slot = face.textureSlot
          // Station roofs, rails and walls repeat slots across small paper parts.
          const key = JSON.stringify([parent.id, slot, isCity ? openSheet : surface.id])
          const batch = batches.get(key)
          if (batch) batch.faces.push(face)
          else batches.set(key, { slot, parent, faces: [face], openSheet, surfaceId: surface.id })
        }
      }
      for (const { slot, parent, faces, openSheet, surfaceId } of batches.values()) {
        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(faces.flatMap(f => f.vertices.flatMap(p => [p.x * scale, p.y * scale, p.z * scale])), 3))
        geometry.setAttribute('uv', new THREE.Float32BufferAttribute(faces.flatMap(f => f.uvs.flatMap(p => [p.x, p.y])), 2))
        geometry.computeVertexNormals()
        const material = new THREE.MeshStandardMaterial({ side: openSheet ? THREE.FrontSide : THREE.DoubleSide, roughness: 0.65, metalness: 0 })
        artwork.push({ material, car, slot })
        const mesh = new THREE.Mesh(geometry, material)
        mesh.userData = { carIndex: car.carIndex, surfaceId, faces }
        mesh.castShadow = true
        mesh.receiveShadow = true
        parent.add(mesh)
        if (openSheet) {
          // Single-sided paper has an unprinted back.
          const back = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: '#f8fafc', side: THREE.BackSide, roughness: .8 }))
          back.userData = mesh.userData
          back.castShadow = true
          back.receiveShadow = true
          parent.add(back)
        }
      }
    }

    const light = mainLightRef.current
    if (isCity && light) {
      const sphere = new THREE.Box3().setFromObject(trainRoot).getBoundingSphere(new THREE.Sphere())
      const reach = sphere.radius + 1.4
      light.target.position.copy(sphere.center)
      light.position.set(6, 10, 6).add(sphere.center)
      Object.assign(light.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, far: 18 + reach })
      light.shadow.camera.updateProjectionMatrix()
    }
    if (motionControl) motionRef.current?.setValue(motionValues.current.get(modelId) ?? motionControl.rest)
    renderedModelRef.current = { cars, focusedCarIndex, placements, artwork }
  }, [cars, focusedCarIndex, artworkReady, modelId, motionControl, placements, isCity])

  useEffect(() => {
    const root = trainRootGroupRef.current
    const camera = cameraRef.current
    const controls = controlsRef.current
    if (!artworkReady || !root?.children.length || !camera || !controls) return
    const corners = isCity ? placementCorners(root, framePlacements) : undefined
    frameCornersRef.current = corners
    const box = corners ? new THREE.Box3().setFromPoints(corners) : new THREE.Box3().setFromObject(root)
    const sphere = box.getBoundingSphere(new THREE.Sphere())
    frameRadiusRef.current = sphere.radius
    const direction = (isCity ? new THREE.Vector3(.82, 1.37, 1.08) : viewDirection(modelId)).normalize()
    const { target, distance } = corners
      ? cityFrame(corners, direction, camera.fov, camera.aspect)
      : { target: sphere.center, distance: fitDistance(camera.fov, camera.aspect, sphere.radius) }
    camera.position.copy(target).addScaledVector(direction, distance)
    setCameraRange(camera, controls, distance)
    camera.updateProjectionMatrix()
    controls.target.copy(target)
    controls.update()
    requestRenderRef.current?.()
  }, [cars, focusedCarIndex, artworkReady, isCity, modelId, placements, framePlacements])

  useEffect(() => {
    if (!artworkReady || !renderedModelRef.current) return
    const previousTextures = artworkTextures.current
    const textures = new Map<HTMLCanvasElement, THREE.CanvasTexture>()
    for (const { material, car, slot } of renderedModelRef.current.artwork) {
      const placement = placements?.[car.carIndex]
      const canvas = placement ? placement.baker.getSurfaceCanvas(slot, car.carType, 0)
        : baker?.getSurfaceCanvas(slot, car.carType, car.carIndex)
      let texture: THREE.CanvasTexture | null = null
      if (canvas) {
        texture = textures.get(canvas) ?? previousTextures.get(canvas) ?? null
        if (!texture) {
          texture = new THREE.CanvasTexture(canvas)
          texture.colorSpace = THREE.SRGBColorSpace
          texture.anisotropy = rendererRef.current?.capabilities.getMaxAnisotropy() ?? 1
        }
        textures.set(canvas, texture)
      }
      if (Boolean(material.map) !== Boolean(texture)) material.needsUpdate = true
      material.map = texture
    }
    for (const [canvas, texture] of previousTextures) {
      if (!textures.has(canvas)) texture.dispose()
    }
    artworkTextures.current = textures
    requestRenderRef.current?.()
  }, [cars, focusedCarIndex, baker, bakeTick, artworkReady, placements])

  useEffect(() => {
    if (!artworkReady) return
    trainRootGroupRef.current?.traverse(object => {
      if (object instanceof THREE.Mesh && object.material instanceof THREE.MeshStandardMaterial) {
        object.material.wireframe = isWireframe
      }
    })
    requestRenderRef.current?.()
  }, [cars, focusedCarIndex, artworkReady, isWireframe, placements])

  // 自动 360° 旋转展示
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate
      controlsRef.current.autoRotateSpeed = 1.6
      requestRenderRef.current?.()
    }
  }, [autoRotate])
  return (
    <div className={`relative w-full h-full flex flex-col ${isLight ? 'bg-slate-100' : 'bg-zinc-950'} overflow-hidden select-none`}>
      {/* 3D 渲染 Canvas 容器 */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {motionControl && (
        <label className={'absolute bottom-3 left-3 z-10 flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs backdrop-blur-md ' +
          (isLight ? 'border-zinc-200 bg-white/90 text-zinc-700' : 'border-zinc-700 bg-zinc-900/90 text-zinc-200')}>
          {t(motionControl.label)}
          <input
            key={modelId}
            type="range"
            min={motionControl.min}
            max={motionControl.max}
            defaultValue={motionValues.current.get(modelId) ?? motionControl.rest}
            className="h-5 w-24 accent-teal-600 sm:w-32"
            onChange={event => {
              const value = event.currentTarget.valueAsNumber
              motionValues.current.set(modelId,value)
              motionRef.current?.setValue(value)
              requestRenderRef.current?.()
            }}
          />
        </label>
      )}

      {/* 顶部右侧工具胶囊 (360° 旋转与线框拓扑) */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          className={`p-1.5 rounded-lg border backdrop-blur-md transition-all ${
            autoRotate
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm'
              : isLight
                ? 'bg-white/90 border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                : 'bg-zinc-900/90 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
          }`}
          title={t('viewer3D.autoRotateTitle')}
        >
          <RotateCw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
        </button>
        <button
          onClick={() => setIsWireframe(enabled => !enabled)}
          aria-pressed={isWireframe}
          className={`p-1.5 rounded-lg border backdrop-blur-md transition-all ${
            isWireframe
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 shadow-sm'
              : isLight
                ? 'bg-white/90 border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                : 'bg-zinc-900/90 border-zinc-800 text-zinc-300 hover:bg-zinc-800'
          }`}
          title={t('viewer3D.wireframeTitle')}
        >
          <Layers className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
