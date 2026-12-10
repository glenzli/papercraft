// Responsive model selection, view controls and actions in normal document flow.
import React from 'react'
import { TrainModelConsist } from '../../core/schema/consistSchema'
import { ConsistCarItem } from '../../core/models/consistManager'
import {
  Printer,
  HelpCircle,
  Box,
  Columns,
  LibraryBig,
  Sun,
  Moon,
  PanelRightClose,
  PanelRightOpen,
  FileSpreadsheet,
  Languages
} from 'lucide-react'
import { packConsistToA4Pages } from '../../core/unfoldEngine'
import { useI18n } from '../../i18n'

interface HeaderProps {
  currentConsist: TrainModelConsist
  onOpenModelLibrary: () => void
  cars: ConsistCarItem[]
  current2dPageIndex: number
  onSelect2dPageIndex: (idx: number) => void
  viewMode: '3d' | '2d' | 'split'
  onViewModeChange: (mode: '3d' | '2d' | 'split') => void
  onOpenGuide: () => void
  onExportPdf: () => void
  isExporting: boolean
  themeMode: 'light' | 'dark'
  onToggleThemeMode: () => void
  isSidebarOpen: boolean
  onToggleSidebar: () => void
}

export const Header: React.FC<HeaderProps> = ({
  currentConsist,
  onOpenModelLibrary,
  cars,
  current2dPageIndex,
  onSelect2dPageIndex,
  viewMode,
  onViewModeChange,
  onOpenGuide,
  onExportPdf,
  isExporting,
  themeMode,
  onToggleThemeMode,
  isSidebarOpen,
  onToggleSidebar
}) => {
  const { locale, setLocale, t, isZh } = useI18n()
  const isLight = themeMode === 'light'
  const pageLayout = packConsistToA4Pages(cars)
  const actionButton = 'inline-flex items-center justify-center gap-1.5 rounded-md border px-2 py-1 text-xs transition-colors'
  const neutralAction = `${actionButton} ${isLight
    ? 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200'
    : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700'}`
  const actionIcon = 'h-3.5 w-3.5 shrink-0'

  const toggleLanguage = () => {
    setLocale(locale === 'zh-CN' ? 'en-US' : 'zh-CN')
  }

  const currentDisplayName = isZh ? currentConsist.name : (currentConsist.nameEn || currentConsist.name)
  const modelLibraryLabel = isZh ? '打开模型库' : 'Open model library'

  return (
    <header
      className={`border-b grid grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2 gap-y-1 p-2 sm:px-3 shrink-0 select-none z-30 transition-colors [&_button]:min-h-11 [&_button]:min-w-11 [&_button]:shrink-0 ${
        isLight
          ? 'bg-white/95 border-zinc-200 text-zinc-900'
          : 'bg-zinc-900/95 border-zinc-800 text-zinc-100'
      } backdrop-blur-md`}
    >
      {/* 左侧：当前模型与模型库入口 */}
      <div className="flex min-w-0 items-center gap-2">
        <div className="hidden lg:flex shrink-0 items-center gap-1.5 font-bold tracking-tight text-xs">
          <img
            src="/icon-192.png"
            alt="Papercraft Studio"
            className="w-5 h-5 rounded-md object-contain shadow-xs border border-zinc-200/50 dark:border-zinc-700/50"
          />
          <span className="hidden xl:inline">{t('common.appTitle')}</span>
        </div>

        <span aria-live="polite" className="min-w-0 max-w-64 truncate text-xs font-semibold" title={currentDisplayName}>
          {currentDisplayName}
        </span>
        <button onClick={onOpenModelLibrary} aria-haspopup="dialog" aria-label={modelLibraryLabel}
          className={`${neutralAction} shrink-0 font-medium`} title={modelLibraryLabel}>
          <LibraryBig className={`${actionIcon} hidden sm:block`} />
          {isZh ? '模型库' : 'Library'}
        </button>
      </div>

      {/* 中间: 视口模式与快速换页 */}
      <div className="flex min-w-0 items-center gap-2">
        {/* 视口切换胶囊 */}
        <div
          className={`flex shrink-0 items-center p-0.5 rounded-lg border text-xs ${
            isLight ? 'bg-zinc-100 border-zinc-200' : 'bg-zinc-800/80 border-zinc-700'
          }`}
        >
          <button
            onClick={() => onViewModeChange('3d')}
            aria-label={t('header.view3D')}
            aria-pressed={viewMode === '3d'}
            className={`justify-center px-2 py-0.5 rounded-md flex items-center gap-1 font-medium transition-all ${
              viewMode === '3d'
                ? isLight ? 'bg-white text-zinc-900 shadow-xs' : 'bg-zinc-700 text-white shadow-xs'
                : 'opacity-60 hover:opacity-100'
            }`}
            title={t('header.view3DTitle')}
          >
            <Box className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t('header.view3D')}</span>
          </button>
          <button
            onClick={() => onViewModeChange('split')}
            aria-label={t('header.viewSplit')}
            aria-pressed={viewMode === 'split'}
            className={`justify-center px-2 py-0.5 rounded-md flex items-center gap-1 font-medium transition-all ${
              viewMode === 'split'
                ? isLight ? 'bg-white text-zinc-900 shadow-xs' : 'bg-zinc-700 text-white shadow-xs'
                : 'opacity-60 hover:opacity-100'
            }`}
            title={t('header.viewSplitTitle')}
          >
            <Columns className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t('header.viewSplit')}</span>
          </button>
          <button
            onClick={() => onViewModeChange('2d')}
            aria-label={t('header.view2D')}
            aria-pressed={viewMode === '2d'}
            className={`justify-center px-2 py-0.5 rounded-md flex items-center gap-1 font-medium transition-all ${
              viewMode === '2d'
                ? isLight ? 'bg-white text-zinc-900 shadow-xs' : 'bg-zinc-700 text-white shadow-xs'
                : 'opacity-60 hover:opacity-100'
            }`}
            title={t('header.view2DTitle')}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t('header.view2D')}</span>
          </button>
        </div>

        {/* 2D 分页快捷标签 (仅在 2D 或分屏模式下高亮展示) */}
        {viewMode !== '3d' && (
          <div className="hidden lg:flex items-center gap-1 max-w-32 xl:max-w-60 overflow-x-auto">
            {pageLayout.map((page, idx) => {
              const carText = page.car?.carNumberText || t('header.pageAccessory')
              return (
                <button
                  key={page.pageIndex}
                  onClick={() => onSelect2dPageIndex(page.pageIndex)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors ${
                    current2dPageIndex === page.pageIndex
                      ? isLight
                        ? 'bg-zinc-900 text-white border-zinc-900'
                        : 'bg-white text-zinc-900 border-white'
                      : isLight
                        ? 'bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border-zinc-200'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border-zinc-700'
                  }`}
                  title={t('header.pageJumpTitle', { page: idx + 1, name: carText })}
                >
                  P{idx + 1}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* 右侧: 语言切换、主题、组装指南与导出 PDF */}
      <div className="col-span-2 sm:col-span-1 flex min-w-0 justify-between sm:justify-end items-center gap-1 sm:gap-1.5">
        {/* 语言切换按钮 (中/EN) */}
        <button
          onClick={toggleLanguage}
          className={`${neutralAction} font-semibold`}
          title={t('common.switchLanguage')}
        >
          <Languages className={actionIcon} />
          <span className="text-[11px]">{isZh ? 'EN' : '中文'}</span>
        </button>

        {/* 亮色/暗色模式切换 */}
        <button
          onClick={onToggleThemeMode}
          className={neutralAction}
          title={isLight ? t('common.darkMode') : t('common.lightMode')}
        >
          {isLight ? <Moon className={actionIcon} /> : <Sun className={actionIcon} />}
        </button>

        {/* 组装指南 */}
        <button
          onClick={onOpenGuide}
          aria-label={t('common.guide')}
          aria-haspopup="dialog"
          title={t('common.guide')}
          className={neutralAction}
        >
          <HelpCircle className={actionIcon} />
          <span className="hidden xl:inline">{t('common.guide')}</span>
        </button>

        {/* PDF 导出 */}
        <button
          onClick={onExportPdf}
          aria-label={isExporting?t('common.exporting'):t('common.export')}
          title={t('common.export')}
          disabled={isExporting}
          className={`${actionButton} border-transparent font-medium shadow-sm ${
            isExporting
              ? 'bg-zinc-400 text-white cursor-not-allowed'
              : isLight
                ? 'bg-zinc-900 hover:bg-black text-white active:scale-98'
                : 'bg-zinc-100 hover:bg-white text-zinc-900 active:scale-98'
          }`}
        >
          <Printer className={`${actionIcon} ${isExporting ? 'animate-bounce' : ''}`} />
          <span className="hidden xl:inline">{isExporting ? t('common.exporting') : t('common.export')}</span>
        </button>

        {/* 侧边栏折叠/展开 */}
        <button
          onClick={onToggleSidebar}
          aria-controls="design-sidebar"
          aria-expanded={isSidebarOpen}
          className={neutralAction}
          title={isSidebarOpen ? t('common.collapseSidebar') : t('common.expandSidebar')}
        >
          {isSidebarOpen ? <PanelRightClose className={actionIcon} /> : <PanelRightOpen className={actionIcon} />}
        </button>
      </div>
    </header>
  )
}
