// Witch Tale (NeoForge 1.21.1 / KubeJS 7):
// Removes Enchantment Enhancements' 6 curses from #minecraft:non_treasure so they match
// vanilla curse behavior (loot-only, never rolled on the Enchanting Table for normal gear).
(() => {
  const EE_CURSES = [
    'enchantment_enhancements:detonation',
    'enchantment_enhancements:fading',
    'enchantment_enhancements:ignition',
    'enchantment_enhancements:midas',
    'enchantment_enhancements:rusting',
    'enchantment_enhancements:weighing',
  ]

  ServerEvents.tags('minecraft:enchantment', event => {
    for (let id of EE_CURSES) {
      event.remove('minecraft:non_treasure', id)
    }
    console.info('[wt_enchantment_balance] Removed ' + EE_CURSES.length + ' Enchantment Enhancements curses from #minecraft:non_treasure')
  })
})()
