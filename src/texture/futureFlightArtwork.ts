import { ellipse, line, mark, mountingBox, rect, type Colors, type Painter } from './objectPaint'

type Canvas = CanvasRenderingContext2D
type Point = [number, number]

function polygon(ctx: Canvas, color: string, points: Point[]) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(...points[0])
  for (const point of points.slice(1)) ctx.lineTo(...point)
  ctx.closePath()
  ctx.fill()
}

function wings(ctx: Canvas, c: Colors, left: boolean, shuttle: boolean) {
  const pts = (points: Point[]): Point[] => points.map(([x, y]) => [left ? 1 - x : x, y])
  rect(ctx, c.primary)
  if (shuttle) {
    polygon(ctx, c.roof, pts([[.02, .1], [.96, .13], [1, .32], [.67, .44], [.05, .33]]))
    polygon(ctx, c.secondary, pts([[.67, .58], [.95, .47], [1, .2], [1, .94], [.7, .94], [.51, .82]]))
    polygon(ctx, c.accent, pts([[.55, .806], [.72, .708], [1, .561], [1, .642], [.777, .782], [.61, .872]]))
    line(ctx, c.window, .014, pts([[.081, .055], [.65, .185], [.895, .291]]))
    mark(ctx, c.frame, pts([[.509, .259], [.739, .259], [.739, .661], [.509, .661]]))
    return
  }
  polygon(ctx, c.secondary, pts([[.18, .315], [1, .036], [1, .68], [.69, .61], [.28, .505]]))
  polygon(ctx, c.accent, pts([[.541, .453], [1, .251], [1, .336], [.6, .526]]))
  polygon(ctx, c.roof, pts([[.16, .841], [.427, .702], [.654, .532], [.386, .653], [.12, .758]]))
  line(ctx, c.window, .013, pts([[.051, .183], [.239, .236], [.637, .099], [.821, .138]]))
  mark(ctx, c.frame, pts([[.437, .198], [.514, .198], [.514, .442], [.437, .442]]))
}

function shellGuide(ctx: Canvas, c: Colors, left: boolean, shuttle: boolean) {
  const pts = (points: Point[]): Point[] => points.map(([x, y]) => [left ? 1 - x : x, y])
  const [front, rear, top, bottom] = shuttle ? [.02, .892, .495, .688] : [.067, .955, .384, .669]
  rect(ctx, c.primary)
  rect(ctx, c.roof, 0, .131, 1, .07)
  rect(ctx, c.secondary, 0, .726, 1, .187)
  rect(ctx, c.accent, 0, .91, 1, .04)
  mark(ctx, c.frame, pts([[front, top], [rear, top], [rear, bottom], [front, bottom]]))
}

function canopy(ctx: Canvas, c: Colors, shuttle: boolean) {
  rect(ctx, c.window)
  polygon(ctx, c.frame, [[0, 0], [1, 0], [1, .22], [0, .388]])
  polygon(ctx, c.roof, [[0, .38], [1, .21], [1, .265], [0, .454]])
  rect(ctx, shuttle ? c.accent : c.secondary, 0, .884, 1, .116)
}

function deck(ctx: Canvas, c: Colors, shuttle: boolean) {
  rect(ctx, c.primary)
  rect(ctx, c.secondary, .055, 0, .063, 1)
  rect(ctx, c.secondary, .882, 0, .063, 1)
  const [x, top, bottom] = shuttle ? [.164, .39, .92] : [.07, .449, .858]
  mark(ctx, c.frame, [[x, top], [1 - x, top], [1 - x, bottom], [x, bottom]])
}

function tileBelly(ctx: Canvas, c: Colors) {
  rect(ctx, c.frame)
  for (let row = 0; row < 5; row++) {
    const y = (row + .5) / 5
    line(ctx, c.window, .009, [[0, y], [1, y]])
    for (let col = 0; col < 8; col++) {
      const x = (col + (row % 2 ? .5 : 0)) / 8
      line(ctx, c.window, .01, [[x, y], [x, y + .2]])
    }
  }
}

