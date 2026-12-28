import assert from 'node:assert/strict'
import { CITY_KITS, cityKitCounts, cityKitFromSearch } from '../src/core/models/cityKits'
import { CONSIST_REGISTRY } from '../src/core/models/consistManager'
import { PRESET_THEMES } from '../src/texture/presetThemes'
import { COLLECTION_LIVERY_PRESETS } from '../src/texture/collectionLiveryPresets'
import { matchesCatalogQuery, modelCategoryGroup, modelCategoryLabel } from '../src/core/models/catalog'
import { isLiveryCompatible } from '../src/core/schema/liverySchema'
import { ModelRepository } from '../src/core/models/modelRepository'
import { buildPapercraftZipPackage } from '../src/core/schema/papercraftFormat'
import { createModelDraft } from '../src/components/editor/useModelDrafts'

assert.ok(matchesCatalogQuery('rapit',['南海 Rapi:t 50000系']))
assert.ok(matchesCatalogQuery('Haruka 281',['Haruka 281系 · 精细版']))
assert.ok(matchesCatalogQuery('black warrior',['BLACK-WARRIOR']))
assert.ok(!matchesCatalogQuery('飞机',['Haruka 281']))
assert.equal(modelCategoryLabel('unlisted-future-category',true),'unlisted-future-category','Future imported categories remain visible')
assert.equal(modelCategoryGroup('unlisted-future-category'),'custom')
assert.equal(modelCategoryGroup('steam'),'rail')
assert.equal(modelCategoryGroup('city-kit'),'city-kit')
assert.equal(modelCategoryLabel('city-kit', true), '组合场景')
assert.equal(modelCategoryGroup('truck'),'road')
assert.equal(modelCategoryLabel('spacecraft',true),'航天')
assert.equal(modelCategoryLabel('animal',false),'Animals')
assert.ok(!isLiveryCompatible({targetCategory:'shinkansen',targetConsistIds:['haruka-kitty-consist']},'e5-consist','shinkansen'),'An explicit binding cannot be bypassed by matching category')
assert.ok(isLiveryCompatible({targetCategory:'shinkansen',targetConsistIds:[]},'e5-consist','shinkansen'))
assert.ok(!isLiveryCompatible({targetCategory:'bus',targetConsistIds:[]},'e5-consist','shinkansen'))
assert.ok(isLiveryCompatible({targetCategory:'all',targetConsistIds:[]},'future-model','spacecraft'))
const repo=new ModelRepository(),theme=PRESET_THEMES[0],target=theme.targetConsistIds![0]
repo.registerDynamicLiveries(target,[{...theme,name:'First import'}])
repo.registerDynamicLiveries(target,[{...theme,name:'Updated import'}])
assert.equal(repo.getAllLiveriesForConsist(target).filter(t=>t.id===theme.id).length,1)
assert.equal(repo.getAllLiveriesForConsist(target).find(t=>t.id===theme.id)?.name,'Updated import')
for(const model of CONSIST_REGISTRY){assert.ok(model.nameEn);assert.ok(model.descriptionEn);assert.equal(createModelDraft(model).theme.id,model.defaultThemeId);assert.ok(repo.getAllLiveriesForConsist(model.id).length>0)}
const future={...CONSIST_REGISTRY[0],id:'future-spacecraft',category:'spacecraft',defaultThemeId:undefined}
assert.equal(createModelDraft(future).theme.id,'plain-paper','Unknown models do not inherit an unrelated bus livery')
assert.equal(new Set(CONSIST_REGISTRY.map(m=>m.id)).size,CONSIST_REGISTRY.length)
assert.equal(new Set(PRESET_THEMES.map(t=>t.id)).size,PRESET_THEMES.length)
for (const [modelId, presets] of Object.entries(COLLECTION_LIVERY_PRESETS)) {
  assert.ok(repo.getConsist(modelId), `Unregistered livery target ${modelId}`)
  const available = repo.getAllLiveriesForConsist(modelId)
  for (const preset of presets ?? []) {
    const livery = available.find(theme => theme.id === preset.id)
    assert.deepEqual(livery?.targetConsistIds, [modelId])
    assert.deepEqual(livery?.colors,preset.colors)
    assert.ok(livery?.nameEn && livery.descriptionEn)
  }
}
const beginnerRescue = repo.getConsist('coast-rescue-launch-consist')!
const rescueLiveries = repo.getAllLiveriesForConsist(beginnerRescue.id)
assert.equal(rescueLiveries.length,3)
const rescuePackage = await buildPapercraftZipPackage(beginnerRescue,rescueLiveries)
const rescueImport = await new ModelRepository().loadFromFile({arrayBuffer:()=>rescuePackage.arrayBuffer()} as File)
assert.ok(rescueImport.success,rescueImport.error)
assert.deepEqual(rescueImport.bundledThemes?.map(({id,colors})=>({id,colors})),rescueLiveries.map(({id,colors})=>({id,colors})))

const original=CONSIST_REGISTRY.find(model=>model.assembly?.type==='single')!
const renamed={...original,name:'更新后的模型',description:'Imported metadata'}
const modelBlob=await buildPapercraftZipPackage(renamed)
const imported=await repo.loadFromFile({arrayBuffer:()=>modelBlob.arrayBuffer()} as File)
assert.ok(imported.success,imported.error)
assert.equal(repo.getManifest().filter(model=>model.id===original.id).length,1)
assert.equal(repo.getManifest().find(model=>model.id===original.id)?.name,renamed.name)
assert.equal(repo.getManifest().find(model=>model.id===original.id)?.isCustom,true)

