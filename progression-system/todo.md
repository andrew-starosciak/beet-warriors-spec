# Progression System - Todo

## Current Work

- [x] Phase 4.4 - XP Curves (XPCurve.cs)
- [x] Phase 4.5 - Level-up Trigger (ProgressionManager.cs)
- [x] Phase 4.8 - 3-4 Choices System
- [x] Phase 4.9 - Reroll System
- [x] Phase 4.10 - Banish System
- [x] Phase 4.11 - Skip +20% XP

## Completed

### 2026-01-18 (Phase 4.8-4.11)

- **Phase 4.8 - 3-4 Choices System**: Updated upgrade generation
  - 3 base options, 4th option based on Luck stat (10% per point above 1)
  - Mix of weapon upgrades, new weapons, passive upgrades, new passives
  - Prioritizes upgrades over new items
  - Never shows more options than available in pool

- **Phase 4.9 - Reroll System**: Added to ProgressionManager and LevelUpOverlay
  - `RerollCharges` property (starts at 0, meta upgrades grant more)
  - `UseReroll()` method to consume a charge and regenerate options
  - Reroll button in LevelUpOverlay (bottom-left)
  - Key bindings: R (keyboard), Y (gamepad)
  - Button shown but grayed out when no charges

- **Phase 4.10 - Banish System**: Added banish functionality
  - `BanishCharges` property (starts at 0, meta upgrades grant more)
  - `BanishedWeapons` and `BanishedPassives` sets
  - `BanishWeapon()` and `BanishPassive()` methods
  - Banish button shown on selected card when focused
  - Key bindings: X (keyboard), B (gamepad) when card focused
  - Banished items filtered from upgrade pool generation

- **Phase 4.11 - Skip +20% XP**: Added skip option
  - `UseSkip()` method activates 20% XP bonus
  - Skip button in LevelUpOverlay (bottom-right)
  - Key bindings: Tab (keyboard)
  - Always enabled as fallback option

### 2026-01-18 (Phase 4.4-4.5)

- **Phase 4.4 - XP Curves**: Created `XPCurve.cs` with XP threshold calculations
  - `GetXPForLevel(level)` - Returns XP needed for each level
  - `GetCumulativeXPForLevel(level)` - Total XP to reach a level
  - `GetLevelFromCumulativeXP(xp)` - Level achieved with given XP
  - `GetLevelProgress(xp, level)` - Progress toward next level (0.0-1.0)
  - Formula: Levels 1-10 use `5 + (level * 5)`, Levels 11+ use `55 + ((level - 10) * 10)`

- **Phase 4.5 - Level-up Trigger**: Created `ProgressionManager.cs`
  - Tracks `CurrentLevel`, `CumulativeXP`, `CurrentXP`, `XPForNextLevel`, `XPProgress`
  - Subscribes to `XPCollectedEvent` to accumulate XP
  - Applies Growth stat multiplier from PlayerStats
  - Publishes `PlayerLevelUpEvent` when threshold reached
  - Supports multi-level-ups with `PendingLevelUps` queue
  - Publishes `GamePauseRequestEvent` to pause game on level-up
  - `OnUpgradeSelected()` handles upgrade completion and triggers next pending level-up

- **Game State Events**: Added to `GameEvents.cs`
  - `GamePauseRequestEvent` and `GameResumeRequestEvent`
  - `PauseReason` enum (Manual, LevelUp, ChestOpen, BossSpawn)

- **GameplayScene Integration**:
  - Creates and manages ProgressionManager with player stats
  - Subscribes/unsubscribes to game state events
  - Updates HUD with XP progress via `SetXPProgress()`
  - Handles pause/resume for level-up flow

## Bug Fixes

### BUG-P1: Power Up State Reset (Items Disappear) [COMPLETE]
**Root Cause**: `LevelUpOverlay.ConfirmCardSelection()` calls `ScreenManager.LoadScreen(_gameplayScene, ...)` which reinitializes the scene, creating new EntityManager with fresh Player that only has starter weapon.

**Solution**: Remove `LoadScreen` calls - just call `Resume()`. Also replace reflection-based Player access with direct property access.

- [x] Fix `ConfirmCardSelection()` - remove `LoadScreen()` call, keep only `Resume()`
- [x] Fix `UseSkip()` - remove `LoadScreen()` call, keep only `Resume()`
- [x] Refactor `ApplyUpgrade()` to use `_gameplayScene.Player` instead of reflection
- [x] Refactor `GenerateUpgradeOptions()` to use direct Player access
- [x] Build verified - 0 errors, 0 warnings

**Completed**: 2026-01-21

**Files**:
- `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs` - Remove LoadScreen calls, fix ApplyUpgrade

---

## Remaining Work

None - Phase 4.8-4.11 complete. Ready for Phase 7 meta system integration to grant initial charges.

---

## Phase B.16.5: Progression Config Integration

**Depends On**: B.16.0 (data-system infrastructure) must be complete first
**Track B Task**: B.16.5

### Pending

- [ ] **B.16.5 Data-Driven Progression Chances** - Consume progression config from game_config.json
  - **Issue**: Luck/drop/crit chances are hardcoded in StatCalculations.cs
  - **Fix**: Read progression settings from `ContentDataManager.GameConfig.Progression`
  - **Modify Files**:
    - `src/BeetWarriors/Stats/StatCalculations.cs` - Read from GameConfig instead of hardcoded values
  - **Settings to consume**:
    - `baseRareChance` (currently 0.05f / 5%) - Base chance for rare upgrades
    - `baseCritChance` (currently 0.01f / 1%) - Base critical hit chance
    - `baseBetterDropChance` (currently 0.10f / 10%) - Base chance for better drops
  - **Implementation**:
    ```csharp
    // In StatCalculations
    public static float GetRareUpgradeChance(float luck)
    {
        var config = ContentDataManager.GameConfig.Progression;
        return config.BaseRareChance * luck;
    }

    public static float GetCritChance(float luck)
    {
        var config = ContentDataManager.GameConfig.Progression;
        return config.BaseCritChance + (luck - 1.0f) * 0.01f;
    }

    public static float GetBetterDropChance(float luck)
    {
        var config = ContentDataManager.GameConfig.Progression;
        return config.BaseBetterDropChance * luck;
    }
    ```
  - **Hot-Reload Support**:
    - No subscription needed - values are read on each calculation
    - Changes take effect immediately for next roll
  - **Verification**: Changes to game_config.json progression section affect drop/crit rates
