import { HARBOR_CAR_ARCH_CLEARANCE, HARBOR_CAR_BELT, HARBOR_CAR_DESIGNS, HARBOR_CAR_INSIDE_ROOF_GLUE } from '../core/schema/models/transport/expanded/harborCars'
import { ellipse, line, rect, surfaceLabel, type Colors } from './objectPaint'
import type { TextureTheme } from './types'

type Design = typeof HARBOR_CAR_DESIGNS[number]
type Label = Pick<TextureTheme, 'name' | 'nameEn' | 'description' | 'descriptionEn'>
type Finish = Label & { id?: string; colors: Colors }

const finishes: Record<string, readonly [Finish, Finish, Finish]> = {
  'harbor-city-hatch': [
    { name: '冰蓝银顶', nameEn: 'Glacier blue & silver', description: '冰蓝车身、银灰车顶和炭灰下裙。', descriptionEn: 'A glacier-blue body with a silver roof and graphite sill.',
      colors: { primary: '#8badd0', secondary: '#e0e8f5', accent: '#ddb193', roof: '#e4e7ee', window: '#394f6a', frame: '#343e50' } },
    { id: 'harbor-hatch-lilac', name: '槿紫黑顶', nameEn: 'Lilac & graphite', description: '偏灰的槿紫搭配石墨黑顶与深银轮圈。', descriptionEn: 'Grayed lilac, a graphite roof and dark silver rims.',
      colors: { primary: '#917f9c', secondary: '#cdc7d2', accent: '#d9a1a0', roof: '#45434d', window: '#3c505f', frame: '#343b47' } },
    { id: 'harbor-hatch-apricot', name: '杏橙双色', nameEn: 'Apricot two-tone', description: '杏橙下车身、淡石色车顶和极细暖白车门饰带。', descriptionEn: 'Apricot panels, a pale stone roof and a fine warm-white door stripe.',
      colors: { primary: '#cf8f74', secondary: '#f3e5d2', accent: '#f2cc96', roof: '#ebe4d9', window: '#46646b', frame: '#4a4346' } },
  ],
  'harbor-city-estate': [
    { name: '夜航松蓝', nameEn: 'Night ferry blue', description: '松蓝长车身、烟银车顶与浅香槟轮圈。', descriptionEn: 'A long pine-blue body with a smoked-silver roof and champagne rims.',
      colors: { primary: '#4d7389', secondary: '#c8dadd', accent: '#c5a682', roof: '#a8bfc7', window: '#364e5e', frame: '#303e49' } },
    { id: 'harbor-estate-oat', name: '燕麦酒红', nameEn: 'Oat & merlot', description: '燕麦车身、酒红车顶与一道细窄的暖银腰线。', descriptionEn: 'An oat-colored body with a deep merlot roof and a thin warm-silver belt.',
      colors: { primary: '#d9cdb8', secondary: '#f1e7d8', accent: '#8c5a5d', roof: '#7d4f57', window: '#435860', frame: '#3d3f45' } },
    { id: 'harbor-estate-copper', name: '峡湾石青', nameEn: 'Fjord slate', description: '冷灰青车漆、深海车顶和铜色小徽标。', descriptionEn: 'Cool slate-teal paint, a deep harbor roof and a small copper badge.',
      colors: { primary: '#678b80', secondary: '#d8e5df', accent: '#bf9077', roof: '#405a5b', window: '#354f57', frame: '#37464a' } },
  ],
  'harbor-city-taxi': [
    { name: '云桥砖红顶', nameEn: 'Yunqiao brick-red cab', description: '银灰轿车身配砖红车顶、方格腰线和出租灯箱。', descriptionEn: 'A silver cab with a brick-red roof, checkered belt and rooftop taxi light.',
      colors: { primary: '#d2d4dc', secondary: '#faf4ed', accent: '#b97169', roof: '#945653', window: '#3d5269', frame: '#39404d' } },
    { id: 'harbor-taxi-am', name: '日班杏黄', nameEn: 'Morning apricot cab', description: '杏黄车门、雾灰车顶，带 07 日班号。', descriptionEn: 'Apricot doors, a mist-gray roof and the morning fleet number 07.',
      colors: { primary: '#e4bc79', secondary: '#fff1d7', accent: '#d09051', roof: '#b3bfc0', window: '#455d64', frame: '#40464d' } },
    { id: 'harbor-taxi-night', name: '夜班莓红', nameEn: 'Night berry cab', description: '莓红车身、海墨色车顶与浅灰班次带。', descriptionEn: 'A berry-red cab with an ink-dark roof and a pale night-service band.',
      colors: { primary: '#aa7586', secondary: '#eadce2', accent: '#b9a7bc', roof: '#454956', window: '#3d5464', frame: '#343844' } },
  ],
  'harbor-city-van': [
    { name: '海盐快递', nameEn: 'Sea Salt Parcel', description: '雾蓝驾驶舱、浅盐色货门与独立的 24 号识别带。', descriptionEn: 'A slate-blue cab, salt-gray cargo panels and a 24 route mark.',
      colors: { primary: '#728cac', secondary: '#e6e9f0', accent: '#4d6386', roof: '#dbe3ee', window: '#3d526b', frame: '#384359' } },
    { id: 'harbor-van-press', name: '晨报铜红', nameEn: 'Copper press van', description: '铜红车肩配浅纸色货门，侧面印有晨报车队标志。', descriptionEn: 'Copper-red shoulders, newsprint cargo panels and a morning-press fleet mark.',
      colors: { primary: '#b87569', secondary: '#eee1d1', accent: '#9b5c55', roof: '#ded6d0', window: '#4b6069', frame: '#4b4448' } },
    { id: 'harbor-van-nursery', name: '苗圃便车', nameEn: 'Nursery delivery van', description: '浅鼠尾草灰搭配铜色细条和叶片图记。', descriptionEn: 'Sage-gray panels with fine copper lines and a leaf motif.',
      colors: { primary: '#9aa99e', secondary: '#edf0e5', accent: '#b58364', roof: '#dce1d8', window: '#4c6668', frame: '#455252' } },
  ],
}

