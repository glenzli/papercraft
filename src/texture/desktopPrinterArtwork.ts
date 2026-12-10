import { PRINTER_LAYOUT } from '../core/schema/models/objects/desktopPrinter'
import { ellipse, line, mountingBox, rect, type Colors, type Painter } from './objectPaint'

type Canvas = CanvasRenderingContext2D

const { baseWidth, baseDepth, plateWidth, plateRear, plateFront, sampleX, sampleZ } = PRINTER_LAYOUT
const steel = '#a4adb0'
const filamentEdge = '#b65d2e'

function text(ctx: Canvas, value: string, color: string, x: number, y: number, size: number, aspect: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1 / aspect, 1)
  ctx.fillStyle = color
  ctx.font = `600 ${size}px system-ui, sans-serif`
  ctx.textBaseline = 'middle'
  ctx.fillText(value, 0, 0)
  ctx.restore()
}

function ring(ctx: Canvas, color: string, x: number, y: number, rx: number, ry: number, weight: number) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI)
  ctx.strokeStyle = color
  ctx.lineWidth = weight
  ctx.stroke()
}

function deck(ctx: Canvas, c: Colors) {
  rect(ctx, c.primary)
  const pad = (x0: number, x1: number, z0: number, z1: number) =>
    mountingBox(ctx, c.frame, .5 + x0 / baseWidth, .5 + z0 / baseDepth, (x1 - x0) / baseWidth, (z1 - z0) / baseDepth)
  pad(-46, -34, -14, -1)
  pad(34, 46, -14, -1)
  pad(-12, 12, -25, 26)
  rect(ctx, c.secondary, .13, .76, .74, .016)
  for (const x of [.2, .8]) ellipse(ctx, c.roof, x, .83, .012, .016)
}

function gridPlate(ctx: Canvas, c: Colors) {
  rect(ctx, c.roof)
  rect(ctx, c.primary, .07, .065, .86, .751)
  for (let cell = 0; cell <= 10; cell++) {
    const x = .105 + cell * .079
    const y = .102 + cell * .068
    const color = cell % 5 === 0 ? c.frame : c.secondary
    rect(ctx, color, x, .102, .0025, .68)
    rect(ctx, color, .105, y, .79, .0025)
  }
  const x = .5 + sampleX / plateWidth
  const y = (sampleZ - plateRear) / (plateFront - plateRear)
  ring(ctx, c.accent, x, y, 7.3 / plateWidth, 7.3 / (plateFront - plateRear), .009)
  rect(ctx, c.accent, .399, .929, .202, .032)
  for (const x of [.124, .86]) rect(ctx, c.frame, x, .81, .016, .026)
}

function fanHead(ctx: Canvas, c: Colors) {
  rect(ctx, c.primary)
  rect(ctx, c.secondary, .095, .17, .81, .58)
  rect(ctx, c.roof, .127, .197, .752, .513)
  ellipse(ctx, c.window, .5, .447, .201, .255)
  ring(ctx, steel, .5, .447, .187, .235, .009)
  ctx.save()
  ctx.translate(.5, .447)
  ctx.scale(.158, .196)
  for (let i = 0; i < 7; i++) {
    ctx.beginPath()
    ctx.moveTo(.07, .06)
    ctx.bezierCurveTo(.04, -.61, .46, -.94, .84, -.48)
    ctx.quadraticCurveTo(.42, -.48, .22, .06)
    ctx.closePath()
    ctx.fillStyle = c.secondary
    ctx.fill()
    ctx.rotate(2 * Math.PI / 7)
  }
  ctx.restore()
  ellipse(ctx, c.frame, .5, .447, .043, .054)
  for (const x of [.198, .797]) {
    for (const y of [.242, .65]) ellipse(ctx, c.frame, x, y, .023, .03)
  }
  rect(ctx, c.accent, .239, .779, .522, .047)
  rect(ctx, c.roof, .332, .866, .336, .04)
}

function spoolFace(ctx: Canvas, c: Colors) {
  rect(ctx, c.roof)
  ellipse(ctx, c.primary, .5, .5, .459)
  ring(ctx, c.secondary, .5, .5, .446, .446, .014)
  for (let i = 0; i < 5; i++) {
    ctx.save()
    ctx.translate(.5, .5)
    ctx.rotate(i * 2 * Math.PI / 5)
    ellipse(ctx, c.window, .253, 0, .092, .071)
    ellipse(ctx, c.accent, .258, .016, .071, .038)
    ctx.restore()
  }
  ellipse(ctx, c.secondary, .5, .5, .118)
  ellipse(ctx, c.window, .5, .5, .085)
  ring(ctx, c.frame, .5, .5, .095, .095, .012)
  ring(ctx, c.window, .5, .5, .396, .396, .008)
}

