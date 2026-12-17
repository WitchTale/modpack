// Witch Tale (NeoForge 1.21.1 / KubeJS 7):
// Клиентская часть тематического фильтра — скрывает отфильтрованные предметы в EMI/JEI/REI.

const HIDDEN_EXTRA_ITEMS = [
  // Legacy-камни мода Runes, заменённые рунами Iron's Spells (недоступны в выживании)
  'runes:fire_stone',
  'runes:frost_stone',
  'runes:arcane_stone',
  'runes:healing_stone',
  'runes:lightning_stone',
  'runes:soul_stone'
]

RecipeViewerEvents.removeEntriesCompletely('item', event => {
  for (let id of global.getThematicRemovedItems()) {
    event.remove(id)
  }
  for (let id of HIDDEN_EXTRA_ITEMS) {
    event.remove(id)
  }
})
