import { AIRPORT_TOWER_ARTWORK } from './airportTowerArtwork'
import { ARENA_ARTWORK } from './arenaArtwork'
import { CITY_STRUCTURES_ARTWORK } from './cityStructuresArtwork'
import { COFFEE_KIOSK_ARTWORK } from './coffeeKioskArtwork'
import type { TextureTheme } from './types'
import { CITY_TRANSIT_ARTWORK } from './cityTransitArtwork'

type Palette = TextureTheme['colors']
type Paint = (slot: string, ctx: CanvasRenderingContext2D, colors: Palette) => void
type Point = [number, number]

function fill(ctx: CanvasRenderingContext2D, color: string, x = 0, y = 0, w = 1, h = 1) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, w, h)
}

function stroke(ctx: CanvasRenderingContext2D, color: string, width: number, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  points.slice(1).forEach(point => ctx.lineTo(...point))
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

function polygon(ctx: CanvasRenderingContext2D, color: string, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  points.slice(1).forEach(point => ctx.lineTo(...point))
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

function dot(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, r: number) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, 2 * Math.PI)
  ctx.fill()
}

function boards(ctx: CanvasRenderingContext2D, c: Palette, vertical = false) {
  ctx.save()
  ctx.globalAlpha = .23
  for (let i = 1; i < 12; i++) {
    const t = i / 12
    stroke(ctx, c.frame, .006, vertical ? [[t, 0], [t, 1]] : [[0, t], [1, t]])
  }
  ctx.restore()
}

function tiles(ctx: CanvasRenderingContext2D, color: string, line: string) {
  fill(ctx, color)
  ctx.save()
  ctx.globalAlpha = .36
  for (let row = 0; row < 8; row++) {
    const y = row / 8
    stroke(ctx, line, .009, [[0, y], [1, y]])
    for (let col = 0; col < 7; col++) {
      const x = (col + (row % 2 ? .5 : 0)) / 7
      stroke(ctx, line, .006, [[x, y], [x, y + 1 / 8]])
    }
  }
  ctx.restore()
}

function clayTiles(ctx: CanvasRenderingContext2D, c: Palette) {
  fill(ctx, c.roof)
  const rows = 10
  const columns = 9
  ctx.save()
  for (let row = 0; row < rows; row++) {
    for (let column = -1; column < columns; column++) {
      const x = (column + (row % 2) * .5) / columns
      const y = row / rows
      ctx.globalAlpha = ((row * 7 + column * 5 + 9) % 7 + 2) / 52
      fill(ctx, (row + column) % 3 ? c.frame : c.secondary, x + .004, y + .007, 1 / columns - .008, 1 / rows - .012)
      ctx.globalAlpha = .23
      stroke(ctx, c.frame, .004, [[x, y], [x, y + 1 / rows]])
    }
    ctx.globalAlpha = .45
    stroke(ctx, c.frame, .006, [[0, row / rows], [1, row / rows]])
  }
  ctx.restore()
}

function metalRoof(ctx: CanvasRenderingContext2D, c: Palette, spacing: number) {
  fill(ctx, c.roof)
  ctx.save()
  for (let i = 0; i < spacing; i++) {
    const pos = i / spacing
    ctx.globalAlpha = .20
    fill(ctx, i % 2 ? c.frame : c.secondary, pos, 0, 1 / spacing, 1)
    ctx.globalAlpha = .75
    stroke(ctx, c.frame, .007, [[pos, 0], [pos, 1]])
    ctx.globalAlpha = .31
    stroke(ctx, c.secondary, .004, [[pos + .010, 0], [pos + .010, 1]])
  }
  ctx.restore()
}

function contactGuide(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, w: number, h: number) {
  ctx.save()
  ctx.strokeStyle = c.secondary
  ctx.lineWidth = .008
  ctx.setLineDash([.021, .014])
  ctx.strokeRect(x, y, w, h)
  ctx.restore()
}

