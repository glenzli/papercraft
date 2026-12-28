import { HARBOR_BLOCK_BUILDINGS } from '../core/schema/models/buildings/harborBlocks'
import { DISTRICT_FINISH as stone, DISTRICT_INFRASTRUCTURE } from './cityDistrictColors'
import { ellipse, mountingBox, rect, surfaceLabel, type Colors, type Painter } from './objectPaint'

function plaza(ctx: CanvasRenderingContext2D, lines = 12) {
  rect(ctx, stone.paving)
  for (let row = 0; row < lines; row++) {
    const y = row / lines
    rect(ctx, '#b8b9c0', 0, y, 1, .002)
    for (let column = 0; column < 8; column++) {
      rect(ctx, '#b8b9c0', (column + (row % 2) * .5) / 8, y, .002, 1 / lines)
    }
  }
}

function plan(ctx: CanvasRenderingContext2D, c: Colors, depth: number, x0: number, x1: number, zBack: number, zFront: number) {
  plaza(ctx, Math.round(depth / 8))
  mountingBox(ctx, c.frame, .5 + x0 / 108.8, .5 - zFront / depth, (x1 - x0) / 108.8, (zFront - zBack) / depth)
}

function windowBox(ctx: CanvasRenderingContext2D, c: Colors, x: number, y: number, w: number, h: number, glass = c.window) {
  rect(ctx, c.frame, x, y, w, h)
  rect(ctx, glass, x + w * .06, y + h * .07, w * .88, h * .86)
  rect(ctx, '#a0aec5', x + w * .10, y + h * .11, w * .80, h * .04)
}

function seamRoof(ctx: CanvasRenderingContext2D, field: string, seam: string, count = 14) {
  rect(ctx, field)
  for (let i = 1; i < count; i++) rect(ctx, seam, i / count, 0, .003, 1)
}

function words(ctx: CanvasRenderingContext2D, value: string, color: string, x: number, y: number, height: number, aspect: number, width = .8) {
  surfaceLabel(ctx, value, { color, x, y, height, width, aspect })
}

function rowFacade(ctx: CanvasRenderingContext2D, c: Colors, front: boolean) {
  const walls = ['#dfddd1', '#cfafa6', '#c5c7d1']
  for (const [i, tone] of walls.entries()) {
    const x = i / 3
    rect(ctx, tone, x, 0, 1 / 3, 1)
    rect(ctx, '#9e9d91', x, 0, .004, 1)
    for (const y of [.49, .73]) {
      for (const offset of [.055, .206]) windowBox(ctx, c, x + offset, y, .078, .146, '#5d6e88')
    }
    if (!front) continue
    rect(ctx, ['#4d5c7e','#7f4843','#655d74'][i], x + .133, .758, .059, .242)
    rect(ctx, '#babcc6', x + .143, .781, .039, .075)
    words(ctx, ['01','03','05'][i], c.frame, x + .16, .722, .060, 90 / 42, .085)
  }
  rect(ctx, '#b7b9b0', 0, .967, 1, .033)
}

