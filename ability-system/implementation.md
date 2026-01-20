# Ability System - Implementation Progress

## Status: Phase 6.5.4-6.5.7 Complete

**Last Updated**: 2026-01-19

## Overview

The ability system provides cooldown-based active abilities unlocked through weapon evolution. Players activate abilities using Q/E/R keys, and each ability provides a temporary buff.

## Files Created

### AbilityDefinition (`src/BeetWarriors/Abilities/AbilityDefinition.cs`)
```csharp
public enum AbilityType { BuffSelf, DamageArea, Utility }

public readonly struct AbilityDefinition
{
    public string AbilityId { get; init; }
    public string Name { get; init; }
    public string Description { get; init; }
    public float Cooldown { get; init; }
    public float Duration { get; init; }
    public AbilityType Type { get; init; }
    public WeaponType UnlockedByWeapon { get; init; }
}
```

Static definitions for 4 evolution abilities:
| Ability | ID | Cooldown | Duration | Unlocked By |
|---------|-----|----------|----------|-------------|
| Rapid Fire | `rapid_fire` | 30s | 10s | GatlingPea |
| Crimson Fury | `crimson_fury` | 45s | 8s | CrimsonCleaver |
| Precision Strike | `precision_strike` | 25s | 12s | GuidedCarrotBarrage |
| Cyclone Mastery | `cyclone_mastery` | 40s | 10s | RadishTornado |

### AbilityInstance (`src/BeetWarriors/Abilities/AbilityInstance.cs`)
Runtime state for an unlocked ability:
- AbilityId, Name, Description from definition
- CooldownRemaining, IsOnCooldown
- IsActive, ActiveTimeRemaining
- SlotIndex (0=Q, 1=E, 2=R)
- Methods: Update(), TryActivate(), GetCooldownPercent()

### AbilityManager (`src/BeetWarriors/Abilities/AbilityManager.cs`)
- Max 3 ability slots (Q, E, R)
- UnlockedAbilityIds HashSet
- Methods:
  - UnlockAbility(string abilityId)
  - TryActivateAbility(int slotIndex)
  - Update(float deltaTime)
  - IsAbilityActive(string abilityId)
  - GetActiveBuffs()
- Events: Publishes AbilityActivatedEvent, AbilityExpiredEvent
- Subscribes to AbilityUnlockedEvent for auto-unlock

### AbilitySlotDisplay (`src/BeetWarriors/UI/AbilitySlotDisplay.cs`)
UI element for ability slot (56x56 pixels):
- Key label (Q/E/R) in top-left
- Colored icon by ability type
- Cooldown overlay (fills bottom to top)
- Cooldown text showing seconds remaining
- Active glow effect (pulsing cyan)
- Ready flash when cooldown completes

## Files Modified

### GameEvents.cs
Added events:
```csharp
public struct AbilityActivatedEvent : IGameEvent
{
    public string AbilityId { get; init; }
    public string AbilityName { get; init; }
    public float Duration { get; init; }
    public int SlotIndex { get; init; }
}

public struct AbilityExpiredEvent : IGameEvent
{
    public string AbilityId { get; init; }
}
```

### GameplayScene.cs
- Added `_abilityManager` field
- Added Q/E/R key detection in Update()
- Subscribe/unsubscribe AbilityManager events
- Call `_hud.UpdateAbilities(_abilityManager)`

### HUDManager.cs
- Added `AbilitySlotDisplay[3] _abilitySlots`
- Position: Right side (x=1840), vertically stacked (y=400, 464, 528)
- Added `UpdateAbilities(AbilityManager?)` method

## UI Layout (1920x1080)
```
+------------------------------------------+
| [P1][P2][P3][P4][P5][P6]    Timer  00:00 |
|                            Kills: 0      |
|                                     [Q]  |
|                                     [E]  |
|           (GAMEPLAY AREA)           [R]  |
|                                          |
|      [W1][W2][W3][W4][W5][W6]            |
| [XP bar ================] Lv.1           |
| [HP bar ========================]        |
+------------------------------------------+
```

## Ability Colors
| Ability | Color |
|---------|-------|
| rapid_fire | Orange |
| crimson_fury | Red |
| precision_strike | Yellow |
| cyclone_mastery | Purple |
| Default/Empty | Gray |

## Integration Notes

- Abilities auto-unlock when AbilityUnlockedEvent is published (from evolution)
- Check if buff is active: `_abilityManager.IsAbilityActive("rapid_fire")`
- Get all active buffs: `_abilityManager.GetActiveBuffs()`
- TODO: Integrate buffs with stats system (Might, Cooldown, Area multipliers)

## Build Status

- Build: PASSED (0 errors, 0 warnings)
- Date: 2026-01-19