function detailWing(ctx: Canvas, c: Colors, left: boolean, shuttle: boolean) {
  const pts=(p: Point[]): Point[]=>p.map(([x,y])=>[left?1-x:x,y])
  rect(ctx,c.primary)
  if(shuttle){
    polygon(ctx,c.secondary,pts([[.31,.11],[1,.09],[1,.73],[.73,.89],[.47,.67],[.38,.49]]))
    polygon(ctx,c.roof,pts([[.12,.85],[.52,.76],[.75,.64],[1,.67],[1,.84],[.83,.98],[.37,.99]]))
    polygon(ctx,c.accent,pts([[.24,.32],[.94,.45],[1,.49],[1,.57],[.23,.398]]))
    line(ctx,'#cbdaf0',.012,pts([[.25,.18],[.68,.18],[.91,.24]]))
    line(ctx,'#35476a55',.010,pts([[.20,.641],[.55,.651],[.83,.75]]))
    mark(ctx,c.frame,pts([[36.6/54,30/87],[43.4/54,30/87],[43.4/54,65/87],[36.6/54,65/87]]))
    return
  }
  polygon(ctx,c.secondary,pts([[.22,.72],[.85,.94],[1,1],[1,.61],[.67,.49],[.52,.39],[.30,.58]]))
  polygon(ctx,c.roof,pts([[.23,.22],[.47,.22],[.78,.03],[.77,.32],[.48,.44]]))
  polygon(ctx,c.accent,pts([[.33,.60],[.97,.88],[1,.85],[1,.779],[.44,.554]]))
  line(ctx,'#91aebe',.011,pts([[.42,.81],[.72,.92],[.94,.97]]))
  line(ctx,'#25475551',.009,pts([[.08,.53],[.25,.51],[.67,.67],[.91,.76]]))
  mark(ctx,c.frame,pts([[18.8/72,20/121],[25.2/72,20/121],[25.2/72,46/121],[18.8/72,46/121]]))
}

function detailDeck(ctx: Canvas,c: Colors,shuttle: boolean) {
  rect(ctx,c.primary)
  for(const x of [.071,.91]) rect(ctx,c.secondary,x,0,.02,1)
  const guide=(rows: Point[],width: number,aft: number)=>{
    const at=([z,half]:Point):Point=>[.5-half/width,(z-aft)/87]
    const mirror=([x,y]:Point):Point=>[1-x,y]
    const left=rows.map(at)
    mark(ctx,c.frame,[...left,...left.map(mirror).reverse()])
  }
  if(shuttle){
    guide([[1,11.7],[15,11],[36,8.1]],38,-49)
    mountingBox(ctx,c.frame,.5-14/38,12/87,28/38,26/87)
  }else{
    polygon(ctx,c.roof,[[.37,.05],[.63,.05],[.56,.29],[.44,.29]])
    guide([[-16,5.3],[-4,6.8],[20,6.5],[38,4.25]],22,-45)
  }
}

function detailSide(ctx: Canvas,c: Colors,left: boolean,shuttle: boolean) {
  rect(ctx,c.primary)
  rect(ctx,c.roof,0,.145,1,.053)
  rect(ctx,c.secondary,0,.81,1,.137)
  rect(ctx,c.accent,0,.77,1,.026)
  const aft=shuttle?-49:-45,forward=shuttle?38:42
  const pos=(z:number)=>left?(z-aft)/87:(forward-z)/87
  const rear=shuttle?-43:-42
  const front=shuttle?35:20
  const top=shuttle?14/30:9/20
  const depth=shuttle?7/30:6/20
  mountingBox(ctx,c.frame,Math.min(pos(rear),pos(front)),top,(front-rear)/87,depth)
  for(const z of [front+4,front+8,front+12]){
    if(z<forward-2) line(ctx,'#8da5a8',.010,[[pos(z),.26],[pos(z-1.5),.36]])
  }
}

