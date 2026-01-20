# Playbook: Core Game Event Types

**Date**: 2026-01-18
**Phase**: 2
**Estimated Time**: 30-40 minutes

## Objective

Create all game event struct definitions organized into logical categories: combat events, progression events, run lifecycle events, and system events.

## Files to Create

| File | Purpose |
|------|---------|
| `src/BeetWarriors/Events/GameEvents.cs` | All game event struct definitions |

## Prerequisites

- Phase 1 complete (IGameEvent interface exists)
- Review design spec for required event types

## Implementation Steps

### Step 1: Create GameEvents.cs

**File**: `src/BeetWarriors/Events/GameEvents.cs`

This file will contain all event structs organized by category. Using a single file keeps related events together and makes it easy to see all available events at a glance.

```csharp
using Microsoft.Xna.Framework;

namespace BeetWarriors.Events;

// =============================================================================
// COMBAT EVENTS
// =============================================================================

/// <summary>
/// Published when an enemy is killed.
/// Subscribers: XP spawner, kill counter, achievements, audio, particles, statistics.
/// </summary>
public struct EnemyKilledEvent : IGameEvent
{
    /// <summary>Reference to the killed enemy (may be null if already despawned).</summary>
    public object? Enemy { get; init; }

    /// <summary>World position where the enemy died.</summary>
    public Vector2 Position { get; init; }

    /// <summary>The weapon type that killed the enemy (for tracking/achievements).</summary>
    public string? KillerWeapon { get; init; }

    /// <summary>XP value to spawn at this position.</summary>
    public int XPValue { get; init; }
}

/// <summary>
/// Published when the player takes damage.
/// Subscribers: UI (damage flash), audio (hit sound), achievements.
/// </summary>
public struct PlayerDamagedEvent : IGameEvent
{
    /// <summary>Amount of damage taken (after armor reduction).</summary>
    public int Damage { get; init; }

    /// <summary>Source of the damage (enemy, hazard, etc).</summary>
    public object? Source { get; init; }

    /// <summary>Player's HP after damage.</summary>
    public int NewHP { get; init; }

    /// <summary>Player's maximum HP.</summary>
    public int MaxHP { get; init; }
}

/// <summary>
/// Published when the player is healed.
/// Subscribers: UI (heal effect), audio (heal sound).
/// </summary>
public struct PlayerHealedEvent : IGameEvent
{
    /// <summary>Amount healed.</summary>
    public int Amount { get; init; }

    /// <summary>Player's HP after healing.</summary>
    public int NewHP { get; init; }

    /// <summary>Player's maximum HP.</summary>
    public int MaxHP { get; init; }
}

// =============================================================================
// PROGRESSION EVENTS
// =============================================================================

/// <summary>
/// Published when the player levels up.
/// Subscribers: UI (level up overlay), audio (fanfare), statistics.
/// </summary>
public struct PlayerLevelUpEvent : IGameEvent
{
    /// <summary>The new level reached.</summary>
    public int NewLevel { get; init; }

    /// <summary>Total XP accumulated.</summary>
    public int TotalXP { get; init; }
}

/// <summary>
/// Published when the player selects an upgrade from the level-up choices.
/// Subscribers: Statistics, achievements.
/// </summary>
public struct UpgradeSelectedEvent : IGameEvent
{
    /// <summary>Identifier of the selected upgrade.</summary>
    public string UpgradeId { get; init; }

    /// <summary>New level of this upgrade (1 for first pick, 2+ for subsequent).</summary>
    public int NewLevel { get; init; }
}

/// <summary>
/// Published when a weapon evolves into its advanced form.
/// Subscribers: UI (evolution fanfare), audio, achievements.
/// </summary>
public struct WeaponEvolvedEvent : IGameEvent
{
    /// <summary>The weapon type before evolution.</summary>
    public string OldWeaponType { get; init; }

    /// <summary>The weapon type after evolution.</summary>
    public string NewWeaponType { get; init; }
}

// =============================================================================
// RUN LIFECYCLE EVENTS
// =============================================================================

/// <summary>
/// Published when a new run begins.
/// Subscribers: Statistics (reset counters), audio (start music).
/// </summary>
public struct RunStartedEvent : IGameEvent
{
    /// <summary>Identifier of the selected character.</summary>
    public string CharacterId { get; init; }
}

/// <summary>
/// Published when a run ends (victory or defeat).
/// Subscribers: Statistics (final stats), save system (persist), achievements.
/// </summary>
public struct RunEndedEvent : IGameEvent
{
    /// <summary>True if player survived the full run duration.</summary>
    public bool Victory { get; init; }

    /// <summary>Total run time in seconds.</summary>
    public float Time { get; init; }

    /// <summary>Total enemies killed.</summary>
    public int Kills { get; init; }

    /// <summary>Total gold collected.</summary>
    public int Gold { get; init; }
}

/// <summary>
/// Published when a boss enemy spawns.
/// Subscribers: UI (boss health bar), audio (boss music).
/// </summary>
public struct BossSpawnedEvent : IGameEvent
{
    /// <summary>Type/identifier of the boss.</summary>
    public string BossType { get; init; }

    /// <summary>Spawn position.</summary>
    public Vector2 Position { get; init; }
}

/// <summary>
/// Published when a boss is defeated.
/// Subscribers: UI (victory effect), audio (fanfare), achievements.
/// </summary>
public struct BossKilledEvent : IGameEvent
{
    /// <summary>Type/identifier of the boss.</summary>
    public string BossType { get; init; }

    /// <summary>Time into the run when killed (seconds).</summary>
    public float Time { get; init; }
}

// =============================================================================
// SYSTEM EVENTS
// =============================================================================

/// <summary>
/// Published when a game setting changes.
/// Subscribers: Systems that need to respond to settings (audio volume, etc).
/// </summary>
public struct SettingsChangedEvent : IGameEvent
{
    /// <summary>Name of the setting that changed.</summary>
    public string SettingName { get; init; }

    /// <summary>Previous value (as string for flexibility).</summary>
    public string? OldValue { get; init; }

    /// <summary>New value (as string for flexibility).</summary>
    public string? NewValue { get; init; }
}

/// <summary>
/// Published when an achievement is unlocked.
/// Subscribers: UI (achievement popup), audio (unlock sound), save system.
/// </summary>
public struct AchievementUnlockedEvent : IGameEvent
{
    /// <summary>Identifier of the unlocked achievement.</summary>
    public string AchievementId { get; init; }
}
```

