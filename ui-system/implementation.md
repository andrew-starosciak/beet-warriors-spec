# UI System - Implementation Progress

## Overview

The UI system handles all user interface elements displayed during gameplay and menus. This document tracks implementation progress.

## Phase 2.4 - HUD Framework (Complete)

**Date**: 2026-01-18

### Implemented Components

#### Core Infrastructure
- `UILayer` enum - Defines draw order: HUD, Overlay, Modal, Transition
- `UIElement` abstract base class - Position, Size, IsVisible, Color, Draw/Update

#### UI Elements
- `ProgressBar` - Horizontal progress bar with fill/background/border colors
  - Smooth fill interpolation option for animated transitions
  - Border thickness configuration
  - Used for HP and XP bars
- `TextElement` - Text display element (placeholder rendering)
  - Left/Center/Right alignment support
  - Scale and character size configuration
  - Will integrate with BitmapFont later

#### HUD Manager
- `HUDManager` - Container for all gameplay HUD elements
  - HP bar (red, bottom-left)
  - XP bar (green, above HP bar, with smooth fill)
  - Level text (next to XP bar)
  - Timer text (top-right, MM:SS format)
  - Kill counter (below timer, gold color)

### Integration Points

#### RenderSystem
- Modified `DrawUI()` to accept optional `HUDManager` parameter
- HUD draws in reference coordinates (1920x1080) with transform matrix

#### GameplayScene
- Added HUDManager initialization in LoadContent()
- Tracks elapsed time and kill count
- Updates HUD each frame with player stats
- Proper cleanup in UnloadContent()
- Added `AddKill()` method for kill tracking
- Added `ElapsedTime` and `KillCount` properties

### File Locations

| File | Purpose |
|------|---------|
| `src/BeetWarriors/UI/UILayer.cs` | Layer enum |
| `src/BeetWarriors/UI/UIElement.cs` | Base class |
| `src/BeetWarriors/UI/ProgressBar.cs` | Progress bar element |
| `src/BeetWarriors/UI/TextElement.cs` | Text element (placeholder) |
| `src/BeetWarriors/UI/HUDManager.cs` | HUD container |

### Layout (Reference Resolution 1920x1080)

```
+------------------------------------------+
|                               Timer  00:00|
|                               Kills: 0    |
|                                          |
|           (GAMEPLAY AREA)                |
|                                          |
| [XP bar ================] Lv.1           |
| [HP bar ========================]        |
+------------------------------------------+
```

- HP Bar: x=32, y=1016, 400x32
- XP Bar: x=32, y=976, 400x24
- Level: x=448, y=976
- Timer: x=1888, y=32 (right-aligned)
- Kills: x=1888, y=60 (right-aligned)

---

## Phase 2.5a - HP/XP Bar Enhancements (Complete)

**Date**: 2026-01-18

### Implemented Features

#### ProgressBar Visual Effects
Enhanced `ProgressBar` class with visual feedback capabilities:

- **Flash Effect**: Color overlay that fades out over configurable duration
  - `TriggerFlash(Color color)` - Triggers a color flash
  - `FlashDuration` - Configurable duration (default 0.3s)
  - Used for damage indication (red flash) and level-up (gold flash)

- **Pulse Effect**: Scale expansion/contraction animation
  - `TriggerPulse()` - Triggers a pulse animation
  - `PulseDuration` - Configurable duration (default 0.4s)
  - `PulseScale` - Maximum scale multiplier (default 1.15)
  - Uses sine curve for smooth expand/contract

- **Health-Based Colors**: Dynamic fill color based on percentage
  - `UseHealthColors` property to enable
  - 100-60%: Green (healthy) -> Yellow transition
  - 60-30%: Yellow (caution) -> Red transition
  - 30-0%: Red (danger)

#### HUDManager HP Change Detection
Enhanced `HUDManager` with automatic visual feedback:

- **Damage Detection**: Triggers red flash when HP decreases
- **Heal Detection**: Triggers green pulse when HP increases
- **Level-Up Detection**: Triggers gold flash + pulse on XP bar when level increases
- **Separate Animation Update**: `UpdateAnimations(float deltaTime)` for frame-rate independent effects