const retiredWatchId = 'sport-smartwatch-dock-consist'
const retiredWatch = repo.getConsist(retiredWatchId)
assert.ok(retiredWatch, 'Existing links still resolve to the watch')
assert.ok(!repo.getManifest().some(model => model.id === retiredWatchId), 'The preset watch is hidden from the library')
const watchPackage = await buildPapercraftZipPackage(retiredWatch)
const watchImport = await repo.loadFromFile({ arrayBuffer: () => watchPackage.arrayBuffer() } as File)
assert.ok(watchImport.success, watchImport.error)
assert.equal(repo.getManifest().find(model => model.id === retiredWatchId)?.isCustom, true)
const legacyRailcar = repo.getConsist('district-commuter-railcar-consist')
assert.ok(legacyRailcar, 'Existing street-scale railcar links still resolve')
assert.ok(repo.getManifest().some(model=>model.id==='district-commuter-railcar-display-consist'))
assert.ok(!repo.getManifest().some(model=>model.id===legacyRailcar.id), 'Only the full-size Yunqiao model is listed')
assert.ok(repo.getManifest().some(model=>model.id==='lanwan-suspended-monorail-consist'))
const cityReplacements = [
  'district-shuttle-minibus', 'district-corner-bookshop', 'district-pocket-park',
  'city-elevated-station', 'city-rail-viaduct', 'city-bus-stop', 'city-footbridge',
]
for (const id of cityReplacements) {
  assert.ok(repo.getConsist(`${id}-consist`), 'Existing 1:160 links still resolve')
  assert.ok(!repo.getManifest().some(model => model.id === `${id}-consist`), 'One visible entry per city module')
  assert.ok(repo.getManifest().some(model => model.id === `${id}-district-consist`))
}
const cityFinishes=['city-elevated-station-district','city-rail-viaduct-district','city-bus-stop-district',
  'city-footbridge-district','city-rail-straight','city-rail-curve','city-rail-riser','city-inset-track-street',
  'district-shuttle-minibus-district','district-corner-bookshop-district','district-pocket-park-district',
  'district-commuter-railcar-display','hk-tram'].map(id=>createModelDraft(repo.getConsist(`${id}-consist`)!).theme.colors)
assert.equal(new Set(cityFinishes.map(colors => colors.accent)).size, 3, 'Rail, architecture and street vehicles have separate accents')
assert.equal(cityFinishes[8].accent, cityFinishes[12].accent, 'Bus and tram share the blue-gray street accent')
assert.equal(new Set(cityFinishes.map(colors=>colors.frame)).size,1,'Window frames and structural trim share the district charcoal')
assert.ok(repo.getAllLiveriesForConsist('hk-tram-consist').some(theme=>theme.id==='hk-tram-green'))
for (const kit of CITY_KITS) {
  assert.equal(cityKitFromSearch(`?lang=en&kit=${kit.id}`), kit)
  const manifest = new Set(repo.getManifest().map(model => model.id))
  assert.ok(kit.placements.every(({ modelId }) => manifest.has(modelId)))
  assert.equal([...cityKitCounts(kit).values()].reduce((sum, count) => sum + count, 0), kit.placements.length)
}
const publicSpaces = ['district-pocket-park-district-consist', 'city-harbor-canopy-square-consist', 'city-harbor-terrace-garden-consist']
for (const id of publicSpaces) assert.equal(cityKitCounts(CITY_KITS[0]).get(id), 1)
for (const id of ['city-harbor-primary-school','city-harbor-school-grounds','city-harbor-north-grove',
  'city-harbor-station-plaza','city-harbor-rain-garden','city-harbor-parking-court']) {
  assert.equal(cityKitCounts(CITY_KITS[0]).get(`${id}-consist`), 1)
}
for (const id of ['harbor-city-hatch','harbor-city-estate','harbor-city-taxi','harbor-city-van',
  'compact-hatchback','utility-pickup','city-box-truck']) {
  const themes = repo.getAllLiveriesForConsist(`${id}-consist`)
  assert.ok(themes.length >= 3, `${id}: finishes must be selectable from the library`)
  assert.equal(new Set(themes.map(theme => theme.colors.primary)).size, themes.length)
}
for (const id of ['district-corner-bookshop-district', 'city-harbor-office', 'city-harbor-market', 'city-harbor-cafe',
  'city-harbor-hotel', 'city-harbor-post-office', 'city-harbor-rowhouses', 'city-harbor-workshops', 'city-harbor-sports-hall',
  'city-harbor-apartments', 'city-harbor-fire-station', 'city-harbor-food-court']) {
  assert.equal(cityKitCounts(CITY_KITS[0]).get(`${id}-consist`), 1)
}
assert.ok(CITY_KITS[0].placements.length >= CITY_KITS[1].placements.length * 2)
assert.equal(cityKitFromSearch('?kit=missing'), undefined)
console.log('PASS catalog: search, future categories, explicit livery bindings, replacement imports, retired presets and model defaults')
