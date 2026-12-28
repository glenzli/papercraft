import { jsPDF } from 'jspdf'
import JSZip from 'jszip'
import { CITY_ZONES, type CityKit } from '../core/models/cityKits'
import { HARBOR_CURVE_ROAD } from '../core/schema/models/buildings/harborCurveRoad'
import { HARBOR_ROAD_TURN } from '../core/schema/models/buildings/harborRoadTurn'
import { METRO_TRAM, TRAM_TERMINALS } from '../core/schema/models/buildings/cityDistrictKit'
import { JIHAI_LANDMARKS } from '../core/schema/models/buildings/jihaiLandmarks'
import { CITY_RAIL_TERMINAL } from '../core/schema/models/transport/expanded/cityRail'
import { A4_HEIGHT_MM, A4_WIDTH_MM } from '../core/unfoldEngine'
import type { Locale } from '../i18n'
import { drawCityPlan } from '../components/city/cityPlan'
import { cityModuleName, cityPlanBounds, type CityPlanSite, type CityPrintModel, type bakeCityModule } from '../components/city/cityKitModels'
import { createConsistPdf } from './pdfExporter'

type BakedModule = ReturnType<typeof bakeCityModule>

function planPage(title: string, subtitle: string) {
  const density = 7
  const canvas = document.createElement('canvas')
  canvas.width = A4_WIDTH_MM * density
  canvas.height = A4_HEIGHT_MM * density
  const ctx = canvas.getContext('2d', { alpha: false })!
  ctx.scale(density, density)
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, A4_WIDTH_MM, A4_HEIGHT_MM)
  ctx.fillStyle = '#293548'
  ctx.font = '700 8px system-ui, sans-serif'
  ctx.fillText(title, 15, 25, 180)
  ctx.font = '400 3.7px system-ui, sans-serif'
  ctx.fillText(subtitle, 15, 34, 180)
  return { canvas, ctx }
}