### Integration Changes

#### GameplayScene
- Modified to call `_hud.UpdateAnimations(deltaTime)` each frame
- Ensures visual effects run at proper frame-rate independent speed

### File Changes

| File | Changes |
|------|---------|
| `src/BeetWarriors/UI/ProgressBar.cs` | Added flash, pulse, health color systems |
| `src/BeetWarriors/UI/HUDManager.cs` | Added HP change tracking, visual triggers |
| `src/BeetWarriors/Scenes/GameplayScene.cs` | Added UpdateAnimations call |

### API Reference

```csharp
// ProgressBar visual effects
progressBar.TriggerFlash(Color.Red);     // Flash effect
progressBar.TriggerPulse();               // Pulse effect
progressBar.UseHealthColors = true;       // Enable health color transitions

// HUDManager automatically triggers effects on HP/level changes
// Call UpdateAnimations each frame for smooth animations
hud.UpdateAnimations(deltaTime);
```

---

## Phase 2.6 - Damage Numbers (Complete)

**Date**: 2026-01-18

### Implemented Components

#### DamageNumber Struct
`src/BeetWarriors/UI/DamageNumber.cs`

Struct for individual damage numbers with zero-allocation storage:
- `IsActive` - Whether this pool slot is in use
- `Position` - World-space position
- `Velocity` - Float-up animation velocity
- `Value` - Damage amount to display
- `Color` - Color based on damage type
- `Scale` - Scale factor based on damage amount
- `Lifetime/MaxLifetime` - For fade animation
- `Alpha` - Current opacity

DamageType enum for color coding:
- `Normal` - White
- `Critical` - Yellow
- `PlayerDamage` - Red
- `Heal` - Light green

#### DamageNumberManager
`src/BeetWarriors/UI/DamageNumberManager.cs`

Manager with fixed-size array pooling (100 slots, zero allocations):
- `Initialize(GraphicsDevice)` - Create pixel texture for rendering
- `SubscribeToEvents()` - Subscribe to damage events
- `UnsubscribeFromEvents()` - Cleanup event subscriptions
- `Spawn(Vector2 position, int damage, DamageType type)` - Spawn from event
- `SpawnDirect(...)` - Manual spawn with flags
- `Update(float deltaTime)` - Animate position and alpha
- `Draw(SpriteBatch)` - Render all active numbers
- `Clear()` - Deactivate all numbers
- `Dispose()` - Cleanup resources

Features:
- Fixed 100-element array (no heap allocations during gameplay)
- Float-up animation at 80 pixels/second
- Fade-out over 1 second lifetime
- Random offset spread (20px) for overlapping numbers
- Scale based on damage: 1.0 (normal), 1.2 (50+), 1.5 (100+)
- Color coding by damage type

#### EnemyDamagedEvent
`src/BeetWarriors/Events/GameEvents.cs`

New event for spawning damage numbers when enemies take damage:
- `Position` - World position of damage
- `Damage` - Amount of damage dealt
- `IsCritical` - Whether this was a critical hit

### Integration Points

#### RenderSystem
- Modified `DrawEntities()` to accept optional `DamageNumberManager` parameter
- Damage numbers draw in world-space (same transform as entities)
- Drawn after particles, before UI pass

#### GameplayScene
- Added `DamageNumberManager` field
- Initialized and subscribed to events in `LoadContent()`
- Updated in `Update()` loop
- Passed to `RenderSystem.DrawEntities()` for rendering
- Properly disposed in `UnloadContent()`

### File Changes

| File | Changes |
|------|---------|
| `src/BeetWarriors/UI/DamageNumber.cs` | NEW - Damage number struct and DamageType enum |
| `src/BeetWarriors/UI/DamageNumberManager.cs` | NEW - Manager with pooling and event handling |
| `src/BeetWarriors/Events/GameEvents.cs` | Added EnemyDamagedEvent |
| `src/BeetWarriors/Rendering/RenderSystem.cs` | Added DamageNumberManager to DrawEntities() |
| `src/BeetWarriors/Scenes/GameplayScene.cs` | Added DamageNumberManager integration |

