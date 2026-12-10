import { singleTransport } from '../physicalParts'
import { FUTURE_DISPLAYS } from './futureDisplays'
import { FICTIONAL_FLIGHT } from './futureFlight'
import { boxTruck, farmTractor, popTopCamper } from './road'
import { orbitalRocket } from './launchDisplay'
import { ORBITAL_STRUCTURES } from './orbitalStructures'
import { surveyRover } from './space'
import { SPACE_EXPLORERS } from './spaceExplorers'

export const EXPANDED_TRANSPORT_CONSISTS = [
  boxTruck, farmTractor, popTopCamper, ...ORBITAL_STRUCTURES, ...FUTURE_DISPLAYS,
  ...SPACE_EXPLORERS, surveyRover, orbitalRocket, ...FICTIONAL_FLIGHT,
]
  .map(schema => singleTransport(schema, `${schema.id}-consist`, `${schema.id}-paper`))
