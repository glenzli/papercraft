import { COLLECTION_CONSISTS } from '../core/schema/models/collections'
import { ANIMAL_ARTWORK } from './animalArtwork'
import { BUILDING_ARTWORK } from './buildingArtwork'
import { COLLECTION_LIVERY_PRESETS, COLLECTION_STOCK_LABELS } from './collectionLiveryPresets'
import { CITY_VEHICLE_ARTWORK } from './cityVehiclesArtwork'
import { DESKTOP_PRINTER_ARTWORK } from './desktopPrinterArtwork'
import { EXPANDED_TRANSPORT_ARTWORK } from './expandedTransportArtwork'
import { FUTURE_DISPLAY_ARTWORK } from './futureDisplayArtwork'
import { FICTIONAL_FLIGHT_ARTWORK } from './futureFlightArtwork'
import { HYDROFOIL_FERRY_ARTWORK } from './hydrofoilFerryArtwork'
import { HARBOR_CAR_ARTWORK } from './harborCarArtwork'
import { HARBOR_BLOCK_ARTWORK } from './harborBlocksArtwork'
import { HARBOR_DISTRICT_ARTWORK } from './harborDistrictArtwork'
import { HARBOR_CITY_ARTWORK } from './harborCityArtwork'
import { LARGE_SHIP_ARTWORK } from './largeShipArtwork'
import { LAUNCH_ARTWORK } from './launchArtwork'
import { MARS_ROTOR_SCOUT_ARTWORK } from './marsRotorScoutArtwork'
import { OBJECT_ARTWORK } from './objectArtwork'
import { ORBITAL_STRUCTURE_ARTWORK } from './orbitalStructureArtwork'
import { PAPER_DECOR_ARTWORK } from './paperDecorArtwork'
import { PAPER_FORMS_ARTWORK } from './paperFormsArtwork'
import { PAPER_WILDLIFE_ARTWORK } from './paperWildlifeArtwork'
import { ROVER_DETAIL_ARTWORK } from './roverDetailArtwork'
import { SPACE_EXPLORER_ARTWORK } from './spaceExplorerArtwork'
import { STATION_DISTRICT_ARTWORK } from './stationDistrictArtwork'
import { SUBSEA_ARTWORK } from './subseaArtwork'
import { SUSPENDED_MONORAIL_ARTWORK } from './suspendedMonorailArtwork'
import { TWIN_POD_FREIGHTER_ARTWORK } from './twinPodFreighterArtwork'
import { WATERCRAFT_ARTWORK } from './watercraftArtwork'
import { URBAN_DISTRICT_ARTWORK } from './urbanDistrictArtwork'
import { METROPOLIS_ARTWORK } from './metropolisArtwork'
import { JIHAI_LANDMARK_ARTWORK } from './jihaiLandmarkArtwork'
import { JIHAI_NEIGHBORHOOD_ARTWORK } from './jihaiNeighborhoodArtwork'
import { DESTINATION_ARTWORK } from './destinationArtwork'
import { LANDMARK_ARTWORK } from './landmarkArtwork'
import { LANDMARK_TERRAIN_ARTWORK } from './landmarkTerrainArtwork'
import { WORKSHOP_VEHICLE_ARTWORK } from './workshopVehicleArtwork'
import { WATERFRONT_AQUARIUM_ARTWORK } from './waterfrontAquariumArtwork'
import { WHALE_LILY_ARTWORK } from './whaleLilyArtwork'
import type { BakeOptions } from './textureBaker'
import type { TextureTheme } from './types'

type CollectionArtwork = {
  colors: TextureTheme['colors']
  paint: (slot: string, ctx: CanvasRenderingContext2D, colors: TextureTheme['colors'], theme: TextureTheme) => void
  pixelSize?: (slot: string) => readonly [number,number] | undefined
}

const artwork = new Map<string, CollectionArtwork>(Object.entries({
  ...HYDROFOIL_FERRY_ARTWORK,
  ...MARS_ROTOR_SCOUT_ARTWORK,
  ...TWIN_POD_FREIGHTER_ARTWORK,
  ...DESKTOP_PRINTER_ARTWORK,
  ...WATERFRONT_AQUARIUM_ARTWORK,
  ...EXPANDED_TRANSPORT_ARTWORK,
  ...ORBITAL_STRUCTURE_ARTWORK,
  ...FUTURE_DISPLAY_ARTWORK,
  ...FICTIONAL_FLIGHT_ARTWORK,
  ...LAUNCH_ARTWORK,
  ...ROVER_DETAIL_ARTWORK,
  ...SPACE_EXPLORER_ARTWORK,
  ...WATERCRAFT_ARTWORK,
  ...CITY_VEHICLE_ARTWORK,
  ...SUSPENDED_MONORAIL_ARTWORK,
  ...SUBSEA_ARTWORK,
  ...LARGE_SHIP_ARTWORK,
  ...BUILDING_ARTWORK,
  ...HARBOR_CITY_ARTWORK,
  ...HARBOR_DISTRICT_ARTWORK,
  ...HARBOR_BLOCK_ARTWORK,
  ...HARBOR_CAR_ARTWORK,
  ...URBAN_DISTRICT_ARTWORK,
  ...METROPOLIS_ARTWORK,
  ...JIHAI_LANDMARK_ARTWORK,
  ...JIHAI_NEIGHBORHOOD_ARTWORK,
  ...DESTINATION_ARTWORK,
  ...LANDMARK_ARTWORK,
  ...LANDMARK_TERRAIN_ARTWORK,
  ...WORKSHOP_VEHICLE_ARTWORK,
  ...STATION_DISTRICT_ARTWORK,
  ...OBJECT_ARTWORK,
  ...WHALE_LILY_ARTWORK,
  ...PAPER_DECOR_ARTWORK,
  ...PAPER_FORMS_ARTWORK,
  ...PAPER_WILDLIFE_ARTWORK,
  ...ANIMAL_ARTWORK,
}))

export function hasCollectionArtwork(id: string): boolean {
  return artwork.has(id)
}

export const COLLECTION_THEMES = COLLECTION_CONSISTS.flatMap<TextureTheme>(model => {
  const stock = {
    id: model.defaultThemeId!,
    name: '原始配色',
    nameEn: 'Original colors',
    description: model.name,
    descriptionEn: model.nameEn,
    ...COLLECTION_STOCK_LABELS[model.id],
    colors: artwork.get(model.id)!.colors,
  }
  const variants = COLLECTION_LIVERY_PRESETS[model.id] ?? []
  return [stock, ...variants].map(preset => ({
    ...preset,
    category: 'custom',
    liveryStyle: 'custom',
    compatibleCategories: [model.category],
    targetConsistIds: [model.id],
    stripes: { style: 'none', width: 0 },
  }))
})

export function bakeCollectionLivery(options: BakeOptions): Map<string, HTMLCanvasElement> | null {
  const painting = artwork.get(options.consistId ?? '')
  if (!painting || !options.surfaceSlots) return null
  const colors = options.useCustomColors
    ? { ...options.theme.colors, ...options.customColors }
    : options.theme.colors
  const canvases = new Map<string, HTMLCanvasElement>()
  for (const slot of options.surfaceSlots) {
    const canvas = document.createElement('canvas')
    const [width,height] = painting.pixelSize?.(slot) ?? [512,512]
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')!
    context.scale(canvas.width, canvas.height)
    context.fillStyle = colors.primary
    context.fillRect(0, 0, 1, 1)
    painting.paint(slot, context, colors, options.theme)
    canvases.set(slot, canvas)
  }
  return canvases
}