### API Reference

```csharp
// Event-based spawning (automatic via EventBus)
EventBus.Publish(new EnemyDamagedEvent
{
    Position = enemyPos,
    Damage = 25,
    IsCritical = false
});

// Manual spawning
damageNumbers.SpawnDirect(position, amount, isCritical: false, isPlayerDamage: false, isHeal: false);

// Direct type spawning
damageNumbers.Spawn(position, damage, DamageType.Critical);
```

### Visual Behavior

```
1. Damage dealt at position (100, 200)
2. Number spawns with random offset (-20 to +20 pixels)
3. Floats upward at 80 px/sec
4. Fades from alpha 1.0 to 0.0 over 1 second
5. Deactivated and slot returned to pool
```

---

## Phase 3.9 - Weapon Slot Display (Complete)

**Date**: 2026-01-18

### Implemented Components

#### WeaponSlotDisplay Class
`src/BeetWarriors/UI/WeaponSlotDisplay.cs`

New UIElement displaying a single weapon slot:
- **Slot background**: Dark rectangle with border (different colors for empty vs filled)
- **Weapon icon**: Colored placeholder rectangle based on weapon type
  - PeaShooter: Green
  - BeetBlade: Dark Red
  - CarrotMissiles: Orange
  - TomatoSplat: Red
  - LettuceShield: Light Green
  - OnionTears: Purple
  - RadishSpin: Pink
  - CornCobLauncher: Yellow
- **Level badge**: Bottom-right corner showing weapon level (1-8)
- **Cooldown indicator**: Semi-transparent fill from bottom showing time until ready
- **Evolution glow**: Pulsing gold border for max-level weapons

Properties:
- `IsEmpty` - Whether slot has no weapon
- `Level` - Current weapon level
- `IsMaxLevel` - Whether weapon is at max level (ready for evolution)
- `CooldownPercent` - Fill percentage for cooldown indicator (0 = ready)
- `WeaponType` - The type of weapon in slot

Methods:
- `SetWeapon(WeaponInstance?)` - Updates slot from weapon instance
- `SetCooldown(float remaining, float total)` - Sets cooldown indicator
- `Update(float deltaTime)` - Updates glow animation
- `Draw(SpriteBatch, Texture2D)` - Renders the slot

#### HUDManager Integration

Enhanced HUDManager with weapon slot array:
- 6 weapon slots positioned horizontally at bottom-center of screen
- Located above the HP/XP bars
- `UpdateWeapons(WeaponManager, PlayerStats)` method syncs state with player weapons
- Weapon slot animations updated in `UpdateAnimations()`

Layout (reference resolution 1920x1080):
```
+------------------------------------------+
|                               Timer  00:00|
|                               Kills: 0    |
|                                          |
|           (GAMEPLAY AREA)                |
|                                          |
|      [W1][W2][W3][W4][W5][W6]            | <- Weapon slots centered
| [XP bar ================] Lv.1           |
| [HP bar ========================]        |
+------------------------------------------+
```

- Weapon slots: 64x64 pixels each, 8px spacing
- Total width: 424px centered horizontally
- Y position: Above XP bar with 8px spacing

#### Player Integration

Enhanced Player class (`src/BeetWarriors/Entities/Player.cs`):
- Added `Stats` (PlayerStats) property for modifier-based calculations
- Added `Weapons` (WeaponManager) property for weapon management
- Added `FacingDirection` tracking based on movement
- Player.Update() now calls Weapons.Update() for auto-fire

#### EntityManager Integration

Enhanced EntityManager (`src/BeetWarriors/Entities/EntityManager.cs`):
- Player spawns with PeaShooter as starting weapon

### Integration Points

#### GameplayScene
- Modified Update() to call `_hud.UpdateWeapons()` with player's weapons and stats
- Weapon cooldowns and levels update every frame

### File Changes

