import type { TextureTheme } from './types'

type Colors = TextureTheme['colors']
type Canvas = CanvasRenderingContext2D
type Artwork = { colors: Colors; paint: (slot: string, ctx: Canvas, colors: Colors) => void }

function fill(ctx: Canvas, color: string) {
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1, 1)
}

function oval(ctx: Canvas, color: string, x: number, y: number, rx: number, ry: number, angle = 0) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2)
  ctx.fill()
}

function polygon(ctx: Canvas, color: string, points: [number, number][], outline?: string) {
  const [[x, y], ...rest] = points
  ctx.beginPath()
  ctx.moveTo(x, y)
  rest.forEach(([a, b]) => ctx.lineTo(a, b))
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
  if (outline) {
    ctx.strokeStyle = outline
    ctx.lineWidth = .013
    ctx.stroke()
  }
}

function eye(ctx: Canvas, colors: Colors, x: number, y: number, size: number, tall = 1.22) {
  oval(ctx, colors.window, x, y, size, size * tall)
  oval(ctx, '#ffffff', x - size * .24, y - size * .39, size * .24, size * .25)
}

function mount(ctx: Canvas, colors: Colors, x: number, y: number, width: number, height: number) {
  ctx.save()
  ctx.strokeStyle = colors.frame
  ctx.lineWidth = .015
  ctx.setLineDash([.024, .02])
  ctx.strokeRect(x, y, width, height)
  ctx.restore()
}

function glueSurface(ctx: Canvas, colors: Colors) {
  fill(ctx, colors.secondary)
  mount(ctx, colors, .18, .18, .64, .64)
}

function paintPenguin(slot: string, ctx: Canvas, colors: Colors) {
  switch (slot) {
    case 'penguin-front':
      oval(ctx, colors.secondary, .50, .62, .31, .39)
      oval(ctx, colors.secondary, .50, .36, .24, .17)
      for (const x of [.317, .683]) eye(ctx, colors, x, .252, .027)
      mount(ctx, colors, .375, 18 / 67, .25, 7 / 67)
      break
    case 'penguin-back':
      fill(ctx, colors.roof)
      break
    case 'penguin-flipper':
      fill(ctx, colors.roof)
      oval(ctx, colors.secondary, .32, .61, .14, .31, .32)
      break
    case 'penguin-wing-mount':
      mount(ctx, colors, 1 / 6, 4 / 21, 2 / 3, 7 / 21)
      break
    case 'penguin-feet':
    case 'animal-beak':
      fill(ctx, colors.accent)
      break
    case 'animal-glue':
      glueSurface(ctx, colors)
      break
  }
}

function paintTurtle(slot: string, ctx: Canvas, colors: Colors) {
  switch (slot) {
    case 'turtle-shell-top': {
      fill(ctx, colors.frame)
      const scutes: [number, number, boolean][] = [
        [.5, .5, true], [.5, .27, false], [.5, .73, false],
        [.28, .38, false], [.72, .38, false], [.28, .62, false], [.72, .62, false],
        [.28, .15, true], [.72, .15, true], [.28, .85, true], [.72, .85, true]
      ]
      for (const [x, y, central] of scutes) {
        const points = Array.from({length: 6}, (_, i): [number, number] => {
          const a = Math.PI * i / 3
          return [x + .145 * Math.cos(a), y + .137 * Math.sin(a)]
        })
        polygon(ctx, central ? colors.roof : colors.primary, points, colors.accent)
      }
      break
    }
    case 'turtle-shell-rim':
      fill(ctx, colors.frame)
      ctx.fillStyle = colors.roof
      ctx.fillRect(0, .43, 1, .15)
      break
    case 'turtle-head':
      fill(ctx, colors.secondary)
      oval(ctx, colors.accent, .84, .59, .12, .13)
      eye(ctx, colors, .76, .36, .043)
      oval(ctx, colors.frame, .943, .61, .022, .014)
      break
    case 'turtle-skin':
    case 'turtle-foot':
      fill(ctx, colors.secondary)
      break
    case 'turtle-toes':
      fill(ctx, colors.secondary)
      for (const y of [.35, .5, .65]) oval(ctx, colors.accent, .89, y, .081, .055)
      break
    case 'turtle-underside':
      fill(ctx, colors.accent)
      for (const x of [4 / 48, 36 / 48]) {
        for (const y of [13 / 68, 48 / 68]) mount(ctx, colors, x, y, 8 / 48, 8 / 68)
      }
      mount(ctx, colors, 17 / 48, 2 / 68, 14 / 48, 6 / 68)
      mount(ctx, colors, 20 / 48, 60 / 68, 8 / 48, 6 / 68)
      break
    case 'animal-glue':
      glueSurface(ctx, colors)
      break
  }
}