function windowBox(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, w: number, h: number) {
  fill(ctx, c.frame, x, y, w, h)
  fill(ctx, c.window, x + .012, y + .018, w - .024, h - .036)
  fill(ctx, c.secondary, x + w / 2 - .006, y, .012, h)
  fill(ctx, c.secondary, x, y + h / 2 - .007, w, .014)
  fill(ctx, c.secondary, x - .02, y + h - .006, w + .04, .022)
}

function door(ctx: CanvasRenderingContext2D, c: Palette, x: number, y: number, w: number) {
  fill(ctx, c.frame, x - .012, y - .015, w + .024, 1 - y)
  fill(ctx, c.accent, x, y, w, 1 - y)
  fill(ctx, c.window, x + w * .16, y + .03, w * .68, (1 - y) * .35)
  dot(ctx, c.secondary, x + w * .81, y + (1 - y) * .66, .012)
}

function brickwork(ctx: CanvasRenderingContext2D, c: Palette, rows: number) {
  ctx.save()
  ctx.globalAlpha = .35
  for (let row = 0; row < rows; row++) {
    const y = row / rows
    stroke(ctx, c.frame, .012, [[0, y], [1, y]])
    for (let col = 0; col < 4; col++) {
      const x = (col + (row % 2 ? .5 : 0)) / 4
      stroke(ctx, c.frame, .009, [[x, y], [x, y + 1 / rows]])
    }
  }
  ctx.restore()
}

const cottage: Paint = (slot, ctx, c) => {
  if (slot === 'cottage-tile' || slot === 'cottage-tile-chimney') {
    clayTiles(ctx, c)
    if (slot === 'cottage-tile-chimney') contactGuide(ctx, c, .5 - 11 / 70, 12 / 33, 12 / 70, 10 / 33)
  } else if (slot === 'roof-eave' || slot === 'roof-bed') {
    fill(ctx, slot === 'roof-eave' ? c.roof : c.frame)
    fill(ctx, c.frame, 0, .62, 1, .38)
  } else if (slot.startsWith('roof')) {
    tiles(ctx, c.roof, c.frame)
    if (slot === 'roof-chimney') {
      contactGuide(ctx, c, 18 / 58, 12 / 27, 12 / 58, 10 / 27)
    }
  } else if (slot === 'chimney-brick') {
    fill(ctx, c.roof)
    brickwork(ctx, c, 5)
  } else if (slot === 'chimney-cap' || slot === 'base') {
    fill(ctx, c.frame)
  } else if (slot === 'chimney-coping' || slot === 'chimney-coping-edge' || slot === 'cottage-stone') {
    fill(ctx, c.frame)
    ctx.save()
    ctx.globalAlpha = .36
    fill(ctx, c.secondary, 0, 0, 1, slot === 'cottage-stone' ? .78 : .31)
    ctx.restore()
    if (slot === 'chimney-coping') {
      fill(ctx, c.secondary, .15, .13, .70, .74)
      fill(ctx, c.frame, .23, .23, .54, .54)
      fill(ctx, c.roof, .28, .30, .44, .18)
    } else if (slot === 'cottage-stone') brickwork(ctx, c, 2)
  } else if (slot === 'cottage-planter') {
    fill(ctx, c.accent)
    fill(ctx, c.frame, 0, .72, 1, .28)
    fill(ctx, c.secondary, 0, .11, 1, .035)
    for (const x of [.12, .88]) dot(ctx, c.secondary, x, .43, .025)
  } else if (slot === 'cottage-flowers') {
    fill(ctx, c.frame)
    for (let i = 0; i < 17; i++) {
      const x = .14 + .72 * ((i * 6) % 17) / 16
      const y = .23 + .54 * ((i * 11) % 17) / 16
      dot(ctx, c.accent, x, y, .108)
      dot(ctx, i % 3 === 0 ? c.secondary : c.roof, x + .012, y - .036, .041)
    }
  } else {
    boards(ctx, c)
    fill(ctx, c.secondary, 0, .93, 1, .07)
    if (slot === 'front') {
      door(ctx, c, .43, .54, .17)
      windowBox(ctx, c, .12, .56, .21, .22)
      windowBox(ctx, c, .70, .56, .19, .22)
      windowBox(ctx, c, .43, .23, .14, .11)
      for (const x of [.14, .72]) {
        fill(ctx, c.accent, x, .80, .17, .04)
        for (const dx of [.025, .075, .125]) dot(ctx, c.roof, x + dx, .785, .016)
      }
    } else {
      const y = slot === 'back' ? .57 : .31
      windowBox(ctx, c, .18, y, .20, .26)
      windowBox(ctx, c, .62, y, .20, .26)
    }
  }
}