| File | Changes |
|------|---------|
| `src/BeetWarriors/UI/WeaponSlotDisplay.cs` | NEW - Weapon slot UI element |
| `src/BeetWarriors/UI/HUDManager.cs` | Added weapon slots array, UpdateWeapons method |
| `src/BeetWarriors/Entities/Player.cs` | Added Stats, Weapons, FacingDirection properties |
| `src/BeetWarriors/Entities/EntityManager.cs` | Added starting weapon for player |
| `src/BeetWarriors/Scenes/GameplayScene.cs` | Added UpdateWeapons call |

### API Reference

```csharp
// Set weapon slot state
weaponSlot.SetWeapon(weaponInstance);
weaponSlot.SetCooldown(remaining, total);

// HUD updates weapons from player state
hud.UpdateWeapons(player.Weapons, player.Stats);
```

---

## Phase 4.15 - Passive Slot Display (Complete)

**Date**: 2026-01-18

### Implemented Components

#### PassiveSlotDisplay Class
`src/BeetWarriors/UI/PassiveSlotDisplay.cs`

New UIElement displaying a single passive item slot (48x48 pixels, smaller than weapon slots):
- **Slot background**: Dark rectangle with border (different colors for empty vs filled)
- **Passive icon**: Colored placeholder rectangle based on passive type
  - Spinach: Green (50, 200, 50)
  - EmptyTome: Blue (100, 100, 220)
  - Candelabrador: Orange (255, 180, 50)
  - Bracer: Brown (180, 120, 60)
  - HollowHeart: Red (220, 50, 50)
  - Pummarola: Pink (255, 150, 200)
  - Armor: Gray (150, 150, 150)
  - Wings: Cyan (100, 220, 255)
- **Level badge**: Bottom-right corner showing passive level (1-5)
  - Level indicator grows in width with level
- **Max level glow**: Pulsing gold border for max-level passives (evolution catalyst ready)

Properties:
- `IsEmpty` - Whether slot has no passive
- `Level` - Current passive level (1-5)
- `IsMaxLevel` - Whether passive is at max level (ready as evolution catalyst)
- `PassiveType` - The type of passive in slot

Methods:
- `SetPassive(PassiveInstance?)` - Updates slot from passive instance
- `Update(float deltaTime)` - Updates glow animation
- `Draw(SpriteBatch, Texture2D)` - Renders the slot

#### HUDManager Integration

Enhanced HUDManager with passive slot array:
- 6 passive slots positioned horizontally at top-left of screen
- Located below any future boss health bar area
- `UpdatePassives(PassiveManager)` method syncs state with player passives
- Passive slot animations updated in `UpdateAnimations()`

Layout (reference resolution 1920x1080):
```
+------------------------------------------+
| [P1][P2][P3][P4][P5][P6]    Timer  00:00 | <- Passive slots top-left
|                            Kills: 0      |
|                                          |
|           (GAMEPLAY AREA)                |
|                                          |
|      [W1][W2][W3][W4][W5][W6]            |
| [XP bar ================] Lv.1           |
| [HP bar ========================]        |
+------------------------------------------+
```

- Passive slots: 48x48 pixels each, 4px spacing
- Position: x=32, y=32 (top-left with standard padding)

#### Player Integration

Enhanced Player class (`src/BeetWarriors/Entities/Player.cs`):
- Added `Passives` (PassiveManager) property for passive item management
- Passives cleared on spawn for fresh run start

### Integration Points

#### GameplayScene
- Modified Update() to call `_hud.UpdatePassives()` with player's passives
- Passive levels and states update every frame

### File Changes

| File | Changes |
|------|---------|
| `src/BeetWarriors/UI/PassiveSlotDisplay.cs` | NEW - Passive slot UI element |
| `src/BeetWarriors/UI/HUDManager.cs` | Added passive slots array, UpdatePassives method |
| `src/BeetWarriors/Entities/Player.cs` | Added Passives property |
| `src/BeetWarriors/Scenes/GameplayScene.cs` | Added UpdatePassives call |

### API Reference

```csharp
// Set passive slot state
passiveSlot.SetPassive(passiveInstance);

// HUD updates passives from player state
hud.UpdatePassives(player.Passives);
```

---