function detailGlazing(ctx: Canvas,c: Colors,front: boolean,shuttle: boolean) {
  if(!front){
    rect(ctx,c.window)
    polygon(ctx,'#a0c2c83a',[[.08,.15],[.85,.15],[.71,.24],[.13,.37]])
    line(ctx,'#a5c9cf45',.012,[[.11,.23],[.77,.20]])
    return
  }
  rect(ctx,c.frame)
  const pane: Point[]=shuttle?[[.102,.254],[.448,.193],[.451,.636],[.139,.692]]:
    [[.098,.263],[.448,.163],[.459,.673],[.181,.733]]
  const mirrored=(points: Point[]): Point[]=>points.map(([x,y])=>[1-x,y])
  const glint: Point[]=[[.15,.283],[.418,.226],[.41,.32],[.174,.412]]
  for(const map of [(p:Point[])=>p,mirrored]){
    polygon(ctx,c.window,map(pane))
    polygon(ctx,'#9bc7ca6a',map(glint))
  }
  rect(ctx,c.accent,.38,.83,.24,.027)
}

function newAirframeDetail(slot: string,ctx: Canvas,c: Colors,shuttle: boolean): boolean {
  const suffix=slot.slice(shuttle?5:10)
  switch(suffix){
    case 'detail-side-left':
    case 'detail-side-right':
      detailSide(ctx,c,slot.endsWith('left'),shuttle)
      return true
    case 'detail-wing-left':
    case 'detail-wing-right':
      detailWing(ctx,c,slot.endsWith('left'),shuttle)
      return true
    case 'detail-deck':
      detailDeck(ctx,c,shuttle)
      return true
    case 'detail-fin':
      rect(ctx,c.secondary)
      polygon(ctx,c.roof,[[.19,.12],[.88,.225],[.85,.43],[.07,.33]])
      polygon(ctx,c.accent,[[.065,.36],[.89,.49],[.81,.576],[.06,.44]])
      line(ctx,'#c8d5cf75',.015,[[.18,.69],[.77,.721]])
      return true
    case 'fin-rim':
    case 'canopy-frame':
      rect(ctx,c.roof)
      return true
    case 'canopy-glass':
    case 'canopy-front':
      detailGlazing(ctx,c,suffix==='canopy-front',shuttle)
      return true
    case 'canopy-base':
    case 'port-pad':
    case 'coupling':
      rect(ctx,c.secondary)
      mountingBox(ctx,c.frame,.085,.10,.83,.8)
      return true
    case 'detail-aft-cap': {
      rect(ctx,c.secondary)
      const width=shuttle?32:28, height=shuttle?25:20
      const offset=(shuttle?8.7:7.8)/width
      const halfWidth=(shuttle?6.2:5.25)/width
      const halfHeight=(shuttle?5.5:5.25)/height
      const y=shuttle?13/25:.5
      for(const sign of [-1,1]){
        const x=.5+sign*offset-halfWidth
        mountingBox(ctx,c.frame,x,y-halfHeight,2*halfWidth,2*halfHeight)
      }
      return true
    }
    case 'port-shell':
      rect(ctx,shuttle?c.secondary:'#526c7d')
      rect(ctx,c.accent,0,.68,1,.134)
      rect(ctx,shuttle?'#d3dff15e':'#b7c8c65e',0,.21,1,.055)
      return true
    case 'port-rim':
      rect(ctx,shuttle?c.roof:'#8fa1a8')
      rect(ctx,shuttle?c.window:'#54686d',0,.56,1,.17)
      return true
    case 'port-well':
      rect(ctx,c.frame)
      for(const x of [.28,.5,.72]) line(ctx,'#78949a69',.017,[[x,.09],[x,.89]])
      return true
    case 'dock-base':
      rect(ctx,c.primary)
      rect(ctx,c.secondary,0,.68,1,.15)
      return true
    case 'dock-guide':
      rect(ctx,c.roof)
      ellipse(ctx,c.window,.5,.5,9.4/28,9.4/26)
      ellipse(ctx,c.primary,.5,.5,.31,.333)
      return true
    case 'dock-outer':
      rect(ctx,c.roof)
      rect(ctx,c.accent,0,.29,1,.14)
      rect(ctx,c.secondary,0,.77,1,.072)
      return true
    case 'dock-rim':
      rect(ctx,c.roof)
      rect(ctx,c.secondary,0,.56,1,.15)
      return true
    case 'dock-shadow':
      rect(ctx,c.frame)
      line(ctx,c.secondary,.019,[[.21,.14],[.21,.86]])
      line(ctx,c.secondary,.019,[[.78,.14],[.78,.86]])
      return true
    default:
      return false
  }
}

