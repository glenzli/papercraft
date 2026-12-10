import { EXPANDED_TRANSPORT_ARTWORK } from './expandedTransportArtwork'
import { ellipse, line, mountingBox, rect, type Colors, type Painter } from './objectPaint'

type Canvas = CanvasRenderingContext2D
type Point = [number, number]

function polygon(ctx: Canvas, color: string, points: Point[]) {
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

function label(ctx: Canvas, value: string, color: string, x: number, y: number, size: number, maxWidth = .9) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(.01, .01)
  ctx.fillStyle = color
  ctx.font = `700 ${100 * size}px monospace`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(value, 0, 0, 100 * maxWidth)
  ctx.restore()
}

function solarCells(ctx: Canvas, c: Colors) {
  rect(ctx, c.secondary)
  rect(ctx, c.frame, .055, .04, .87, .92)
  rect(ctx, c.window, .073, .058, .834, .884)
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 6; row++) {
      const x = .095 + column * .202
      const y = .071 + row * .143
      rect(ctx, (row + column) % 2 === 0 ? '#31546c' : '#29455e', x, y, .189, .13)
      for (let finger = 1; finger <= 4; finger++) rect(ctx, '#a5bcc73c', x + finger * .035, y, .003, .13)
      rect(ctx, '#9bb2c56b', x + .002, y + .055, .184, .004)
      rect(ctx, '#aaecfc24', x, y, .189, .016)
    }
  }
  rect(ctx, c.secondary, .493, .055, .013, .886)
  rect(ctx, c.accent, .02, .22, .026, .56)
  rect(ctx, c.secondary, .032, .47, .031, .064)
}

function wheelHub(ctx: Canvas, c: Colors) {
  rect(ctx, '#20292d')
  ellipse(ctx, '#303c41', .5, .5, .475)
  ellipse(ctx, '#202b30', .5, .5, .422)
  ellipse(ctx, c.roof, .5, .5, .361)
  ellipse(ctx, c.primary, .5, .5, .330)
  ellipse(ctx, c.frame, .5, .5, .278)
  for (let spoke = 0; spoke < 10; spoke++) {
    const angle = spoke * Math.PI / 5
    const at = (r: number, offset: number): Point => [
      .5 + r * Math.cos(angle + offset), .5 + r * Math.sin(angle + offset)
    ]
    polygon(ctx, c.primary, [at(.108, -.14), at(.251, -.14), at(.28, .072), at(.115, .21)])
    line(ctx, c.secondary, .009, [at(.142, .14), at(.262, .026)])
  }
  ellipse(ctx, c.primary, .5, .5, .143)
  ellipse(ctx, c.accent, .5, .5, .096)
  ellipse(ctx, c.secondary, .5, .5, .040)
  ellipse(ctx, c.window, .5, .5, .025)
}

function tyre(ctx: Canvas) {
  rect(ctx, '#303a3e')
  for (let row = -1; row <= 2; row++) {
    const y = row * .36
    line(ctx, '#182227', .061, [[0, y + .1], [.19, y + .1], [.48, y + .29], [.52, y + .29], [.81, y + .10], [1, y + .1]])
    line(ctx, '#566165', .013, [[.105, y + .15], [.188, y + .15], [.48, y + .34], [.52, y + .34], [.814, y + .15], [.895, y + .15]])
  }
  rect(ctx, '#1c2529', .044, 0, .039, 1)
  rect(ctx, '#1c2529', .917, 0, .039, 1)
}

function roof(ctx: Canvas, c: Colors) {
  rect(ctx, c.primary)
  polygon(ctx, c.roof, [[0, 0], [.21, .04], [.11, .44], [.15, .66], [.21, 1], [0, 1]])
  polygon(ctx, c.roof, [[1, 0], [.79, .04], [.89, .44], [.85, .66], [.79, 1], [1, 1]])
  polygon(ctx, c.accent, [[.5, .055], [.63, .148], [.567, .148], [.567, .202], [.433, .202], [.433, .148], [.37, .148]])
  mountingBox(ctx, c.frame, 8 / 26, 29 / 93, 10 / 26, 10 / 93)
  rect(ctx, c.secondary, .22, .58, .55, .26)
  rect(ctx, c.primary, .235, .594, .52, .232)
  for (let rib = 0; rib < 5; rib++) {
    rect(ctx, c.frame, .28 + rib * .019, .62, .008, .123)
  }
  label(ctx, 'LUNAR', c.frame, .565, .685, .107, .34)
  label(ctx, 'SURVEY', c.accent, .565, .765, .072, .30)
  for (const x of [.255, .73]) for (const y of [.615, .805]) ellipse(ctx, c.frame, x, y, .010, .004)
}

function paintedSide(ctx: Canvas, c: Colors, isRight: boolean) {
  rect(ctx, c.primary)
  rect(ctx, c.secondary, 0, 0, 1, .19)
  rect(ctx, c.frame, 0, .78, 1, .22)
  rect(ctx, c.accent, 0, .79, 1, .055)
  mountingBox(ctx, c.frame, isRight ? 6 / 60 : 2 / 60, .02, 52 / 60, .56)
}

