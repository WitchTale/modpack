// Унификация рун: торговцы и лут выдают руны Iron's Spells 'n Spellbooks вместо камней мода Runes.
(() => {
  const STONE_TO_RUNE = {
    'runes:fire_stone': 'irons_spellbooks:fire_rune',
    'runes:frost_stone': 'irons_spellbooks:ice_rune',
    'runes:arcane_stone': 'irons_spellbooks:ender_rune',
    'runes:healing_stone': 'irons_spellbooks:holy_rune',
    'runes:lightning_stone': 'irons_spellbooks:lightning_rune',
    'runes:soul_stone': 'irons_spellbooks:blood_rune'
  }

  const ISS_RUNES = [
    'fire_rune', 'ice_rune', 'ender_rune', 'holy_rune', 'lightning_rune',
    'blood_rune', 'evocation_rune', 'nature_rune', 'arcane_rune', 'blank_rune'
  ].map(name => 'irons_spellbooks:' + name)

  ServerEvents.recipes(event => {
    event.remove({ mod: 'runes', not: { id: 'runes:rune_crafting_altar' } })
    Object.keys(STONE_TO_RUNE).forEach(stone => {
      event.replaceInput({}, stone, STONE_TO_RUNE[stone])
    })
  })

  ServerEvents.tags('item', event => {
    event.add('runes:runes', ISS_RUNES)
  })
})()
