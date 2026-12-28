// Papercraft Studio - 主应用入口 (单行极简导航栏 + 动态 .papercraft 资产加载引擎 + 全局多语言)
import { useState, useEffect, useCallback, useMemo, useRef, lazy, Suspense } from 'react'
import { Header } from './components/layout/Header'
import { Scene3D } from './components/viewport3d/Scene3D'
import { NetViewer2D } from './components/viewport2d/NetViewer2D'
import { ModelLibrary } from './components/editor/ModelLibrary'
import { ModelSettings } from './components/editor/ModelSettings'
import { TextureEditor } from './components/editor/TextureEditor'
import { AssemblyGuide } from './components/editor/AssemblyGuide'
import { TextureBaker } from './texture/textureBaker'
import { hasCollectionArtwork } from './texture/collectionLivery'
import { useModelDrafts } from './components/editor/useModelDrafts'
import {
  CONSIST_REGISTRY,
  buildTrainConsistCars,
  ConsistCarItem
} from './core/models/consistManager'
import { modelRepository, ModelManifestItem } from './core/models/modelRepository'
import { CITY_KITS, cityKitFromSearch, type CityKit } from './core/models/cityKits'
import { TrainModelConsist } from './core/schema/consistSchema'
import { packConsistToA4Pages } from './core/unfoldEngine'
import { Layers, Palette } from 'lucide-react'
import { useI18n } from './i18n'

const CityKitView = lazy(() => import('./components/city/CityKitView'))
const cityManifest: ModelManifestItem[] = CITY_KITS.map(({ id, name, nameEn, description, descriptionEn }) => ({
  id, name, nameEn, description, descriptionEn, category: 'city-kit', difficulty: 'hard',
}))

const themeKey = 'papercraft_theme_mode'

function celebrate(particleCount: number, spread: number) {
  void import('canvas-confetti').then(({ default: confetti }) => {
    return confetti({ particleCount, spread, origin: { y: .6 } })
  }).catch(() => { /* The import or export has already succeeded. */ })
}

