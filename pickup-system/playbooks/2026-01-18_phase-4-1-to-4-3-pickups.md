# Playbook: Phase 4.1-4.3 Pickup System Implementation

**Date:** 2026-01-18
**Phase:** 4.1-4.3 (XP Orbs, Magnetism, Health Drops)
**Status:** COMPLETE

## Summary

Implemented the core pickup system for Beet Warriors including XP orbs (small/medium/large), magnetism behavior, and health drops.

## Files Created

### `/src/BeetWarriors/Pickups/PickupType.cs`
Enum defining all pickup types:
- `XPSmall` (1 XP)
- `XPMedium` (5 XP)
- `XPLarge` (25 XP)
- `HealthSmall` (10 HP)
- `HealthLarge` (50 HP)
- `HealthFull` (full heal)

### `/src/BeetWarriors/Pickups/Pickup.cs`
Poolable pickup class implementing:
- `IPoolable` - for object pool integration
- `ICollidable` - for spatial grid queries
- `IUpdatable` - for per-frame updates
- Magnetism behavior with smooth acceleration
- Spawn pop effect for visual appeal
- Value-based hitbox sizing

### `/src/BeetWarriors/Pickups/PickupManager.cs`
Manager class handling:
- ObjectPool with 500 initial, 1000 max pickups
- XP spawning from enemy XP values (intelligent distribution)
- Health drop logic with configurable chances
- Magnetism updates using PlayerStats.Magnet
- Collection detection and event publishing
- MagnetAll() for power-up effect

## Files Modified

### `/src/BeetWarriors/Events/GameEvents.cs`
Added new event types:
- `XPCollectedEvent` - published when XP orb collected
- `HealthCollectedEvent` - published when health pickup collected

## Technical Details

### Magnetism Behavior
- Base acceleration: 800 pixels/second^2
- Max speed: 600 pixels/second
- Collection radius: 12 pixels
- Uses `PlayerStats.GetStat(StatType.Magnet)` for magnetism range

### XP Distribution Logic
When spawning XP from enemy value:
1. Spawn large orbs (25 XP) first
2. Then medium orbs (5 XP)
3. Finally small orbs (1 XP)
This minimizes total pickup count while maintaining exact XP value.

### Health Drop Chances
- Normal enemies: 1% small health
- Elite enemies (10+ XP): 10% small health
- Boss enemies (50+ XP): Guaranteed large health
- Full heal (chicken): 0.1% rare drop

### Pool Configuration
- Initial capacity: 500 pickups
- Maximum capacity: 1000 pickups
- Pre-warmed at initialization

## Integration Notes

The PickupManager needs to be:
1. Instantiated with a SpatialGrid reference
2. Initialized with Player reference
3. Subscribed to events via `SubscribeToEvents()`
4. Updated each frame via `Update(deltaTime)`
5. Disposed on scene unload

## Verification

- [ ] Build passes with `dotnet build`
- [ ] No compiler errors or warnings
- [ ] Code follows project conventions
