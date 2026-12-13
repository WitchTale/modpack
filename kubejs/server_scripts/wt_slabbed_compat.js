// Witch Tale (NeoForge 1.21.1 / KubeJS 7): совместимость с Slabbed 0.6.13-alpha.
// Подробный разбор: F:\Witch Tale\SLABBED_AUDIT.md
//
// У Slabbed нет ни рецептов, ни лута, ни тегов, ни конфига — всё работает на миксинах.
// Данными можно починить только одно: Slabbed определяет «плиту» как instanceof SlabBlock
// с свойством SlabBlock.TYPE, а намерение установки (BlockItemPlacementIntentMixin), якоря высоты
// (SlabAnchorAttachment) и физику Sable дополнительно требуют тег #minecraft:slabs
// (SlabSupport.isTaggedSlab). Любая плита, которой нет в теге, ставится и опускается
// не так, как остальные.
//
// Скрипт выполняется после create_andesite_only.js (порядок по имени файла), который в эре «none»
// снимает теги с @create и @copycats, поэтому возвращает плиты Create в тег.

const $BuiltInRegistries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
const $SlabBlock = Java.loadClass('net.minecraft.world.level.block.SlabBlock')

const SLAB_TAG = 'minecraft:slabs'

function collectSlabBlocks() {
  let result = []
  let blocks = $BuiltInRegistries.BLOCK
  let it = blocks.iterator()
  while (it.hasNext()) {
    let block = it.next()
    try {
      if (!(block instanceof $SlabBlock)) continue
      if (!block.defaultBlockState().hasProperty($SlabBlock.TYPE)) continue
      result.push(String(blocks.getKey(block)))
    } catch (e) {
      console.warn('[wt_slabbed_compat] пропущен блок ' + block + ': ' + e)
    }
  }
  return result
}

ServerEvents.tags('block', event => {
  let slabs = collectSlabBlocks()
  let added = 0
  for (let id of slabs) {
    event.add(SLAB_TAG, id)
    added++
  }
  console.info('[wt_slabbed_compat] ' + SLAB_TAG + ': обработано плит (SlabBlock с TYPE) = ' + added)
})
