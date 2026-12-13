// Witch Tale (NeoForge 1.21.1 / KubeJS 7):
// Окисление любых WeatheringCopper-блоков (ваниль, VanillaBackport, Create, wtvanilla:copper_rail)
// при ПКМ медной патиной (additionaladditions:copper_patina).
// Примечание: дроп copper_patina при соскабливании топором уже реализован нативно в additionaladditions
// через AxeItemMixin (@At FIELD SoundEvents.AXE_SCRAPE), включая wtvanilla:*_copper_rail.

const COPPER_PATINA_ID = 'additionaladditions:copper_patina'
const LEVEL_EVENT_SCRAPE_PARTICLES = 3005

const $RightClickBlock = Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerInteractEvent$RightClickBlock')
const $ServerLevel = Java.loadClass('net.minecraft.server.level.ServerLevel')
const $ServerPlayer = Java.loadClass('net.minecraft.server.level.ServerPlayer')
const $WeatheringCopper = Java.loadClass('net.minecraft.world.level.block.WeatheringCopper')
const $DoorBlock = Java.loadClass('net.minecraft.world.level.block.DoorBlock')
const $DoubleBlockHalf = Java.loadClass('net.minecraft.world.level.block.state.properties.DoubleBlockHalf')
const $SoundEvents = Java.loadClass('net.minecraft.sounds.SoundEvents')
const $SoundSource = Java.loadClass('net.minecraft.sounds.SoundSource')
const $ParticleTypes = Java.loadClass('net.minecraft.core.particles.ParticleTypes')
const $InteractionResult = Java.loadClass('net.minecraft.world.InteractionResult')
const $CriteriaTriggers = Java.loadClass('net.minecraft.advancements.CriteriaTriggers')

function spawnOxidationParticles(level, pos) {
  level.levelEvent(null, LEVEL_EVENT_SCRAPE_PARTICLES, pos, 0)
  level.sendParticles(
    $ParticleTypes.HAPPY_VILLAGER,
    pos.getX() + 0.5,
    pos.getY() + 0.5,
    pos.getZ() + 0.5,
    8,
    0.35,
    0.35,
    0.35,
    0.05
  )
}

function applyCopperOxidation(level, pos, state, nextState) {
  let block = state.getBlock()
  if (block instanceof $DoorBlock && state.hasProperty($DoorBlock.HALF)) {
    let half = state.getValue($DoorBlock.HALF)
    let otherPos = half === $DoubleBlockHalf.LOWER ? pos.above() : pos.below()
    let otherState = level.getBlockState(otherPos)
    if (otherState.is(block) && otherState.hasProperty($DoorBlock.HALF)) {
      let otherNextOpt = block.getNext(otherState)
      if (otherNextOpt && otherNextOpt.isPresent()) {
        // Сначала обновляем вторую половину двери без проверки формы соседа (UPDATE_CLIENTS | UPDATE_KNOWN_SHAPE),
        // затем основную с полным обновлением соседей, чтобы дверь не разрушилась в момент смены блока.
        level.setBlock(otherPos, otherNextOpt.get(), 18)
        level.setBlock(pos, nextState, 11)
        level.updateNeighborsAt(otherPos, nextState.getBlock())
        spawnOxidationParticles(level, otherPos)
        return
      }
    }
  }
  level.setBlock(pos, nextState, 11)
}

NativeEvents.onEvent($RightClickBlock, event => {
  if (event.isCanceled()) return

  let level = event.getLevel()
  if (!(level instanceof $ServerLevel)) return

  let player = event.getEntity()
  if (!player || player.isSpectator()) return

  let stack = event.getItemStack()
  if (!stack || stack.isEmpty() || String(stack.id) !== COPPER_PATINA_ID) return

  let pos = event.getPos()
  if (!player.mayBuild() || !level.mayInteract(player, pos)) return

  let state = level.getBlockState(pos)
  let block = state.getBlock()
  if (!(block instanceof $WeatheringCopper)) return

  let nextOpt = block.getNext(state)
  if (!nextOpt || nextOpt.isEmpty()) return

  applyCopperOxidation(level, pos, state, nextOpt.get())

  if (player instanceof $ServerPlayer) {
    $CriteriaTriggers.USING_ITEM.trigger(player, stack)
  }

  if (!player.getAbilities().instabuild) {
    stack.shrink(1)
  } else if (player instanceof $ServerPlayer) {
    // На клиенте CopperPatinaItem.useOn списывает предмет в предсказании без проверки Creative — синхронизируем слот.
    player.inventoryMenu.sendAllDataToRemote()
  }

  level.playSound(null, pos, $SoundEvents.AXE_SCRAPE, $SoundSource.BLOCKS, 1.0, 1.0)
  spawnOxidationParticles(level, pos)
  player.swing(event.getHand(), true)

  event.setCancellationResult($InteractionResult.SUCCESS)
  event.setCanceled(true)
})
