import { BUILDING_CONSISTS } from './buildings'
import { cutworkSwallow } from './animals/paperSwallow'
import { glidingManta } from './animals/glidingManta'
import { pleatedPeacock } from './animals/pleatedPeacock'
import { moonbranchStag } from './animals/moonbranchStag'
import { starlightDrifter } from './animals/starlightDrifter'
import { waterfrontAquarium } from './buildings/waterfrontAquarium'
import { OBJECT_CONSISTS } from './objects'
import { desktopPrinter } from './objects/desktopPrinter'
import { singleTransport } from './transport/physicalParts'
import { WATERCRAFT_CONSISTS } from './watercraft'
import { hydrofoilFerry } from './watercraft/hydrofoilFerry'
import { EXPANDED_TRANSPORT_CONSISTS } from './transport/expanded'
import { marsRotorScout } from './transport/expanded/marsRotorScout'
import { twinPodFreighter } from './transport/expanded/twinPodFreighter'

export const COLLECTION_CONSISTS = [
  ...[hydrofoilFerry, marsRotorScout, twinPodFreighter, desktopPrinter, waterfrontAquarium,
    cutworkSwallow, glidingManta, pleatedPeacock, moonbranchStag, starlightDrifter]
    .map(schema => singleTransport(schema, `${schema.id}-consist`, `${schema.id}-paper`)),
  ...EXPANDED_TRANSPORT_CONSISTS,
  ...WATERCRAFT_CONSISTS,
  ...BUILDING_CONSISTS,
  ...OBJECT_CONSISTS,
]
