// Create 6.0.10 (NeoForge 1.21.1 / KubeJS 7):
// Управляет кумулятивной прогрессией эпох Create (none -> andesite -> copper -> brass -> trains -> all).
// Активная эпоха читается из config/wtpack/eras.json (по умолчанию 'andesite').

const VALID_CREATE_ERAS = ['none', 'andesite', 'copper', 'brass', 'trains', 'all']
const CREATE_ERA_ORDER = {
  none: -1,
  andesite: 0,
  copper: 1,
  brass: 2,
  trains: 3,
  all: 4,
}

function readCreateEra() {
  let era = 'andesite'
  try {
    let EraConfig = Java.loadClass('com.witchtale.wtpack.EraConfig')
    if (EraConfig) {
      let synced = String(EraConfig.createEra()).trim().toLowerCase()
      if (VALID_CREATE_ERAS.indexOf(synced) !== -1) {
        return synced
      }
    }
  } catch (ignored) {
  }
  try {
    let eraConfig = JsonIO.read('config/wtpack/eras.json')
    if (eraConfig && eraConfig.createEra) {
      let candidate = String(eraConfig.createEra).trim().toLowerCase()
      if (VALID_CREATE_ERAS.indexOf(candidate) !== -1) {
        era = candidate
      } else {
        console.warn(`[WTPack] Unknown createEra '${candidate}' in config/wtpack/eras.json, falling back to 'andesite'`)
      }
    }
  } catch (err) {
    console.warn(`[WTPack] Failed to read config/wtpack/eras.json, falling back to 'andesite': ${err}`)
  }
  return era
}

global.CREATE_ERA = readCreateEra()
global.isCreateEraAtLeast = era => (CREATE_ERA_ORDER[global.CREATE_ERA] ?? 0) >= (CREATE_ERA_ORDER[era] ?? 99)

const CREATE_COLORS = [
  'white', 'orange', 'magenta', 'light_blue', 'yellow', 'lime', 'pink', 'gray',
  'light_gray', 'cyan', 'purple', 'blue', 'brown', 'green', 'red', 'black',
]

// 1. Андезитовая эра (базовая примитивная механика + copycat_panel/step для Copycats+)
const CREATE_ANDESITE_ITEMS = [
  // Материалы и компоненты
  'create:andesite_alloy',
  'create:andesite_alloy_block',
  'create:andesite_casing',
  'create:iron_sheet',
  'create:golden_sheet',
  'create:propeller',
  'create:whisk',
  'create:wheat_flour',
  'create:dough',
  'create:cinder_flour',
  'create:powdered_obsidian',
  'create:crushed_raw_iron',
  'create:crushed_raw_gold',
  'create:crushed_raw_copper',
  'create:experience_nugget',
  'create:experience_block',
  'create:tree_fertilizer',
  'create:copycat_panel',
  'create:copycat_step',

  // Генерация вращения
  'create:hand_crank',
  'create:water_wheel',
  'create:large_water_wheel',
  'create:windmill_bearing',
  'create:sail_frame',

  // Передача вращения
  'create:shaft',
  'create:cogwheel',
  'create:large_cogwheel',
  'create:andesite_encased_shaft',
  'create:andesite_encased_cogwheel',
  'create:andesite_encased_large_cogwheel',
  'create:gearbox',
  'create:vertical_gearbox',
  'create:clutch',
  'create:gearshift',
  'create:encased_chain_drive',
  'create:gantry_shaft',
  'create:gantry_carriage',
  'create:turntable',
  'create:speedometer',
  'create:stressometer',

  // Станки и обработка
  'create:millstone',
  'create:crushing_wheel',
  'create:mechanical_press',
  'create:mechanical_mixer',
  'create:basin',
  'create:mechanical_saw',
  'create:encased_fan',
  'create:nozzle',
  'create:mechanical_drill',
  'create:mechanical_plough',
  'create:mechanical_harvester',

  // Подвижные конструкции
  'create:rope_pulley',
  'create:mechanical_bearing',
  'create:mechanical_piston',
  'create:sticky_mechanical_piston',
  'create:piston_extension_pole',
  'create:linear_chassis',
  'create:secondary_linear_chassis',
  'create:radial_chassis',
  'create:sticker',
  'create:portable_storage_interface',
  'create:redstone_contact',
  'create:cart_assembler',
  'create:minecart_coupling',

  // Логистика
  'create:belt_connector',
  'create:chute',
  'create:depot',
  'create:andesite_funnel',
  'create:andesite_tunnel',
  'create:item_vault',
  'create:item_hatch',
  'create:weighted_ejector',

  // Инструменты и утилиты
  'create:wrench',
  'create:goggles',
  'create:super_glue',
  'create:filter',
  'create:analog_lever',
  'create:cuckoo_clock',
  'create:clipboard',
  'create:crafting_blueprint',

  // Декор
  'create:wooden_bracket',
  'create:metal_bracket',
  'create:andesite_ladder',
  'create:andesite_bars',
  'create:andesite_scaffolding',
  'create:andesite_door',

  // Горелка всполоха: нужна для варки зелий в алхимическом котле после входа в Нижний мир
  'create:empty_blaze_burner',
  'create:blaze_burner',
]

