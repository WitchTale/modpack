// Witch Tale (NeoForge 1.21.1 / KubeJS 7):
// Guard against RightClickHarvest harvesting & resetting mature crops back to age 0
// while the player is holding RMB with Bone Meal (Items.BONE_MEAL).
//
// RightClickHarvest registers on Architectury InteractionEvent.RIGHT_CLICK_BLOCK
// (EventPriority.HIGH on NeoForge) and does not check the held item before harvesting
// mature CropBlock / CocoaBlock / NetherWartBlock instances.
// Running at EventPriority.HIGHEST lets us bypass RightClickHarvest on the server
// when the main hand holds Bone Meal and the target crop is already mature.

(() => {
  const $EventPriority = Java.loadClass('net.neoforged.bus.api.EventPriority')
  const $RightClickBlock = Java.loadClass('net.neoforged.neoforge.event.entity.player.PlayerInteractEvent$RightClickBlock')
  const $InteractionHand = Java.loadClass('net.minecraft.world.InteractionHand')
  const $InteractionResult = Java.loadClass('net.minecraft.world.InteractionResult')
  const $BoneMealItem = Java.loadClass('net.minecraft.world.item.BoneMealItem')
  const $CropBlock = Java.loadClass('net.minecraft.world.level.block.CropBlock')
  const $CocoaBlock = Java.loadClass('net.minecraft.world.level.block.CocoaBlock')
  const $NetherWartBlock = Java.loadClass('net.minecraft.world.level.block.NetherWartBlock')

  function isMatureHarvestable(state) {
    let block = state.getBlock()
    if (block instanceof $CropBlock) {
      return block.isMaxAge(state)
    }
    if (block instanceof $CocoaBlock) {
      return state.getValue($CocoaBlock.AGE) >= 2
    }
    if (block instanceof $NetherWartBlock) {
      return state.getValue($NetherWartBlock.AGE) >= 3
    }
    return false
  }

  NativeEvents.onEvent($EventPriority.HIGHEST, $RightClickBlock, event => {
    if (event.isCanceled()) return

    let player = event.getEntity()
    if (!player || player.isSpectator() || player.isCrouching()) return

    let hand = event.getHand()
    let stack = event.getItemStack()
    let holdingBoneMeal = false
    if (hand === $InteractionHand.MAIN_HAND) {
      if (stack && !stack.isEmpty() && (stack.getItem() instanceof $BoneMealItem)) {
        holdingBoneMeal = true
      } else if ((!stack || stack.isEmpty()) && (player.getOffhandItem().getItem() instanceof $BoneMealItem)) {
        holdingBoneMeal = true
      }
    } else if (hand === $InteractionHand.OFF_HAND) {
      if (stack && !stack.isEmpty() && (stack.getItem() instanceof $BoneMealItem)) {
        holdingBoneMeal = true
      }
    }
    if (!holdingBoneMeal) return

    let level = event.getLevel()
    let pos = event.getPos()
    let state = level.getBlockState(pos)

    let mature = isMatureHarvestable(state)
    if (!mature) {
      // Handle 2-block tall crops such as Supplementaries Flax (upper half shifted by rch-supplementaries-compat).
      let belowState = level.getBlockState(pos.below())
      if (String(belowState.getBlock().id) === 'supplementaries:flax') {
        mature = isMatureHarvestable(belowState)
      }
    }

    if (!mature) return

    event.setCancellationResult($InteractionResult.PASS)
    event.setCanceled(true)
  })
})()