function lens(ctx: Canvas, c: Colors) {
  rect(ctx, '#17272f')
  ellipse(ctx, c.frame, .5, .5, .393)
  ellipse(ctx, '#a9bfc3', .5, .5, .339)
  ellipse(ctx, '#14232b', .5, .5, .316)
  ellipse(ctx, '#274a5d', .5, .5, .256)
  ellipse(ctx, '#2d6973', .50, .50, .168)
  ellipse(ctx, c.window, .5, .5, .124)
  ellipse(ctx, '#9cdcdb', .438, .394, .065, .036)
  ellipse(ctx, '#ecfbf4', .420, .382, .021, .012)
  ellipse(ctx, '#d29657', .64, .616, .031, .021)
}

const paint: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'survey_solar_panel':
      solarCells(ctx, c)
      break
    case 'survey_solar_flange':
      rect(ctx, c.secondary)
      break
    case 'survey_wheel_hub':
      wheelHub(ctx, c)
      break
    case 'survey_tread':
      tyre(ctx)
      break
    case 'survey_deck_roof':
      roof(ctx, c)
      break
    case 'survey_deck_right':
    case 'survey_deck_left':
      paintedSide(ctx, c, slot === 'survey_deck_right')
      break
    case 'survey_lens_glass':
      lens(ctx, c)
      break
    case 'survey_deck_shoulder':
      rect(ctx, c.primary)
      rect(ctx, c.roof, .04, .08, .92, .8)
      break
    case 'survey_deck_flank':
      rect(ctx, c.roof)
      polygon(ctx, c.accent, [[0, .61], [.70, .58], [1, .72], [1, .85], [.7, .72], [0, .76]])
      break
    case 'survey_deck_nose':
      rect(ctx, c.primary)
      polygon(ctx, c.frame, [[.07, .36], [.93, .36], [.81, .85], [.19, .85]])
      polygon(ctx, c.accent, [[.22, .41], [.78, .41], [.71, .73], [.29, .73]])
      rect(ctx, c.window, .39, .46, .22, .17)
      break
    case 'survey_deck_aft':
      rect(ctx, c.roof)
      for (let row = 0; row < 4; row++) rect(ctx, c.frame, .29, .27 + row * .11, .42, .027)
      for (const x of [.13, .83]) rect(ctx, c.accent, x, .54, .04, .12)
      break
    case 'survey_chassis_floor':
      rect(ctx, c.frame)
      for (const [row, z] of [['F', 38], ['M', 0], ['R', -38]] as const) {
        mountingBox(ctx, c.secondary, 3 / 28, (50 - z) / 108, 22 / 28, 8 / 108)
        label(ctx, row, c.primary, .5, (54 - z) / 108, .052)
      }
      break
    case 'survey_chassis_front':
      rect(ctx, c.frame)
      for (const x of [.10, .67]) {
        rect(ctx, c.window, x, .42, .22, .28)
        rect(ctx, c.primary, x + .027, .45, .166, .12)
      }
      break
    case 'survey_chassis_rear':
      rect(ctx, c.frame)
      for (const x of [.12, .75]) rect(ctx, '#ba593d', x, .42, .13, .24)
      break
    case 'survey_deck_bottom':
    case 'survey_chassis':
    case 'survey_expanded_axle':
      rect(ctx, c.frame)
      break
    case 'survey_mast':
      rect(ctx, c.secondary)
      rect(ctx, c.frame, .29, .04, .42, .92)
      rect(ctx, c.accent, .389, .40, .22, .22)
      rect(ctx, c.roof, .36, .084, .28, .064)
      break
    case 'survey_mast_joint':
      rect(ctx, c.roof)
      break
    case 'survey_camera_shroud':
      rect(ctx, c.primary)
      rect(ctx, c.roof, .08, .06, .84, .84)
      rect(ctx, c.accent, .095, .706, .81, .08)
      break
    case 'survey_camera_mounts':
      rect(ctx, c.primary)
      polygon(ctx, c.secondary, [[.09, .24], [.91, .24], [.97, .53], [.91, .83], [.09, .83], [.03, .53]])
      for (const x of [.2585, .7415]) ellipse(ctx, c.frame, x, .523, .162, .343)
      break
    case 'survey_lens_case':
      rect(ctx, c.window)
      rect(ctx, c.frame, 0, .22, 1, .15)
      rect(ctx, c.secondary, 0, .21, 1, .028)
      break
    default: {
      if (slot.startsWith('survey_wheel_inner_') || slot.startsWith('survey_axle_end_') || slot.startsWith('survey_axle_top_')) {
        rect(ctx, c.frame)
        rect(ctx, c.roof, .23, .21, .54, .58)
        label(ctx, slot.slice(slot.lastIndexOf('_') + 1).toUpperCase(), c.window, .50, .50, .225, .47)
      } else {
        EXPANDED_TRANSPORT_ARTWORK['lunar-survey-rover-consist'].paint(
          slot === 'wheel_tread_axial' ? 'wheel_tread' : slot, ctx, c
        )
      }
    }
  }
}

export const ROVER_DETAIL_ARTWORK: Record<string, { colors: Colors; paint: Painter }> = {
  'lunar-survey-rover-consist': {
    colors: {
      primary: '#edf0e8',
      secondary: '#aebaaf',
      accent: '#397289',
      roof: '#dfe8e6',
      window: '#102a3c',
      frame: '#40565b',
    },
    paint
  }
}
