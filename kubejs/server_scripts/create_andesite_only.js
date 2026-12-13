// Create 6.0.10 (NeoForge 1.21.1 / KubeJS 7):
// Серверная часть — управляет рецептами, тегами и генерацией руд/камней в соответствии с global.CREATE_ERA.

ServerEvents.recipes(event => {
  let era = global.refreshCreateEra()

  // 1. В андезитовой и медной эрах переводим крафты Copycats+ с create:zinc_ingot на андезитовый сплав
  //    ДО удаления рецептов с цинком (41 камнерезный рецепт с #c:ingots/zinc переписан ниже в generateData).
  if (era === 'andesite' || era === 'copper') {
    event.replaceInput({ mod: 'copycats' }, '#c:ingots/zinc', 'create:andesite_alloy')
    event.replaceInput({ mod: 'copycats' }, 'create:zinc_ingot', 'create:andesite_alloy')
  }

  if (era === 'all') return

  if (era === 'none') {
    event.remove({ mod: 'create' })
    event.remove({ mod: 'copycats' })
    event.remove({ id: 'manual_labour:workstone/brass_ingot_to_brass_sheet' })
  }

  // 2. Отключаем типы рецептов станков, ещё не открытых в текущей эпохе
  let disabledTypes = []
  if (era === 'none') {
    disabledTypes.push(
      'create:conversion',
      'create:crushing',
      'create:cutting',
      'create:milling',
      'create:basin',
      'create:mixing',
      'create:compacting',
      'create:pressing',
      'create:sandpaper_polishing',
      'create:splashing',
      'create:haunting',
      'create:deploying',
      'create:filling',
      'create:emptying',
      'create:item_application',
      'create:mechanical_crafting',
      'create:sequenced_assembly',
      'create:toolbox_dyeing',
      'create:item_copying'
    )
  } else {
    if (era === 'andesite') {
      disabledTypes.push('create:filling', 'create:emptying')
    }
    if (era === 'andesite' || era === 'copper') {
      disabledTypes.push(
        'create:deploying',
        'create:mechanical_crafting',
        'create:sequenced_assembly',
        'create:sandpaper_polishing',
        'create:toolbox_dyeing',
        'create:item_copying'
      )
    }
  }
  for (let type of disabledTypes) {
    event.remove({ type: type })
  }

  // 3. Удаляем рецепты, связанные с заблокированными предметами Create и Copycats+
  let removedItems = global.getRemovedCreateItems().concat(global.getRemovedCopycatItems())
  for (let id of removedItems) {
    event.remove({ output: id })
    event.remove({ input: id })
  }

  // 4. Точечно убираем рецепты Create с цинком, нагревом или заблокированными жидкостями/сплавами
  let extraRemovedIds = []

  if (era === 'andesite' || era === 'copper') {
    extraRemovedIds.push(
      'create:crafting/materials/andesite_alloy_from_zinc',
      'create:mixing/andesite_alloy_from_zinc',
      'create:crafting/kinetics/encased_chain_drive_from_zinc',
      'create:crafting/appliances/chain_from_zinc',
      'create:mixing/brass_ingot',
      'create:mixing/lava_from_cobble',
      'manual_labour:workstone/brass_ingot_to_brass_sheet'
    )
  }

  if (era === 'andesite') {
    extraRemovedIds.push(
      'create:mixing/chocolate',
      'create:mixing/chocolate_melting',
      'create:mixing/honey',
      'create:mixing/tea',
      'create:compacting/blaze_cake',
      'create:compacting/chocolate',
      'create:compacting/honey'
    )
  }

  if (era === 'andesite' || era === 'copper' || era === 'brass') {
    extraRemovedIds.push('create:mixing/cardboard_pulp')
  }

  for (let recipeId of extraRemovedIds) {
    event.remove({ id: recipeId })
  }

  // В андезитовой и медной эрах механические крафтеры ещё закрыты — даём средневековый крафт дробильных колёс
  if (era === 'andesite' || era === 'copper') {
    event.shaped(Item.of('create:crushing_wheel', 2), ['ASA', 'SWS', 'ASA'], {
      A: 'create:andesite_alloy',
      S: '#c:stones',
      W: 'create:large_cogwheel',
    }).id('wtpack:crushing_wheel_andesite')
  }
})

// Снимаем все теги с заблокированных предметов Create и Copycats+
ServerEvents.tags('item', event => {
  let era = global.refreshCreateEra()
  if (era === 'all') return
  if (era === 'none') {
    event.removeAllTagsFrom('@create', '@copycats')
  }
  let removedItems = global.getRemovedCreateItems().concat(global.getRemovedCopycatItems())
  for (let id of removedItems) {
    event.removeAllTagsFrom(id)
  }
})

ServerEvents.tags('block', event => {
  if (global.refreshCreateEra() === 'none') {
    event.removeAllTagsFrom('@create', '@copycats')
  }
})

ServerEvents.tags('fluid', event => {
  if (global.refreshCreateEra() === 'none') {
    event.removeAllTagsFrom('@create')
  }
})