function softFur(ctx: Canvas, color: string, x: number, y: number, rx: number, ry: number, opacity: number, angle = 0) {
  ctx.save()
  ctx.globalAlpha = opacity
  for (let layer = 0; layer < 8; layer++) {
    const scale = 1 - layer * .05
    oval(ctx, color, x, y, rx * scale, ry * scale, angle)
  }
  ctx.restore()
}

function furStroke(ctx: Canvas, color: string, opacity: number, x: number, y: number, dx: number, dy: number) {
  ctx.save()
  ctx.strokeStyle = color
  ctx.lineWidth = .009
  ctx.lineCap = 'round'
  ctx.globalAlpha = opacity
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.quadraticCurveTo(x + dx * .62, y + dy * .08, x + dx, y + dy)
  ctx.stroke()
  ctx.restore()
}

function paintRabbit(slot: string, ctx: Canvas, colors: Colors) {
  switch (slot) {
    case 'rabbit-chest':
      softFur(ctx, colors.secondary, .5, .66, .38, .43, .23)
      for (const x of [14.2 / 48, 28.4 / 48]) mount(ctx, colors, x, 36 / 55, 5.4 / 48, 14 / 55)
      break
    case 'rabbit-face':
      softFur(ctx, colors.secondary, .50, .71, .46, .35, .24)
      for (const sign of [-1, 1]) {
        const x = .5 + sign * .33
        softFur(ctx, colors.secondary, x, .38, .12, .10, .16)
        oval(ctx, colors.roof, x, .355, .068, .089, sign * .17)
        eye(ctx, colors, x, .365, .050, 1.37)
        furStroke(ctx, colors.frame, .35, x - .065, .24, .125, .012)
        for (const row of [0, 1, 2]) {
          furStroke(ctx, colors.frame, .55, .5 + sign * (.185 + row * .013), .64 + row * .053,
            sign * (.18 - row * .026), -.05 + row * .027)
        }
      }
      mount(ctx, colors, 13.7 / 36, 14.5 / 28, 8.6 / 36, 3.5 / 28)
      break
    case 'rabbit-ear-lining':
      softFur(ctx, colors.secondary, .5, .43, .39, .40, .19)
      polygon(ctx, colors.accent, [
        [.49, .09], [.61, .127], [.70, .25], [.72, .43], [.66, .62],
        [.56, .83], [.46, .87], [.36, .72], [.28, .47], [.30, .28], [.38, .15]
      ])
      softFur(ctx, colors.secondary, .5, .35, .20, .25, .12)
      furStroke(ctx, colors.frame, .42, .49, .77, -.09, -.22)
      furStroke(ctx, colors.frame, .31, .52, .68, .10, -.18)
      break
    case 'rabbit-nose':
      fill(ctx, colors.secondary)
      softFur(ctx, colors.accent, .5, .30, .30, .26, .15)
      polygon(ctx, colors.window, [[.31, .23], [.42, .18], [.58, .18], [.69, .23], [.60, .42], [.50, .49], [.40, .42]])
      oval(ctx, colors.accent, .44, .24, .050, .026, -.18)
      furStroke(ctx, colors.window, .82, .50, .43, 0, .20)
      furStroke(ctx, colors.window, .75, .50, .62, -.20, .04)
      furStroke(ctx, colors.window, .75, .50, .62, .20, .04)
      for (const sign of [-1, 1]) {
        for (const [x, y] of [[.22, .48], [.29, .43], [.30, .57]]) {
          oval(ctx, colors.frame, .5 + sign * x, y, .015, .020)
        }
      }
      break
    case 'rabbit-toes':
      softFur(ctx, colors.secondary, .5, .25, .48, .40, .24)
      for (const x of [.36, .5, .64]) furStroke(ctx, colors.frame, .62, x, .055, -.014, .20)
      break
    case 'rabbit-crown':
      for (const x of [3.6 / 24, 16 / 24]) mount(ctx, colors, x, 5.1 / 18, 4.4 / 24, 4.8 / 18)
      break
    case 'rabbit-neck-mount':
      mount(ctx, colors, 4.6 / 24, 4.8 / 26, 14.8 / 24, 14.4 / 26)
      break
    case 'rabbit-back-mount':
      mount(ctx, colors, 14 / 26.4, 2.5 / 18, 6.6 / 26.4, 6 / 18)
      break
    case 'rabbit-flank-mount':
      mount(ctx, colors, 5.3 / 28.6, 3 / 18, 18 / 28.6, 12 / 18)
      break
    case 'rabbit-haunch':
      softFur(ctx, colors.roof, .24, .22, .51, .39, .055, -.24)
      softFur(ctx, colors.secondary, .71, .73, .45, .31, .14, -.30)
      for (const y of [.59, .67, .75]) furStroke(ctx, colors.frame, .32, .68, y, .14, .035)
      break
    case 'rabbit-muzzle':
      fill(ctx, colors.secondary)
      break
    case 'rabbit-muzzle-shadow':
      fill(ctx, colors.secondary)
      ctx.save()
      ctx.globalAlpha = .20
      fill(ctx, colors.roof)
      ctx.restore()
      break
    case 'rabbit-floor':
      fill(ctx, colors.roof)
      break
    case 'animal-glue':
      glueSurface(ctx, colors)
      break
  }
}

