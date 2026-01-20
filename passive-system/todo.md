# Passive System - Todo

## Phase 4.12-4.17: Complete

All passive system functionality has been implemented including trail passives.

## Completed

### Phase 4.12-4.14: Core Passive Implementation
- [x] Create PassiveType enum (12 types including catalysts and utility passives)
- [x] Create PassiveDefinition struct with base stats, scaling, and catalyst weapon mapping
- [x] Create PassiveInstance class for runtime state with level tracking (1-5)
- [x] Create PassiveManager with 6-slot management and stat aggregation
- [x] Implement IsCatalystReady(WeaponType) for evolution system integration

### Phase 4.15: Passive UI
- [x] Create PassiveSlotDisplay UI component
- [x] Integrate passive display into HUD
- [x] Show passive level indicators

### Phase 4.16: Additional Passives
- [x] Add all passives: Spinach, Boots, Glasses, Fertilizer, Magnet, Armor, Regen, Blessing, Crown, Hourglass, Rapid, Growth

### Phase 4.17: OnMove Hook (Trail Passives)
- [x] Create TrailZoneType enum (None, Fire, Ice, Poison, Lightning, Healing)
- [x] Add trail fields to PassiveDefinition (TrailZoneType, TrailSpawnInterval, TrailDuration)
- [x] Add IsTrailPassive property to PassiveDefinition
- [x] Add trail properties to PassiveInstance
- [x] Add _trailDistanceAccumulated tracking in PassiveManager
- [x] Implement OnPlayerMove(oldPosition, newPosition) in PassiveManager
- [x] Add TrailSpawnEvent to GameEvents.cs
- [x] Call Passives.OnPlayerMove() from Player.Update()
- [x] Add ResetTrailDistances() method for spawn/reset

## Future Enhancements

- [ ] Define specific trail passives (e.g., FireTrail, IceTrail) using the trail system
