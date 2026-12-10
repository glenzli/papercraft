import { CAMERA_ARTWORK } from './cameraArtwork'
import { CLAW_MACHINE_ARTWORK } from './clawMachineArtwork'
import { DESK_OBJECT_ARTWORK } from './deskObjectArtwork'
import { MARBLE_TOWER_ARTWORK } from './marbleTowerArtwork'
import { ellipse, mark, rect, type Colors, type Painter } from './objectPaint'
import { ORRERY_ARTWORK } from './orreryArtwork'
import { PORTABLE_TECH_ARTWORK } from './portableTechArtwork'
import { RADIO_ARTWORK } from './radioArtwork'
import { SMART_DEVICE_ARTWORK } from './smartDeviceArtwork'

const pips: Record<string, [number, number][]> = {
  'die-1': [[.5, .5]],
  'die-2': [[.29, .29], [.71, .71]],
  'die-3': [[.29, .29], [.5, .5], [.71, .71]],
  'die-4': [[.29, .29], [.71, .29], [.29, .71], [.71, .71]],
  'die-5': [[.29, .29], [.71, .29], [.5, .5], [.29, .71], [.71, .71]],
  'die-6': [[.29, .26], [.71, .26], [.29, .5], [.71, .5], [.29, .74], [.71, .74]]
}

const paintDie: Painter = (slot, ctx, c) => {
  ctx.strokeStyle = c.secondary
  ctx.lineWidth = .012
  ctx.strokeRect(.09, .09, .82, .82)
  for (const [x, y] of pips[slot] ?? []) ellipse(ctx, slot === 'die-1' ? c.accent : c.frame, x, y, .072)
}

const paintChest: Painter = (slot, ctx, c) => {
  if (slot === 'chest-join' || slot === 'chest-floor') {
    rect(ctx, c.frame)
    return
  }

  rect(ctx, slot === 'chest-arch' ? c.roof : c.primary)
  const lidEnd = slot === 'side_left' || slot === 'side_right'
  const grainCount = lidEnd ? 4 : 6
  for (let i = 1; i < grainCount; i++) {
    const y = i / grainCount
    ctx.strokeStyle = c.frame
    ctx.lineWidth = .012
    ctx.beginPath()
    ctx.moveTo(0, y + .012)
    ctx.bezierCurveTo(.31, y - .047, .62, y + .04, 1, y)
    ctx.stroke()
    rect(ctx, c.secondary, 0, y + .022, 1, .009)
  }

  if (slot === 'chest-front' || slot === 'chest-back' || slot === 'chest-arch') {
    for (const x of [.15, .78]) {
      rect(ctx, c.frame, x - .009, 0, .088, 1)
      rect(ctx, c.accent, x, 0, .07, 1)
      rect(ctx, c.secondary, x + .007, 0, .012, 1)
      if (slot !== 'chest-arch') {
        for (const y of [.19, .78]) ellipse(ctx, c.frame, x + .044, y, .011, .029)
      }
    }
  }

  if (slot === 'chest-front') {
    rect(ctx, c.frame, .413, .016, .174, .47)
    rect(ctx, c.accent, .426, .035, .148, .42)
    rect(ctx, c.secondary, .441, .067, .118, .048)
    ellipse(ctx, c.frame, .5, .243, .029, .067)
    rect(ctx, c.frame, .488, .243, .024, .115)
  }
}

const paintLantern: Painter = (slot, ctx, c) => {
  if (slot === 'lantern-window') {
    rect(ctx, c.frame)
    const warmGlass = ctx.createLinearGradient(.1, .05, .9, .93)
    warmGlass.addColorStop(0, c.secondary)
    warmGlass.addColorStop(.57, c.accent)
    warmGlass.addColorStop(1, c.roof)
    ctx.fillStyle = warmGlass
    ctx.beginPath()
    ctx.moveTo(.123, .94)
    ctx.lineTo(.123, .321)
    ctx.quadraticCurveTo(.127, .177, .5, .072)
    ctx.quadraticCurveTo(.873, .177, .877, .321)
    ctx.lineTo(.877, .94)
    ctx.closePath()
    ctx.fill()
    ctx.globalAlpha = .38
    rect(ctx, c.secondary, .244, .397, .112, .535)
    ctx.globalAlpha = 1
    rect(ctx, c.frame, .476, .134, .048, .83)
    rect(ctx, c.frame, .1, .616, .8, .026)
    ellipse(ctx, c.accent, .5, .629, .084, .037)
    ellipse(ctx, c.frame, .5, .629, .045, .019)
    return
  }

  if (slot === 'lantern-frame' || slot === 'lantern-base' || slot === 'lantern-window-cap') {
    rect(ctx, c.frame)
  } else if (slot === 'lantern-brass' || slot === 'lantern-roof-rim') {
    rect(ctx, c.roof)
    rect(ctx, c.accent, 0, .17, 1, .16)
    rect(ctx, c.secondary, 0, .18, 1, .032)
    rect(ctx, c.frame, 0, .8, 1, .2)
  } else if (slot === 'lantern-roof') {
    rect(ctx, c.primary)
    rect(ctx, c.frame, 0, .94, 1, .03)
  } else if (slot === 'lantern-finial-top') {
    rect(ctx, c.roof)
    ellipse(ctx, c.accent, .5, .5, .19)
  } else {
    const ratio = slot === 'lantern-base-mount' ? 21 / 28 : slot === 'lantern-roof-mount' ? 21 / 29 : 7 / 12
    const r = ratio / 2
    mark(ctx, c.accent, [[.5 - r, .5], [.5 - r / 2, .5 - r], [.5 + r / 2, .5 - r], [.5 + r, .5], [.5 + r / 2, .5 + r], [.5 - r / 2, .5 + r]])
  }
}

export const OBJECT_ARTWORK: Record<string, { colors: Colors; paint: Painter }> = {
  // Previously exported dice and chest packages still use these artwork slots.
  'six-sided-die-consist': {
    colors: { primary: '#f8edda', secondary: '#b3a690', accent: '#ae302a', roof: '#f8edda', window: '#3a393a', frame: '#263238' },
    paint: paintDie
  },
  'domed-treasure-chest-consist': {
    colors: { primary: '#a26642', secondary: '#e7ba81', accent: '#d5a653', roof: '#b57c52', window: '#3c2b22', frame: '#66422e' },
    paint: paintChest
  },
  ...CAMERA_ARTWORK,
  ...RADIO_ARTWORK,
  ...CLAW_MACHINE_ARTWORK,
  ...MARBLE_TOWER_ARTWORK,
  ...ORRERY_ARTWORK,
  ...DESK_OBJECT_ARTWORK,
  ...PORTABLE_TECH_ARTWORK,
  ...SMART_DEVICE_ARTWORK,
  'hexagonal-table-lantern-consist': {
    colors: { primary: '#426661', secondary: '#fff1c4', accent: '#ebaf59', roof: '#916642', window: '#efc587', frame: '#34423e' },
    paint: paintLantern
  }
}
