# Event System - Current Work Items

## Status: Complete

## Pending Work Items

_None - all work items complete._

---

## Completed Work Items

### Phase 5: Event Wiring Audit Fix (2026-01-19)
- [x] **5.1 Fix AbilityManager generic type bug** - Fixed Subscribe/Unsubscribe calls
- [x] **5.2 Publish RunStartedEvent** - Added to GameplayScene.LoadContent
- [x] **5.3 Wire pickup collection events** - HealthCollected, MagnetCollected, ChestCollected to DamageNumberManager
- [x] **5.4 Wire progression events** - PlayerLevelUp, UpgradeSelected, WeaponLeveledUp
- [x] **5.5 Wire ability events** - AbilityActivated, AbilityExpired (acknowledged, HUD handles display)
- [x] **5.6 Wire zone effect event** - ZoneEffectAppliedEvent to DamageNumberManager
- [x] **5.7 Wire boss spawn event** - BossSpawnedEvent to GameplayScene
- [x] **5.8 Wire specialist enemy events** - Summoner, Phaser, Splitter, Exploder to ParticleManager
- [x] **5.9 Wire meta/character events** - UpgradeSelected to MetaManager for statistics

### Phase 1: Core Event Infrastructure
- [x] **1.1 Create IGameEvent marker interface**
  - Create `src/BeetWarriors/Events/IGameEvent.cs`
  - Define empty marker interface with struct constraint docs
  - Add XML documentation

- [x] **1.2 Create EventBus static class**
  - Create `src/BeetWarriors/Events/EventBus.cs`
  - Add private `Dictionary<Type, List<Delegate>>` for subscribers
  - Implement `Subscribe<T>(Action<T> handler)` method with `where T : struct, IGameEvent`
  - Implement `Unsubscribe<T>(Action<T> handler)` method
  - Implement `Publish<T>(T gameEvent)` method that invokes all handlers
  - Implement `Clear()` method for scene cleanup
  - Add XML documentation for all public members

### Phase 2: Core Game Event Types
- [x] **2.1 Create combat event structs**
  - Create `src/BeetWarriors/Events/GameEvents.cs`
  - Define `EnemyKilledEvent` struct: Enemy reference, Position, KillerWeapon, XPValue
  - Define `PlayerDamagedEvent` struct: Damage, Source, NewHP, MaxHP
  - Define `PlayerHealedEvent` struct: Amount, NewHP, MaxHP

- [x] **2.2 Create progression event structs**
  - Add `PlayerLevelUpEvent` struct: NewLevel, TotalXP
  - Add `UpgradeSelectedEvent` struct: UpgradeId, NewLevel
  - Add `WeaponEvolvedEvent` struct: OldWeaponType, NewWeaponType

- [x] **2.3 Create run lifecycle event structs**
  - Add `RunStartedEvent` struct: CharacterId
  - Add `RunEndedEvent` struct: Victory, Time, Kills, Gold
  - Add `BossSpawnedEvent` struct: BossType, Position
  - Add `BossKilledEvent` struct: BossType, Time

- [x] **2.4 Create system event structs**
  - Add `SettingsChangedEvent` struct: SettingName, OldValue, NewValue
  - Add `AchievementUnlockedEvent` struct: AchievementId

### Phase 3: Unit Tests
- [x] **3.1 Create EventBus tests**
  - Create `tests/BeetWarriors.Tests/Events/EventBusTests.cs`
  - Test Subscribe registers handler correctly
  - Test Unsubscribe removes handler
  - Test Publish invokes all subscribers
  - Test Publish with no subscribers does not throw
  - Test multiple subscribers receive same event
  - Test Clear removes all subscribers
  - Test type safety (different event types have separate handlers)

### Phase 4: Integration
- [x] **4.1 Integrate EventBus into Game1**
  - Call `EventBus.Clear()` in Game1 cleanup/scene transitions
  - Add comment placeholder for future event integration points