for (let color of CREATE_COLORS) {
  CREATE_ANDESITE_ITEMS.push(`create:${color}_sail`)
  CREATE_ANDESITE_ITEMS.push(`create:${color}_seat`)
}

// 2. Медная эра (+ жидкости, пар, горелка всполоха, медный декор и еда Create)
const CREATE_COPPER_ITEMS = [
  'create:copper_sheet',
  'create:copper_casing',
  'create:copper_nugget',
  'create:copper_backtank',
  'create:copper_diving_helmet',
  'create:copper_diving_boots',
  'create:copper_bars',
  'create:copper_door',
  'create:copper_ladder',
  'create:copper_scaffolding',
  'create:copper_valve_handle',

  // Жидкости и пар
  'create:fluid_pipe',
  'create:fluid_valve',
  'create:mechanical_pump',
  'create:fluid_tank',
  'create:hose_pulley',
  'create:item_drain',
  'create:spout',
  'create:portable_fluid_interface',
  'create:steam_engine',
  'create:steam_whistle',

  // Горелка всполоха (кекс всполоха остаётся в медной эре)
  'create:blaze_cake',
  'create:blaze_cake_base',

  // Еда и напитки Create
  'create:bar_of_chocolate',
  'create:chocolate_bucket',
  'create:chocolate_glazed_berries',
  'create:honey_bucket',
  'create:honeyed_apple',
  'create:builders_tea',
  'create:sweet_roll',
]

for (let color of CREATE_COLORS) {
  CREATE_COPPER_ITEMS.push(`create:${color}_valve_handle`)
}

for (let waxPrefix of ['', 'waxed_']) {
  for (let oxPrefix of ['', 'exposed_', 'weathered_', 'oxidized_']) {
    let base = `create:${waxPrefix}${oxPrefix}copper`
    CREATE_COPPER_ITEMS.push(
      `${base}_shingles`,
      `${base}_shingle_slab`,
      `${base}_shingle_stairs`,
      `${base}_tiles`,
      `${base}_tile_slab`,
      `${base}_tile_stairs`
    )
  }
}

// 3. Латунная эра (+ цинк, латунь, автоматизация, дробление, розовый кварц, схемы, палитры камней и окон)
const CREATE_BRASS_ITEMS = [
  'create:zinc_ore',
  'create:deepslate_zinc_ore',
  'create:raw_zinc',
  'create:raw_zinc_block',
  'create:zinc_ingot',
  'create:zinc_nugget',
  'create:zinc_block',
  'create:crushed_raw_zinc',

  'create:brass_ingot',
  'create:brass_nugget',
  'create:brass_sheet',
  'create:brass_block',
  'create:brass_casing',
  'create:brass_bars',
  'create:brass_door',
  'create:brass_ladder',
  'create:brass_scaffolding',
  'create:brass_encased_shaft',
  'create:brass_encased_cogwheel',
  'create:brass_encased_large_cogwheel',
  'create:brass_hand',
  'create:brass_funnel',
  'create:brass_tunnel',

  'create:deployer',
  'create:mechanical_arm',
  'create:mechanical_crafter',
  'create:crafter_slot_cover',
  'create:electron_tube',
  'create:precision_mechanism',
  'create:incomplete_precision_mechanism',
  'create:sequenced_gearshift',
  'create:rotation_speed_controller',
  'create:adjustable_chain_gearshift',
  'create:clockwork_bearing',
  'create:sand_paper',
  'create:red_sand_paper',
  'create:rose_quartz',
  'create:polished_rose_quartz',
  'create:rose_quartz_lamp',
  'create:rose_quartz_block',
  'create:rose_quartz_tiles',
  'create:small_rose_quartz_tiles',
  'create:flywheel',
  'create:smart_chute',
  'create:smart_fluid_pipe',
  'create:attribute_filter',
  'create:content_observer',
  'create:stockpile_switch',
  'create:placard',
  'create:redstone_link',
  'create:pulse_repeater',
  'create:pulse_extender',
  'create:pulse_timer',
  'create:powered_latch',
  'create:powered_toggle_latch',
  'create:linked_controller',
  'create:elevator_pulley',
  'create:elevator_contact',
  'create:mechanical_roller',
  'create:contraption_controls',
  'create:empty_schematic',
  'create:schematic',
  'create:schematic_and_quill',
  'create:schematic_table',
  'create:schematicannon',
  'create:extendo_grip',
  'create:potato_cannon',
  'create:wand_of_symmetry',
  'create:netherite_backtank',
  'create:netherite_diving_helmet',
  'create:netherite_diving_boots',
  'create:industrial_iron_block',
  'create:weathered_iron_block',
  'create:metal_girder',
  'create:peculiar_bell',
  'create:haunted_bell',
  'create:mysterious_cuckoo_clock',
]

