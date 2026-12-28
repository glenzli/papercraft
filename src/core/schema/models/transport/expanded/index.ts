import { singleTransport } from '../physicalParts'
import { cityShuttleDistrict, districtRailcar, districtRailcarDisplay, districtShuttleBus } from './cityVehicles'
import { HARBOR_CARS } from './harborCars'
import { CONSTRUCTION_VEHICLE_SCHEMAS } from './constructionVehicles'
import { WORKSHOP_VEHICLE_SCHEMAS } from './workshopVehicles'
import { FUTURE_DISPLAYS } from './futureDisplays'
import { FICTIONAL_FLIGHT } from './futureFlight'
import { boxTruck, farmTractor, popTopCamper } from './road'
import { orbitalRocket } from './launchDisplay'
import { ORBITAL_STRUCTURES } from './orbitalStructures'
import { surveyRover } from './space'
import { SPACE_EXPLORERS } from './spaceExplorers'
import { suspendedMonorail } from './suspendedMonorail'

export const EXPANDED_TRANSPORT_CONSISTS = [
  boxTruck, farmTractor, popTopCamper, districtRailcar, districtRailcarDisplay, suspendedMonorail, districtShuttleBus, cityShuttleDistrict,
  ...HARBOR_CARS, ...CONSTRUCTION_VEHICLE_SCHEMAS, ...WORKSHOP_VEHICLE_SCHEMAS, ...ORBITAL_STRUCTURES, ...FUTURE_DISPLAYS,
  ...SPACE_EXPLORERS, surveyRover, orbitalRocket, ...FICTIONAL_FLIGHT,
]
  .map(schema => singleTransport(schema, `${schema.id}-consist`, `${schema.id}-paper`))
