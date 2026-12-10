// Witch Tale (NeoForge 1.21.1 / KubeJS 7):
// Клиентская часть тематического фильтра — скрывает отфильтрованные предметы в EMI/JEI/REI.

RecipeViewerEvents.removeEntriesCompletely('item', event => {
  for (let id of global.getThematicRemovedItems()) {
    event.remove(id)
  }
})
