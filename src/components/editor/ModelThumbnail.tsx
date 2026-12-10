/// <reference types="vite/client" />
import { useEffect, useRef, useState, type RefObject } from 'react'
import type { LucideIcon } from 'lucide-react'
import { modelRepository } from '../../core/models/modelRepository'
import type { TrainModelConsist } from '../../core/schema/consistSchema'
import type { TextureTheme } from '../../texture/types'
import modelThumbnailAssets from './modelThumbnailAssets.json'
import { createModelDraft } from './useModelDrafts'

const stockVersions: Partial<Record<string, string>> = modelThumbnailAssets
const stockImageSizes = 'auto, (min-width: 1024px) 300px, (min-width: 640px) 270px, 48vw'

interface ModelThumbnailProps {
  modelId: string
  isCustom?: boolean
  open: boolean
  scrollRoot: RefObject<HTMLDivElement>
  icon: LucideIcon
}

interface RenderedThumbnail {
  consist: TrainModelConsist
  theme: TextureTheme
  src: string
}

export function ModelThumbnail({ modelId, isCustom, open, scrollRoot, icon: Icon }: ModelThumbnailProps) {
  const stage = useRef<HTMLSpanElement>(null)
  const [hasEntered, setHasEntered] = useState(false)
  const [failedStockSource, setFailedStockSource] = useState<string>()
  const [thumbnail, setThumbnail] = useState<RenderedThumbnail | null>(null)
  const version = isCustom ? undefined : stockVersions[modelId]
  const stockPath = version && `${import.meta.env.BASE_URL}model-thumbnails/${modelId}.${version}`
  const stockSource = stockPath === failedStockSource ? undefined : stockPath
  const consist = open && !stockSource ? modelRepository.getConsist(modelId) : null
  const theme = open && consist ? createModelDraft(consist).theme : null
  const current = thumbnail?.consist === consist && thumbnail.theme === theme ? thumbnail : null

  useEffect(() => {
    const target = stage.current
    const root = scrollRoot.current
    if (!open || !target || !root) return
    if (stockSource ? hasEntered : !consist || !theme || current) return

    let pending: AbortController | null = null
    const load = async () => {
      if (stockSource) {
        setHasEntered(true)
        return
      }
      if (!consist || !theme || pending) return
      const request = new AbortController()
      pending = request
      try {
        const { getModelThumbnail } = await import('./modelThumbnailRenderer')
        const src = await getModelThumbnail(consist, theme, request.signal)
        if (src && !request.signal.aborted) setThumbnail({ consist, theme, src })
      } catch {
        // The category icon remains available if the renderer cannot be loaded.
      } finally {
        if (pending === request) pending = null
      }
    }
    const cancel = () => {
      pending?.abort()
      pending = null
    }

    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      if (entries[entries.length - 1]?.isIntersecting) void load()
      else cancel()
    }, { root, rootMargin: '64px 0px' })

    if (observer) observer.observe(target)
    else void load()

    return () => {
      observer?.disconnect()
      cancel()
    }
  }, [consist, current, hasEntered, open, scrollRoot, stockSource, theme])

  const stockSrc = stockSource && hasEntered ? `${stockSource}-480.webp` : undefined
  const src = stockSrc ?? current?.src

  return (
    <span ref={stage} aria-hidden="true" className="relative grid aspect-video w-full shrink-0 place-items-center overflow-hidden bg-[#edf2f6] text-slate-500">
      {src ? (
        <img src={src} alt="" width={480} height={270} decoding="async"
          loading={stockSrc ? 'lazy' : undefined}
          srcSet={stockSrc ? `${stockSrc} 480w, ${stockSource}-960.webp 960w` : undefined}
          sizes={stockSrc ? stockImageSizes : undefined}
          onError={stockSrc ? () => setFailedStockSource(stockSource) : undefined}
          className="absolute inset-0 h-full w-full object-contain" />
      ) : (
        <Icon className="h-7 w-7" strokeWidth={1.5} />
      )}
    </span>
  )
}