for (let color of CREATE_COLORS) {
  CREATE_BRASS_ITEMS.push(`create:${color}_toolbox`)
}

const CREATE_MINERAL_STONES = ['asurine', 'crimsite', 'ochrum', 'veridium', 'limestone', 'scoria', 'scorchia']
for (let stone of CREATE_MINERAL_STONES) {
  CREATE_BRASS_ITEMS.push(`create:${stone}`)
}

const CREATE_PALETTE_STONES = [
  'andesite', 'asurine', 'calcite', 'crimsite', 'deepslate', 'diorite', 'dripstone',
  'granite', 'limestone', 'ochrum', 'scorchia', 'scoria', 'tuff', 'veridium',
]
for (let stone of CREATE_PALETTE_STONES) {
  CREATE_BRASS_ITEMS.push(
    `create:${stone}_pillar`,
    `create:layered_${stone}`,
    `create:cut_${stone}`,
    `create:cut_${stone}_slab`,
    `create:cut_${stone}_stairs`,
    `create:cut_${stone}_wall`,
    `create:polished_cut_${stone}`,
    `create:polished_cut_${stone}_slab`,
    `create:polished_cut_${stone}_stairs`,
    `create:polished_cut_${stone}_wall`,
    `create:cut_${stone}_bricks`,
    `create:cut_${stone}_brick_slab`,
    `create:cut_${stone}_brick_stairs`,
    `create:cut_${stone}_brick_wall`,
    `create:small_${stone}_bricks`,
    `create:small_${stone}_brick_slab`,
    `create:small_${stone}_brick_stairs`,
    `create:small_${stone}_brick_wall`
  )
}

const CREATE_WINDOW_MATERIALS = [
  'oak', 'spruce', 'birch', 'jungle', 'acacia', 'dark_oak', 'mangrove', 'cherry',
  'bamboo', 'crimson', 'warped', 'ornate_iron', 'industrial_iron', 'weathered_iron',
]
for (let mat of CREATE_WINDOW_MATERIALS) {
  CREATE_BRASS_ITEMS.push(`create:${mat}_window`, `create:${mat}_window_pane`)
}
for (let glass of ['framed_glass', 'horizontal_framed_glass', 'vertical_framed_glass', 'tiled_glass']) {
  CREATE_BRASS_ITEMS.push(`create:${glass}`, `create:${glass}_pane`)
}
CREATE_BRASS_ITEMS.push('create:framed_glass_door', 'create:framed_glass_trapdoor')

