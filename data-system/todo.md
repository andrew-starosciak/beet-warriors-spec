# Data System - Current Work Items

## Track B: Data-Driven Content System

### Phase B.1-B.4: Foundation - COMPLETE

- [x] B.1: Create JSON schema definitions
  - [x] Create Content/Data/ directory structure
  - [x] Export weapons.json from existing WeaponDefinition static properties
  - [x] Export passives.json from existing PassiveDefinition static properties
  - [x] Export enemies.json from existing EnemyDefinition entries

- [x] B.2: Create C# Data Models
  - [x] Create Data/Models/ directory
  - [x] Create WeaponData.cs with ToWeaponDefinition() conversion
  - [x] Create PassiveData.cs with ToPassiveDefinition() conversion
  - [x] Create EnemyData.cs with ToEnemyDefinition() conversion
  - [x] Create ContentRoot.cs for JSON root object wrappers

- [x] B.3: Create ContentDataManager
  - [x] Create Data/ directory
  - [x] Implement ContentDataManager static class
  - [x] Add Initialize(contentPath) method
  - [x] Add LoadAll() method
  - [x] Add ReloadWeapons/Passives/Enemies() methods
  - [x] Add OnDataReloaded and OnDataLoadError events
  - [x] Integrate with Game1.Initialize()

- [x] B.4: Create FileSystemWatcher Hot-Reload
  - [x] Create ContentWatcher.cs (DEBUG only)
  - [x] Implement file change detection with debouncing
  - [x] Queue changes for main thread processing
  - [x] Add ProcessPendingReloads() to Game1.Update()

### Phase B.5-B.8: Integration - COMPLETE

- [x] B.5: WeaponManager JSON Integration
  - [x] Modify WeaponDefinition.GetDefinition() to check JSON first
  - [x] Maintain fallback to static definitions (GetStaticDefinition())
  - [x] Add using BeetWarriors.Data directive

- [x] B.6: PassiveManager JSON Integration
  - [x] Modify PassiveDefinition.GetDefinition() to check JSON first
  - [x] Maintain fallback to static definitions (GetStaticDefinition())
  - [x] Add using BeetWarriors.Data directive

- [x] B.7: EnemyDefinitions JSON Integration
  - [x] Modify EnemyDefinition.Get() to check JSON first
  - [x] Maintain fallback to static definitions (GetStatic())
  - [x] Add using BeetWarriors.Data directive

- [x] B.8: Debug Console Reload Commands
  - [x] Create DataCommands.cs
  - [x] Register reload_weapons/passives/enemies/data commands
  - [x] Register data_status command
  - [x] Integrate with GameplayScene (Register/Unregister)

## Phase B.9: File Export API - COMPLETE

- [x] B.9.1: Add SaveWeapons() method to ContentDataManager
  - [x] Convert WeaponDefinition dictionary back to WeaponData array
  - [x] Serialize to JSON with proper formatting (WriteIndented)
  - [x] Write to weapons.json
- [x] B.9.2: Add SavePassives() method to ContentDataManager
  - [x] Convert PassiveDefinition dictionary back to PassiveData array
  - [x] Serialize to JSON with proper formatting
  - [x] Write to passives.json
- [x] B.9.3: Add SaveEnemies() method to ContentDataManager
  - [x] Convert EnemyDefinition dictionary back to EnemyData array
  - [x] Serialize to JSON with proper formatting
  - [x] Write to enemies.json
- [x] B.9.4: Add validation methods
  - [x] ValidateContent() - checks weapon evolution and passive catalyst references
  - [x] ValidationResult class with Errors, Warnings, IsValid
- [x] B.9.5: Add console commands for export
  - [x] export_weapons - saves current weapon data to JSON
  - [x] export_passives - saves current passive data to JSON
  - [x] export_enemies - saves current enemy data to JSON
  - [x] export_all - saves all content data
  - [x] validate_data - runs validation and displays results

## Phase B.10-B.14: Dashboard - COMPLETE

### B.10: Dashboard Layout
- [x] Create dashboard project structure (React + Vite)
- [x] Set up TailwindCSS for styling
- [x] Create main layout with navigation
- [x] Implement tab switching between editors

### B.11: Weapon Editor
- [x] Create weapon list sidebar with search
- [x] Create weapon editor form with all fields (matches weapons.json schema exactly)
- [x] Add evolution relationship editor
- [x] Implement add/delete weapons

### B.12: Passive Editor
- [x] Create passive list sidebar with search
- [x] Create passive editor form with all fields (matches passives.json schema exactly)
- [x] Add catalyst relationship editor (evolution targets)
- [x] Implement add/delete passives

### B.13: Enemy Editor
- [x] Create enemy list sidebar with search
- [x] Create enemy editor form with all fields (matches enemies.json schema exactly)
- [x] Implement behavior settings editor (all behavior types)
- [x] Implement add/delete enemies

### B.14: Validation & Export
- [x] Implement cross-reference validation (evolution refs, catalyst refs, duplicate IDs)
- [x] Create validation results display
- [x] Add JSON export with copy-to-clipboard
- [x] Add file download functionality
- [x] Symlinked to game Content/Data path for direct editing

## Phase B.15: Extended Schemas - PARTIAL

- [ ] B.15.1: Waves configuration (pending - complex nested structure)
  - [ ] Create WaveData.cs model
  - [ ] Create waves.json schema
  - [ ] Add LoadWaves() to ContentDataManager
  - [ ] Integrate with WaveManager
