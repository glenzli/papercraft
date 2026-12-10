import type { TextureTheme } from './types'

type Palette = TextureTheme['colors']
type Point = [number, number]

function rect(ctx: CanvasRenderingContext2D, color: string, x = 0, y = 0, width = 1, height = 1) {
  ctx.fillStyle = color
  ctx.fillRect(x, y, width, height)
}

function line(ctx: CanvasRenderingContext2D, color: string, width: number, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.stroke()
}

function disc(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, radius: number) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, 2 * Math.PI)
  ctx.fillStyle = color
  ctx.fill()
}

function lettering(ctx: CanvasRenderingContext2D, phrase: string, color: string, size: number, x: number, y: number, bold = true) {
  ctx.font = `${bold ? 700 : 500} ${size}px Arial, sans-serif`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.fillText(phrase, x, y)
}

function cup(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, scale: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(scale, scale)
  line(ctx, color, .045, [[0, .36], [.66, .36], [.53, .76], [.13, .76], [0, .36]])
  line(ctx, color, .041, [[.63, .43], [.81, .43], [.77, .62], [.57, .65]])
  line(ctx, color, .043, [[-.09, .84], [.74, .84]])
  line(ctx, color, .049, [[.20, .23], [.15, .13], [.24, 0]])
  line(ctx, color, .049, [[.42, .23], [.39, .11], [.48, 0]])
  ctx.restore()
}

function metalWalls(ctx: CanvasRenderingContext2D, colors: Palette) {
  rect(ctx, colors.primary)
  ctx.save()
  ctx.globalAlpha = .18
  for (let i = 0; i < 9; i++) {
    const x = i / 9
    rect(ctx, i % 2 ? colors.frame : colors.secondary, x + .006, 0, .105, .94)
    line(ctx, colors.frame, .008, [[x, 0], [x, .94]])
  }
  ctx.restore()
  rect(ctx, colors.frame, 0, .935, 1, .065)
  rect(ctx, colors.window, 0, .927, 1, .009)
}

function chalkboard(ctx: CanvasRenderingContext2D, colors: Palette, x: number, y: number, width: number, height: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(width, height)
  rect(ctx, colors.window)
  rect(ctx, colors.frame, .04, .035, .92, .93)
  lettering(ctx, 'TODAY', colors.secondary, .17, .14, .17)
  rect(ctx, colors.accent, .14, .26, .72, .023)
  for (const [index, label] of ['ESPRESSO', 'FILTER', 'COCOA'].entries()) {
    lettering(ctx, label, colors.secondary, .118, .14, .39 + index * .19, false)
    rect(ctx, colors.window, .76, .385 + index * .19, .10, .014)
  }
  ctx.restore()
}

function timber(ctx: CanvasRenderingContext2D, colors: Palette) {
  rect(ctx, colors.window)
  ctx.save()
  for (let row = 0; row < 6; row++) {
    const y = row / 6
    ctx.globalAlpha = row % 2 ? .12 : .20
    rect(ctx, row % 2 ? colors.frame : colors.secondary, 0, y, 1, 1 / 6)
    ctx.globalAlpha = .35
    line(ctx, colors.frame, .007, [[0, y], [1, y]])
    ctx.globalAlpha = .20
    line(ctx, colors.secondary, .018, [[.035, y + .073], [.31, y + .076], [.68, y + .059], [.96, y + .071]])
  }
  ctx.restore()
}

function stripedCanvas(ctx: CanvasRenderingContext2D, colors: Palette, valance: boolean) {
  rect(ctx, colors.secondary)
  for (let i = 0; i < 9; i++) {
    if (i % 2 === 0) rect(ctx, colors.accent, i / 9, 0, 1 / 9, 1)
    ctx.save()
    ctx.globalAlpha = .2
    rect(ctx, colors.frame, i / 9 + .016, 0, .005, 1)
    ctx.restore()
  }
  const seamY = valance ? .87 : .95
  rect(ctx, colors.accent, 0, seamY, 1, 1 - seamY)
  line(ctx, colors.secondary, .008, [[0, seamY + .01], [1, seamY + .01]])
}

