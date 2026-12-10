// Witch Tale (NeoForge 1.21.1 / KubeJS 7):
// Серверная часть тематического фильтра — заменяет рецепт hanging_pot на цепи,
// удаляет крафты и снимает теги с отфильтрованных несредневековых предметов.

ServerEvents.recipes(event => {
  // Сначала заменяем beautify:rope на minecraft:chain в рецепте подвесного горшка,
  // чтобы удаление рецептов с beautify:rope не удалило сам hanging_pot.
  event.replaceInput({ id: 'beautify:hanging_pot' }, 'beautify:rope', 'minecraft:chain')

  for (let id of global.getThematicRemovedItems()) {
    event.remove({ output: id })
    event.remove({ input: id })
  }
})

ServerEvents.tags('item', event => {
  for (let id of global.getThematicRemovedItems()) {
    event.removeAllTagsFrom(id)
  }
})