export const HARBOR_CAR_STOCK_LABELS = Object.fromEntries(Object.entries(finishes).map(([id, [stock]]) => {
  const { colors: _colors, id: _id, ...label } = stock
  return [`${id}-consist`, label]
}))

export const HARBOR_CAR_PRESETS = Object.fromEntries(Object.entries(finishes).map(([id, [, ...variants]]) => [
  `${id}-consist`, variants.map(variant => ({ ...variant, id: variant.id! })),
]))

function silhouetteHeight(design: Design, z: number) {
  for (let i = 1; i < design.roof.length; i++) {
    const [z0, y0] = design.roof[i - 1]
    const [z1, y1] = design.roof[i]
    if (z1 > z0 && z >= z0 && z <= z1) return y0 + (y1 - y0) * (z - z0) / (z1 - z0)
  }
  return HARBOR_CAR_BELT
}

function flatShape(ctx: CanvasRenderingContext2D, ink: string, points: [number, number][]) {
  ctx.fillStyle = ink
  ctx.beginPath()
  points.forEach(([x, y]) => ctx.lineTo(x, y))
  ctx.closePath()
  ctx.fill()
}

function drawSide(ctx: CanvasRenderingContext2D, c: Colors, theme: TextureTheme, design: Design, left: boolean) {
  const start = design.roof[0][0]
  const end = design.roof.at(-1)![0]
  const length = end - start
  const height = Math.max(...design.roof.map(([, y]) => y))
  const x = (z: number) => left ? z - start : end - z
  const y = (mm: number) => height - mm
  const taxi = design.id === 'harbor-city-taxi'
  const van = design.id === 'harbor-city-van'
  const estate = design.id === 'harbor-city-estate'
  const orchard = theme.id === 'harbor-van-nursery'
  const mmBox = (ink: string, z0: number, z1: number, bottom: number, top: number) =>
    rect(ctx, ink, Math.min(x(z0), x(z1)), y(top), Math.abs(z1 - z0), top - bottom)
  const contour = (ink: string, points: [number, number][]) => flatShape(ctx, ink, points.map(([z, mm]) => [x(z), y(mm)]))

  ctx.save()
  ctx.scale(1 / length, 1 / height)
  rect(ctx, c.primary, 0, 0, length, height)
  mmBox(c.frame, start, end, 0, 4.0)
  mmBox(c.secondary, start + 1.0, end - 1.0, HARBOR_CAR_BELT - .22, HARBOR_CAR_BELT)
  if (van) {
    mmBox(c.secondary, start + 1.3, 8.9, 5.75, 15.7)
    mmBox(c.accent, start + 1.3, 8.9, 6.28, 6.72)
    mmBox(c.frame, 8.4, 8.65, 7.25, 14.5)
    mmBox(c.frame, -18.3, 7.25, 12.10, 12.38)
    ctx.fillStyle = c.frame
    ctx.font = '650 1.55px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(orchard ? '苗 圃' : theme.id === 'harbor-van-press' ? '晨 报' : 'SEA SALT', x(-6.5), y(9.6), 14)
    if (orchard) {
      ctx.fillStyle = c.accent
      ctx.beginPath()
      ctx.ellipse(x(-16), y(9.7), 1.5, .65, -.65, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  if (taxi) {
    mmBox(c.accent, -14, 12.0, 5.23, 6.78)
    for (let i = 0; i < 6; i++) mmBox(c.secondary, -13 + i * 1.6, -12.24 + i * 1.6, 5.51 + (i % 2) * .44, 6.04 + (i % 2) * .44)
    ctx.fillStyle = c.frame
    ctx.font = '700 1.35px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(theme.id === 'harbor-taxi-am' ? '07' : theme.id === 'harbor-taxi-night' ? '32' : '21', x(6.4), y(6.93))
  }
  if (estate) mmBox(c.accent, -17.1, 14, 4.37, 4.59)
  if (theme.id === 'harbor-hatch-apricot') mmBox(c.secondary, -14.5, 13, 5.05, 5.38)

  const windows: [number, number][] = van ? [[10.0, 20.05]]
    : taxi ? [[-14.25, -3.9], [-3.15, 9.35]]
    : estate ? [[-21, -14.2], [-13.45, -3.05], [-2.27, 10.6]]
    : [[-16.0, -6.55], [-5.7, 9.8]]
  for (const [z0, z1] of windows) {
    const bottom = van ? 10.88 : 8.71
    const inner = design.roof.flatMap(([z]) => z > z0 && z < z1 ? [z] : [])
    const glassTop = [z0, ...inner, z1].map((z): [number, number] => [z, Math.max(bottom + .3, silhouetteHeight(design, z) - .64)])
    contour(c.frame, [[z0, bottom], [z1, bottom], ...[...glassTop].reverse()])
    contour(c.window, [[z0+.28, bottom+.23], [z1-.28, bottom+.23],
      ...[...glassTop].reverse().map(([z, mm], i): [number, number] =>
        [i === 0 ? z-.32 : i === glassTop.length - 1 ? z+.32 : z, Math.max(bottom + .38, mm-.25)])])
    mmBox('#b8cccf', z0+.55, z1-.55, bottom+.42, bottom+.53)
  }

  for (const door of van ? [8.7] : [-5.15, 8.8]) {
    line(ctx, '#3a4f53aa', .16, [[x(door), y(HARBOR_CAR_BELT-.30)], [x(door+.45), y(5.0)]])
  }
  for (const z of van ? [9.5] : [-5.1, 7.55]) {
    mmBox(c.frame, z-.75, z+.63, 7.29, 7.53)
    mmBox(c.secondary, z-.62, z+.46, 7.43, 7.54)
  }
  for (const axle of design.axles) {
    const radius = design.tyreRadius + HARBOR_CAR_ARCH_CLEARANCE + .10
    ctx.strokeStyle = c.frame
    ctx.lineWidth = .53
    ctx.beginPath()
    ctx.arc(x(axle), y(design.tyreRadius), radius, Math.PI, 2*Math.PI)
    ctx.stroke()
  }
  mmBox('#f5f6e9', end-1.65, end, 6.53, 7.24)
  mmBox('#ca595a', start, start+1.55, 6.54, 7.19)
  ctx.restore()
}

function fascia(ctx: CanvasRenderingContext2D, c: Colors, design: Design, front: boolean) {
  rect(ctx, c.primary)
  rect(ctx, c.frame, 0, .70, 1, .30)
  if (design.id === 'harbor-city-van' && !front) {
    rect(ctx, c.secondary,.06,.048,.88,.60)
    rect(ctx,c.frame,.491,.051,.018,.65)
    for (const x of [.07,.907]) for (const y of [.215,.50]) rect(ctx,c.frame,x,y,.025,.07)
  }
  for (const x of [.054,.718]) {
    rect(ctx, c.frame, x-.013, .22, .24, .21)
    rect(ctx, front ? '#edf4ec' : '#983c43', x, .25, .215, .142)
    rect(ctx, front ? '#cbdccf' : '#ef8783', x+.012, .267, .184, .045)
  }
  rect(ctx, c.frame, .294, .49, .412, .12)
  if (front && design.id !== 'harbor-city-van') {
    rect(ctx, c.secondary, .306, .51, .388, .019)
    rect(ctx, c.secondary, .306, .55, .388, .017)
  }
  rect(ctx,'#e7eee7',.407,.646,.185,.186)
  surfaceLabel(ctx, front ? 'YQ' : 'YQ 04', {
    color: c.frame, x:.5, y:.733,height:.112,width:.158,aspect: 2*design.bodyHalfWidth/(HARBOR_CAR_BELT-3.15),
  })
}

function tyre(ctx: CanvasRenderingContext2D, c: Colors, estate: boolean, work: boolean) {
  rect(ctx, '#283139')
  ellipse(ctx, '#151d22', .5,.5,.48)
  ellipse(ctx, '#465258', .5,.5,.347)
  ellipse(ctx, '#a5b4b6', .5,.5,.275)
  ellipse(ctx, '#39474e', .5,.5,.226)
  const n = work ? 5 : estate ? 8 : 6
  for (let i = 0; i < n; i++) {
    const a = Math.PI * 2 * i / n
    line(ctx, c.secondary, .027, [[.5+.080*Math.cos(a),.5+.080*Math.sin(a)],[.5+.235*Math.cos(a),.5+.235*Math.sin(a)]])
  }
  ellipse(ctx, '#c5cfca', .5,.5,.085)
  ellipse(ctx, c.frame, .5,.5,.043)
}

function paint(design: Design, slot: string, ctx: CanvasRenderingContext2D, c: Colors, theme: TextureTheme) {
  switch (slot) {
    case 'harbor-car-left': case 'harbor-car-right':
      drawSide(ctx, c, theme, design, slot.endsWith('left'))
      break
    case 'harbor-car-front': case 'harbor-car-rear':
      fascia(ctx, c, design, slot.endsWith('front'))
      break
    case 'harbor-car-tail':
      rect(ctx,c.primary)
      rect(ctx,c.frame,.075,.79,.85,.125)
      rect(ctx,'#a34648',.088,.814,.824,.044)
      break
    case 'harbor-car-nose':
      rect(ctx,c.primary)
      rect(ctx,c.frame,.055,.50,.890,.32)
      if (design.id === 'harbor-city-hatch') rect(ctx,'#e8f4e9',.095,.573,.81,.080)
      else rect(ctx,c.accent,.457,.60,.086,.115)
      break
    case 'harbor-car-front-glass': case 'harbor-car-rear-glass':
      rect(ctx,c.primary)
      flatShape(ctx,c.frame,[[.096,.081],[.904,.081],[.952,.87],[.048,.87]])
      flatShape(ctx,c.window,[[.115,.11],[.885,.11],[.916,.808],[.084,.808]])
      rect(ctx,'#9ab1ba',.16,.155,.68,.024)
      if (slot.endsWith('front-glass')) {
        line(ctx,c.frame,.015,[[.17,.744],[.382,.632]])
        line(ctx,c.frame,.015,[[.48,.743],[.701,.629]])
      } else for (const y of [.38,.52,.66]) rect(ctx,'#779093',.18,y,.64,.010)
      break
    case 'harbor-car-roof':
      rect(ctx,c.roof)
      if (design.id === 'harbor-city-estate') {
        for (const x of [.14,.832]) rect(ctx,c.frame,x,.074,.025,.85)
      } else if (design.taxiSign) {
        rect(ctx,c.accent,.32,.30,.36,.40)
      } else if (design.id === 'harbor-city-hatch') {
        rect(ctx,c.frame,.235,.19,.53,.61)
        rect(ctx,c.window,.26,.226,.48,.54)
      } else for (const x of [.215,.382,.617,.784]) rect(ctx,c.frame,x,.085,.012,.83)
      break
    case 'harbor-car-deck': case 'harbor-car-hood':
      rect(ctx,c.primary)
      line(ctx,c.secondary,.009,[[.14,.11],[.185,.91]])
      line(ctx,c.secondary,.009,[[.86,.11],[.815,.91]])
      rect(ctx,c.frame,.46,.77,.08,.075)
      rect(ctx,c.accent,.475,.779,.05,.055)
      break
    case 'harbor-car-wheel':
      tyre(ctx,c,design.id === 'harbor-city-estate',design.id === 'harbor-city-van')
      break
    case 'harbor-car-sign':
      rect(ctx,'#ebd2a2')
      rect(ctx,c.frame,.067,.28,.866,.43)
      rect(ctx,c.accent,.14,.335,.72,.32)
      break
    case 'harbor-car-mount': case HARBOR_CAR_INSIDE_ROOF_GLUE:
      rect(ctx,c.primary)
      break
    default:
      rect(ctx,'#35434a')
  }
}

export const HARBOR_CAR_ARTWORK = Object.fromEntries(HARBOR_CAR_DESIGNS.map(design => [
  `${design.id}-consist`,
  {
    colors: finishes[design.id][0].colors,
    paint: (slot: string, ctx: CanvasRenderingContext2D, c: Colors, theme: TextureTheme) => paint(design, slot, ctx, c, theme),
    pixelSize(slot: string) {
      if (slot === 'harbor-car-left' || slot === 'harbor-car-right') {
        const length = design.roof.at(-1)![0] - design.roof[0][0]
        const height = Math.max(...design.roof.map(([, y]) => y))
        return [Math.ceil(length * 18), Math.ceil(height * 18)] as const
      }
      return slot === 'harbor-car-wheel' ? [160,160] as const : [352,240] as const
    },
  },
]))