function console(ctx: Canvas, c: Colors) {
  rect(ctx, c.roof)
  rect(ctx, c.frame, .085, .153, .665, .704)
  rect(ctx, c.window, .103, .186, .631, .638)
  text(ctx, '205°', c.frame, .169, .36, .21, 2.1)
  text(ctx, '60°', c.frame, .467, .36, .21, 2.1)
  rect(ctx, c.secondary, .169, .62, .496, .076)
  rect(ctx, c.accent, .169, .62, .307, .076)
  ellipse(ctx, c.secondary, .86, .512, .087, .179)
  ellipse(ctx, c.primary, .86, .512, .066, .138)
  rect(ctx, c.frame, .872, .469, .025, .026)
}

const paint: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'printer-chassis-top':
      deck(ctx, c)
      return
    case 'printer-chassis-front':
      rect(ctx, c.primary)
      rect(ctx, c.roof, 0, .73, 1, .27)
      rect(ctx, c.accent, .057, .322, .058, .126)
      text(ctx, 'FDM / DESKTOP', c.frame, .144, .392, .237, 8)
      return
    case 'printer-vent-side':
    case 'printer-vent-rear':
      rect(ctx, c.primary)
      rect(ctx, c.roof, 0, .79, 1, .21)
      for (let i = 0; i < 16; i++) rect(ctx, c.window, .234 + i * .031, .362, .013, .331)
      return
    case 'printer-post-left':
    case 'printer-post-right':
      rect(ctx, c.primary)
      rect(ctx, c.roof, .115, .075, .185, .84)
      rect(ctx, c.accent, .335, .113, .22, .72)
      rect(ctx, c.frame, .43, .865, .087, .016)
      for (const y of [.15, .809]) rect(ctx, c.window, .44, y, .07, .015)
      return
    case 'printer-bridge-face':
      rect(ctx, c.roof)
      rect(ctx, c.secondary, .12, .25, .76, .07)
      rect(ctx, c.accent, .12, .25, .251, .07)
      return
    case 'printer-linear-rail':
      rect(ctx, c.secondary)
      rect(ctx, c.window, 0, .263, 1, .36)
      rect(ctx, steel, 0, .256, 1, .062)
      rect(ctx, c.roof, 0, .732, 1, .12)
      for (const x of [.072, .927]) ellipse(ctx, c.frame, x, .764, .009, .083)
      return
    case 'printer-printhead-front':
      fanHead(ctx, c)
      return
    case 'printer-screen':
      console(ctx, c)
      return
    case 'printer-build-surface':
      gridPlate(ctx, c)
      return
    case 'printer-bed-lip':
    case 'printer-bed-rim':
      rect(ctx, c.roof)
      rect(ctx, c.secondary, 0, .164, 1, .117)
      return
    case 'printer-plate-edge':
      rect(ctx, c.primary)
      rect(ctx, c.accent, 0, .355, 1, .13)
      return
    case 'printer-cable-ribs':
      rect(ctx, c.roof)
      for (let i = 0; i < 13; i++) line(ctx, c.primary, .026, [[0, .065 + i * .073], [1, .039 + i * .073]])
      return
    case 'printer-nozzle-band':
      rect(ctx, '#b79659')
      rect(ctx, '#806342', 0, .683, 1, .272)
      rect(ctx, '#dbbb7c', 0, .189, 1, .095)
      return
    case 'printer-nozzle-tip':
      rect(ctx, '#927554')
      ellipse(ctx, c.window, .5, .5, .13)
      return
    case 'printer-metal':
      rect(ctx, steel)
      return
    case 'printer-spool-face':
      spoolFace(ctx, c)
      return
    case 'printer-filament':
    case 'printer-sample-layer':
      rect(ctx, c.accent)
      for (let i = 0; i < 14; i++) {
        const y = .036 + i * .069
        rect(ctx, filamentEdge, 0, y, 1, .012)
        rect(ctx, '#fbb169', 0, y + .021, 1, .005)
      }
      return
    case 'printer-sample-rim':
      rect(ctx, '#e58d51')
      return
    case 'printer-sample-interior':
      rect(ctx, '#9a542f')
      return
    default:
      rect(ctx, c.roof)
  }
}

export const DESKTOP_PRINTER_ARTWORK = {
  'desktop-3d-printer-consist': {
    colors: { primary: '#3b4953', secondary: '#687d87', accent: '#f49b58', roof: '#222c32', window: '#151d24', frame: '#bfcbc7' },
    paint,
  },
}