## Phase 4.6-4.7 - Level-up Overlay and Upgrade Cards (Complete)

**Date**: 2026-01-18

### Implemented Components

#### UpgradeOption Data Class
`src/BeetWarriors/UI/UpgradeCard.cs`

Data structure describing an upgrade option for level-up selection:
- `Type` - UpgradeType enum (NewWeapon, WeaponUpgrade, NewPassive, PassiveUpgrade)
- `Name` - Display name of the upgrade
- `Description` - Description text for the upgrade
- `WeaponType` / `PassiveType` - The weapon or passive type being offered
- `CurrentLevel` / `NewLevel` - Level before and after upgrade
- `MaxLevel` - Maximum possible level for this item
- `Rarity` - UpgradeRarity enum (Common, Rare) affects border color
- `AccentColor` - Color for the card icon based on item type

Factory methods:
- `ForNewWeapon(WeaponType)` - Creates option for acquiring a new weapon
- `ForWeaponUpgrade(WeaponInstance)` - Creates option for leveling up existing weapon
- `ForNewPassive(PassiveType)` - Creates option for acquiring a new passive
- `ForPassiveUpgrade(PassiveInstance)` - Creates option for leveling up existing passive
- `GetUpgradeId()` - Returns unique identifier for the upgrade

#### UpgradeCard UIElement
`src/BeetWarriors/UI/UpgradeCard.cs`

UIElement displaying a single upgrade card (280x400 pixels):
- **Card background**: Dark semi-transparent with colored border
- **Selection glow**: Pulsing gold glow when selected
- **Border**: 4px normal, 6px selected; white (common) or gold (rare)
- **Icon area**: 64x64 colored rectangle based on item type with type indicator
- **Badge**: "NEW" badge for new items, "Lv.X -> Lv.Y" for upgrades
- **Name/Description**: Placeholder rectangles for text
- **Max level indicator**: Shows max level at bottom of card
- **Pulse animation**: Selected cards pulse with slight scale change

Properties:
- `Option` - The UpgradeOption this card represents
- `IsSelected` - Whether this card is currently selected

Methods:
- `Update(float deltaTime)` - Updates pulse animation
- `Draw(SpriteBatch, Texture2D)` - Renders the card

#### Enhanced LevelUpOverlay
`src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs`

Completely rewritten level-up overlay with full integration:

**Animation System**:
- Fade-in overlay background
- Header slides down from above with cubic ease-out
- Cards slide up with staggered delay (0.1s between cards)
- Input blocked until animation completes

**Upgrade Generation**:
- Reads WeaponManager and PassiveManager from player via reflection
- Builds pool of available upgrades:
  - Upgradable weapons (not at max level)
  - New weapons (if slots available)
  - Upgradable passives (not at max level)
  - New passives (if slots available)
- Shuffles pool, then prioritizes:
  1. Weapon upgrades
  2. Passive upgrades
  3. New weapons
  4. New passives
- Selects up to 3 options for display
- Falls back to placeholder options if no real options available

**Input Handling**:
- Keyboard: Left/Right or A/D to navigate, Enter/Space/Z to confirm
- Gamepad: D-pad or left stick to navigate, A button to confirm
- Navigation wraps around (left at first -> last, right at last -> first)

**Selection Processing**:
- Applies upgrade via WeaponManager.AddWeapon/LevelUpWeapon or PassiveManager.AddPassive/LevelUpPassive
- Re-applies passive bonuses to PlayerStats after passive changes
- Publishes UpgradeSelectedEvent with upgrade ID and new level
- If more pending level-ups, regenerates options and restarts animation
- Otherwise resumes gameplay with white fade transition

**Visual Layout** (reference resolution 1920x1080):
```
+--------------------------------------------------+
|                                                  |
|   *        +------------------+        *         | <- Stars, header with gold bg
|            | ★ LEVEL UP! ★   |                  |
|            |    Level 5       |                  |
|            +------------------+                  |
|                                                  |
|    +--------+    +--------+    +--------+        | <- 3 cards centered
|    |  ICON  |    |  ICON  |    |  ICON  |        |
|    |        |    |        |    |        |        |
|    |  Name  |    |  Name  |    |  Name  |        |
|    |  Desc  |    |  Desc  |    |  Desc  |        |
|    | Lv.1→2 |    |  NEW   |    | Lv.3→4 |        |
|    +--------+    +--------+    +--------+        |
|                     ▼                            | <- Selection indicator
|                                                  |
|      [ <- -> Navigate     Enter/A Select ]       | <- Navigation hint
+--------------------------------------------------+
```