## Code Patterns to Follow

1. **Use `init` Properties**: All properties use `{ get; init; }` for immutability after construction
2. **Nullable Reference Types**: Use `?` for optional/nullable properties (Enemy, Source, etc.)
3. **String Identifiers**: Use strings for weapon/character/achievement IDs (flexible, avoids circular dependencies)
4. **Organized Sections**: Group related events with comment headers
5. **Comprehensive XML Docs**: Document what each event is for and who subscribes

## Type Decisions

| Property | Type | Rationale |
|----------|------|-----------|
| Enemy/Source | `object?` | Avoids circular dependencies; will be cast by subscribers |
| WeaponType | `string` | No Weapon enum yet; strings are flexible |
| CharacterId | `string` | No Character enum yet; strings are flexible |
| BossType | `string` | No Boss enum yet; strings are flexible |
| Position | `Vector2` | MonoGame type, already referenced |

## Acceptance Criteria

- [ ] `src/BeetWarriors/Events/GameEvents.cs` exists
- [ ] All 12 event types defined as structs implementing `IGameEvent`:
  - [ ] `EnemyKilledEvent` with Enemy, Position, KillerWeapon, XPValue
  - [ ] `PlayerDamagedEvent` with Damage, Source, NewHP, MaxHP
  - [ ] `PlayerHealedEvent` with Amount, NewHP, MaxHP
  - [ ] `PlayerLevelUpEvent` with NewLevel, TotalXP
  - [ ] `UpgradeSelectedEvent` with UpgradeId, NewLevel
  - [ ] `WeaponEvolvedEvent` with OldWeaponType, NewWeaponType
  - [ ] `RunStartedEvent` with CharacterId
  - [ ] `RunEndedEvent` with Victory, Time, Kills, Gold
  - [ ] `BossSpawnedEvent` with BossType, Position
  - [ ] `BossKilledEvent` with BossType, Time
  - [ ] `SettingsChangedEvent` with SettingName, OldValue, NewValue
  - [ ] `AchievementUnlockedEvent` with AchievementId
- [ ] All structs have XML documentation
- [ ] All properties have XML documentation
- [ ] Project compiles without errors

## Verification Commands

```bash
# Build project
dotnet build src/BeetWarriors/BeetWarriors.csproj

# Quick test: try creating an event (in C# Interactive or a test)
# EventBus.Publish(new EnemyKilledEvent { Position = Vector2.Zero, XPValue = 10 });
```

## Next Playbook

After completing this playbook, proceed to `2026-01-18_phase3-unit-tests.md` to create the test project and EventBus tests.
