// Witch Tale: рецепты и исправления тегов для актуальной сборки Witch Tale.
const DIO_NETHER_ORES = [
  { type: 'coal', ore: 'dio_nether_ore:nether_coal_ore', nugget: 'dio_extended_resources:coal_nugget' },
  { type: 'copper', ore: 'dio_nether_ore:nether_copper_ore', nugget: 'dio_extended_resources:copper_nugget' },
  { type: 'diamond', ore: 'dio_nether_ore:nether_diamond_ore', nugget: 'dio_extended_resources:diamond_nugget' },
  { type: 'emerald', ore: 'dio_nether_ore:nether_emerald_ore', nugget: 'dio_extended_resources:emerald_nugget' },
  { type: 'iron', ore: 'dio_nether_ore:nether_iron_ore', nugget: 'minecraft:iron_nugget' },
  { type: 'lapis', ore: 'dio_nether_ore:nether_lapis_ore', nugget: 'dio_extended_resources:lapis_nugget' },
  { type: 'redstone', ore: 'dio_nether_ore:nether_redstone_ore', nugget: 'dio_extended_resources:redstone_nugget' },
]

ServerEvents.recipes(event => {
  // Туф и кальцит: в сборке их негде добывать в нужном количестве. Крест-накрест, по два за крафт.
  event.shaped(Item.of('minecraft:tuff', 2), ['CB', 'BC'], {
    C: 'minecraft:cobblestone',
    B: 'minecraft:basalt',
  }).id('wtpack:tuff_from_cobblestone_and_basalt')

  event.shaped(Item.of('minecraft:calcite', 2), ['SB', 'BS'], {
    S: 'minecraft:stone',
    B: 'minecraft:bone_meal',
  }).id('wtpack:calcite_from_stone_and_bone_meal')

  // Nether Descent: сифианский стебель переплавляется в золотые самородки — бесконечный источник золота.
  event.remove({ id: 'netherdescent:gold_nugget_from_smelting' })
  event.remove({ id: 'netherdescent:gold_nugget_from_blasting' })

  // Адские руды dio_nether_ore в Create Crushing дают только самородки, без целых слитков/самоцветов.
  if (global.refreshCreateEra() !== 'none') {
    for (let entry of DIO_NETHER_ORES) {
      event.custom({
        type: 'create:crushing',
        ingredients: [{ item: entry.ore }],
        processing_time: 350,
        results: [
          { count: 2, id: entry.nugget },
          { chance: 0.5, count: 1, id: entry.nugget },
          { chance: 0.75, id: 'create:experience_nugget' },
          { chance: 0.125, id: 'minecraft:netherrack' },
        ],
      }).id(`wtpack:crushing/dio_nether_${entry.type}_ore`)
    }
  }
})

// Теги, унифицирующие тесто, овёс и начинки между кулинарными модами.
ServerEvents.tags('item', event => {
  // Тесто: объединяем c:dough и c:doughs без циклических ссылок и отсутствующих тегов.
  event.removeAll('c:dough')
  event.add('c:dough', '#c:foods/dough/wheat')
  event.add('c:dough', 'farm_and_charm:dough')
  event.add('c:dough', 'bakery:dough')
  event.removeAll('c:doughs')
  event.add('c:doughs', '#c:dough')

  // Овёс: объединяем теги урожая и зерна Farm & Charm в c:oats.
  event.add('c:oats', '#c:crops/oat')
  event.add('c:oats', '#c:grains/oats')

  // Начинка для голубцов Farmer's Delight / совместимых рецептов.
  event.add('farmersdelight:cabbage_roll_ingredients', '#c:foods/raw_meat')
  event.add('farmersdelight:cabbage_roll_ingredients', '#c:foods/safe_raw_fish')
  event.add('farmersdelight:cabbage_roll_ingredients', '#c:foods/vegetable')
  event.add('farmersdelight:cabbage_roll_ingredients', '#c:mushrooms')

  // Убираем адские руды dio_nether_ore из общих тегов #c:ores/<type>, чтобы Workstone и сторонние рецепты не давали целые слитки/самоцветы.
  for (let entry of DIO_NETHER_ORES) {
    event.remove(`c:ores/${entry.type}`, entry.ore)
  }
})
