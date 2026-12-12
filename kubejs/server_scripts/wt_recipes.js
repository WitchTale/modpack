// Witch Tale: рецепты и исправления тегов для активной сборки (143 мода).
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
})
