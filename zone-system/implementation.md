# Zone System - Implementation Progress

## Status: Phase 6.5.1-6.5.3 Complete

**Last Updated**: 2026-01-19

## Overview

The zone system provides persistent area effects that can damage enemies, slow them, or heal the player. Zones are spawned from trail passives (via TrailSpawnEvent) and bullet OnHit hooks.

## Files Created

### ZoneType Enum (`src/BeetWarriors/Zones/ZoneType.cs`)
```csharp
public enum ZoneType
{
    Fire,      // Deals fire damage to enemies
    Ice,       // Slows enemies
    Poison,    // Deals poison damage over time
    Lightning, // Deals lightning damage
    Healing    // Heals player
}
```

### Zone Class (`src/BeetWarriors/Zones/Zone.cs`)
Implements `IPoolable` and `ICollidable` for pooling and spatial queries:
- Position, Radius, Lifetime/MaxLifetime
- ZoneType for effect type
- DamagePerSecond, SlowPercent, HealPerSecond for effects
- TickInterval/TickTimer for periodic effect application
- SourcePassiveLevel for scaling
- Type-specific initialization methods (InitializeFire, InitializeIce, etc.)

### ZoneManager Class (`src/BeetWarriors/Zones/ZoneManager.cs`)
- ObjectPool with 100 initial, 200 max zones
- Subscribes to TrailSpawnEvent for passive trail spawning
- Methods:
  - Initialize(SpatialGrid, Player)
  - SpawnZone() and type-specific variants
  - DespawnZone()
  - Update() - manages lifetimes, applies effects
- Effect application:
  - Fire/Poison/Lightning: Damage enemies in radius
  - Ice: Apply 50% velocity slow to enemies
  - Healing: Heal player 5 HP/tick when standing in zone

## Files Modified

### GameEvents.cs
Added `ZoneEffectAppliedEvent`:
```csharp
public struct ZoneEffectAppliedEvent : IGameEvent
{
    public Vector2 Position { get; init; }
    public ZoneType ZoneType { get; init; }
    public object? AffectedEntity { get; init; }
    public float EffectAmount { get; init; }
}
```

### CollisionLayer.cs
Added `Zone = 1 << 6` (value 64) collision layer.

### RenderSystem.cs
Added `DrawZones(SpriteBatch, ZoneManager)` method:
- Colored circles by zone type
- Pulsing effect (speeds up as lifetime decreases)
- Fade-out in last half of lifetime

### GameplayScene.cs
- Added `_zoneManager` field
- Initialize in `Initialize()`
- Subscribe to events in `LoadContent()`
- Update after pickup manager
- Draw between background and entities
- Cleanup in `UnloadContent()`

## Zone Effect Stats

| ZoneType | Damage/Effect | Tick Interval | Default Radius | Default Duration |
|----------|---------------|---------------|----------------|------------------|
| Fire | 10 DPS | 0.25s | 48px | 3s |
| Ice | 50% slow | 0.1s | 48px | 3s |
| Poison | 5 DPS | 0.5s | 48px | 3s |
| Lightning | 15 DPS | 0.3s | 48px | 3s |
| Healing | 5 HP/tick | 0.5s | 48px | 3s |

## Integration Notes

- Zones are spawned via TrailSpawnEvent from PassiveManager.OnPlayerMove()
- Define trail passives by setting TrailZoneType, TrailSpawnInterval, TrailDuration in PassiveDefinition
- Zones can also be spawned via bullet OnHit hooks for weapon effects
- Zone effects scale with SourcePassiveLevel

## Build Status

- Build: PASSED (0 errors, 0 warnings)
- Date: 2026-01-19
