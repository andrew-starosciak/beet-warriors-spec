# Passive System - Implementation Progress

## Status: Phase 4.12-4.17 Complete

### Completed Phases

#### Phase 4.12 - Passive Definitions (Complete)
**Date**: 2026-01-18

Created data-driven passive item definitions:
- 8 base passives matching weapons as evolution catalysts
- Each passive provides stat bonuses (Might, Armor, Speed, etc.)
- Base stats and per-level scaling defined

Files created:
- `src/BeetWarriors/Passives/PassiveType.cs` - Enum for 8 passive types
- `src/BeetWarriors/Passives/PassiveDefinition.cs` - Data struct with all stat definitions

#### Phase 4.13 - 6 Slots (Complete)
**Date**: 2026-01-18

Implemented passive slot management:
- Maximum 6 passive slots enforced
- Track which passives player has
- Support adding/removing passives

Files created:
- `src/BeetWarriors/Passives/PassiveManager.cs` - Slot management with 6-slot limit

#### Phase 4.14 - Level 1-5 Scaling (Complete)
**Date**: 2026-01-18

Implemented passive leveling:
- Passives level from 1 to 5 (not 8 like weapons)
- Each level increases the stat bonus (linear scaling)
- Level 5 is max, enables evolution catalyst functionality

Files created:
- `src/BeetWarriors/Passives/PassiveInstance.cs` - Runtime state with level tracking

### Passive Definitions Summary

| Passive | Stat | Bonus Per Level | Max Bonus (Lv5) | Catalyst For |
|---------|------|-----------------|-----------------|--------------|
| Spinach | Might | +10% | +50% | PeaShooter |
| EmptyTome | Cooldown | -8% | -40% | BeetBlade |
| Candelabrador | Area | +10% | +50% | CarrotMissiles |
| Bracer | Speed | +10% | +50% | TomatoSplat |
| HollowHeart | MaxHealth | +10% | +50% | LettuceShield |
| Pummarola | Recovery | +0.2 HP/s | +1.0 HP/s | OnionTears |
| Armor | Armor | +1 | +5 | RadishSpin |
| Wings | MoveSpeed | +10% | +50% | CornCobLauncher |

### API Reference

#### PassiveManager
```csharp
// Slot management
bool AddPassive(PassiveType type)
bool AddPassive(PassiveType type, int level)
bool RemovePassive(PassiveType type)
bool LevelUpPassive(PassiveType type)
bool HasPassive(PassiveType type)
PassiveInstance? GetPassive(PassiveType type)

// Stat integration
void ApplyPassiveBonuses(PlayerStats stats)
void RemovePassiveBonuses(PlayerStats stats)

// Evolution catalyst support
bool IsCatalystReady(WeaponType weaponType)
PassiveInstance? GetCatalystForWeapon(WeaponType weaponType)
IEnumerable<WeaponType> GetWeaponsWithReadyCatalysts()
```

#### PassiveInstance
```csharp
float GetCurrentBonus()        // Total bonus (baseBonusPerLevel * level)
StatModifier CreateModifier()  // Creates modifier for PlayerStats
bool IsCatalystReady          // True when at max level
bool IsCatalystFor(WeaponType) // Checks catalyst relationship
```

---

## Phase 4.17 - OnMove Hook (Trail Passives) Complete

**Date**: 2026-01-19

### Files Created

#### TrailZoneType Enum (`src/BeetWarriors/Passives/TrailZoneType.cs`)
```csharp
public enum TrailZoneType
{
    None,       // No trail zone (default)
    Fire,       // Fire trail - deals fire damage
    Ice,        // Ice trail - slows enemies
    Poison,     // Poison trail - applies DoT
    Lightning,  // Lightning trail - zaps nearby enemies
    Healing     // Healing trail - regenerates player HP
}
```

### Files Modified

#### PassiveDefinition (`src/BeetWarriors/Passives/PassiveDefinition.cs`)
Added trail properties:
- `TrailZoneType TrailZoneType` - Type of trail zone to spawn
- `float TrailSpawnInterval` - Distance in pixels between spawns
- `float TrailDuration` - How long trail zones persist
- `bool IsTrailPassive` - Property to check if passive spawns trails

Updated constructor to accept optional trail parameters (defaults to no trail).

#### PassiveInstance (`src/BeetWarriors/Passives/PassiveInstance.cs`)
Added properties to expose trail data from definition:
- `IsTrailPassive`
- `TrailZoneType`
- `TrailSpawnInterval`
- `TrailDuration`

#### PassiveManager (`src/BeetWarriors/Passives/PassiveManager.cs`)
Added trail distance tracking and OnMove hook:
- `_trailDistanceAccumulated` dictionary to track distance per trail passive
- `OnPlayerMove(Vector2 oldPosition, Vector2 newPosition)` method:
  - Calculates distance moved
  - Accumulates distance for each trail passive
  - Publishes `TrailSpawnEvent` when threshold reached
- `ResetTrailDistances()` method for clearing on spawn/reset
- `GetTrailPassives()` helper method

#### Player (`src/BeetWarriors/Entities/Player.cs`)
- Modified `Update()` to track old position and call `Passives.OnPlayerMove()`
- Updated `OnSpawn()` to call `Passives.ResetTrailDistances()`

#### GameEvents (`src/BeetWarriors/Events/GameEvents.cs`)
Added new event:
```csharp
public struct TrailSpawnEvent : IGameEvent
{
    public Vector2 Position { get; init; }
    public TrailZoneType ZoneType { get; init; }
    public float Duration { get; init; }
    public PassiveType SourcePassive { get; init; }
    public int PassiveLevel { get; init; }
}
```

### How It Works

1. When a trail passive is equipped, it has `TrailZoneType`, `TrailSpawnInterval`, and `TrailDuration` configured
2. Each frame when the player moves, `Player.Update()` calls `Passives.OnPlayerMove()` with old and new positions
3. PassiveManager accumulates the distance moved for each trail passive
4. When accumulated distance exceeds `TrailSpawnInterval`, a `TrailSpawnEvent` is published
5. The Zone system (Phase 6.5) will subscribe to `TrailSpawnEvent` and spawn the actual zone entities

### Build Status

- Build: PASSED (0 errors, 0 warnings)
- Date: 2026-01-19

### Integration Notes

- Trail system is ready for Zone system (Phase 6.5) to consume TrailSpawnEvent
- No trail passives are currently defined - they will be added with specific trail definitions
