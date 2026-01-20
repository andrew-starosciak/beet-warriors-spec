# Playbook: XP Curves & Level-up Trigger (Phase 4.4-4.5)

**Date**: 2026-01-18
**Status**: Complete
**Agent**: progression-system

## Objective

Implement the XP curve calculations and level-up trigger mechanics for the progression system.

## Tasks

### 1. Create XPCurve.cs [DONE]

**File**: `src/BeetWarriors/Progression/XPCurve.cs`

Static class with XP threshold calculations:
- `GetXPForLevel(int level)` - XP needed to advance from level to next
- `GetCumulativeXPForLevel(int targetLevel)` - Total XP from level 1 to targetLevel
- `GetLevelFromCumulativeXP(int cumulativeXP)` - Level achieved with given XP
- `GetLevelProgress(int cumulativeXP, int currentLevel)` - Progress toward next level (0.0-1.0)

**XP Formula**:
- Levels 1-10: `5 + (level * 5)` (10, 15, 20, 25, 30, 35, 40, 45, 50, 55)
- Levels 11+: `55 + ((level - 10) * 10)` (65, 75, 85, ...)

### 2. Create ProgressionManager.cs [DONE]

**File**: `src/BeetWarriors/Progression/ProgressionManager.cs`

Manages XP tracking and level-up logic:
- Properties: `CurrentLevel`, `CumulativeXP`, `CurrentXP`, `XPForNextLevel`, `XPProgress`, `IsLevelingUp`, `PendingLevelUps`
- Constructor accepts `PlayerStats` for Growth multiplier
- `SubscribeToEvents()` / `UnsubscribeFromEvents()` for event bus
- `AddXP(int baseAmount)` - Adds XP with Growth multiplier
- `OnUpgradeSelected()` - Called when upgrade chosen, triggers next pending level-up
- Multi-level-up support via pending queue

### 3. Add Game State Events [DONE]

**File**: `src/BeetWarriors/Events/GameEvents.cs`

Added:
- `GamePauseRequestEvent` with `PauseReason` property
- `GameResumeRequestEvent` with `PauseReason` property
- `PauseReason` enum: Manual, LevelUp, ChestOpen, BossSpawn

### 4. Integrate into GameplayScene [DONE]

**File**: `src/BeetWarriors/Scenes/GameplayScene.cs`

- Added `ProgressionManager _progression` field
- Added `Progression` public property for LevelUpOverlay access
- Initialize in `Initialize()` with player stats
- Subscribe/unsubscribe in `LoadContent()`/`UnloadContent()`
- Subscribe to `GamePauseRequestEvent` and `GameResumeRequestEvent`
- Update HUD with XP progress in `Update()`

### 5. Update LevelUpOverlay [DONE]

**File**: `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs`

- Call `_gameplayScene.Progression?.OnUpgradeSelected()` in `ConfirmSelection()`
- Enables multi-level-up handling

## Verification

```bash
dotnet build
# Build succeeded with 0 errors
```

## Files Modified/Created

- **Created**: `src/BeetWarriors/Progression/XPCurve.cs`
- **Created**: `src/BeetWarriors/Progression/ProgressionManager.cs`
- **Modified**: `src/BeetWarriors/Events/GameEvents.cs`
- **Modified**: `src/BeetWarriors/Scenes/GameplayScene.cs`
- **Modified**: `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs`

## Next Steps

- Phase 4.6: Implement upgrade option generation (UpgradeGenerator)
- Phase 4.7: Implement reroll, banish, and skip mechanics
