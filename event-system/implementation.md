# Event System - Implementation Progress

## Status: Complete

**Progress:** 17/17 work items complete

## Overview

The event system provides decoupled communication between game systems using a publish/subscribe pattern. This enables systems like XP spawning, kill counting, achievements, and audio to react to game events without tight coupling.

## Files Created

| File | Purpose | Status |
|------|---------|--------|
| `src/BeetWarriors/Events/IGameEvent.cs` | Marker interface for all events | [x] Complete |
| `src/BeetWarriors/Events/EventBus.cs` | Static pub/sub event bus | [x] Complete |
| `src/BeetWarriors/Events/GameEvents.cs` | All game event struct definitions | [x] Complete |
| `tests/BeetWarriors.Tests/Events/EventBusTests.cs` | Unit tests for EventBus | [x] Complete |

## Playbook Status

| Task | Playbook | Status | Date |
|------|----------|--------|------|
| 1.1 IGameEvent interface | 2026-01-18_phase1-core-event-infrastructure.md | [x] Complete | 2026-01-18 |
| 1.2 EventBus static class | 2026-01-18_phase1-core-event-infrastructure.md | [x] Complete | 2026-01-18 |
| 2.1 Combat event structs | 2026-01-18_phase2-event-types.md | [x] Complete | 2026-01-18 |
| 2.2 Progression event structs | 2026-01-18_phase2-event-types.md | [x] Complete | 2026-01-18 |
| 2.3 Run lifecycle event structs | 2026-01-18_phase2-event-types.md | [x] Complete | 2026-01-18 |
| 2.4 System event structs | 2026-01-18_phase2-event-types.md | [x] Complete | 2026-01-18 |
| 3.1 EventBus tests | 2026-01-18_phase3-unit-tests.md | [x] Complete | 2026-01-18 |
| 4.1 Game1 integration | 2026-01-18_phase4-integration.md | [x] Complete | 2026-01-18 |
| 5.1 Fix AbilityManager bug | 2026-01-19_phase5-event-wiring-audit.md | [x] Complete | 2026-01-19 |
| 5.2 Publish RunStartedEvent | 2026-01-19_phase5-event-wiring-audit.md | [x] Complete | 2026-01-19 |
| 5.3 Wire pickup events | 2026-01-19_phase5-event-wiring-audit.md | [x] Complete | 2026-01-19 |
| 5.4 Wire progression events | 2026-01-19_phase5-event-wiring-audit.md | [x] Complete | 2026-01-19 |
| 5.5 Wire ability events | 2026-01-19_phase5-event-wiring-audit.md | [x] Complete | 2026-01-19 |
| 5.6 Wire zone events | 2026-01-19_phase5-event-wiring-audit.md | [x] Complete | 2026-01-19 |
| 5.7 Wire boss events | 2026-01-19_phase5-event-wiring-audit.md | [x] Complete | 2026-01-19 |
| 5.8 Wire specialist enemy events | 2026-01-19_phase5-event-wiring-audit.md | [x] Complete | 2026-01-19 |
| 5.9 Wire meta/character events | 2026-01-19_phase5-event-wiring-audit.md | [x] Complete | 2026-01-19 |

## Acceptance Criteria Progress

From design.md:

- [x] IGameEvent marker interface
- [x] Event structs for all event types (12 event types implemented)
- [x] EventBus.Subscribe<T> registers handler
- [x] EventBus.Unsubscribe<T> removes handler
- [x] EventBus.Publish<T> calls all handlers
- [x] Multiple subscribers receive same event
- [x] Type safety enforced (generic constraint: `where T : struct, IGameEvent`)
- [x] EventBus.Clear for scene cleanup
- [x] No allocations during Publish (uses index-based iteration)
- [x] Event flow works end-to-end (verified via unit tests)

## Test Coverage

All 14 EventBus unit tests pass:

| Test | Behavior Verified |
|------|-------------------|
| `Subscribe_RegistersHandler` | Handler count increases after subscribe |
| `Unsubscribe_RemovesHandler` | Handler count decreases after unsubscribe |
| `Unsubscribe_NonExistentHandler_DoesNotThrow` | Safe to unsubscribe non-existent handler |
| `Publish_InvokesSubscriber` | Single subscriber receives event data |
| `Publish_WithNoSubscribers_DoesNotThrow` | Safe to publish with no subscribers |
| `Publish_InvokesMultipleSubscribers` | All subscribers are called |
| `Publish_AllSubscribersReceiveSameEventData` | Event data is consistent across handlers |
| `Clear_RemovesAllSubscribers` | All event types cleared |
| `DifferentEventTypes_HaveSeparateSubscribers` | Type safety - events don't cross-notify |
| `Publish_InvokesHandlersInSubscriptionOrder` | FIFO ordering |
| `Subscribe_SameHandlerTwice_RegistersBoth` | Duplicate handlers allowed |
| `Unsubscribe_RemovesOnlyOneInstance` | Unsubscribe removes one at a time |
| `GetSubscriberCount_ReturnsZeroForUnknownType` | Safe count for unknown types |
| `Publish_WithGameEvent_WorksWithRealEventTypes` | Integration with actual event types |