const paintSwiftwing: Painter = (slot, ctx, c) => {
  if(newAirframeDetail(slot,ctx,c,false)) return
  switch (slot) {
    case 'swiftwing-side-left':
    case 'swiftwing-side-right':
      shellGuide(ctx, c, slot.endsWith('left'), false)
      return
    case 'swiftwing-wing-left':
    case 'swiftwing-wing-right':
      wings(ctx, c, slot.endsWith('left'), false)
      return
    case 'swiftwing-deck':
      deck(ctx, c, false)
      return
    case 'swiftwing-glass':
      canopy(ctx, c, false)
      return
    case 'swiftwing-fin':
      rect(ctx, c.secondary)
      polygon(ctx, c.primary, [[0, .055], [1, .312], [1, .576], [0, .33]])
      polygon(ctx, c.accent, [[0, .338], [1, .586], [1, .66], [0, .413]])
      return
    case 'swiftwing-aft':
      rect(ctx, c.secondary)
      return
    case 'swiftwing-nose':
      rect(ctx, c.accent)
      return
    case 'swiftwing-belly':
      rect(ctx, c.frame)
      return
    case 'swiftwing-fin-edge':
    case 'swiftwing-wing-edge':
      rect(ctx, c.roof)
      return
    default:
      rect(ctx, c.primary)
  }
}

const paintShuttle: Painter = (slot, ctx, c) => {
  if(newAirframeDetail(slot,ctx,c,true)) return
  switch (slot) {
    case 'dawn-side-left':
    case 'dawn-side-right':
      shellGuide(ctx, c, slot.endsWith('left'), true)
      return
    case 'dawn-wing-left':
    case 'dawn-wing-right':
      wings(ctx, c, slot.endsWith('left'), true)
      return
    case 'dawn-deck':
      deck(ctx, c, true)
      return
    case 'dawn-glass':
      canopy(ctx, c, true)
      return
    case 'dawn-fairing':
      rect(ctx, c.secondary)
      polygon(ctx, c.window, [[.05, .468], [.74, .309], [.9, .425], [.23, .641]])
      for (const x of [.43, .54, .65]) ellipse(ctx, c.accent, x, .477, .03, .053)
      return
    case 'dawn-fairing-edge':
      rect(ctx, c.accent)
      return
    case 'dawn-belly':
      tileBelly(ctx, c)
      return
    case 'dawn-aft':
    case 'dawn-wing-edge':
      rect(ctx, c.roof)
      return
    case 'dawn-nose':
      rect(ctx, c.secondary)
      rect(ctx, c.accent, 0, .75, 1, .25)
      return
    default:
      rect(ctx, c.primary)
  }
}

export const FICTIONAL_FLIGHT_ARTWORK: Record<string, { colors: Colors; paint: Painter }> = {
  'swiftwing-test-aircraft-consist': {
    colors: { primary: '#e7edf0', secondary: '#335b91', accent: '#e77254', roof: '#94aabd', window: '#405f76', frame: '#263647' },
    paint: paintSwiftwing
  },
  'orbital-shuttle-display-consist': {
    colors: { primary: '#f4f2ef', secondary: '#7990bb', accent: '#ed777f', roof: '#bfcee3', window: '#54688d', frame: '#414a65' },
    paint: paintShuttle
  }
}
