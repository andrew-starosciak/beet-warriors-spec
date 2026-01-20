# Pickup System - Implementation Progress

## Overview

The pickup system manages collectible items in the game world including XP orbs and health pickups. It features magnetism behavior that pulls pickups toward the player when in range.

## Completed Phases

### Phase 4.1 - XP Orbs (S/M/L) - COMPLETE
**Date:** 2026-01-18

Implemented three tiers of XP orbs:
- **Small orb**: 1 XP (common drop from normal enemies)
- **Medium orb**: 5 XP (elite drops)
- **Large orb**: 25 XP (boss drops, rare)

Files:
- `src/BeetWarriors/Pickups/PickupType.cs`
- `src/BeetWarriors/Pickups/Pickup.cs`

### Phase 4.2 - Magnetism - COMPLETE
**Date:** 2026-01-18

Implemented pickup magnetism system:
- Base pickup radius from `PlayerStats.Magnet` modifier (default 64px)
- Pickups accelerate toward player when in range (800 px/s^2)
- Maximum magnetism speed: 600 px/s
- Instant collection when within 12px of player hitbox

Files:
- `src/BeetWarriors/Pickups/Pickup.cs` (UpdateMagnetism method)
- `src/BeetWarriors/Pickups/PickupManager.cs` (Update loop)

### Phase 4.3 - Health Drops - COMPLETE
**Date:** 2026-01-18

Added health pickup drops:
- **Small health**: Restores 10 HP (1% from normal, 10% from elite)
- **Large health**: Restores 50 HP (guaranteed from bosses)
- **Full heal (chicken)**: Full heal (0.1% rare drop)

Files:
- `src/BeetWarriors/Pickups/PickupType.cs`
- `src/BeetWarriors/Pickups/Pickup.cs`
- `src/BeetWarriors/Pickups/PickupManager.cs`

## Events Added

### XPCollectedEvent
Published when player collects an XP orb.
```csharp
public struct XPCollectedEvent : IGameEvent
{
    public int Amount { get; init; }
    public Vector2 Position { get; init; }
}
```

### HealthCollectedEvent
Published when player collects a health pickup.
```csharp
public struct HealthCollectedEvent : IGameEvent
{
    public int Amount { get; init; }
    public bool IsFullHeal { get; init; }
    public Vector2 Position { get; init; }
}
```

## Integration Points

### EnemyKilledEvent Subscription
PickupManager automatically subscribes to `EnemyKilledEvent` and spawns XP orbs based on the enemy's XP value. Health drops are spawned probabilistically based on enemy type.

### PlayerStats.Magnet
The magnetism radius is determined by `PlayerStats.GetStat(StatType.Magnet)`. Default value is 64 pixels, can be increased through passives and upgrades.

## Remaining Work

### Phase 4.4 - GameplayScene Integration
- Add PickupManager to game scene
- Include in update loop and rendering

### Phase 4.5 - Visual Polish
- Pickup sprite loading
- Particle effects for collection
- Magnetism trail effects

### Phase 4.6 - Special Pickups
- Magnet power-up (collect all XP)
- Treasure chests (evolution trigger)

## Files Summary

| File | Description |
|------|-------------|
| `src/BeetWarriors/Pickups/PickupType.cs` | Enum defining pickup types |
| `src/BeetWarriors/Pickups/Pickup.cs` | Poolable pickup with magnetism |
| `src/BeetWarriors/Pickups/PickupManager.cs` | Pool, spawning, collection |
| `src/BeetWarriors/Events/GameEvents.cs` | Added XPCollectedEvent, HealthCollectedEvent |
