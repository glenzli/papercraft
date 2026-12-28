import type { CityLayer } from '../../core/models/cityKits'
import { HARBOR_ROAD_TURN, roadTurnPoint } from '../../core/schema/models/buildings/harborRoadTurn'
import { JIHAI_LANDMARKS } from '../../core/schema/models/buildings/jihaiLandmarks'
import { JIHAI_NEIGHBORHOODS } from '../../core/schema/models/buildings/jihaiNeighborhoods'
import { DESTINATION_PIECES } from '../../core/schema/models/buildings/destinationPieces'
import { PRECISION_WORKS } from '../../core/schema/models/buildings/precisionWorks'
import { INKSTONE } from '../../core/schema/models/buildings/inkstonePark'
import { TINGWAN } from '../../core/schema/models/buildings/tingwanAirport'
import { QUAY_WORKS } from '../../core/schema/models/buildings/constructionWorks'
import { STRINGBAY } from '../../core/schema/models/buildings/stringbayMonorail'
import { cityPlanBounds, type CityPlanSite } from './cityKitModels'

const fills: Record<CityLayer, [fill: string, outline: string]> = {
  road: ['#c3cad4', '#6f7c8e'],
  plot: ['#e3e6ed', '#8893a6'],
  curb: ['#becbe2', '#687e9e'],
  structure: ['#b9c4d0', '#64788f'],
  rail: ['#be8078', '#90504a'],
  vehicle: ['#a9bdde', '#48638e'],
}

const publicPlots = new Map<string, [string, string]>([
  ['city-harbor-primary-school-consist', ['#d4ddeb', '#788da9']],
  ['city-harbor-school-grounds-consist', ['#e6d4cc', '#aa7666']],
  ['city-harbor-north-grove-consist', ['#c4d8cc', '#799b8b']],
  ['city-harbor-rain-garden-consist', ['#c6d7e6', '#708ba6']],
  ['city-harbor-parking-court-consist', ['#c6cbd3', '#7e8795']],
  ['city-jihai-water-court-consist', ['#b9cfdf', '#6788a0']],
  ['city-jihai-general-hospital-consist', ['#ead9dc', '#986671']],
  ['city-jihai-gantry-yard-consist', ['#d8bdad', '#916f64']],
  [`${JIHAI_LANDMARKS.park}-consist`, ['#c5d6cc', '#849e91']],
  [`${JIHAI_LANDMARKS.galleria}-consist`, ['#decad3', '#956f88']],
  [`${JIHAI_LANDMARKS.skyline}-consist`, ['#d7d6e6', '#8b8da6']],
  [`${JIHAI_NEIGHBORHOODS.linden}-consist`, ['#e1d4d9', '#a28593']],
  [`${JIHAI_NEIGHBORHOODS.terraces}-consist`, ['#ded6cd', '#a19489']],
  [`${JIHAI_NEIGHBORHOODS.freight}-consist`, ['#cecdd6', '#88899b']],
  [`${JIHAI_NEIGHBORHOODS.clinic}-consist`, ['#dae0dc', '#8e9b97']],
  [`${DESTINATION_PIECES.threshold}-consist`, ['#a0aaba', '#667489']],
  [`${DESTINATION_PIECES.runway}-consist`, ['#a0aaba', '#667489']],
  [`${DESTINATION_PIECES.turnoff}-consist`, ['#a6adb9', '#657387']],
  [`${DESTINATION_PIECES.airport}-consist`, ['#cbd1dd', '#75849b']],
  [`${DESTINATION_PIECES.bus}-consist`, ['#d1ccd9', '#8a819b']],
  [`${DESTINATION_PIECES.campus}-consist`, ['#cedbd6', '#859b93']],
  [`${DESTINATION_PIECES.slide}-consist`, ['#c8dbe2', '#849aaa']],
  [`${DESTINATION_PIECES.play}-consist`, ['#dcd3e2', '#8e819c']],
  [`${PRECISION_WORKS.hall}-consist`, ['#cfd2de', '#8490a6']],
  [`${PRECISION_WORKS.lab}-consist`, ['#dfd0d3', '#a78c96']],
  [`${PRECISION_WORKS.yard}-consist`, ['#d4d2d9', '#8a8998']],
  [`${INKSTONE.ridge}-consist`, ['#d2c4c9', '#9a8b9a']],
  [`${INKSTONE.falls}-consist`, ['#c7d4dd', '#919ba9']],
  [`${INKSTONE.valley}-consist`, ['#d5c9c5', '#9b9298']],
  ...[TINGWAN.straight,TINGWAN.junction].map(id=>[`${id}-consist`, ['#bdc7d4','#8795aa']] as [string,[string,string]]),
  [`${TINGWAN.terminal}-consist`, ['#d3d9e3', '#8a99ae']],
  [`${TINGWAN.pier}-consist`, ['#c7d0df', '#8493a9']],
  [`${QUAY_WORKS.site}-consist`, ['#dcd1c7', '#a3958d']],
  [`${STRINGBAY.station}-consist`, ['#d3c5ce', '#9b8295']],
])