- [x] B.15.2: Characters configuration - COMPLETE
  - [x] Create CharacterData.cs model with ToCharacterDefinition/FromCharacterDefinition
  - [x] Create characters.json with 4 character definitions
  - [x] Add LoadCharacters() and SaveCharacters() to ContentDataManager
  - [x] Add TryGetCharacter() lookup method
  - [x] Add reload_characters/export_characters console commands
- [x] B.15.3: PowerUp configuration - COMPLETE
  - [x] Create PowerUpData.cs model with ToPowerUpDefinition/FromPowerUpDefinition
  - [x] Create powerups.json with 11 PowerUp definitions
  - [x] Add LoadPowerUps() and SavePowerUps() to ContentDataManager
  - [x] Add TryGetPowerUp() lookup method
  - [x] Add reload_powerups/export_powerups console commands

## Phase B.16: Game Config (Tuning Parameters) - PENDING

**Goal:** Centralize hardcoded game tuning constants into a JSON config file for rapid iteration.

This differs from user settings (stored in AppData) - game_config.json contains developer tuning parameters that ship with the game.

### B.16.0: Infrastructure (data-system owns)

- [ ] B.16.0.1: Create GameConfigData.cs model
  - [ ] Create `src/BeetWarriors/Data/Models/GameConfigData.cs`
  - [ ] Define sections: PlayerConfig, CameraConfig, DamageNumberConfig, WaveConfig, StatsConfig, BulletConfig, ProgressionConfig, MetaConfig
  - [ ] Add validation methods for ranges (e.g., minZoom < maxZoom)
  - [ ] Add version field for schema migrations
- [ ] B.16.0.2: Create game_config.json
  - [ ] Create `src/BeetWarriors/Content/Data/game_config.json`
  - [ ] Populate with current hardcoded values from codebase
  - [ ] Add to Content.mgcb for build
- [ ] B.16.0.3: Extend ContentDataManager
  - [ ] Add `private static GameConfigData _gameConfig`
  - [ ] Add `public static GameConfigData GameConfig => _gameConfig`
  - [ ] Add `LoadGameConfig()` method
  - [ ] Add to `LoadAll()` call sequence
  - [ ] Add hot-reload support in `ProcessPendingReloads()`
  - [ ] Fire `OnDataReloaded("game_config")` event
- [ ] B.16.0.4: Add debug console commands
  - [ ] Add `reload_config` command to DataCommands.cs
  - [ ] Add `config_status` command to show current values

### B.16.1: Player Config (entity-system consumes) - see entity-system/todo.md GF.2

Settings: baseMoveSpeed, facingLerpSpeed, invincibilityDuration, hitboxRadius

### B.16.2: Camera Config (camera-system consumes) - see camera-system/todo.md

Settings: maxShakeOffset, maxShakeRotation, traumaDecay, shakeFrequency, minZoom, maxZoom, zoomLerpSpeed

### B.16.3: Stats Config (stats-system consumes) - see stats-system/todo.md

Settings: stat defaults (maxHP, moveSpeed, magnet, etc.), stat caps (moveSpeedMin/Max, cooldownMin, armorMax)

### B.16.4: Wave Config (wave-system consumes) - see wave-system/todo.md

Settings: eliteSpawnStartTime, deathModeStartTime, clusterSpread

### B.16.5: Progression Config (progression-system consumes) - see progression-system/todo.md

Settings: baseRareChance, baseCritChance, baseBetterDropChance

### B.16.6: Meta Config (meta-system consumes) - see meta-system/todo.md

Settings: standardUpgradeCosts[], revivalUpgradeCosts[]

### B.16.7: Bullet Config (bullet-system consumes) - see bullet-system/todo.md

Settings: playerPoolInitial/Max, enemyPoolInitial/Max, defaultLifetime, homingLifetime

### B.16.8: Damage Number Config (ui-system consumes) - see ui-system/todo.md

Settings: maxCount, lifetime, floatSpeed, spreadRange, scaleThresholds, scaleValues

## Files Created

- [x] `src/BeetWarriors/Data/ContentDataManager.cs`
- [x] `src/BeetWarriors/Data/ContentWatcher.cs`
- [x] `src/BeetWarriors/Data/Models/WeaponData.cs` (with FromWeaponDefinition)
- [x] `src/BeetWarriors/Data/Models/PassiveData.cs` (with FromPassiveDefinition)
- [x] `src/BeetWarriors/Data/Models/EnemyData.cs` (with FromEnemyDefinition)
- [x] `src/BeetWarriors/Data/Models/CharacterData.cs` (new in B.15)
- [x] `src/BeetWarriors/Data/Models/PowerUpData.cs` (new in B.15)
- [x] `src/BeetWarriors/Data/Models/ContentRoot.cs` (5 root wrappers)
- [x] `src/BeetWarriors/Debug/DataCommands.cs`
- [x] `src/BeetWarriors/Content/Data/weapons.json`
- [x] `src/BeetWarriors/Content/Data/passives.json`
- [x] `src/BeetWarriors/Content/Data/enemies.json`
- [x] `src/BeetWarriors/Content/Data/characters.json` (new in B.15)
- [x] `src/BeetWarriors/Content/Data/powerups.json` (new in B.15)

## Files Modified

- [x] `src/BeetWarriors/Weapons/WeaponDefinition.cs`
- [x] `src/BeetWarriors/Passives/PassiveDefinition.cs`
- [x] `src/BeetWarriors/Entities/EnemyDefinition.cs`
- [x] `src/BeetWarriors/Game1.cs`
- [x] `src/BeetWarriors/Scenes/GameplayScene.cs`