function savedThemeMode(): 'light' | 'dark' | null {
  try {
    const value = localStorage.getItem(themeKey)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export function App() {
  const { locale, t, isZh } = useI18n()

  // 1. 动态模型资产清单与当前编组
  const [modelManifest, setModelManifest] = useState<ModelManifestItem[]>(() => modelRepository.getManifest())
  const libraryModels = useMemo(() => [...cityManifest, ...modelManifest], [modelManifest])
  const [cityKit, setCityKit] = useState(() => cityKitFromSearch(window.location.search))
  const [currentConsist, setCurrentConsist] = useState<TrainModelConsist>(() => {
    const model = new URLSearchParams(window.location.search).get('model')
    return (model && modelRepository.getConsist(model)) || CONSIST_REGISTRY[0]
  })
  const {draft,update: updateDraft,selectTheme,reset: resetDraft} = useModelDrafts(currentConsist)
  const {theme:currentTheme,colors:customColors,useCustomColors,text:customText,middleCarCount,texture:customTexture} = draft
  const setMiddleCarCount = (count:number) => updateDraft('middleCarCount',Math.max(0,Math.min(currentConsist.assembly?.maxMiddleCars??5,count)))
  const [selectedSheetIndex, setSelectedSheetIndex] = useState<number>()

  // 2. 动态生成整列火车的车厢实例列表 (自适应中英多语言)
  const cars: ConsistCarItem[] = useMemo(() => {
    return buildTrainConsistCars(currentConsist, middleCarCount, locale)
  }, [currentConsist, middleCarCount, locale])
  const surfaceSlots = useMemo(() => {
    if (currentConsist.category !== 'aircraft' && !hasCollectionArtwork(currentConsist.id)) return undefined
    return new Set(cars.flatMap(car =>
      car.modelData.paperModel?.surfaces.flatMap(surface => surface.triangles.map(triangle => triangle.textureSlot)) ?? []
    ))
  }, [cars, currentConsist.category, currentConsist.id])

  // 3. 视口与交互状态
  const [viewMode, setViewMode] = useState<'3d' | '2d' | 'split'>('split')
  const [sidebarTab, setSidebarTab] = useState<'models' | 'texture'>('models')
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.matchMedia('(min-width: 1024px)').matches)
  const sheetPages = !cityKit && (viewMode !== '3d' || selectedSheetIndex !== undefined) ? packConsistToA4Pages(cars) : []
  const selectedSheet = selectedSheetIndex === undefined ? undefined : sheetPages[selectedSheetIndex]
  const focusedCarIndex = cars.length > 1 ? selectedSheet?.car?.carIndex ?? -1 : -1

  useEffect(() => {
    if (!cityKit && selectedSheetIndex !== undefined && !selectedSheet) setSelectedSheetIndex(undefined)
  }, [cityKit, selectedSheetIndex, selectedSheet])

  // 5. 纹理烘焙器
  const baker = useMemo(() => new TextureBaker(), [])
  const bakeRevision = useRef(0)

  // 6. UI 弹窗与导出状态
  const [isModelLibraryOpen, setIsModelLibraryOpen] = useState(false)
  const [isGuideOpen, setIsGuideOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  // 7. 亮色 / 暗色主题 (默认跟随系统，实时监听系统变化，用户切换时持久化至 localStorage)
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => {
    // 1. 优先读取用户显式存储的偏好
    const saved = savedThemeMode()
    if (saved) return saved
    // 2. 默认跟随操作系统偏好
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    }
    return 'dark'
  })
  const isLight = themeMode === 'light'

  // 监听操作系统深浅色模式实时变化
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e: MediaQueryListEvent) => {
      const saved = savedThemeMode()
      // 若用户未手动锁定偏好，则自动随系统切换
      if (!saved) {
        setThemeMode(e.matches ? 'dark' : 'light')
      }
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [])

  // 同步到 html documentElement class
  useEffect(() => {
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [themeMode])

  // 用户手动切换主题并持久化
  const toggleThemeMode = () => {
    const next = themeMode === 'dark' ? 'light' : 'dark'
    setThemeMode(next)
    try { localStorage.setItem(themeKey, next) } catch { /* Session state is sufficient without storage. */ }
  }

  // 8. 重新烘焙贴图 (自适应车型类别与特定车型 ID)
  const bakeDesign = useCallback((target: TextureBaker) => {
    target.bake({
      theme: currentTheme,
      category: currentConsist.category,
      consistId: currentConsist.id,
      surfaceSlots,
      customColors,
      customText,
      useCustomColors
    })
    if (customTexture) target.applyCustomTextureCanvases(customTexture)
  }, [currentTheme, currentConsist.category, currentConsist.id, surfaceSlots, customColors, customText, useCustomColors, customTexture])
  const [lastBake, setLastBake] = useState<{ revision: number; design: typeof bakeDesign }>()
  const bakeTick = lastBake?.revision ?? 0
  const artworkReady = lastBake?.design === bakeDesign

  useEffect(() => {
    if (cityKit) return
    const refresh = () => {
      bakeDesign(baker)
      bakeRevision.current += 1
      setLastBake({ revision: bakeRevision.current, design: bakeDesign })
    }
    refresh()
    const artwork = baker.getPendingArtwork()
    if (!artwork) return
    let active = true
    void artwork.then(ready => {
      if (active && ready) refresh()
    })
    return () => { active = false }
  }, [bakeDesign, baker, cityKit])

  const selectCityKit = (kit?: CityKit, model?: string) => {
    setCityKit(kit)
    const url = new URL(window.location.href)
    if (kit) url.searchParams.set('kit', kit.id)
    else url.searchParams.delete('kit')
    if (model) url.searchParams.set('model', model)
    window.history.replaceState(window.history.state, '', url)
  }

  // 9. 动态切换模型 (自适应匹配专属涂装主题与动态导入涂装)
  const handleSelectConsistById = (id: string) => {
    const kit = CITY_KITS.find(kit => kit.id === id)
    if (kit) {
      selectCityKit(kit)
      return
    }
    const found = modelRepository.getConsist(id)
    if (found) {
      if (cityKit) selectCityKit(undefined, found.id)
      setCurrentConsist(found)
      setSelectedSheetIndex(undefined)
    }
  }

  // 10. 导入本地 .papercraft 文件 (支持 2.0 ZIP 容器与 1.0 单 JSON)
  const handleImportFile = async (file: File) => {
    const res = await modelRepository.loadFromFile(file)
    if (res.success && res.consist) {
      if (cityKit) selectCityKit()
      setModelManifest(modelRepository.getManifest())
      setCurrentConsist(res.consist)
      setSelectedSheetIndex(undefined)

      resetDraft(res.consist.id)

      celebrate(100, 70)
    } else {
      alert(t('header.importFailed', { error: res.error || '' }))
    }
  }

  // 11. 导出当前模型与附属涂装为标准 .papercraft (ZIP 容器包)
  const handleExportPackage = async () => {
    await modelRepository.exportToFile(currentConsist)
  }

  // 导出整套列车编组的完整多页 A4 PDF
  const handleExportPdf = async (seamReference = false) => {
    if (isExporting) return
    setIsExporting(true)
    try {
      const consistDisplayName = isZh ? currentConsist.name : (currentConsist.nameEn || currentConsist.name)
      const revisionAtExport = bakeRevision.current
      const [{ exportConsistToPdf }, pendingArtworkReady] = await Promise.all([
        import('./export/pdfExporter'),
        seamReference ? null : baker.getPendingArtwork()
      ])
      // Retain the click-time design while loading the exporter and encoding its pages.
      const needsBake = !seamReference && (pendingArtworkReady || revisionAtExport !== bakeRevision.current)
      const exportBaker = needsBake ? new TextureBaker() : baker.snapshot()
      if (needsBake) bakeDesign(exportBaker)
      await exportConsistToPdf({
        consistName: consistDisplayName,
        cars,
        baker: exportBaker,
        isBlankTemplate: false,
        seamReference,
        locale
      })

      celebrate(120, 80)
    } catch (e) {
      console.error('导出 PDF 失败:', e)
      alert(t('header.exportFailed'))
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className={`w-screen h-screen flex flex-col ${isLight ? 'bg-zinc-100 text-zinc-900' : 'bg-black text-white'} overflow-hidden select-none font-sans`}>
      {cityKit ? (
        <Suspense fallback={<p role="status" className="p-5">{isZh ? '打开城市组合…' : 'Opening the city kit…'}</p>}>
          <CityKitView key={cityKit.id} kit={cityKit} themeMode={themeMode} onToggleTheme={toggleThemeMode}
            onOpenLibrary={() => setIsModelLibraryOpen(true)} onOpenModule={handleSelectConsistById} />
        </Suspense>
      ) : <>
      {/* 顶部单行极简导航栏 */}
      <Header
        currentConsist={currentConsist}
        onOpenModelLibrary={() => setIsModelLibraryOpen(true)}
        sheetPages={sheetPages}
        current2dPageIndex={selectedSheet?.pageIndex ?? 0}
        onSelect2dPageIndex={setSelectedSheetIndex}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onOpenGuide={() => setIsGuideOpen(true)}
        onExportPdf={() => handleExportPdf()}
        isExporting={isExporting}
        themeMode={themeMode}
        onToggleThemeMode={toggleThemeMode}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen(open => !open)}
      />

      {/* 主工作区 */}
      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        {/* 左/中 视口展示区 */}
        <div className="flex-1 min-w-0 flex flex-col md:flex-row overflow-hidden relative">
          {viewMode !== '2d' && (
            <div className={viewMode === 'split'
              ? `w-full h-1/2 md:w-1/2 md:h-full border-b md:border-b-0 md:border-r ${isLight ? 'border-zinc-200' : 'border-zinc-800'}`
              : 'w-full h-full'}>
              <Scene3D
                cars={cars}
                focusedCarIndex={focusedCarIndex}
                baker={baker}
                bakeTick={bakeTick}
                artworkReady={artworkReady}
                themeMode={themeMode}
              />
            </div>
          )}

          {viewMode !== '3d' && (
            <div className={viewMode === 'split' ? 'w-full h-1/2 md:w-1/2 md:h-full' : 'w-full h-full'}>
              <NetViewer2D
                consistPages={sheetPages}
                currentPageIndex={selectedSheet?.pageIndex ?? 0}
                onSelectPageIndex={setSelectedSheetIndex}
                baker={baker}
                bakeTick={bakeTick}
                artworkReady={artworkReady}
                themeMode={themeMode}
              />
            </div>
          )}
        </div>

        {/* 右侧设计侧边栏 (收窄至 288px，支持一键折叠) */}
        <aside id="design-sidebar" className={`absolute lg:static right-0 top-0 bottom-0 z-30 w-72 h-auto lg:h-full shadow-xl lg:shadow-none flex-col ${isSidebarOpen ? 'flex' : 'hidden'} ${isLight ? 'bg-white border-zinc-200' : 'bg-zinc-900 border-zinc-800'} border-l shrink-0 transition-all duration-200`}>
          {isSidebarOpen && <>
            {/* 侧边栏 Tab 切换 */}
            <div className={`flex items-center border-b ${isLight ? 'border-zinc-200 bg-zinc-50' : 'border-zinc-800 bg-zinc-950/40'} p-1 gap-1 text-xs shrink-0`}>
              <button
                onClick={() => setSidebarTab('models')}
                className={`flex-1 py-1 rounded-md font-medium flex items-center justify-center gap-1.5 transition-all text-xs ${
                  sidebarTab === 'models'
                    ? isLight
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'bg-zinc-800 text-white shadow-sm'
                    : 'opacity-60 hover:opacity-100'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                {t('sidebar.tabConsist')}
              </button>
              <button
                onClick={() => setSidebarTab('texture')}
                className={`flex-1 py-1 rounded-md font-medium flex items-center justify-center gap-1.5 transition-all text-xs ${
                  sidebarTab === 'texture'
                    ? isLight
                      ? 'bg-white text-zinc-900 shadow-sm'
                      : 'bg-zinc-800 text-white shadow-sm'
                    : 'opacity-60 hover:opacity-100'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                {t('sidebar.tabLivery')}
              </button>
            </div>

            {/* 侧边栏主体内容 */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4">
              {sidebarTab === 'models' && (
                <ModelSettings
                  currentConsist={currentConsist}
                  onExportPackage={handleExportPackage}
                  middleCarCount={middleCarCount}
                  onMiddleCarCountChange={setMiddleCarCount}
                  cars={cars}
                  themeMode={themeMode}
                />
              )}

              {sidebarTab === 'texture' && (
                <TextureEditor key={currentConsist.id}
                  currentConsist={currentConsist}
                  currentConsistId={currentConsist.id}
                  currentConsistCategory={currentConsist.category}
                  currentTheme={currentTheme}
                  onThemeChange={selectTheme}
                  customColors={customColors}
                  onCustomColorsChange={colors => updateDraft('colors',colors)}
                  useCustomColors={useCustomColors}
                  onUseCustomColorsChange={value => updateDraft('useCustomColors',value)}
                  customText={customText}
                  onCustomTextChange={text => updateDraft('text',text)}
                  themeMode={themeMode}
                  baker={baker}
                  customTexture={customTexture}
                  onCustomTextureChange={texture => updateDraft('texture',texture)}
                />
              )}
            </div>
          </>}
        </aside>
      </div>

      {/* 组装指南弹窗 */}
      <AssemblyGuide
        consist={currentConsist}
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onExportSeamReference={() => handleExportPdf(true)}
        isExporting={isExporting}
      />
      </>}
      <ModelLibrary open={isModelLibraryOpen} onClose={() => setIsModelLibraryOpen(false)} models={libraryModels}
        selectedId={cityKit?.id ?? currentConsist.id} onSelect={handleSelectConsistById} onImport={handleImportFile} themeMode={themeMode} />
    </div>
  )
}
export default App
