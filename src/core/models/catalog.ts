const labels: ReadonlyMap<string, [string, string]> = new Map([
  ['city-kit', ['组合场景', 'City kits']],
  ['commuter', ['通勤、货运与电车', 'Commuter, freight & trams']],
  ['shinkansen', ['高速与特急列车', 'High-speed & express']],
  ['steam', ['蒸汽机车', 'Steam locomotives']],
  ['freight', ['货运列车', 'Freight trains']],
  ['retro', ['复古车辆', 'Heritage vehicles']],
  ['tram', ['有轨电车', 'Trams']],
  ['bus', ['公交与客车', 'Buses & coaches']],
  ['vehicle', ['道路车辆', 'Road vehicles']],
  ['car', ['汽车', 'Cars']],
  ['truck', ['卡车', 'Trucks']],
  ['aircraft', ['飞机', 'Aircraft']],
  ['watercraft', ['船舶', 'Boats & ships']],
  ['spacecraft', ['航天', 'Spacecraft']],
  ['building', ['建筑', 'Buildings']],
  ['object', ['物品', 'Objects']],
  ['animal', ['动物', 'Animals']],
  ['custom', ['其他模型', 'Other models']]
])

export const modelGroups = ['city-kit', 'rail', 'road', 'aircraft', 'watercraft', 'spacecraft', 'building', 'object', 'animal', 'custom'] as const
export type ModelGroup = typeof modelGroups[number]

/** Browsing groups leave saved model and livery category IDs intact. */
export function modelCategoryGroup(category: string): ModelGroup {
  if (['commuter', 'shinkansen', 'steam', 'freight', 'retro', 'tram'].includes(category)) return 'rail'
  if (['bus', 'vehicle', 'car', 'truck'].includes(category)) return 'road'
  return modelGroups.find(group => group === category) || 'custom'
}

export function modelGroupLabel(group: ModelGroup, isZh: boolean): string {
  if (group === 'rail') return isZh ? '轨道交通' : 'Rail'
  if (group === 'road') return isZh ? '公路交通' : 'Road'
  return modelCategoryLabel(group, isZh)
}

export function modelCategoryLabel(category: string, isZh: boolean): string {
  return labels.get(category)?.[isZh ? 0 : 1] ?? category
}
export function difficultyLabel(difficulty:string,isZh:boolean):string {
  return ({easy:isZh?'入门':'Easy',medium:isZh?'中等':'Intermediate',hard:isZh?'进阶':'Advanced'} as Record<string,string>)[difficulty]||difficulty
}
const normalize=(text:string)=>text.normalize('NFKC').toLocaleLowerCase().replace(/[\p{P}\p{Z}\p{S}]/gu,'')
export function matchesCatalogQuery(query:string,fields:(string|undefined)[]):boolean {
  const haystack=normalize(fields.filter(Boolean).join(' '))
  return query.trim().split(/\s+/).every(word=>haystack.includes(normalize(word)))
}
