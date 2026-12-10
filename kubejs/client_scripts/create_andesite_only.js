// Create 6.0.10 (NeoForge 1.21.1 / KubeJS 7):
// Клиентская часть — скрывает заблокированные предметы, жидкости и категории рецептов в EMI/JEI/REI.

RecipeViewerEvents.removeEntriesCompletely('item', event => {
  if (global.refreshCreateEra() === 'all') return
  for (let id of global.getRemovedCreateItems()) {
    event.remove(id)
  }
  for (let id of global.getRemovedCopycatItems()) {
    event.remove(id)
  }
})

RecipeViewerEvents.removeEntriesCompletely('fluid', event => {
  if (global.refreshCreateEra() === 'andesite') {
    event.remove('create:chocolate')
    event.remove('create:honey')
    event.remove('create:tea')
    event.remove('create:potion')
  }
})

RecipeViewerEvents.removeCategories(event => {
  let era = global.refreshCreateEra()
  let removedCategories = []

  if (era === 'andesite') {
    removedCategories.push(
      'create:spout_filling',
      'create:draining',
      'create:automatic_brewing'
    )
  }
  if (era === 'andesite' || era === 'copper') {
    removedCategories.push(
      'create:crushing',
      'create:deploying',
      'create:sandpaper_polishing',
      'create:mechanical_crafting',
      'create:sequenced_assembly',
      'create:mystery_conversion'
    )
  }

  if (removedCategories.length > 0) {
    event.remove(removedCategories)
  }
})