function paintLegacy(slot: string, ctx: CanvasRenderingContext2D, colors: Palette) {
  if (slot === 'k-awning' || slot === 'k-awning-edge') {
    stripedCanvas(ctx, colors, slot === 'k-awning-edge')
  } else if (slot === 'k-sign') {
    rect(ctx, colors.frame)
    rect(ctx, colors.accent, .038, .082, .924, .836)
    cup(ctx, colors.secondary, .08, .225, .55)
    lettering(ctx, 'COFFEE', colors.secondary, .155, .30, .39)
    lettering(ctx, 'TAKE AWAY', colors.secondary, .068, .307, .65, false)
  } else if (slot === 'k-roof' || slot === 'k-roof-trim') {
    rect(ctx, colors.roof)
    if (slot === 'k-roof') {
      ctx.save()
      ctx.globalAlpha = .34
      for (let i = 1; i < 9; i++) line(ctx, colors.frame, .008, [[i / 9, 0], [i / 9, 1]])
      ctx.restore()
    } else {
      rect(ctx, colors.secondary, 0, .12, 1, .06)
      rect(ctx, colors.accent, 0, .79, 1, .13)
    }
  } else if (slot === 'k-sign-edge' || slot === 'k-base' || slot === 'k-ceiling') {
    rect(ctx, slot === 'k-ceiling' ? colors.secondary : colors.frame)
  } else if (slot === 'k-counter' || slot === 'k-counter-edge') {
    timber(ctx, colors)
    if (slot === 'k-counter-edge') rect(ctx, colors.frame, 0, .88, 1, .12)
  } else if (slot === 'k-machine-front') {
    rect(ctx, colors.frame)
    rect(ctx, colors.secondary, .08, .10, .84, .26)
    rect(ctx, colors.accent, .09, .65, .82, .13)
    rect(ctx, colors.roof, .08, .82, .84, .12)
    for (const x of [.30, .68]) {
      disc(ctx, colors.frame, x, .23, .053)
      disc(ctx, colors.accent, x, .22, .019)
      rect(ctx, colors.window, x - .06, .42, .12, .075)
      rect(ctx, colors.secondary, x - .033, .49, .066, .14)
    }
  } else if (slot === 'k-machine-casing') {
    rect(ctx, colors.frame)
    rect(ctx, colors.accent, .08, .10, .84, .63)
    for (const x of [.18, .26, .34, .42]) rect(ctx, colors.frame, x, .25, .035, .25)
  } else if (slot === 'k-interior' || slot === 'k-interior-menu' || slot === 'k-reveal') {
    rect(ctx, colors.secondary)
    if (slot !== 'k-reveal') {
      rect(ctx, colors.window, 0, .74, 1, .26)
      ctx.save()
      ctx.globalAlpha = .21
      for (let row = 1; row < 8; row++) line(ctx, colors.window, .008, [[0, row / 10], [1, row / 10]])
      for (let col = 1; col < 9; col++) line(ctx, colors.window, .006, [[col / 9, 0], [col / 9, .74]])
      ctx.restore()
      if (slot === 'k-interior-menu') chalkboard(ctx, colors, .29, .13, .48, .55)
    }
  } else if (slot === 'k-floor') {
    rect(ctx, colors.secondary)
    ctx.save()
    ctx.globalAlpha = .45
    for (let row = 0; row < 10; row++) {
      for (let col = row % 2; col < 10; col += 2) rect(ctx, colors.window, col / 10, row / 10, .099, .099)
    }
    ctx.restore()
  } else {
    metalWalls(ctx, colors)
    if (slot === 'k-service') {
      rect(ctx, colors.accent, .11, .698, .78, .021)
      rect(ctx, colors.secondary, .11, .730, .78, .011)
      cup(ctx, colors.secondary, .438, .758, .145)
      for (const x of [.16, .84]) disc(ctx, colors.window, x, .835, .012)
    } else if (slot === 'k-side-menu') {
      chalkboard(ctx, colors, .22, .19, .56, .51)
    } else if (slot === 'k-street') {
      rect(ctx, colors.window, .11, .20, .78, .39)
      const reflection = ctx.createLinearGradient(0, .22, 0, .57)
      reflection.addColorStop(0, colors.frame)
      reflection.addColorStop(1, colors.primary)
      ctx.fillStyle = reflection
      ctx.fillRect(.135, .227, .73, .334)
      rect(ctx, colors.window, .484, .20, .025, .39)
      rect(ctx, colors.secondary, .09, .591, .82, .023)
      ctx.save()
      ctx.globalAlpha = .37
      line(ctx, colors.secondary, .046, [[.25, .28], [.38, .50]])
      line(ctx, colors.secondary, .046, [[.59, .28], [.72, .50]])
      ctx.restore()
    } else if (slot === 'k-back') {
      rect(ctx, colors.frame, .28, .20, .43, .734)
      rect(ctx, colors.primary, .305, .224, .375, .69)
      rect(ctx, colors.secondary, .335, .312, .317, .030)
      rect(ctx, colors.window, .609, .568, .036, .096)
      for (const y of [.24, .81]) rect(ctx, colors.frame, .29, y, .048, .037)
    } else if (slot === 'k-side') {
      for (const y of [.31, .40, .50]) rect(ctx, colors.frame, .16, y, .68, .043)
    }
  }
}