const barn: Paint = (slot, ctx, c) => {
  if (slot === 'barn-metal-roof') {
    metalRoof(ctx, c, 7)
  } else if (slot === 'roof-bed' || slot === 'roof-eave' || slot === 'barn-door-edge') {
    fill(ctx, c.frame)
    fill(ctx, c.accent, 0, .10, 1, .70)
  } else if (slot === 'barn-cupola-vent' || slot === 'barn-cupola-gable') {
    fill(ctx, c.accent)
    boards(ctx, c, true)
    fill(ctx, c.secondary, .17, .34, .66, .51)
    fill(ctx, c.frame, .24, .40, .52, .39)
    for (let i = 0; i < 4; i++) fill(ctx, c.roof, .26, .45 + i * .081, .48, .032)
  } else if (slot === 'barn-sliding-door') {
    fill(ctx, c.accent)
    boards(ctx, c, true)
    for (const x of [.033, .519]) {
      stroke(ctx, c.secondary, .033, [[x, .11], [x + .45, .11], [x + .45, .94], [x, .94], [x, .11]])
      stroke(ctx, c.secondary, .032, [[x, .11], [x + .45, .94]])
      stroke(ctx, c.secondary, .032, [[x + .45, .11], [x, .94]])
      for (const y of [.17, .80]) fill(ctx, c.frame, x + .033, y, .085, .025)
    }
    for (const x of [.445, .542]) fill(ctx, c.frame, x, .47, .016, .13)
  } else if (slot === 'roof' || slot === 'roof-lower') {
    fill(ctx, slot === 'roof' ? c.roof : c.frame)
    for (let i = 0; i < 9; i++) {
      const x = i / 8
      stroke(ctx, c.accent, .009, [[x, 0], [x, 1]])
    }
  } else if (slot === 'base') {
    fill(ctx, c.frame)
  } else {
    boards(ctx, c, true)
    fill(ctx, c.secondary, 0, .94, 1, .04)
    if (slot === 'front') {
      fill(ctx, c.frame, .18, .51, .64, .46)
      for (const x of [.19, .50]) {
        fill(ctx, c.accent, x + .014, .53, .282, .42)
        stroke(ctx, c.secondary, .024, [[x + .022, .54], [x + .277, .94]])
        stroke(ctx, c.secondary, .024, [[x + .277, .54], [x + .022, .94]])
      }
      windowBox(ctx, c, .40, .25, .20, .16)
    } else {
      const y = slot === 'back' ? .59 : .18
      for (const x of [.18, .42, .66]) windowBox(ctx, c, x, y, .15, .21)
    }
  }
}

