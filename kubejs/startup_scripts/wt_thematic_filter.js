// Witch Tale (NeoForge 1.21.1 / KubeJS 7):
// Тематическая фильтрация несредневековых / современных предметов из модов сборки.

const MCW_COLORS = [
  'white', 'orange', 'magenta', 'light_blue', 'yellow', 'lime', 'pink', 'gray',
  'light_gray', 'cyan', 'purple', 'blue', 'brown', 'green', 'red', 'black',
]

const THEMATIC_REMOVED_PATTERNS = [
  // Additional Additions
  'additionaladditions:pocket_jukebox',
  'additionaladditions:glow_stick',
  'additionaladditions:wrench',
  'additionaladditions:barometer',
  'additionaladditions:tinted_redstone_lamp',

  // Beautify
  'beautify:lamp_light_bulb',
  'beautify:lamp_bamboo',
  'beautify:rope',
  'beautify:*_blinds',

  // Let's Do: Meadow
  'meadow:camera',
  'meadow:photo',
  'meadow:photo_frame',

  // Let's Do: Furniture
  'furniture:bin',
  'furniture:trash_bag',
  'furniture:cash_register',
  'furniture:steam_pipe',
  'furniture:steam_vent',
  'furniture:gramophone',
  'furniture:cphs_pride',
  'furniture:letsdo_theme',
  'furniture:copper_fish_tank',
  'furniture:iron_fish_tank',

  // Macaw's Lights (не трогаем *_paper_lamp, свечи, люстры и фонари)
  'mcwlights:*_ceiling_light',
  'mcwlights:*_ceiling_fan_light',
  'mcwlights:wall_lamp',
  'mcwlights:square_wall_lamp',
  'mcwlights:lava_lamp',
  'mcwlights:redstone_lamp_slab',
  'mcwlights:*garden_light',

  // Macaw's Windows (оставляем обычные *_shutter)
  'mcwwindows:*_blinds',
  'mcwwindows:*_louvered_shutter',
  'mcwwindows:metal_window',
  'mcwwindows:metal_window2',
  'mcwwindows:metal_pane_window',
  'mcwwindows:metal_four_window',
  'mcwwindows:one_way_glass',
  'mcwwindows:one_way_glass_pane',

  // Macaw's Doors
  'mcwdoors:garage_*_door',
  'mcwdoors:garage_remote',
  'mcwdoors:metal_door',
  'mcwdoors:metal_hospital_door',
  'mcwdoors:metal_reinforced_door',
  'mcwdoors:metal_warning_door',
  'mcwdoors:metal_windowed_door',
  'mcwdoors:store_door',
  'mcwdoors:sliding_glass_door',
  'mcwdoors:*_modern_door',

  // Macaw's Trapdoors
  'mcwtrpdoors:metal_trapdoor',
  'mcwtrpdoors:metal_full_trapdoor',
  'mcwtrpdoors:metal_warning_trapdoor',

  // Macaw's Fences & Walls
  'mcwfences:modern_*_wall',
  'mcwfences:*_wired_fence',
  'mcwfences:mesh_metal_fence',
  'mcwfences:mesh_metal_fence_gate',
  'mcwfences:expanded_mesh_metal_fence',

  // Macaw's Bridges
  'mcwbridges:glass_bridge*',
  'mcwbridges:*_rail_bridge*',

  // Another Furniture
  'another_furniture:service_bell',

  // Supplementaries (оставляем create:wrench и колчаны Archers)
  'supplementaries:wrench',
  'supplementaries:quiver',
]

for (let color of MCW_COLORS) {
  THEMATIC_REMOVED_PATTERNS.push(`mcwlights:${color}_lamp`)
}

global.THEMATIC_REMOVED_PATTERNS = THEMATIC_REMOVED_PATTERNS

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

const exactSet = new Set()
const regexMatchers = []
for (let pattern of THEMATIC_REMOVED_PATTERNS) {
  if (pattern.indexOf('*') === -1) {
    exactSet.add(pattern)
  } else {
    let regexStr = '^' + pattern.split('*').map(escapeRegex).join('.*') + '$'
    regexMatchers.push(new RegExp(regexStr))
  }
}

function matchesThematicFilter(id) {
  if (exactSet.has(id)) return true
  for (let i = 0; i < regexMatchers.length; i++) {
    if (regexMatchers[i].test(id)) return true
  }
  return false
}

/**
 * Раскрывает global.THEMATIC_REMOVED_PATTERNS по зарегистрированным предметам Item.getTypeList().
 */
global.getThematicRemovedItems = () => {
  let removed = []
  let allIds = Item.getTypeList()
  for (let i = 0; i < allIds.length; i++) {
    let id = String(allIds[i])
    if (matchesThematicFilter(id)) {
      removed.push(id)
    }
  }
  return removed
}