// 4. Эра поездов и логистики Create 6.0
const CREATE_TRAINS_ITEMS = [
  'create:railway_casing',
  'create:sturdy_sheet',
  'create:unprocessed_obsidian_sheet',
  'create:track',
  'create:incomplete_track',
  'create:track_station',
  'create:track_signal',
  'create:track_observer',
  'create:controls',
  'create:train_door',
  'create:train_trapdoor',
  'create:schedule',
  'create:controller_rail',

  'create:chain_conveyor',
  'create:package_frogport',
  'create:packager',
  'create:repackager',
  'create:package_filter',
  'create:stock_link',
  'create:stock_ticker',
  'create:redstone_requester',
  'create:factory_gauge',
  'create:transmitter',
  'create:shopping_list',
  'create:pulp',
  'create:cardboard',
  'create:cardboard_block',
  'create:bound_cardboard_block',
  'create:cardboard_helmet',
  'create:cardboard_chestplate',
  'create:cardboard_leggings',
  'create:cardboard_boots',
  'create:cardboard_sword',
  'create:display_link',
  'create:display_board',
  'create:nixie_tube',
  'create:andesite_table_cloth',
  'create:brass_table_cloth',
  'create:copper_table_cloth',
]

for (let color of CREATE_COLORS) {
  CREATE_TRAINS_ITEMS.push(
    `create:${color}_postbox`,
    `create:${color}_table_cloth`
  )
  if (color !== 'orange') {
    CREATE_TRAINS_ITEMS.push(`create:${color}_nixie_tube`)
  }
}

function buildKeptCreateSet(era) {
  if (era === 'none') {
    return new Set()
  }
  let order = CREATE_ERA_ORDER[era] ?? 0
  let kept = new Set()
  if (order >= CREATE_ERA_ORDER.andesite) {
    for (let id of CREATE_ANDESITE_ITEMS) kept.add(id)
  }
  if (order >= CREATE_ERA_ORDER.copper) {
    for (let id of CREATE_COPPER_ITEMS) kept.add(id)
  }
  if (order >= CREATE_ERA_ORDER.brass) {
    for (let id of CREATE_BRASS_ITEMS) kept.add(id)
  }
  if (order >= CREATE_ERA_ORDER.trains) {
    for (let id of CREATE_TRAINS_ITEMS) kept.add(id)
  }
  return kept
}

global.refreshCreateEra = () => {
  global.CREATE_ERA = readCreateEra()
  global.CREATE_KEPT_ITEMS = buildKeptCreateSet(global.CREATE_ERA)
  global.CREATE_ANDESITE_KEEP = global.CREATE_KEPT_ITEMS
  return global.CREATE_ERA
}

global.refreshCreateEra()
console.info(`[WTPack] Create era active: ${global.CREATE_ERA}`)

/**
 * Возвращает массив ID предметов Create, заблокированных в текущей эпохе.
 */
global.getRemovedCreateItems = () => {
  if (global.CREATE_ERA === 'all') {
    return []
  }
  let removed = []
  let allIds = Item.getTypeList()
  for (let i = 0; i < allIds.length; i++) {
    let id = String(allIds[i])
    if (id.startsWith('create:') && !global.CREATE_KEPT_ITEMS.has(id)) {
      removed.push(id)
    }
  }
  return removed
}

const COPYCAT_FLUID_ITEMS = [
  'copycats:copycat_fluid_pipe',
  'copycats:copycat_glass_fluid_pipe',
]

/**
 * Возвращает массив ID предметов Copycats+, заблокированных в текущей эпохе.
 * В эпохе 'none' убирает ВСЕ предметы Copycats+, в 'andesite' — жидкостные трубы.
 */
global.getRemovedCopycatItems = () => {
  if (global.CREATE_ERA === 'none') {
    let removed = []
    let allIds = Item.getTypeList()
    for (let i = 0; i < allIds.length; i++) {
      let id = String(allIds[i])
      if (id.startsWith('copycats:')) {
        removed.push(id)
      }
    }
    return removed
  }
  if (global.CREATE_ERA !== 'andesite') {
    return []
  }
  return COPYCAT_FLUID_ITEMS.filter(id => Item.exists(id))
}

// Фильтрация вкладок Create и Copycats+ в творческом режиме
StartupEvents.modifyCreativeTab('create:base', event => {
  if (global.refreshCreateEra() === 'all') return
  for (let id of global.getRemovedCreateItems()) {
    event.remove(id)
  }
})

StartupEvents.modifyCreativeTab('create:palettes', event => {
  if (global.refreshCreateEra() === 'all') return
  for (let id of global.getRemovedCreateItems()) {
    event.remove(id)
  }
})

for (let copycatTab of ['copycats:main', 'copycats:functional']) {
  StartupEvents.modifyCreativeTab(copycatTab, event => {
    global.refreshCreateEra()
    for (let id of global.getRemovedCopycatItems()) {
      event.remove(id)
    }
  })
}