function feathers(ctx: Canvas, colors: Colors, y: number) {
  for (let row = 0; row < 3; row++) {
    for (const x of [.25, .38, .51, .64, .77]) {
      const center = x + (row === 1 ? .035 : 0)
      const top = y + row * .105
      polygon(ctx, colors.frame, [
        [center - .032, top], [center, top + .032], [center + .032, top],
        [center + .037, top + .028], [center, top + .065], [center - .037, top + .028]
      ])
    }
  }
}

function paintOwl(slot: string, ctx: Canvas, colors: Colors) {
  switch (slot) {
    case 'owl-front':
      oval(ctx, colors.roof, .5, .70, .335, .30)
      for (const x of [.32, .68]) {
        oval(ctx, colors.secondary, x, .30, .18, .183)
        oval(ctx, colors.accent, x, .30, .10, .108)
        eye(ctx, colors, x, .30, .062, 1.04)
      }
      feathers(ctx, colors, .535)
      mount(ctx, colors, 24.5 / 58, 25 / 76, 9 / 58, 7 / 76)
      break
    case 'owl-back':
      oval(ctx, colors.roof, .5, .60, .35, .38)
      feathers(ctx, colors, .38)
      break
    case 'owl-bottom':
    case 'owl-wing':
      fill(ctx, colors.roof)
      break
    case 'animal-beak':
      fill(ctx, colors.accent)
      break
    case 'animal-glue':
      glueSurface(ctx, colors)
      break
  }
}

function paintFox(slot: string, ctx: Canvas, colors: Colors) {
  switch (slot) {
    case 'fox-profile':
      polygon(ctx, colors.secondary, [[0, .71], [.22, .62], [.49, .53], [.73, .39], [1, .37], [1, 1], [0, 1]])
      eye(ctx, colors, .39, .36, .042, .8)
      oval(ctx, colors.frame, .86, .64, .024, .023)
      break
    case 'fox-ear':
      polygon(ctx, colors.frame, [[.22, .87], [.54, .87], [.79, .23], [.48, .41]])
      break
    case 'fox-underfur':
    case 'fox-tail-tip':
      fill(ctx, colors.secondary)
      break
    case 'fox-nose':
    case 'fox-leg':
      fill(ctx, colors.window)
      break
    case 'fox-belly':
      fill(ctx, colors.secondary)
      for (const x of [5 / 30, 18 / 30]) {
        for (const y of [14 / 71, 48 / 71]) mount(ctx, colors, x, y, 7 / 30, 8 / 71)
      }
      break
    case 'fox-crown':
      for (const x of [2 / 18, 11 / 18]) mount(ctx, colors, x, 4 / 12, 5 / 18, 6 / 12)
      break
    case 'fox-head-position':
      mount(ctx, colors, .15, .20, .70, .50)
      break
    case 'fox-tail-position':
      mount(ctx, colors, 5 / 18, 6 / 18, 8 / 18, 8 / 18)
      break
    case 'animal-glue':
      glueSurface(ctx, colors)
      break
  }
}

export const ANIMAL_ARTWORK: Record<string, Artwork> = {
  'little-penguin-consist': {
    colors: {primary: '#293745', secondary: '#f4eee1', accent: '#f3a34f', roof: '#3c5367', window: '#14212d', frame: '#647583'},
    paint: paintPenguin
  },
  'pond-turtle-consist': {
    colors: {primary: '#628753', secondary: '#95b477', accent: '#d8ca8d', roof: '#436e4a', window: '#1a322a', frame: '#37513d'},
    paint: paintTurtle
  },
  'meadow-rabbit-consist': {
    colors: {primary: '#c6a884', secondary: '#f7e7d0', accent: '#d98f91', roof: '#aa8869', window: '#392923', frame: '#816251'},
    paint: paintRabbit
  },
  'woodland-owl-consist': {
    colors: {primary: '#8a5b45', secondary: '#f7e3bc', accent: '#e4a344', roof: '#ba8e6e', window: '#2c2626', frame: '#624735'},
    paint: paintOwl
  },
  'red-fox-consist': {
    colors: {primary: '#c96a36', secondary: '#f4e6cf', accent: '#db8e65', roof: '#a94f2e', window: '#392c2b', frame: '#774533'},
    paint: paintFox
  }
}