export function createCityKitLayoutPdf(kit: CityKit, sites: CityPlanSite[], modules: CityPrintModel[], isZh: boolean) {
  const name = isZh ? kit.name : kit.nameEn
  const doc = new jsPDF({ unit: 'mm', format: [A4_WIDTH_MM, A4_HEIGHT_MM] })
  const bounds = cityPlanBounds(sites)
  const size = `${Math.ceil(bounds.width)} × ${Math.ceil(bounds.depth)} mm`
  const plan = planPage(name, isZh ? `摆位图（缩印） · 约 1:100 · 成品占地 ${size}` : `Reduced layout · Approx. 1:100 · Assembled footprint ${size}`)
  plan.ctx.save()
  plan.ctx.translate(15, 43)
  drawCityPlan(plan.ctx, sites, 180, 191)
  plan.ctx.restore()
  plan.ctx.fillStyle = '#293548'
  plan.ctx.font = '400 4px system-ui, sans-serif'
  const contains = (id: string) => modules.some(entry => entry.model.id === `${id}-consist`)
  const planNotes = [isZh ? '按图纸清单的号码与份数打印，先铺道路和地台。'
    : 'Match the plan numbers and print quantities. Lay out streets and plots first.']
  if (contains('city-harbor-curb-closure')) planNotes.push(isZh ? '浅蓝小块是街角封板，外缘对齐路口边。'
    : 'Light blue marks curb covers. Set them flush with the junction edge.')
  if (contains(HARBOR_CURVE_ROAD.id)) planNotes.push(isZh ? '西南缓弯拼好 N、S 后，用弯内的直边接体育馆。'
    : 'Join parts N and S of the southwest bend. Its straight inner edge meets the sports hall.')
  if (contains(HARBOR_ROAD_TURN.id)) planNotes.push(isZh ? '两段 45° 弧段之间拼一节斜向直街。两侧人行道宽窄对应。'
    : 'Fit a diagonal straight between the 45° curves. Match both curb widths.')
  if (contains(TRAM_TERMINALS.north) || contains(METRO_TRAM.north)) planNotes.push(isZh ? '嵌轨街的两端对接终到站，轨道到止挡，旁侧车道继续通行。'
    : 'Join inset rails to their terminal buffers. The adjacent traffic lane continues.')
  if (contains(CITY_RAIL_TERMINAL.id)) planNotes.push(isZh ? '抬高轨段接到红白止挡。原车配的独立展示道床可留作单独陈列。'
    : 'Connect the raised tracks to the red and white buffers. Keep the railcar stand for separate display.')
  else if (contains('city-rail-viaduct-district')) planNotes.push(isZh ? '双线高架穿过城镇，摆位图边缘的两端可继续接轨。'
    : 'The twin viaduct runs through town. Extend it from the two boundary ends.')
  if (contains(JIHAI_LANDMARKS.skyline)) planNotes.push(isZh ? '先拼金融广场、长汐汇和月门湖的地台，再按分区图摆放独立建筑和摩天轮。'
    : 'Join the finance square, galleria and lake tiles before placing the separate buildings and wheel.')
  for (const note of kit.placementNotes ?? []) planNotes.push(isZh ? note.zh : note.en)
  planNotes.forEach((note, index) => plan.ctx.fillText(note, 15, 247 + index * 7, 180))
  doc.addImage(plan.canvas, 'PNG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, undefined, 'FAST')

  if (kit.districtPlans) {
    for (const zone of new Set(sites.map(site => site.position.zone))) {
      const title = isZh ? CITY_ZONES[zone].zh : CITY_ZONES[zone].en
      const district = planPage(title, isZh ? `${name} · 分区放大摆位图 · 编号见打印清单`
        : `${name} · Enlarged district layout · See template numbers in the print list`)
      district.ctx.translate(15, 43)
      drawCityPlan(district.ctx, sites, 180, 230, sites.filter(site => site.position.zone === zone))
      doc.addPage([A4_WIDTH_MM, A4_HEIGHT_MM], 'portrait')
      doc.addImage(district.canvas, 'PNG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, undefined, 'FAST')
    }
  }

  const rowsPerPage = 22
  for (let start = 0; start < modules.length; start += rowsPerPage) {
    const end = Math.min(start + rowsPerPage, modules.length)
    const range = modules.length > rowsPerPage ? ` · ${start + 1}–${end} / ${modules.length}` : ''
    const list = planPage((isZh ? '图纸与打印份数' : 'Templates and print quantities') + range,
      isZh ? 'A4 裁切页按 100% 打印。装配时按文件名前的号码对照接缝编号参考。'
        : 'Print cutting sheets at 100% actual size. Match each seam reference by the number in its filename.')
    doc.addPage([A4_WIDTH_MM, A4_HEIGHT_MM], 'portrait')
    for (const [index, entry] of modules.slice(start, end).entries()) {
      const y = 47 + index * 10
      list.ctx.fillStyle = index % 2 ? '#f8fafc' : '#e7ecf3'
      list.ctx.fillRect(15, y - 5, 180, 9)
      list.ctx.fillStyle = '#293548'
      list.ctx.font = '700 4px system-ui, sans-serif'
      list.ctx.fillText(entry.code, 19, y + 1)
      list.ctx.font = '400 4px system-ui, sans-serif'
      list.ctx.fillText(cityModuleName(entry, isZh), 33, y + 1, 140)
      list.ctx.font = '700 4px system-ui, sans-serif'
      list.ctx.fillText(`× ${entry.count}`, 180, y + 1, 12)
    }
    doc.addImage(list.canvas, 'PNG', 0, 0, A4_WIDTH_MM, A4_HEIGHT_MM, undefined, 'FAST')
  }
  return doc.output('arraybuffer')
}

export async function downloadCityKit(
  kit: CityKit, sites: CityPlanSite[], modules: BakedModule[], locale: Locale,
  progress: (completed: number) => void
) {
  const isZh = locale === 'zh-CN'
  const archive = new JSZip()
  archive.file(isZh ? '00 摆位图与打印份数.pdf' : '00 Layout and quantities.pdf', createCityKitLayoutPdf(kit, sites, modules, isZh))
  const references = isZh ? '装配编号参考' : 'Seam references'
  for (const [i, entry] of modules.entries()) {
    const name = cityModuleName(entry, isZh)
    const stem = `${entry.code} ${name.replace(/[\\/:*?"<>|]/g, ' ')}`
    const options = { consistName: name, cars: entry.cars, baker: entry.baker, locale }
    const pdf = await createConsistPdf(options)
    archive.file(`A4/${stem} x${entry.count}.pdf`, pdf.output('arraybuffer'))
    const reference = await createConsistPdf({ ...options, seamReference: true })
    archive.file(`${references}/${stem}.pdf`, reference.output('arraybuffer'))
    progress(i + 1)
  }
  const url = URL.createObjectURL(await archive.generateAsync({ type: 'blob' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${isZh ? kit.name : kit.nameEn}-A4.zip`
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
