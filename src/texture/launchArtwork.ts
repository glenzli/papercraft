import { EXPANDED_TRANSPORT_ARTWORK } from './expandedTransportArtwork'
import { ellipse, line, mountingBox, rect, type Painter } from './objectPaint'

const paint: Painter = (slot, ctx, c) => {
  switch (slot) {
    case 'launch_booster_wall':
    case 'launch_booster_marked':
      rect(ctx, c.primary)
      rect(ctx, c.frame, 0, 0, 1, .07)
      rect(ctx, c.accent, 0, .071, 1, .034)
      rect(ctx, c.roof, 0, .924, 1, .076)
      if (slot === 'launch_booster_marked') {
        ctx.fillStyle = c.frame
        ctx.textAlign = 'center'
        ctx.font = '700 .053px sans-serif'
        ctx.fillText('ORBITAL', .5, .302, .70)
        line(ctx, c.accent, .014, [[.29, .339], [.71, .339]])
        ctx.font = '600 .067px sans-serif'
        ctx.fillText('07', .5, .433)
      }
      return
    case 'launch_lower_skirt':
    case 'launch_interstage_shell':
      rect(ctx, c.frame)
      for (const y of [.25, .71]) line(ctx, c.roof, .052, [[0, y], [1, y]])
      return
    case 'launch_booster_top':
      rect(ctx, c.frame)
      return
    case 'launch_upper_wall':
      rect(ctx, c.primary)
      rect(ctx, c.accent, 0, .246, 1, .135)
      rect(ctx, c.frame, 0, .778, 1, .063)
      return
    case 'launch_fairing_root':
      rect(ctx, c.secondary)
      rect(ctx, c.accent, 0, .796, 1, .204)
      return
    case 'launch_fairing_skin':
      rect(ctx, c.primary)
      return
    case 'launch_base_underside':
    case 'launch_base_floor':
      rect(ctx, c.frame)
      ctx.strokeStyle = c.roof
      ctx.lineWidth = .012
      for (const [x, y] of [[.191, .5], [.809, .5], [.5, .191], [.5, .809]]) {
        ctx.beginPath()
        ctx.arc(x, y, .131, 0, Math.PI * 2)
        ctx.stroke()
      }
      if (slot === 'launch_base_underside') mountingBox(ctx, c.roof, .383, .383, .234, .234)
      return
    case 'launch_bell_rim':
      rect(ctx, c.frame)
      rect(ctx, c.roof, 0, .288, 1, .191)
      return
    case 'launch_bell_shell':
      rect(ctx, c.roof)
      rect(ctx, c.frame, 0, .123, 1, .059)
      return
    case 'launch_bell_face':
      rect(ctx, c.roof)
      ellipse(ctx, c.frame, .5, .5, .386)
      ellipse(ctx, c.window, .5, .5, .226)
      return
    case 'launch_display_top':
      rect(ctx, c.frame)
      for (const radius of [.228, .324, .418]) {
        ctx.strokeStyle = c.window
        ctx.lineWidth = .008
        ctx.beginPath()
        ctx.ellipse(.5, .5, radius, radius * .63, -.24, 0, 2 * Math.PI)
        ctx.stroke()
      }
      ellipse(ctx, c.accent, .77, .645, .024)
      mountingBox(ctx, c.roof, .441, .441, .118, .118)
      ctx.fillStyle = c.secondary
      ctx.textAlign = 'center'
      ctx.font = '600 .039px sans-serif'
      ctx.fillText('ORBITAL DISPLAY', .5, .912)
      return
    case 'launch_display_edge':
      rect(ctx, c.frame)
      return
    case 'launch_display_post':
    case 'launch_joint':
      rect(ctx, c.roof)
      return
    default:
      EXPANDED_TRANSPORT_ARTWORK['orbital-display-rocket-consist'].paint(slot, ctx, c)
  }
}

export const LAUNCH_ARTWORK = {
  'orbital-display-rocket-consist': {
    colors: { primary: '#f3efe4', secondary: '#d2d6d2', accent: '#c97554', roof: '#88969b', window: '#446678', frame: '#253843' },
    paint,
  },
}
