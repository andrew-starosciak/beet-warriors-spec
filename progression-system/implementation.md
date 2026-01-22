# Progression System - Implementation Progress

## Overview

This document tracks implementation progress for the Progression System.

## Status Summary

| Phase | Description | Status |
|-------|-------------|--------|
| 4.1 | XP Orb Collection | Not Started |
| 4.2 | XP Orb Spawning | Not Started |
| 4.3 | XP Orb Magnetism | Not Started |
| 4.4 | XP Curves | **Complete** |
| 4.5 | Level-up Trigger | **Complete** |
| 4.6 | Upgrade Generation | **Complete** |
| 4.7 | Reroll/Banish/Skip | **Complete** |
| 4.8 | 3-4 Choices System | **Complete** |
| 4.9 | Reroll System | **Complete** |
| 4.10 | Banish System | **Complete** |
| 4.11 | Skip +20% XP | **Complete** |
| BUG-P1 | Power Up State Reset | **Complete** |

## Playbooks

| Playbook | Status | Date |
|----------|--------|------|
| 2026-01-21_bug-p1-powerup-state-reset | [x] Complete | 2026-01-21 |

## Completed Work

### Phase 4.4 - XP Curves (2026-01-18)

**Files Created**:
- `src/BeetWarriors/Progression/XPCurve.cs`

**Implementation**:
- Static `XPCurve` class with XP threshold calculations
- `GetXPForLevel(level)` - XP required to advance from level
- `GetCumulativeXPForLevel(level)` - Total XP from level 1 to target
- `GetLevelFromCumulativeXP(xp)` - Level achieved with given XP
- `GetLevelProgress(xp, level)` - Progress fraction (0.0-1.0)

**XP Formula**:
- Levels 1-10: `5 + (level * 5)` yields 10, 15, 20, 25, 30, 35, 40, 45, 50, 55
- Levels 11+: `55 + ((level - 10) * 10)` yields 65, 75, 85, 95, ...

### Phase 4.5 - Level-up Trigger (2026-01-18)

**Files Created**:
- `src/BeetWarriors/Progression/ProgressionManager.cs`

**Files Modified**:
- `src/BeetWarriors/Events/GameEvents.cs` - Added game state events
- `src/BeetWarriors/Scenes/GameplayScene.cs` - Integrated progression manager
- `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs` - Added upgrade selection callback

**Implementation**:
- `ProgressionManager` class tracks XP and level state
- Subscribes to `XPCollectedEvent` for XP accumulation
- Applies Growth stat multiplier from `PlayerStats`
- Publishes `PlayerLevelUpEvent` when XP threshold exceeded
- Supports multi-level-ups with pending queue
- Publishes `GamePauseRequestEvent` for level-up UI
- `OnUpgradeSelected()` triggers next pending level-up

**Events Added**:
- `GamePauseRequestEvent` with `PauseReason`
- `GameResumeRequestEvent` with `PauseReason`
- `PauseReason` enum: Manual, LevelUp, ChestOpen, BossSpawn

**Integration**:
- GameplayScene creates ProgressionManager with player stats
- Subscribes to game state events for level-up flow
- Updates HUD with XP progress each frame
- LevelUpOverlay calls `OnUpgradeSelected()` when upgrade chosen

### Phase 4.8-4.11 - Progression Choices (2026-01-18)

**Files Modified**:
- `src/BeetWarriors/Progression/ProgressionManager.cs`
- `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs`

**ProgressionManager Enhancements**:
- Added `RerollCharges` and `BanishCharges` properties (start at 0)
- Added `BanishedWeapons` and `BanishedPassives` HashSets
- Added `SkipXPBonus` multiplier for temporary XP bonus
- Added `UseReroll()` method - consumes charge, returns success
- Added `BanishWeapon(WeaponType)` method - permanently removes from pool
- Added `BanishPassive(PassiveType)` method - permanently removes from pool
- Added `UseSkip()` method - activates 20% XP bonus and closes level-up
- Added `IsWeaponBanished(WeaponType)` / `IsPassiveBanished(PassiveType)` checks
- Added `AddRerollCharges(int)` / `AddBanishCharges(int)` for meta upgrades
- Modified `AddXP()` to apply skip XP bonus when active (then clears it)

**LevelUpOverlay Enhancements**:
- Added `LevelUpFocus` enum for navigation (Cards, RerollButton, SkipButton)
- Updated `GenerateUpgradeOptions()` to filter banished items
- Luck stat now provides 10% chance per point above 1 for 4th option
- Added up/down navigation between cards and bottom buttons
- Added reroll button (bottom-left, gold when enabled, gray when disabled)
- Added skip button (bottom-right, always enabled, shows "+20% XP")
- Added banish button on selected card (top-right corner, red X icon)
- Key bindings:
  - R / Y button: Reroll
  - Tab: Skip
  - X / B button (on cards): Banish selected
  - Up/Down: Navigate between cards and buttons
  - Left/Right: Navigate within row

**Button Layout**:
```
+--------------------------------------------------+
|                 [LEVEL UP!]                       |
|                   Level 5                         |
|                                                   |
|    +--------+    +--------+    +--------+         |
|    | [BAN]  |    | [BAN]  |    | [BAN]  |         |
|    | CARD 1 |    | CARD 2 |    | CARD 3 |         |
|    +--------+    +--------+    +--------+         |
|                                                   |
| [Reroll (0)]                    [Skip +20% XP]    |
+--------------------------------------------------+
```

**Technical Details**:
- Initial charges are 0 - meta system (Phase 7) will grant charges
- Reroll regenerates all options, shuffles pool differently
- Banish permanently adds to HashSet, filtered during generation
- Skip XP bonus is 20%, applied once on next XP collection, then cleared
- Navigation supports keyboard (WASD/arrows) and gamepad (D-pad/sticks)

## Remaining Work

None - Phase 4.8-4.11 complete. Awaiting Phase 7 meta system for initial charge grants.

## Playbooks

| Date | Playbook | Status |
|------|----------|--------|
| 2026-01-18 | `xp-curves-level-up.md` | Complete |
| 2026-01-18 | `progression-choices.md` | Complete |

## Dependencies

- **Stats System**: Growth stat for XP multiplier, Luck stat for 4th option (integrated)
- **Weapon System**: For upgrade option pool (integrated)
- **Passive System**: For upgrade option pool (integrated)
- **Pickup System**: XP orb collection events (event exists)
- **UI System**: Level-up overlay (complete with reroll/banish/skip)
- **Meta System**: For granting initial reroll/banish charges (Phase 7, pending)