const cabin: Paint = (slot, ctx, c) => {
  if (slot === 'aframe-metal-roof') {
    metalRoof(ctx, c, 11)
    fill(ctx,c.frame,0,.94,1,.06)
    fill(ctx,c.secondary,0,.939,1,.008)
  } else if (slot === 'roof-bed' || slot === 'roof-eave' || slot === 'aframe-jamb') {
    fill(ctx, c.frame)
    fill(ctx, c.accent, 0, .08, 1, .58)
  } else if (slot === 'aframe-front-frame' || slot === 'deck-tread' || slot === 'deck-end') {
    if (slot === 'deck-end') fill(ctx, c.accent)
    boards(ctx, c, slot === 'aframe-front-frame')
    if (slot === 'deck-tread') {
      for (const x of [.055, .92]) for (const y of [.20, .46, .72]) dot(ctx, c.frame, x, y, .014)
    }
  } else if (slot === 'aframe-glass') {
    const reflection = ctx.createLinearGradient(.21, 0, .79, 1)
    reflection.addColorStop(0, c.frame)
    reflection.addColorStop(.56, c.window)
    reflection.addColorStop(1, c.frame)
    ctx.fillStyle = reflection
    ctx.fillRect(0, 0, 1, 1)
    ctx.save()
    ctx.globalAlpha = .23
    polygon(ctx, c.secondary, [[.37, .20], [.50, .16], [.89, .94], [.67, .91]])
    polygon(ctx, c.secondary, [[.24, .61], [.28, .56], [.52, .96], [.48, .96]])
    fill(ctx, c.accent, .07, .86, .86, .14)
    ctx.restore()
    fill(ctx, c.primary, .60, .83, .048, .094)
    fill(ctx, c.secondary, .56, .82, .11, .036)
    fill(ctx, c.frame, .48, 0, .031, 1)
    fill(ctx, c.primary, .505, 0, .015, 1)
    for (const y of [.55, .88]) {
      fill(ctx, c.frame, 0, y, 1, .025)
      fill(ctx, c.primary, 0, y + .025, 1, .011)
    }
  } else if (slot === 'roof') {
    tiles(ctx, c.roof, c.frame)
  } else if (slot === 'base') {
    fill(ctx, c.frame)
  } else {
    boards(ctx, c, true)
    fill(ctx, c.frame, 0, .92, 1, .08)
    if (slot === 'front') {
      polygon(ctx, c.secondary, [[.5, .13], [.86, .87], [.14, .87]])
      polygon(ctx, c.window, [[.5, .18], [.821, .84], [.179, .84]])
      ctx.save()
      ctx.globalAlpha = .28
      polygon(ctx, c.secondary, [[.5, .18], [.74, .675], [.485, .63], [.34, .512]])
      ctx.restore()
      stroke(ctx, c.secondary, .018, [[.5, .18], [.5, .84]])
      stroke(ctx, c.secondary, .018, [[.29, .61], [.71, .61]])
      door(ctx, c, .42, .68, .16)
    } else {
      windowBox(ctx, c, .34, .56, .32, .24)
    }
  }
}

function octagonGuide(ctx: CanvasRenderingContext2D, c: Palette, radius: number) {
  const corner = radius * (Math.SQRT2 - 1)
  ctx.save()
  ctx.setLineDash([.035, .022])
  stroke(ctx, c.secondary, .016, [
    [.5 + corner, .5 + radius], [.5 - corner, .5 + radius], [.5 - radius, .5 + corner],
    [.5 - radius, .5 - corner], [.5 - corner, .5 - radius], [.5 + corner, .5 - radius],
    [.5 + radius, .5 - corner], [.5 + radius, .5 + corner], [.5 + corner, .5 + radius]
  ])
  ctx.restore()
}

