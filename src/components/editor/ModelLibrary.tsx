import { useEffect, useMemo, useRef, useState } from 'react'
import { Bus, Car, Check, FolderOpen, House, LayoutGrid, Package, PawPrint, Plane, Rocket, Search, Shapes, Ship, Train, Map, X } from 'lucide-react'
import type { ModelManifestItem } from '../../core/models/modelRepository'
import { difficultyLabel, matchesCatalogQuery, modelCategoryGroup, modelCategoryLabel, modelGroupLabel, modelGroups, type ModelGroup } from '../../core/models/catalog'
import { useI18n } from '../../i18n'
import { ModelThumbnail } from './ModelThumbnail'
import { cityKitPreviewUrl } from '../../core/models/cityKits'

interface Props {
  open: boolean
  onClose: () => void
  models: ModelManifestItem[]
  selectedId: string
  onSelect: (id: string) => void
  onImport: (file: File) => void
  themeMode: 'light' | 'dark'
}

const groupIcons = {
  all: LayoutGrid, 'city-kit': Map,
  rail: Train, road: Car, aircraft: Plane, watercraft: Ship, spacecraft: Rocket,
  building: House, object: Package, animal: PawPrint, custom: Shapes
}

const difficulties = ['all', 'easy', 'medium', 'hard'] as const