### Integration Points

#### EventBus
- Publishes `UpgradeSelectedEvent` when upgrade is confirmed
- Works with existing `GamePauseRequestEvent` / `GameResumeRequestEvent`

#### ProgressionManager
- Calls `OnUpgradeSelected()` to handle pending level-ups
- Checks `PendingLevelUps` to determine if more selections needed

#### GameplayScene
- Triggers `TriggerLevelUp()` which shows the overlay
- Overlay calls `Resume()` when selections complete

### File Changes

| File | Changes |
|------|---------|
| `src/BeetWarriors/UI/UpgradeCard.cs` | NEW - UpgradeCard, UpgradeOption, UpgradeType, UpgradeRarity |
| `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs` | REWRITTEN - Full integration with weapon/passive managers |

### API Reference

```csharp
// Creating upgrade options
var weaponOption = UpgradeOption.ForNewWeapon(WeaponType.PeaShooter);
var upgradeOption = UpgradeOption.ForWeaponUpgrade(existingWeaponInstance);
var passiveOption = UpgradeOption.ForNewPassive(PassiveType.Spinach);

// UpgradeCard usage
var card = new UpgradeCard(option);
card.IsSelected = true;
card.Update(deltaTime);
card.Draw(spriteBatch, pixel);

// Event published on selection
EventBus.Subscribe<UpgradeSelectedEvent>(evt => {
    Console.WriteLine($"Upgrade selected: {evt.UpgradeId} to level {evt.NewLevel}");
});
```

---

---

## Phase 6.8 - Ability Unlock in Evolution UI (Complete)

**Date**: 2026-01-19

### Files Modified

#### EvolutionNotificationOverlay (`src/BeetWarriors/Scenes/Overlays/EvolutionNotificationOverlay.cs`)
Enhanced evolution notification to display unlocked abilities:
- Added `_unlockedAbilityName` field to store ability name
- Updated constructor to accept optional `unlockedAbilityName` parameter
- Added cyan color constants for ability UI elements:
  - `AbilityCyan` - Base cyan color for ability text
  - `AbilityGlowCyan` - Glow color for ability panel
- Added `DrawAbilityUnlock()` method:
  - Renders glowing panel below weapon names
  - Displays "ABILITY UNLOCKED!" header text
  - Shows ability name with pulsing glow effect

#### GameplayScene (`src/BeetWarriors/Scenes/GameplayScene.cs`)
Added ability unlock event handling:
- Added `_pendingAbilityUnlockName` field to cache ability from event
- Added subscription to `AbilityUnlockedEvent`
- Added `OnAbilityUnlocked()` handler that caches the ability name
- Updated `OnWeaponEvolved()` to pass cached ability name to overlay
- Updated `TriggerEvolutionNotification()` to accept and pass ability name

### Visual Layout

Evolution notification now shows:
```
+------------------------------------------+
|          ★ WEAPON EVOLVED! ★             |
|                                          |
|          [Base Weapon Icon]              |
|               PeaShooter                 |
|                   ↓                      |
|         [Evolved Weapon Icon]            |
|              GatlingPea                  |
|                                          |
|    +--------------------------------+    |
|    |    ⚡ ABILITY UNLOCKED! ⚡     |    |  <- Cyan glowing panel
|    |         Rapid Fire             |    |
|    +--------------------------------+    |
|                                          |
+------------------------------------------+
```

### Build Status

- Build: PASSED (0 errors, 0 warnings)
- Date: 2026-01-19

---

## Future Phases

### Future Features (Backlog)
- Boss health bar
- Main menu improvements
- Ability bar UI (Phase 6.5.7)
- Notification popup system