// Отключаем генерацию цинковой руды и декоративных камней Create до открытия латунной эры,
// а также переводим 41 камнерезный рецепт Copycats+ и create:copycat_{panel,step} с #c:ingots/zinc
// на create:andesite_alloy на уровне датапака (до парсинга рецептов KubeJS, чтобы #c:ingots/zinc не давал пустой тег).
const COPYCAT_STONECUTTING_OVERRIDES = [
  ['create:recipe/copycat_panel_from_ingots_zinc_stonecutting', 'create:copycat_panel', 4],
  ['create:recipe/copycat_step_from_ingots_zinc_stonecutting', 'create:copycat_step', 4],
  ['copycats:recipe/stonecutting/copycat_beam', 'copycats:copycat_beam', 4],
  ['copycats:recipe/stonecutting/copycat_block', 'copycats:copycat_block', 1],
  ['copycats:recipe/stonecutting/copycat_board', 'copycats:copycat_board', 8],
  ['copycats:recipe/stonecutting/copycat_byte', 'copycats:copycat_byte', 8],
  ['copycats:recipe/stonecutting/copycat_byte_panel', 'copycats:copycat_byte_panel', 16],
  ['copycats:recipe/stonecutting/copycat_corner_slice', 'copycats:copycat_corner_slice', 16],
  ['copycats:recipe/stonecutting/copycat_door', 'copycats:copycat_door', 1],
  ['copycats:recipe/stonecutting/copycat_fence', 'copycats:copycat_fence', 1],
  ['copycats:recipe/stonecutting/copycat_fence_gate', 'copycats:copycat_fence_gate', 1],
  ['copycats:recipe/stonecutting/copycat_flat_pane', 'copycats:copycat_flat_pane', 8],
  ['copycats:recipe/stonecutting/copycat_folding_door', 'copycats:copycat_folding_door', 1],
  ['copycats:recipe/stonecutting/copycat_ghost_block', 'copycats:copycat_ghost_block', 1],
  ['copycats:recipe/stonecutting/copycat_half_layer', 'copycats:copycat_half_layer', 16],
  ['copycats:recipe/stonecutting/copycat_half_panel', 'copycats:copycat_half_panel', 8],
  ['copycats:recipe/stonecutting/copycat_heavy_weighted_pressure_plate', 'copycats:copycat_heavy_weighted_pressure_plate', 2],
  ['copycats:recipe/stonecutting/copycat_iron_trapdoor', 'copycats:copycat_iron_trapdoor', 2],
  ['copycats:recipe/stonecutting/copycat_ladder', 'copycats:copycat_ladder', 6],
  ['copycats:recipe/stonecutting/copycat_layer', 'copycats:copycat_layer', 8],
  ['copycats:recipe/stonecutting/copycat_light_weighted_pressure_plate', 'copycats:copycat_light_weighted_pressure_plate', 2],
  ['copycats:recipe/stonecutting/copycat_pane', 'copycats:copycat_pane', 8],
  ['copycats:recipe/stonecutting/copycat_shaft', 'copycats:copycat_shaft', 4],
  ['copycats:recipe/stonecutting/copycat_slab', 'copycats:copycat_slab', 2],
  ['copycats:recipe/stonecutting/copycat_slice', 'copycats:copycat_slice', 16],
  ['copycats:recipe/stonecutting/copycat_sliding_door', 'copycats:copycat_sliding_door', 1],
  ['copycats:recipe/stonecutting/copycat_slope', 'copycats:copycat_slope', 2],
  ['copycats:recipe/stonecutting/copycat_slope_layer', 'copycats:copycat_slope_layer', 8],
  ['copycats:recipe/stonecutting/copycat_stacked_half_layer', 'copycats:copycat_stacked_half_layer', 16],
  ['copycats:recipe/stonecutting/copycat_stairs', 'copycats:copycat_stairs', 1],
  ['copycats:recipe/stonecutting/copycat_stone_button', 'copycats:copycat_stone_button', 4],
  ['copycats:recipe/stonecutting/copycat_stone_pressure_plate', 'copycats:copycat_stone_pressure_plate', 4],
  ['copycats:recipe/stonecutting/copycat_trapdoor', 'copycats:copycat_trapdoor', 4],
  ['copycats:recipe/stonecutting/copycat_vertical_half_layer', 'copycats:copycat_vertical_half_layer', 16],
  ['copycats:recipe/stonecutting/copycat_vertical_slice', 'copycats:copycat_vertical_slice', 16],
  ['copycats:recipe/stonecutting/copycat_vertical_slope', 'copycats:copycat_vertical_slope', 2],
  ['copycats:recipe/stonecutting/copycat_vertical_stairs', 'copycats:copycat_vertical_stairs', 1],
  ['copycats:recipe/stonecutting/copycat_vertical_step', 'copycats:copycat_vertical_step', 4],
  ['copycats:recipe/stonecutting/copycat_wall', 'copycats:copycat_wall', 1],
  ['copycats:recipe/stonecutting/copycat_wooden_button', 'copycats:copycat_wooden_button', 4],
  ['copycats:recipe/stonecutting/copycat_wooden_pressure_plate', 'copycats:copycat_wooden_pressure_plate', 4],
]

ServerEvents.generateData('after_mods', event => {
  let era = global.refreshCreateEra()
  if (era === 'none' || era === 'andesite' || era === 'copper') {
    let emptyModifier = { type: 'neoforge:none' }
    event.json('create:neoforge/biome_modifier/zinc_ore', emptyModifier)
    event.json('create:neoforge/biome_modifier/striated_ores_overworld', emptyModifier)
    event.json('create:neoforge/biome_modifier/striated_ores_nether', emptyModifier)
  }

  if (era === 'andesite' || era === 'copper') {
    for (let entry of COPYCAT_STONECUTTING_OVERRIDES) {
      event.json(entry[0], {
        type: 'minecraft:stonecutting',
        ingredient: { item: 'create:andesite_alloy' },
        result: { id: entry[1], count: entry[2] },
      })
    }
  }
})
