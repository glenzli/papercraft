import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Box, Download, LayoutGrid, Map, Moon, Sun } from 'lucide-react'
import { cityKitPreviewUrl, CITY_ZONES, type CityKit, type CityZone } from '../../core/models/cityKits'
import { CITY_RAIL } from '../../core/schema/models/transport/expanded/cityRail'
import { useI18n, type Locale } from '../../i18n'
import { Scene3D } from '../viewport3d/Scene3D'
import { bakeCityModule, cityModuleName, cityPlanBounds, cityPlanSites, cityPreviewModels, cityPrintModels } from './cityKitModels'
import { drawCityPlan } from './cityPlan'

interface Props {
  kit: CityKit
  themeMode: 'light' | 'dark'
  onToggleTheme: () => void
  onOpenLibrary: () => void
  onOpenModule: (modelId: string) => void
}

type BakedModule = ReturnType<typeof bakeCityModule>

function nextFrame() {
  return new Promise<void>(resolve => setTimeout(resolve, 0))
}

export default function CityKitView({ kit, themeMode, onToggleTheme, onOpenLibrary, onOpenModule }: Props) {
  const { locale, setLocale, isZh } = useI18n()
  const [view, setView] = useState<'scene' | 'plan'>('scene')
  const [zone, setZone] = useState<CityZone | ''>('')
  const [loaded, setLoaded] = useState<{ locale: Locale; modules: BakedModule[] }>()
  const [progress, setProgress] = useState<number>()
  const [error, setError] = useState<'preview' | 'download'>()
  const plan = useRef<HTMLCanvasElement>(null)
  const entries = useMemo(() => cityPrintModels(kit), [kit])
  const sites = useMemo(() => cityPlanSites(kit, entries), [kit, entries])
  const bounds = useMemo(() => cityPlanBounds(sites), [sites])
  const zones = useMemo(() => [...new Set(kit.placements.map(position => position.zone))], [kit])
  const district = kit.districtPlans && zones.includes(zone as CityZone) ? zone : ''
  const focusIndices = useMemo(() => district ? sites.flatMap((site, index) => site.position.zone === district ? [index] : []) : undefined, [district, sites])
  const focusSites = useMemo(() => focusIndices?.map(index => sites[index]), [focusIndices, sites])
  const modules = loaded?.locale === locale ? loaded.modules : undefined
  const preview = useMemo(() => modules ? cityPreviewModels(kit, modules) : undefined, [kit, modules])

  useEffect(() => {
    let cancelled = false
    async function load() {
      const ready: BakedModule[] = []
      try {
        for (const entry of entries) {
          await nextFrame()
          if (cancelled) return
          ready.push(bakeCityModule(entry, locale))
        }
        setLoaded({ locale, modules: ready })
      } catch (error) {
        if (!cancelled) {
          console.error(error)
          setError('preview')
        }
      }
    }
    void load()
    return () => { cancelled = true }
  }, [entries, locale])

  useEffect(() => {
    const canvas = plan.current
    if (view === 'plan' && canvas) drawCityPlan(canvas.getContext('2d')!, sites, canvas.width, canvas.height, focusSites)
  }, [focusSites, sites, view])

  async function download() {
    if (!modules || progress !== undefined) return
    setProgress(0)
    setError(undefined)
    try {
      const { downloadCityKit } = await import('../../export/cityKitExporter')
      await downloadCityKit(kit, sites, modules, locale, setProgress)
    } catch (error) {
      console.error(error)
      setError('download')
    } finally {
      setProgress(undefined)
    }
  }

  const dark = themeMode === 'dark'
  const divider = dark ? 'border-zinc-700' : 'border-slate-200'
  const secondary = dark ? 'text-zinc-300' : 'text-slate-600'
  const control = `inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium ${divider} ${dark ? 'hover:bg-zinc-800' : 'hover:bg-slate-100'}`
  const selected = dark ? 'aria-pressed:border-blue-400 aria-pressed:text-blue-200' : 'aria-pressed:border-blue-500 aria-pressed:text-blue-800'
  const kitName = isZh ? kit.name : kit.nameEn
  const footprint = `${Math.ceil(bounds.width / 10)} × ${Math.ceil(bounds.depth / 10)} cm`

  return (
    <div className={`flex min-h-0 flex-1 flex-col ${dark ? 'bg-zinc-900 text-zinc-100' : 'bg-slate-50 text-slate-900'}`}>
      <header className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b px-3 py-2 sm:px-5 ${divider}`}>
        <button type="button" onClick={onOpenLibrary} aria-label={isZh ? '打开模型库' : 'Open model library'} className={control}>
          <LayoutGrid className="h-4 w-4" />{isZh ? '模型库' : 'Model library'}
        </button>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={() => setLocale(isZh ? 'en-US' : 'zh-CN')} className={control} lang={isZh ? 'en' : 'zh'}>
            {isZh ? 'English' : '中文'}
          </button>
          <button type="button" className={control} onClick={onToggleTheme}
            aria-label={isZh ? (dark ? '切换亮色' : '切换暗色') : (dark ? 'Switch to light' : 'Switch to dark')}>
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>
      <main className="min-h-0 flex-1 overflow-y-auto lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] lg:overflow-hidden xl:grid-cols-[minmax(0,1fr)_21rem]">
        <section className="flex min-h-0 min-w-0 flex-col lg:h-full">
          <div className="flex flex-wrap items-end justify-between gap-3 px-4 pb-3 pt-5 sm:px-6">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight sm:text-4xl">{kitName}</h1>
              <p className={`mt-1 text-sm ${secondary}`}>1:{CITY_RAIL.streetScale} · {footprint} · {isZh ? `${kit.placements.length} 件模组` : `${kit.placements.length} modules`}</p>
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={isZh ? '组合视图' : 'Kit view'}>
              {kit.districtPlans && <select aria-label={isZh ? '浏览城区' : 'Browse districts'}
                className={`${control} max-w-full ${dark ? 'bg-zinc-900' : 'bg-slate-50'}`} value={district}
                onChange={event => setZone(event.target.value as CityZone | '')}>
                <option value="">{isZh ? '整座城市' : 'Entire city'}</option>
                {zones.map(zone => <option key={zone} value={zone}>{isZh ? CITY_ZONES[zone].zh : CITY_ZONES[zone].en}</option>)}
              </select>}
              <button type="button" onClick={() => setView('scene')} aria-pressed={view === 'scene'}
                className={`${control} ${selected}`}>
                <Box className="h-4 w-4" />{isZh ? '全景' : '3D view'}
              </button>
              <button type="button" onClick={() => setView('plan')} aria-pressed={view === 'plan'}
                className={`${control} ${selected}`}>
                <Map className="h-4 w-4" />{isZh ? '摆位图' : 'Layout'}
              </button>
            </div>
          </div>
          <div className={`relative mx-3 mb-3 h-[min(60dvh,29rem)] min-h-[300px] overflow-hidden rounded-xl border sm:mx-5 lg:mb-5 lg:h-auto lg:min-h-0 lg:flex-1 ${divider} ${dark ? 'bg-zinc-950' : 'bg-slate-100'}`}>
            {view === 'plan'
              ? <canvas ref={plan} width={1200} height={1120} role="img" aria-label={isZh ? `${kitName}摆位图` : `${kitName} layout`}
                  className="h-full w-full bg-slate-50 object-contain" />
              : preview
                ? <Scene3D {...preview} framePlacements={focusIndices} focusedCarIndex={-1} themeMode={themeMode} />
                : <>
                  <img alt="" src={cityKitPreviewUrl(kit.id)} className="h-full w-full object-contain" />
                  {!error && <p role="status" className="absolute bottom-3 left-3 rounded-md bg-slate-800 px-2 py-1 text-xs text-white">
                    {isZh ? '准备纸模全景…' : 'Preparing the 3D city…'}</p>}
                </>}
          </div>
        </section>
        <aside className={`flex min-h-0 min-w-0 flex-col border-t lg:h-full lg:border-l lg:border-t-0 ${divider}`}>
          <div className={`border-b px-4 py-4 lg:pt-6 ${divider}`}>
            <p className={`flex flex-wrap gap-x-1.5 gap-y-1 text-sm leading-relaxed ${secondary}`}>
              {zones.map(zone => <span className={`[&:not(:first-child)]:before:mr-1.5 [&:not(:first-child)]:before:content-['·']`} key={zone}>
                {isZh ? CITY_ZONES[zone].zh : CITY_ZONES[zone].en}
              </span>)}
            </p>
            <button type="button" disabled={!modules || progress !== undefined} onClick={download}
              className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-800 px-3 text-sm font-semibold text-white hover:bg-blue-900 disabled:opacity-60">
              <Download className="h-4 w-4" />
              {progress === undefined
                ? (isZh ? '下载整套 A4 图纸（ZIP）' : 'Download all A4 sheets (ZIP)')
                : (isZh ? `正在打包 ${progress} / ${entries.length}` : `Packing ${progress} / ${entries.length}`)}
            </button>
            <p className={`mt-2 text-xs leading-relaxed ${secondary}`} aria-live="polite">
              {kit.districtPlans
                ? (isZh ? '含全景及分区摆位图、打印份数、裁切页、装配说明和接缝编号参考。' : 'Includes full and district layouts, quantities, cut sheets, assembly guides and seam references.')
                : (isZh ? '含摆位图、打印份数、裁切页、装配说明和接缝编号参考。' : 'Includes the layout, quantities, cut sheets, assembly guides and seam references.')}
            </p>
            {error && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">
              {error === 'preview' ? (isZh ? '全景加载失败，请重新打开组合。' : 'The city could not load. Reopen the kit to retry.')
                : (isZh ? '图纸打包失败，请重试。' : 'The download could not be prepared. Try again.')}
            </p>}
          </div>
          <div className="min-h-0 flex-1 px-4 py-3 lg:overflow-y-auto">
            <h2 className="mb-2 text-sm font-semibold">{isZh ? `图纸清单 · ${entries.length} 款` : `Templates · ${entries.length} designs`}</h2>
            <ul>
              {entries.map(entry => (
                <li key={entry.model.id} className={`border-b last:border-b-0 ${divider}`}>
                  <button type="button" onClick={() => onOpenModule(entry.model.id)}
                    className="group flex min-h-10 w-full items-center gap-2 py-1.5 text-left text-sm hover:underline">
                    <span className={`w-5 shrink-0 font-mono text-[11px] ${secondary}`}>{entry.code}</span>
                    <span className="min-w-0 flex-1">{cityModuleName(entry, isZh)}</span>
                    <span className={`shrink-0 tabular-nums ${secondary}`}>×{entry.count}</span>
                    <ArrowUpRight aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 ${secondary}`} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </main>
    </div>
  )
}