const paint: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'block-market-plan': plan(ctx, c, 104, -42, 42, -38, 24); break
    case 'block-cafe-plan': plan(ctx, c, 92.8, -37, 37, -30, 29); break
    case 'block-hotel-plan': plan(ctx, c, 120, -46, 46, -37, 36); break
    case 'block-post-plan': plan(ctx, c, 112, -42, 42, -38, 24); break
    case 'block-row-plan': plan(ctx, c, 92, -45, 45, -30, 26); break
    case 'block-works-plan': plan(ctx, c, 104, -44, 44, -38, 24); break
    case 'block-sports-plan':
      plan(ctx, c, 144, -46, 46, -59, 11)
      rect(ctx, '#91a5bc', .14, .057, .64, .218)
      ctx.strokeStyle = '#eef2ed'
      ctx.lineWidth = .005
      ctx.strokeRect(.157, .073, .606, .186)
      ctx.beginPath()
      ctx.moveTo(.46, .073)
      ctx.lineTo(.46, .259)
      ctx.stroke()
      ellipse(ctx, '#cad7e6', .46, .166, .075, .024)
      break
    case 'block-market-stalls':
      rect(ctx, '#d2cfc1')
      for (const [i, tones] of [['#ad7351','#d6ab78'], ['#6b8c81','#b0b4a2'], ['#926362','#c19389']].entries()) {
        const x = .063 + .322 * i
        rect(ctx, '#456060', x, .666, .228, .292)
        rect(ctx, tones[0], x, .863, .228, .088)
        for (let item = 0; item < 5; item++) {
          ellipse(ctx, tones[item % 2], x + .031 + item * .04, .84 - item % 2 * .018, .017, .031)
        }
        words(ctx, ['果 蔬', '花 铺', '面 包'][i], '#2c3b3d', x + .114, .625, .078, 84 / 46, .24)
      }
      break
    case 'block-market-posts':
      rect(ctx, '#d2d7e3')
      for (const x of [.016,.318,.65,.971]) rect(ctx, '#566a91', x, 0, .012, 1)
      rect(ctx, '#65738c', 0, 0, 1, .12)
      break
    case 'block-market-awning':
      rect(ctx, '#6d708e')
      for (let i = 0; i < 11; i++) rect(ctx, '#e6e5ea', i / 11, 0, .034, 1)
      break
    case 'block-market-glass':
      seamRoof(ctx, '#637da0', '#a3b6d2', 7)
      break
    case 'block-market-roof':
      seamRoof(ctx, '#aeb5c8', '#7d8ba5', 12)
      break
    case 'block-market-back':
      rect(ctx, '#caced9')
      for (let i = 0; i < 6; i++) windowBox(ctx, c, .12 + i * .13, .56, .105, .20)
      break
    case 'block-cafe-entry':
    case 'block-cafe-front':
    case 'block-cafe-side': {
      const entrance = slot === 'block-cafe-entry'
      rect(ctx, '#e4e2d8')
      windowBox(ctx, c, .052, .25, .896, .66)
      for (const x of [.28,.49,.71]) rect(ctx, '#deded2', x, .26, .024, .65)
      rect(ctx, '#9f6862', .04, .08, .92, .125)
      if (entrance) words(ctx, '春屿', '#ffffff', .5, .145, .096, 24 / 23)
      if (slot === 'block-cafe-front') words(ctx, 'SPRING ISLE', '#ffffff', .5, .145, .108, 59 / 23)
      break
    }
    case 'block-cafe-upper':
      rect(ctx, '#b88179')
      for (const x of [.1, .38, .66]) windowBox(ctx, c, x, .16, .22, .65)
      rect(ctx, '#e2d8ce', 0, .92, 1, .08)
      break
    case 'block-cafe-awning':
      seamRoof(ctx, '#b37a72', '#d8a99b', 12)
      break
    case 'block-cafe-roof': seamRoof(ctx, '#aab3c3', '#7786a1'); break
    case 'block-cafe-rail':
      rect(ctx, '#7a5554')
      for (let i = 1; i < 11; i++) rect(ctx, '#d4a79d', i / 11, 0, .008, 1)
      break
    case 'block-hotel-lobby':
      rect(ctx, '#dee0e6')
      for (const x of [.06,.285,.51,.735]) windowBox(ctx, c, x, .20,.205,.65)
      break
    case 'block-hotel-balconies':
      rect(ctx, '#c6c9d3')
      for (let floor = 0; floor < 7; floor++) {
        const y = .052 + floor * .13
        windowBox(ctx, c, .026, y, .948, .084, floor % 3 ? '#5d7192' : '#8594b0')
        for (const x of [.19,.39,.60,.81]) rect(ctx, '#cbd0dd', x, y, .013, .089)
        rect(ctx, '#ecedeb', 0, y + .091, 1, .020)
      }
      break
    case 'block-hotel-roof':
      seamRoof(ctx, '#a8b0c3', '#7f8caa', 18)
      break
    case 'block-post-brick':
    case 'block-post-hall':
    case 'block-post-clock':
      rect(ctx, '#9d625c')
      for (let i = 1; i < 11; i++) rect(ctx, '#b7867d', 0, i / 11, 1, .003)
      if (slot === 'block-post-clock') {
        ellipse(ctx, '#edece3', .5, .33, .30, .212)
        rect(ctx, '#495557', .484, .18, .035, .15)
        rect(ctx, '#495557', .49, .315, .15, .021)
        windowBox(ctx, c, .29, .65, .42, .23)
      }
      if (slot === 'block-post-hall') for (const x of [.075,.31,.545,.78]) windowBox(ctx, c, x, .25,.15,.66)
      break
    case 'block-post-arches':
      rect(ctx, '#e0ded0')
      rect(ctx, '#737574', 0, 0, 1, .13)
      words(ctx, '云 桥 邮 局', '#f8faf6', .5, .063, .090, 84 / 26)
      break
    case 'block-post-roof': seamRoof(ctx, '#a0a8bb', '#717d95', 9); break
    case 'block-row-front': rowFacade(ctx, c, true); break
    case 'block-row-back': rowFacade(ctx, c, false); break
    case 'block-row-roof-clay': seamRoof(ctx, '#a37166', '#79534c', 10); break
    case 'block-row-roof-nickel': seamRoof(ctx, '#b5bac8', '#8791a9', 10); break
    case 'block-row-roof-grey': seamRoof(ctx, '#86889f', '#aab0c3', 10); break
    case 'block-works-front':
      rect(ctx, '#bbc4d4')
      for (const x of [.13,.596]) {
        rect(ctx, '#6a7576', x, .58, .28, .39)
        for (let i = 1; i < 7; i++) rect(ctx, '#a4afac', x, .58 + .05*i, .28, .007)
      }
      for (let i = 0; i < 7; i++) windowBox(ctx, c, .12 + i * .11, .42, .086, .115)
      break
    case 'block-works-frame':
      rect(ctx, '#6a789a')
      rect(ctx, '#a8b6d0', 0, .08, 1, .14)
      break
    case 'block-works-vent':
      rect(ctx, '#b2bfd3')
      for (let i = 0; i < 7; i++) rect(ctx, '#516382', .17, .10 + i * .09, .66, .039)
      break
    case 'block-works-side': seamRoof(ctx, '#bcc4d4', '#8896af', 14); break
    case 'block-apartments-plan':
      plan(ctx, c, 144, -43, -7, -38, 22)
      mountingBox(ctx, c.frame, .5 + 8 / 108.8, .5 - 36 / 144, 36 / 108.8, 61 / 144)
      rect(ctx, '#b8c8bf', .28, .170, .44, .13)
      break
    case 'block-apartment-a':
    case 'block-apartment-b':
    case 'block-apartment-a-join':
    case 'block-apartment-b-join': {
      const tall = slot.startsWith('block-apartment-a')
      rect(ctx, tall ? '#dcded5' : '#bbc3d1')
      for (let i = 0; i < 8; i++) {
        const y = .045 + .112 * i
        for (const x of [.105,.39,.675]) windowBox(ctx, c, x, y,.205,.077, i % 3 ? '#5e7190' : '#7586a3')
        rect(ctx, '#9ca8bf', .08, y + .081, .84, .008)
      }
      rect(ctx, '#dde1eb', .16, .941,.68,.059)
      if (slot.endsWith('-join')) {
        const x = tall ? 19 / 60 : 12 / 61
        const y = tall ? 59 / 114 : 20 / 75
        const width = tall ? 16 / 60 : 16 / 61
        const height = tall ? 14 / 114 : 14 / 75
        rect(ctx, '#dce1eb', x, y, width, height)
        mountingBox(ctx, c.frame, x, y, width, height)
        words(ctx, 'D', c.frame, x + width / 2, y + height / 2, .075, tall ? 60 / 114 : 61 / 75)
      }
      break
    }
    case 'block-apartment-gallery':
      rect(ctx, '#d8e1ef')
      for (const x of [.06,.30,.54,.78]) windowBox(ctx, c, x,.12,.19,.68)
      break
    case 'block-fire-plan':
      plan(ctx,c,112,-44,44,-41,14)
      for (const x of [.236,.50,.76]) for (let n = 0; n < 5; n++) rect(ctx,'#b67970',x + n * .011,.096,.005,.154)
      break
    case 'block-fire-brick':
      rect(ctx, '#b26f66')
      for (let i = 1; i < 11; i++) rect(ctx, '#d09a8d', 0, i / 11, 1, .002)
      for (const x of [.15,.56]) windowBox(ctx,c,x,.24,.32,.38)
      break
    case 'block-fire-rollups':
      rect(ctx, '#d6b6ac')
      for (const x of [.062,.383,.702]) {
        rect(ctx,'#596377',x,.40,.23,.56)
        for(let i=1;i<8;i++) rect(ctx,'#9aa9a8',x,.40 + i*.067,.23,.008)
      }
      break
    case 'block-fire-apron':
      rect(ctx, '#a05d55')
      rect(ctx, '#e2ddd3', 0, 0, 1, .15)
      break
    case 'block-food-plan':
      plan(ctx,c,144,-44,44,-40,17)
      rect(ctx,'#e6e9df',.23,.136,.54,.18)
      break
    case 'block-food-front':
      rect(ctx,'#d7d8de')
      for (const x of [.073,.557]) {
        windowBox(ctx,c,x,.45,.365,.37)
        rect(ctx,'#ae8c6a',x,.74,.365,.12)
        words(ctx,x < .5 ? '茶 点' : '米 食', '#324345',x+.182,.392,.072,88/36,.36)
      }
      break
    case 'block-food-roof':
      seamRoof(ctx,'#a47d77','#cbb0ad',14)
      break
    case 'block-walk-plan':
      plaza(ctx, 18)
      rect(ctx,'#b7cebe',.077,0,.254,1)
      rect(ctx,'#ececf0',.39,0,.37,1)
      rect(ctx,'#9cacc8',.54,0,.012,1)
      mountingBox(ctx,c.frame,.50+26/102.4,.5-14/144,6/102.4,28/144)
      mountingBox(ctx,c.frame,.50-41/102.4,.5-49/144,16/102.4,98/144)
      break
    case 'block-walk-planting':
      rect(ctx,'#779a8a')
      for (let i = 0; i < 9; i++) ellipse(ctx,i % 2 ? '#9ab4a0' : '#638d7f', .26+i%3*.22,.063+i*.106,.095,.047)
      break
    case 'block-sports-side':
    case 'block-sports-ends':
      rect(ctx, '#c5cfdf')
      for (let i = 0; i < 7; i++) windowBox(ctx, c, .08 + i * .12, .53, .102, .24)
      rect(ctx, '#536b91', 0, .806, 1, .082)
      break
    case 'block-sports-roof':
      seamRoof(ctx, '#cdd5e5', '#8b9dbd', 16)
      break
    case 'block-timber':
      seamRoof(ctx, '#ad9990', '#817169', 12)
      break
    default:
      rect(ctx, c.primary)
  }
}

export const HARBOR_BLOCK_ARTWORK = Object.fromEntries(HARBOR_BLOCK_BUILDINGS.map(({ id }) => [
  `${id}-consist`, { colors: DISTRICT_INFRASTRUCTURE, paint },
]))
