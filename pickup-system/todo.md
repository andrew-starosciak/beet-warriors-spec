# Pickup System - Todo

## Completed

### Phase 4.1 - XP Orbs (S/M/L) - DONE
- [x] Create PickupType enum with XP tiers
- [x] Create Pickup class with IPoolable interface
- [x] Implement XP values: Small (1), Medium (5), Large (25)

### Phase 4.2 - Magnetism - DONE
- [x] Implement pickup magnetism behavior
- [x] Use PlayerStats.Magnet for pickup radius
- [x] Smooth acceleration toward player
- [x] Instant collection when touching player hitbox

### Phase 4.3 - Health Drops - DONE
- [x] Add health pickup types (Small, Large, Full)
- [x] Implement health values: Small (10 HP), Large (50 HP), Full (Max HP)
- [x] Add health drop chance logic

### Infrastructure - DONE
- [x] Create PickupManager with ObjectPool
- [x] Pre-warm pool with 500 pickups, max 1000
- [x] Add XPCollectedEvent and HealthCollectedEvent
- [x] Subscribe to EnemyKilledEvent for automatic spawning
- [x] Implement MagnetAll() for power-up effect

## Pending

### Phase 4.4 - Integration with GameplayScene
- [ ] Add PickupManager to EntityManager or GameplayScene
- [ ] Update EntityManager to include pickup updates
- [ ] Add pickup rendering to RenderSystem
- [ ] Test pickup spawning from enemy kills

### Phase 4.5 - Visual Polish
- [ ] Load pickup sprite assets
- [ ] Add spawn "pop" visual effect
- [ ] Add magnetism trail particles
- [ ] Add collection particle burst

### Phase 4.6 - Treasure Chests and Magnet Pickup
- [ ] Add PickupType.Magnet for magnet power-up
- [ ] Add PickupType.TreasureChest for boss drops
- [ ] Implement treasure chest evolution logic