const order: CityLayer[] = ['road', 'plot', 'curb', 'structure', 'rail', 'vehicle']

export function drawCityPlan(
  ctx: CanvasRenderingContext2D, sites: CityPlanSite[], width: number, height: number, focus = sites
) {
  const { left, rear, width: realWidth, depth } = cityPlanBounds(focus)
  const padding = Math.min(width, height) * .10
  const scale = Math.min((width - 2 * padding) / realWidth, (height - 2 * padding) / depth)
  const x = (value: number) => (width - realWidth * scale) / 2 + (value - left) * scale
  const y = (value: number) => (height - depth * scale) / 2 + (value - rear) * scale
  const stroke = Math.min(width, height) / 390
  const textSize = Math.min(Math.min(width, height) / 37, 26 * scale)

  ctx.fillStyle = '#f8fafc'
  ctx.fillRect(0, 0, width, height)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, width, height)
  ctx.clip()
  ctx.strokeStyle = '#e2e8f0'
  ctx.lineWidth = stroke * .55
  for (let i = 0; i <= realWidth; i += 40) {
    ctx.beginPath()
    ctx.moveTo(x(left + i), y(rear))
    ctx.lineTo(x(left + i), y(rear + depth))
    ctx.stroke()
  }
  for (let i = 0; i <= depth; i += 40) {
    ctx.beginPath()
    ctx.moveTo(x(left), y(rear + i))
    ctx.lineTo(x(left + realWidth), y(rear + i))
    ctx.stroke()
  }
  const ordered = order.flatMap(layer => sites.filter(({ position }) => position.layer === layer))
  for (const { position, outline, roadway, tramRails, guideway, taxiLines, water, buildings } of ordered) {
    const inks = position.modelId === 'city-harbor-quay-consist' ? ['#abc6d7', '#5e849e']
      : position.modelId === 'city-harbor-terrace-garden-consist' ? ['#c7d8cd', '#728d7f']
      : publicPlots.get(position.modelId) ?? fills[position.layer]
    ctx.fillStyle = inks[0]
    ctx.strokeStyle = inks[1]
    ctx.lineWidth = stroke
    ctx.beginPath()
    for (const [px, pz] of outline) ctx.lineTo(x(px), y(pz))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    if (position.modelId === `${DESTINATION_PIECES.threshold}-consist`) {
      // Mark the printed threshold to show the direction of each end tile.
      const [a,b,c,d] = outline
      const inset = (edge: number, opposite: number) => .88 * edge + .12 * opposite
      ctx.strokeStyle = '#f8fafc'
      ctx.lineWidth = stroke * 2
      ctx.beginPath()
      ctx.moveTo(x(inset(a[0], d[0])), y(inset(a[1], d[1])))
      ctx.lineTo(x(inset(b[0], c[0])), y(inset(b[1], c[1])))
      ctx.stroke()
    }
    if (water) {
      ctx.fillStyle = '#abc6d7'
      ctx.strokeStyle = '#6d91a9'
      ctx.beginPath()
      for (const [px,pz] of water) ctx.lineTo(x(px),y(pz))
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
    if (buildings?.length) {
      ctx.fillStyle = inks[1]
      for (const footprint of buildings) {
        ctx.beginPath()
        for (const [px,pz] of footprint) ctx.lineTo(x(px),y(pz))
        ctx.closePath()
        ctx.fill()
      }
    }
    if (roadway) {
      ctx.fillStyle = '#9caabf'
      ctx.lineWidth = stroke * .65
      ctx.beginPath()
      for (const [px, pz] of roadway) ctx.lineTo(x(px), y(pz))
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
    if (tramRails?.length) {
      ctx.strokeStyle = '#466b91'
      ctx.lineWidth = stroke
      ctx.beginPath()
      for (const [[x0,z0],[x1,z1]] of tramRails) {
        ctx.moveTo(x(x0),y(z0))
        ctx.lineTo(x(x1),y(z1))
      }
      ctx.stroke()
    }
    if (guideway || taxiLines) {
      ctx.strokeStyle = guideway ? '#64627a' : '#f2e0b9'
      ctx.lineWidth = stroke * (guideway ? 3.2 : 2.7)
      for (const path of guideway ? [guideway] : taxiLines!) {
        ctx.beginPath()
        for (const [px,pz] of path) ctx.lineTo(x(px),y(pz))
        ctx.stroke()
      }
    }
  }
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  let labeledRiser = false
  for (const { code, position } of ordered) {
    if (position.layer === 'curb') continue
    let labelX = x(position.x)
    let labelY = y(position.z)
    if (position.modelId === 'city-rail-riser-consist') {
      if (labeledRiser) continue
      labeledRiser = true
      labelX -= 39 * scale
    }
    if (position.modelId === `${HARBOR_ROAD_TURN.id}-consist`) {
      const [px,pz] = roadTurnPoint(HARBOR_ROAD_TURN.angle/2, 22)
      const c = Math.cos(position.rotation), s = Math.sin(position.rotation)
      labelX = x(position.x + px*c + pz*s)
      labelY = y(position.z - px*s + pz*c)
    }
    if (position.modelId === 'city-rail-curve-consist') labelY -= 47 * scale
    if (position.modelId === 'city-bus-stop-district-consist') labelY -= 52 * scale
    if (position.modelId === 'city-harbor-parking-court-consist') labelY += 24 * scale
    if (position.modelId === 'city-inset-track-street-consist') {
      labelX += 37 * scale
      labelY += 32 * scale
    }
    if (position.modelId.startsWith('city-jihai-tram-')) labelX += 35 * scale
    if (position.modelId === 'city-harbor-quay-consist') labelX -= 13 * scale
    if (position.modelId === 'city-harbor-road-consist') {
      labelX -= 30 * scale * Math.cos(position.rotation)
      labelY += 30 * scale * Math.sin(position.rotation)
    }
    if (position.modelId === 'city-elevated-station-district-consist') labelX -= 29 * scale
    if (position.modelId === `${DESTINATION_PIECES.airport}-consist`) labelY -= 108 * scale
    if (position.modelId === `${DESTINATION_PIECES.bus}-consist`) labelX += 132 * scale
    if (position.modelId === `${TINGWAN.pier}-consist`) labelX += 132 * scale
    if (position.modelId === `${QUAY_WORKS.site}-consist`) labelY -= 108 * scale
    if (position.modelId === `${STRINGBAY.promenade}-consist`) labelX += 54 * scale
    ctx.font = `700 ${textSize}px system-ui, sans-serif`
    ctx.fillStyle = '#263448'
    const halo = textSize * .94
    ctx.lineWidth = stroke * 1.6
    ctx.strokeStyle = '#f8fafc'
    if (position.layer === 'vehicle' || position.y > 0 || position.layer === 'structure') {
      ctx.beginPath()
      ctx.arc(labelX, labelY, halo * .74, 0, 2 * Math.PI)
      ctx.fillStyle = position.layer === 'vehicle' ? '#dbe7f7' : '#f1f5f9'
      ctx.fill()
      ctx.stroke()
      ctx.fillStyle = '#263448'
    }
    ctx.fillText(code, labelX, labelY)
  }
  const barX = x(left), barY = Math.min(height - 2 * textSize, y(rear + depth) + textSize * 2)
  ctx.strokeStyle = '#52647b'
  ctx.lineWidth = stroke
  ctx.beginPath()
  ctx.moveTo(barX, barY - textSize * .24)
  ctx.lineTo(barX, barY)
  ctx.lineTo(barX + 100 * scale, barY)
  ctx.lineTo(barX + 100 * scale, barY - textSize * .24)
  ctx.stroke()
  ctx.font = `600 ${textSize * .78}px system-ui, sans-serif`
  ctx.fillStyle = '#52647b'
  ctx.fillText('100 mm', barX + 50 * scale, barY + textSize)
  ctx.restore()
}
