import { ellipse, line, mountingBox, rect, type Painter } from './objectPaint'

function wash(ctx: CanvasRenderingContext2D, top: string, bottom: string) {
  const tones=ctx.createLinearGradient(0,0,0,1)
  tones.addColorStop(0,top)
  tones.addColorStop(1,bottom)
  ctx.fillStyle=tones
  ctx.fillRect(0,0,1,1)
}

const parasol: Painter = (slot,ctx,c) => {
  if (slot.startsWith('parasol-panel-')) {
    wash(ctx,c.secondary,c.primary)
    rect(ctx,c.frame,0,0,.023,1)
    rect(ctx,c.frame,.978,0,.022,1)
    rect(ctx,c.accent,0,.85,1,.077)
    rect(ctx,c.frame,0,.972,1,.028)
    for (const x of [.15,.39,.63,.855]) {
      ctx.beginPath()
      ctx.moveTo(x-.107,.799)
      ctx.bezierCurveTo(x-.064,.685,x+.068,.887,x+.106,.75)
      ctx.strokeStyle=c.accent
      ctx.lineWidth=.019
      ctx.stroke()
    }
    if (slot==='parasol-panel-even') {
      const branch: [number,number][]=[[.28,.76],[.42,.59],[.52,.4],[.68,.27]]
      line(ctx,c.frame,.014,branch)
      for (const [x,y] of [[.416,.597],[.493,.466],[.572,.359],[.67,.273]]) {
        ellipse(ctx,c.accent,x-.027,y,.036,.024)
        ellipse(ctx,c.accent,x+.018,y-.031,.032,.022)
        ellipse(ctx,c.secondary,x+.009,y,.014,.015)
      }
    }
  } else if (slot==='parasol-base-mount') {
    rect(ctx,c.roof)
    for (const radius of [.12,.28,.39]) {
      ctx.beginPath()
      ctx.ellipse(.5,.5,radius,radius,0,0,Math.PI*2)
      ctx.strokeStyle=c.accent
      ctx.lineWidth=.017
      ctx.stroke()
    }
    mountingBox(ctx,c.secondary,.43125,.43125,.1375,.1375)
  } else if (slot==='parasol-wood') {
    wash(ctx,c.roof,c.frame)
    rect(ctx,c.accent,0,0,1,.118)
    rect(ctx,c.accent,0,.829,1,.047)
  } else {
    rect(ctx,slot==='parasol-ferrule'?c.accent:c.frame)
    rect(ctx,c.roof,0,.18,1,.511)
    rect(ctx,c.accent,0,.749,1,.079)
  }
}

const swallow: Painter = (slot,ctx,c) => {
  if (slot==='swallow-body-port'||slot==='swallow-body-starboard') {
    const forward = slot === 'swallow-body-starboard' ? (x: number) => x : (x: number) => 1-x
    wash(ctx,c.primary,c.frame)
    rect(ctx,c.secondary,0,.586,1,.414)
    rect(ctx,c.accent,Math.min(forward(.624),forward(.968)),.514,.344,.117)
    ellipse(ctx,c.secondary,forward(.862),.37,.032,.062)
    ellipse(ctx,c.frame,forward(.866),.374,.021,.043)
    ellipse(ctx,'#ffffff',forward(.875),.361,.007,.013)
    mountingBox(ctx,c.secondary,Math.min(forward(15/64),forward(43/64)),8/22,28/64,4/22)
  } else if (slot==='swallow-wing') {
    wash(ctx,c.primary,c.frame)
    line(ctx,c.roof,.047,[[.005,.743],[.31,.578],[.66,.315],[.96,.071]])
    line(ctx,c.secondary,.017,[[.02,.586],[.33,.531],[.72,.239],[.95,.089]])
    line(ctx,c.accent,.023,[[.13,.439],[.41,.353],[.71,.115]])
  } else if (slot==='swallow-tail') {
    wash(ctx,c.primary,c.frame)
    for (const x of [.21,.38,.62,.79]) line(ctx,c.roof,.015,[[.5,.152],[x,.833]])
  } else if (slot==='swallow-water-top') {
    rect(ctx,c.roof)
    for (const r of [.112,.175,.267,.371,.457]) {
      ctx.beginPath()
      ctx.ellipse(.5,.52,r,r*.56,0,0,Math.PI*2)
      ctx.strokeStyle=c.secondary
      ctx.lineWidth=.011
      ctx.stroke()
    }
    mountingBox(ctx,c.frame,17/68,23/54,22/68,8/54)
  } else if (slot==='swallow-belly') {
    rect(ctx,c.secondary)
  } else if (slot.startsWith('swallow-water')||slot==='swallow-rest') {
    wash(ctx,c.roof,c.window)
  } else {
    wash(ctx,c.primary,c.frame)
  }
}

export const PAPER_FORMS_ARTWORK = {
  'eight-panel-paper-parasol-consist': {
    colors:{primary:'#f6e0b5',secondary:'#faf2dc',accent:'#b34f41',roof:'#96724f',window:'#796967',frame:'#573d3c'},paint:parasol,
  },
  'cutwork-paper-swallow-consist': {
    colors:{primary:'#41698e',secondary:'#f9eee1',accent:'#c46748',roof:'#94b4c4',window:'#466c7b',frame:'#253e58'},paint:swallow,
  },
}