export function ModelLibrary({ open, onClose, models, selectedId, onSelect, onImport, themeMode }: Props) {
  const { isZh } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const results = useRef<HTMLDivElement>(null)
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<ModelGroup | 'all'>('all')
  const [category, setCategory] = useState('all')
  const [difficulty, setDifficulty] = useState<(typeof difficulties)[number]>('all')

  useEffect(() => {
    if (open) {
      dialog.current?.showModal()
      const initialFocus = window.matchMedia('(pointer: coarse)').matches ? closeButton : search
      initialFocus.current?.focus()
    } else {
      dialog.current?.close()
    }
  }, [open])

  useEffect(() => { if (results.current) results.current.scrollTop = 0 }, [group, category, difficulty, query])

  const groups = useMemo(() => modelGroups
    .map(id => ({ id, entries: models.filter(model => modelCategoryGroup(model.category) === id) }))
    .filter(section => section.entries.length > 0), [models])
  const subcategories = [...new Set(groups.find(section => section.id === group)?.entries.map(model => model.category))]
  const sections = useMemo(() => groups
    .filter(section => group === 'all' || section.id === group)
    .map(section => ({
      ...section,
      entries: section.entries.filter(model =>
        (category === 'all' || category === model.category) &&
        (difficulty === 'all' || difficulty === model.difficulty) &&
        (!query.trim() || matchesCatalogQuery(query, [
          model.name, model.nameEn, model.id, model.description, model.descriptionEn,
          modelCategoryLabel(model.category, true), modelCategoryLabel(model.category, false),
          modelGroupLabel(section.id, true), modelGroupLabel(section.id, false)
        ]))
      )
    }))
    .filter(section => section.entries.length > 0), [category, difficulty, group, groups, query])
  const resultCount = sections.reduce((count, section) => count + section.entries.length, 0)
  const light = themeMode === 'light'
  const divider = light ? 'border-slate-200' : 'border-zinc-800'
  const muted = light ? 'text-slate-600' : 'text-zinc-400'
  const hover = light ? 'hover:bg-slate-200/70 hover:text-slate-900' : 'hover:bg-zinc-800 hover:text-zinc-100'
  const accent = light ? 'bg-sky-100/80 text-sky-800' : 'bg-sky-400/15 text-sky-200'
  const focusRing = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-500 focus-visible:outline-offset-[-2px]'
  const filterClass = (active: boolean) => active ? accent : `${muted} ${hover}`
  const groupOptions = [{ id: 'all' as const, count: models.length }, ...groups.map(section => ({ id: section.id, count: section.entries.length }))]
  const importLabel = isZh ? '导入 .papercraft' : 'Import .papercraft'
  const chooseGroup = (id: ModelGroup | 'all') => {
    setGroup(id)
    setCategory('all')
  }
  const reset = () => {
    setQuery('')
    chooseGroup('all')
    setDifficulty('all')
  }

  return (
    <dialog ref={dialog} onCancel={onClose} onClose={onClose} aria-labelledby="model-library-title"
      className={`h-[min(49rem,calc(100dvh-1.5rem))] max-h-none w-[calc(100%-1.5rem)] max-w-[70rem] overflow-hidden rounded-2xl border p-0 shadow-2xl backdrop:bg-slate-950/45 ${light ? 'bg-white text-slate-950 border-slate-200' : 'bg-zinc-950 text-zinc-100 border-zinc-700'}`}>
      {open && <div className="flex h-full flex-col">
        <header className={`grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b px-3.5 py-3 sm:px-5 md:grid-cols-[auto_minmax(0,1fr)_auto] ${divider}`}>
          <h2 id="model-library-title" className="col-start-1 row-start-1 text-lg font-semibold tracking-tight sm:text-xl">{isZh ? '模型库' : 'Model library'}</h2>
          <div className={`col-span-2 col-start-1 row-start-2 flex h-10 items-center gap-2 rounded-lg border px-2.5 transition-colors focus-within:border-sky-500 focus-within:ring-1 focus-within:ring-sky-500 md:col-span-1 md:col-start-2 md:row-start-1 ${light ? 'border-slate-200 bg-slate-50' : 'border-zinc-700 bg-zinc-900'}`}>
            <Search aria-hidden="true" className={`h-4 w-4 shrink-0 ${muted}`} />
            <input ref={search} value={query} onChange={event => setQuery(event.target.value)} inputMode="search"
              aria-label={isZh ? '搜索模型' : 'Search models'}
              placeholder={isZh ? '搜索模型名称或特征' : 'Search by name or feature'}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-500" />
            {query && <button type="button" onClick={() => { setQuery(''); search.current?.focus() }} aria-label={isZh ? '清除搜索' : 'Clear search'} className={`grid h-7 w-7 shrink-0 place-items-center rounded-md ${muted} ${hover} ${focusRing}`}><X className="h-3.5 w-3.5" /></button>}
          </div>
          <div className="col-start-2 row-start-1 flex items-center gap-1 md:col-start-3">
            <button type="button" onClick={() => input.current?.click()} aria-label={importLabel} className={`flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium ${muted} ${hover} ${focusRing}`}>
              <FolderOpen className="h-4 w-4" />{isZh ? '导入' : 'Import'}<span className="hidden sm:inline">.papercraft</span>
            </button>
            <input ref={input} type="file" accept=".papercraft,.json" className="hidden" onChange={event => {
              const file = event.target.files?.[0]
              if (file) { onImport(file); onClose() }
              event.target.value = ''
            }} />
            <button type="button" ref={closeButton} onClick={onClose} aria-label={isZh ? '关闭模型库' : 'Close model library'} className={`grid h-9 w-9 place-items-center rounded-lg ${muted} ${hover} ${focusRing}`}>
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>
        <div className="flex min-h-0 flex-1 flex-col min-[900px]:flex-row">
          <nav aria-label={isZh ? '模型类别' : 'Model categories'} className={`flex shrink-0 gap-1 overflow-x-auto border-b px-3 py-2 [scrollbar-width:none] min-[900px]:w-44 min-[900px]:flex-col min-[900px]:overflow-y-auto min-[900px]:border-b-0 min-[900px]:border-r min-[900px]:py-3.5 ${divider} ${light ? 'bg-slate-50' : 'bg-zinc-900/45'}`}>
            {groupOptions.map(({ id, count }) => {
              const Icon = groupIcons[id]
              return (
                <button type="button" key={id} aria-pressed={group === id} onClick={() => chooseGroup(id)}
                  className={`flex min-h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-2.5 text-left text-xs font-medium transition-colors ${filterClass(group === id)} ${focusRing}`}>
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="min-[900px]:flex-1">{id === 'all' ? (isZh ? '全部' : 'All') : modelGroupLabel(id, isZh)}</span>
                  <span className="text-[11px] tabular-nums opacity-75">{count}</span>
                </button>
              )
            })}
          </nav>
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="shrink-0 px-3.5 pt-2.5 sm:px-5 sm:pt-3.5">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
                <div role="status" className={`text-xs tabular-nums ${muted}`}>{isZh ? `${resultCount} / ${models.length} 个模型` : `${resultCount} of ${models.length} models`}</div>
                <div role="group" aria-label={isZh ? '制作难度' : 'Crafting difficulty'} className={`inline-flex flex-wrap items-center gap-0.5 rounded-lg p-0.5 ${light ? 'bg-slate-100' : 'bg-zinc-900'}`}>
                  {difficulties.map(value => (
                    <button type="button" key={value} aria-pressed={difficulty === value} onClick={() => setDifficulty(value)}
                      className={`min-h-8 whitespace-nowrap rounded-md px-2 text-xs font-medium transition-colors sm:px-2.5 ${filterClass(difficulty === value)} ${focusRing}`}>
                      {value === 'all' ? (isZh ? '全部难度' : 'All difficulties') : difficultyLabel(value, isZh)}
                    </button>
                  ))}
                </div>
              </div>
              {subcategories.length > 1 && (
                <div role="group" aria-label={isZh ? '细分类别' : 'Model subcategory'} className="mt-2 flex flex-wrap gap-1">
                  {['all', ...subcategories].map(value => (
                    <button type="button" key={value} aria-pressed={category === value} onClick={() => setCategory(value)}
                      className={`min-h-8 rounded-lg px-2 text-xs font-medium transition-colors ${filterClass(category === value)} ${focusRing}`}>
                      {value === 'all' ? (isZh ? '全部细类' : 'All subcategories') : modelCategoryLabel(value, isZh)}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div ref={results} className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-3.5 pb-4 pt-3 [scrollbar-color:#94a3b880_transparent] sm:px-5 sm:pb-5">
              {sections.map(section => (
                <section key={section.id}>
                  {group === 'all' && <h3 className="mb-2 text-sm font-semibold">{modelGroupLabel(section.id, isZh)}</h3>}
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] sm:gap-3.5">
                    {section.entries.map(model => {
                      const selected = model.id === selectedId
                      const Icon = model.category === 'bus' ? Bus : groupIcons[section.id]
                      return (
                        <button type="button" key={model.id} onClick={() => { onSelect(model.id); onClose() }} aria-pressed={selected}
                          className={`relative flex min-w-0 flex-col overflow-hidden rounded-xl border text-left transition-colors [&>:first-child]:w-full [&>:first-child]:rounded-none ${focusRing} ${
                            selected ? 'border-sky-500 ring-1 ring-sky-500/25' : `${divider} ${light ? 'hover:border-slate-400' : 'hover:border-zinc-500'}`
                          } ${light ? 'bg-white' : 'bg-zinc-900'}`}>
                          {model.category === 'city-kit'
                            ? <img loading="lazy" decoding="async" className="aspect-video bg-slate-100 object-cover" src={cityKitPreviewUrl(model.id)} alt="" />
                            : <ModelThumbnail modelId={model.id} isCustom={model.isCustom} open={open} scrollRoot={results} icon={Icon} />}
                          <span className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-3">
                            <span className="line-clamp-2 break-words text-sm font-semibold leading-snug">{isZh ? model.name : model.nameEn || model.name}</span>
                            <span className={`mt-1 line-clamp-2 text-xs leading-relaxed ${muted}`}>{isZh ? model.description : model.descriptionEn || model.description}</span>
                            <span className={`mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-2 text-[11px] ${muted}`}>
                              <span className={`rounded px-1.5 py-0.5 font-medium ${light ? 'bg-slate-100' : 'bg-zinc-800'}`}>{difficultyLabel(model.difficulty, isZh)}</span>
                              {section.id !== model.category && <span>{modelCategoryLabel(model.category, isZh)}</span>}
                              {model.isCustom && <span>{isZh ? '已导入' : 'Imported'}</span>}
                            </span>
                          </span>
                          {selected && <span className={`absolute right-1.5 top-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-semibold shadow-sm ${light ? 'bg-white text-sky-800' : 'bg-zinc-900 text-sky-200'}`}>
                            <Check className="h-3 w-3" />{isZh ? '当前模型' : 'Selected'}
                          </span>}
                        </button>
                      )
                    })}
                  </div>
                </section>
              ))}
              {resultCount === 0 && (
                <div className="py-12 text-center">
                  <p className={`text-sm ${muted}`}>{isZh ? '没有符合条件的模型' : 'No matching models'}</p>
                  <button type="button" className={`mt-2 rounded-lg px-3 py-2 text-sm font-medium ${accent} ${focusRing}`} onClick={reset}>{isZh ? '清除筛选' : 'Clear filters'}</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>}
    </dialog>
  )
}