function plaster(ctx: CanvasRenderingContext2D, colors: Palette) {
  rect(ctx, colors.primary)
  ctx.save()
  ctx.globalAlpha = .13
  for (let i = 0; i < 48; i++) {
    const x = ((i * 37 + 23) % 97) / 97
    const y = ((i * 53 + 11) % 101) / 101
    rect(ctx, i % 3 === 0 ? colors.secondary : colors.accent, x, y, .010, .003)
  }
  ctx.restore()
  rect(ctx, colors.roof, 0, .952, 1, .048)
}

function windowGlass(ctx: CanvasRenderingContext2D, colors: Palette) {
  const reflection = ctx.createLinearGradient(.18, .15, .78, .88)
  reflection.addColorStop(0, colors.frame)
  reflection.addColorStop(.60, colors.roof)
  reflection.addColorStop(1, colors.frame)
  ctx.fillStyle = reflection
  ctx.fillRect(.175, .142, .661, .673)
  ctx.save()
  ctx.globalAlpha = .19
  for (const x of [.19, .50]) line(ctx, colors.secondary, .030, [[x, .23], [x + .22, .73]])
  ctx.restore()
}

function paint(slot: string, ctx: CanvasRenderingContext2D, colors: Palette) {
  if (!slot.startsWith('shop-')) {
    paintLegacy(slot, ctx, colors)
  } else if (slot === 'shop-roof') {
    rect(ctx, colors.roof)
    ctx.save()
    ctx.globalAlpha = .19
    for (const y of [.32, .65]) line(ctx, colors.frame, .006, [[0, y], [1, y]])
    ctx.restore()
  } else if (slot === 'shop-fascia') {
    rect(ctx, colors.secondary)
    rect(ctx, colors.roof, 0, 0, 1, .13)
    rect(ctx, colors.frame, 0, .86, 1, .14)
  } else if (slot === 'shop-soffit' || slot === 'shop-ceiling') {
    rect(ctx, colors.secondary)
    ctx.save()
    ctx.globalAlpha = .18
    for (let i = 1; i < 8; i++) line(ctx, colors.accent, .012, [[i / 8, 0], [i / 8, 1]])
    ctx.restore()
  } else if (slot === 'shop-reveal') {
    rect(ctx, colors.frame)
    ctx.save()
    ctx.globalAlpha = .57
    rect(ctx, colors.roof, 0, .10, 1, .055)
    rect(ctx, colors.roof, 0, .89, 1, .044)
    ctx.restore()
  } else if (slot === 'shop-counter' || slot === 'shop-counter-edge') {
    timber(ctx, colors)
    if (slot === 'shop-counter-edge') {
      rect(ctx, colors.window)
      ctx.save()
      ctx.globalAlpha = .24
      for (const y of [.28, .43, .69]) line(ctx, colors.accent, .024, [[0, y], [.36, y - .045], [.72, y + .03], [1, y]])
      ctx.restore()
    }
  } else if (slot === 'shop-machine-front') {
    rect(ctx, colors.frame)
    rect(ctx, colors.secondary, .045, .078, .91, .30)
    rect(ctx, colors.roof, .086, .72, .828, .15)
    for (const x of [.28, .66]) {
      disc(ctx, colors.roof, x, .23, .045)
      disc(ctx, colors.accent, x, .23, .017)
      rect(ctx, colors.secondary, x - .092, .47, .183, .043)
      rect(ctx, colors.accent, x - .028, .503, .055, .126)
    }
  } else if (slot === 'shop-machine-casing') {
    rect(ctx, colors.roof)
    rect(ctx, colors.secondary, .055, .07, .89, .79)
    for (const x of [.16, .22, .28, .34, .40]) rect(ctx, colors.frame, x, .29, .021, .24)
  } else if (slot === 'shop-floor' || slot === 'shop-interior') {
    rect(ctx, colors.secondary)
    ctx.save()
    if (slot === 'shop-interior') {
      ctx.globalAlpha = .17
      for (let row = 1; row < 8; row++) {
        const y = row / 11
        line(ctx, colors.accent, .006, [[0, y], [1, y]])
        for (let col = 1; col < 10; col++) {
          const x = (col - (row % 2) * .5) / 10
          line(ctx, colors.accent, .005, [[x, y - 1 / 11], [x, y]])
        }
      }
      ctx.globalAlpha = .76
      rect(ctx, colors.window, 0, .735, 1, .265)
    } else {
      ctx.globalAlpha = .22
      for (let i = 1; i < 10; i++) {
        line(ctx, colors.accent, .008, [[i / 10, 0], [i / 10, 1]])
        line(ctx, colors.accent, .008, [[0, i / 10], [1, i / 10]])
      }
    }
    ctx.restore()
  } else {
    plaster(ctx, colors)
    if (slot === 'shop-service') {
      rect(ctx, colors.frame, .12, .102, .76, .636)
      rect(ctx, colors.window, .134, .742, .732, .187)
      ctx.save()
      for (let i = 0; i < 19; i++) {
        const x = .144 + i / 27
        ctx.globalAlpha = .29
        line(ctx, colors.accent, .010, [[x, .747], [x, .927]])
        ctx.globalAlpha = .43
        line(ctx, colors.secondary, .004, [[x + .008, .751], [x + .008, .924]])
      }
      ctx.restore()
    } else if (slot === 'shop-street') {
      rect(ctx, colors.frame, .154, .119, .705, .722)
      windowGlass(ctx, colors)
      rect(ctx, colors.frame, .482, .131, .025, .694)
      rect(ctx, colors.roof, .146, .838, .722, .017)
    } else if (slot === 'shop-menu-wall') {
      rect(ctx, colors.roof, .218, .241, .584, .285)
      rect(ctx, colors.secondary, .234, .250, .552, .264)
      lettering(ctx, 'COFFEE', colors.frame, .094, .276, .327)
      rect(ctx, colors.accent, .279, .388, .455, .007)
      for (const [i, span] of [.20, .25].entries()) rect(ctx, colors.accent, .282, .427 + .038 * i, span, .008)
    } else if (slot === 'shop-back') {
      rect(ctx, colors.roof, .28, .175, .43, .774)
      rect(ctx, colors.primary, .300, .196, .391, .735)
      rect(ctx, colors.accent, .618, .557, .043, .037)
    } else if (slot === 'shop-side') {
      ctx.save()
      ctx.globalAlpha = .50
      for (const y of [.624, .658, .692]) rect(ctx, colors.roof, .58, y, .23, .012)
      ctx.restore()
    }
  }
}

export const COFFEE_KIOSK_ARTWORK: Record<string, { colors: Palette; paint: typeof paint }> = {
  'corner-coffee-kiosk-consist': {
    colors: { primary: '#ded8c9', secondary: '#f1e9d9', accent: '#866e58', roof: '#697069', window: '#bc9366', frame: '#353b38' },
    paint,
  },
}