const lighthouse: Paint = (slot, ctx, c) => {
  if (slot === 'tower-stripe' || slot === 'tower-door') {
    fill(ctx, c.accent, 0, .10, 1, .26)
    fill(ctx, c.accent, 0, .54, 1, .22)
    fill(ctx, c.frame, 0, .97, 1, .03)
    ctx.save()
    ctx.globalAlpha = .15
    for (let row = 1; row < 19; row++) fill(ctx, c.frame, 0, row / 19, 1, .003)
    ctx.restore()
    if (slot === 'tower-door') door(ctx, c, .25, .79, .46)
    windowBox(ctx, c, .33, .41, .34, .10)
  } else if (slot === 'lantern-window') {
    fill(ctx, c.frame)
    const illumination = ctx.createLinearGradient(0, .08, 0, .91)
    illumination.addColorStop(0, c.frame)
    illumination.addColorStop(.48, c.window)
    illumination.addColorStop(1, c.accent)
    ctx.fillStyle = illumination
    ctx.fillRect(.085, .09, .83, .82)
    dot(ctx, c.window, .50, .52, .25)
    dot(ctx, c.secondary, .50, .52, .15)
    ctx.save()
    ctx.globalAlpha = .49
    for (const y of [.32, .39, .61, .68]) fill(ctx, c.accent, .22, y, .56, .016)
    ctx.restore()
    fill(ctx, c.frame, .488, .09, .024, .82)
    fill(ctx, c.secondary, .490, .11, .009, .78)
    fill(ctx, c.frame, .085, .76, .83, .052)
    ctx.save()
    ctx.globalAlpha = .35
    polygon(ctx, c.secondary, [[.13, .15], [.45, .15], [.88, .70], [.74, .70]])
    ctx.restore()
  } else if (slot === 'gallery-edge') {
    fill(ctx, c.frame)
    fill(ctx, c.accent, 0, .19, 1, .39)
    fill(ctx, c.secondary, 0, .11, 1, .065)
  } else if (slot === 'gallery-corbel') {
    fill(ctx, c.secondary)
    fill(ctx, c.accent, 0, 0, 1, .12)
    fill(ctx, c.frame, 0, .83, 1, .17)
    for (const x of [.18, .50, .82]) polygon(ctx, c.accent, [[x - .04, .12], [x + .04, .12], [x + .02, .65], [x - .02, .65]])
  } else if (slot === 'lantern-rail') {
    fill(ctx, c.frame)
    ctx.save()
    ctx.globalAlpha = .5
    fill(ctx, c.roof, 0, .22, 1, .58)
    ctx.restore()
    for (const x of [0, .24, .48, .72, .96]) fill(ctx, c.secondary, x, .14, .045, .73)
    fill(ctx, c.accent, 0, .09, 1, .10)
    fill(ctx, c.secondary, 0, .11, 1, .025)
    fill(ctx, c.accent, 0, .79, 1, .13)
  } else if (slot === 'gallery-deck' || slot === 'lantern-rail-mount') {
    fill(ctx, c.frame)
    if (slot === 'gallery-deck') octagonGuide(ctx, c, 13.5 / 42)
  } else if (slot === 'lantern-roof-under') {
    fill(ctx, c.frame)
    octagonGuide(ctx, c, 13.5 / 38)
  } else if (slot === 'lantern-roof' || slot === 'lantern-roof-rim') {
    fill(ctx, c.roof)
    fill(ctx, c.accent, .12, 0, .064, 1)
    fill(ctx, c.frame, .18, 0, .019, 1)
    if (slot === 'lantern-roof-rim') fill(ctx, c.accent, 0, .46, 1, .39)
  } else if (slot === 'lantern-foot' || slot === 'lighthouse-roof-foot') {
    fill(ctx, c.frame)
    octagonGuide(ctx, c, slot === 'lantern-foot' ? 14 / 34 : 17 / 38)
  } else if (slot === 'roof') {
    fill(ctx, c.roof)
    stroke(ctx, c.accent, .017, [[.07, 0], [.07, 1]])
  } else if (slot === 'stone') {
    fill(ctx, c.secondary)
    brickwork(ctx, c, 3)
  } else {
    fill(ctx, c.frame)
  }
}