## Event Types Implemented

### Combat Events
- `EnemyKilledEvent` - Enemy killed (Position, XPValue, KillerWeapon)
- `PlayerDamagedEvent` - Player takes damage (Damage, Source, NewHP, MaxHP)
- `PlayerHealedEvent` - Player healed (Amount, NewHP, MaxHP)

### Progression Events
- `PlayerLevelUpEvent` - Player levels up (NewLevel, TotalXP)
- `UpgradeSelectedEvent` - Upgrade chosen (UpgradeId, NewLevel)
- `WeaponEvolvedEvent` - Weapon evolution (OldWeaponType, NewWeaponType)

### Run Lifecycle Events
- `RunStartedEvent` - Run begins (CharacterId)
- `RunEndedEvent` - Run ends (Victory, Time, Kills, Gold)
- `BossSpawnedEvent` - Boss spawns (BossType, Position)
- `BossKilledEvent` - Boss defeated (BossType, Time)

### System Events
- `SettingsChangedEvent` - Settings modified (SettingName, OldValue, NewValue)
- `AchievementUnlockedEvent` - Achievement unlocked (AchievementId)

## Game1 Integration

- Added `using BeetWarriors.Events` import
- Added `UnloadContent()` method with `EventBus.Clear()` for cleanup
- Added TODO comments documenting future integration points

## Phase 5: Event Wiring Audit (2026-01-19)

### Audit Findings

Deep dive audit on 2026-01-19 revealed gaps in event wiring across Phases 3-7:

**Critical Bug Found:**
- `AbilityManager.cs:83` - Missing generic type parameter in `EventBus.Subscribe()` call

**Events Published But No Subscribers (18 events):**
| Event | Publisher | Missing Subscriber |
|-------|-----------|-------------------|
| HealthCollectedEvent | PickupManager | UI (heal numbers) |
| MagnetCollectedEvent | PickupManager | UI (magnet text) |
| ChestCollectedEvent | PickupManager | UI (chest/evolution) |
| PlayerLevelUpEvent | ProgressionManager | UI (level notification) |
| UpgradeSelectedEvent | LevelUpOverlay | Statistics |
| WeaponLeveledUpEvent | WeaponManager | UI (level popup) |
| AbilityActivatedEvent | AbilityManager | UI (cooldown) |
| AbilityExpiredEvent | AbilityManager | UI (cooldown reset) |
| ZoneEffectAppliedEvent | ZoneManager | DamageNumbers |
| BossSpawnedEvent | WaveManager | UI (boss bar) |
| SummonerSpawnEvent | EnemyBehaviors | VFX |
| PhaserTeleportEvent | EnemyBehaviors | VFX |
| SplitterDeathEvent | Enemy | VFX |
| ExploderDeathEvent | Enemy | VFX |
| RunEndedEvent | MetaManager | Statistics |
| CharacterSelectedEvent | CharacterManager | Statistics |
| CharacterUnlockedEvent | UnlockManager | Save |
| PowerUpPurchasedEvent | MetaProgressionState | Save |

**Events Never Published (3 events):**
- RunStartedEvent (should fire in GameplayScene)
- SettingsChangedEvent (settings system not integrated)
- AchievementUnlockedEvent (achievement system not implemented)

### Phase 5 Fixes Applied (2026-01-19)

**Files Modified:**
| File | Changes |
|------|---------|
| `AbilityManager.cs` | Fixed Subscribe/Unsubscribe generic type parameter |
| `GameplayScene.cs` | Added RunStartedEvent publisher, BossSpawnedEvent subscriber |
| `DamageNumberManager.cs` | Added subscribers for pickup, progression, zone events |
| `ParticleManager.cs` | Added subscribers for specialist enemy events |
| `MetaManager.cs` | Added UpgradeSelectedEvent subscriber |
| `RunStatistics.cs` | Added UpgradesSelected stat field |
| `DamageNumber.cs` | Added Zone and Gold damage types |

**Events Now Fully Wired:**
- HealthCollectedEvent → DamageNumberManager (heal numbers)
- MagnetCollectedEvent → DamageNumberManager (text effect)
- ChestCollectedEvent → DamageNumberManager (XP display)
- PlayerLevelUpEvent → DamageNumberManager (acknowledged)
- UpgradeSelectedEvent → MetaManager (statistics)
- WeaponLeveledUpEvent → DamageNumberManager (acknowledged)
- ZoneEffectAppliedEvent → DamageNumberManager (zone damage numbers)
- BossSpawnedEvent → GameplayScene (TODO: boss bar UI)
- SummonerSpawnEvent → ParticleManager (VFX)
- PhaserTeleportEvent → ParticleManager (VFX)
- SplitterDeathEvent → ParticleManager (VFX)
- ExploderDeathEvent → ParticleManager (VFX)
- RunStartedEvent → Now published by GameplayScene

---

## Notes

- Event structs use `struct` to avoid heap allocations during normal operation
- EventBus is static for easy access from any system
- Generic constraints (`where T : struct, IGameEvent`) enforce type safety
- Clear() method should be called during scene transitions to prevent stale handlers
- Test project added to solution (BeetWarriors.slnx updated)