const observatory: Paint = (slot, ctx, c) => {
  if (slot === 'dome-panel' || slot === 'dome-shutter') {
    fill(ctx, c.roof)
    ctx.save()
    ctx.globalAlpha = .28
    fill(ctx, c.window, .69, 0, .26, 1)
    fill(ctx, c.secondary, .10, 0, .21, 1)
    ctx.restore()
    fill(ctx, c.window, 0, 0, .036, 1)
    fill(ctx, c.accent, .036, 0, .03, 1)
    fill(ctx, c.accent, .955, 0, .045, 1)
    for (const x of [.09, .91]) for (const y of [.22, .70]) dot(ctx, c.window, x, y, .017)
    if (slot === 'dome-shutter') {
      fill(ctx, c.frame, .21, 0, .58, 1)
      fill(ctx, c.window, .27, 0, .46, 1)
      fill(ctx, c.accent, .485, 0, .03, 1)
    }
  } else if (slot === 'dome-crown') {
    fill(ctx, c.roof)
    dot(ctx, c.frame, .5, .5, .19)
    dot(ctx, c.accent, .5, .5, .14)
    dot(ctx, c.secondary, .50, .49, .060)
  } else if (slot === 'shutter-slit') {
    fill(ctx, c.window)
    fill(ctx, c.frame, .13, 0, .18, 1)
    fill(ctx, c.frame, .73, 0, .14, 1)
    ctx.save()
    ctx.globalAlpha = .27
    polygon(ctx, c.roof, [[.39, 0], [.56, 0], [.67, .92], [.47, .86]])
    ctx.restore()
  } else if (slot === 'shutter-edge' || slot === 'shutter-rail' || slot === 'shutter-dark') {
    fill(ctx, slot === 'shutter-dark' ? c.frame : c.accent)
    fill(ctx, slot === 'shutter-dark' ? c.window : c.roof, .15, 0, .65, 1)
    if (slot === 'shutter-rail') for (const y of [.18, .51, .84]) dot(ctx, c.secondary, .47, y, .036)
  } else if (slot === 'observatory-cornice') {
    fill(ctx, c.secondary)
    fill(ctx, c.primary, 0, .27, 1, .66)
    brickwork(ctx, c, 3)
  } else if (slot === 'observatory-door' || slot === 'observatory-wall') {
    brickwork(ctx, c, 8)
    fill(ctx, c.secondary, 0, .032, 1, .054)
    fill(ctx, c.secondary, 0, .91, 1, .058)
    if (slot === 'observatory-door') {
      ctx.fillStyle = c.frame
      ctx.beginPath()
      ctx.moveTo(.25, .93)
      ctx.lineTo(.25, .48)
      ctx.bezierCurveTo(.25, .25, .75, .25, .75, .48)
      ctx.lineTo(.75, .93)
      ctx.closePath()
      ctx.fill()
      fill(ctx, c.accent, .32, .49, .36, .44)
      fill(ctx, c.window, .48, .49, .023, .44)
      dot(ctx, c.secondary, .58, .69, .024)
    } else {
      windowBox(ctx, c, .28, .32, .44, .25)
    }
  } else {
    fill(ctx, c.frame)
  }
}

export const BUILDING_ARTWORK: Record<string, { colors: Palette; paint: Paint }> = {
  ...CITY_TRANSIT_ARTWORK,
  ...AIRPORT_TOWER_ARTWORK,
  ...ARENA_ARTWORK,
  ...CITY_STRUCTURES_ARTWORK,
  ...COFFEE_KIOSK_ARTWORK,
  'gable-cottage-consist': {
    colors: { primary: '#ead9b7', secondary: '#f9ebd3', accent: '#426b5d', roof: '#a85c49', window: '#7c9d9c', frame: '#55443b' },
    paint: cottage
  },
  'gambrel-barn-consist': {
    colors: { primary: '#a14b45', secondary: '#ecd6af', accent: '#763a35', roof: '#63766e', window: '#485d61', frame: '#463a36' },
    paint: barn
  },
  'a-frame-cabin-consist': {
    colors: { primary: '#c89972', secondary: '#f3dcc0', accent: '#895b46', roof: '#506881', window: '#7895a4', frame: '#344459' },
    paint: cabin
  },
  'harbor-lighthouse-consist': {
    colors: { primary: '#f1e8da', secondary: '#f2d9ab', accent: '#b64a41', roof: '#883d3b', window: '#edb969', frame: '#344854' },
    paint: lighthouse
  },
  'hilltop-observatory-consist': {
    colors: { primary: '#e2d7cb', secondary: '#f7eee3', accent: '#ab6856', roof: '#cf9078', window: '#6b627b', frame: '#514658' },
    paint: observatory
  }
}
