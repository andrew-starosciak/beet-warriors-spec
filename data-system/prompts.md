# Data System - Implementation Prompts

## B.1: JSON Schema Definitions

Create JSON schema files that define the structure for game content.

### Files to Create
- `src/BeetWarriors/Content/Data/weapons.json`
- `src/BeetWarriors/Content/Data/passives.json`
- `src/BeetWarriors/Content/Data/enemies.json`

### Reference
- Export existing static definitions from WeaponDefinition.cs (16 weapons)
- Export existing static definitions from PassiveDefinition.cs (12 passives)
- Export existing definitions from EnemyDefinition.cs

### Key Decisions
- Use camelCase for JSON properties
- Use snake_case for IDs (e.g., "pea_shooter")
- Include all fields from existing structs
- Validate JSON structure matches C# models

---

## B.2: C# Data Models

Create C# classes that can deserialize from JSON and convert to existing definition structs.

### Files to Create
- `src/BeetWarriors/Data/Models/WeaponData.cs`
- `src/BeetWarriors/Data/Models/PassiveData.cs`
- `src/BeetWarriors/Data/Models/EnemyData.cs`
- `src/BeetWarriors/Data/Models/ContentRoot.cs` (wrapper for root JSON objects)

### Requirements
- Match JSON schema from B.1
- Include `ToWeaponDefinition()`, `ToPassiveDefinition()`, `ToEnemyDefinition()` methods
- Handle enum string parsing (WeaponCategory, StatType, etc.)
- Use System.Text.Json attributes where needed

---

## B.3: ContentDataManager Singleton

Create the central manager for loading and caching JSON content.

### File to Create
- `src/BeetWarriors/Data/ContentDataManager.cs`

### Requirements
- Static class with Initialize(), LoadAll(), ReloadWeapons/Passives/Enemies()
- Dictionary caches for each content type
- Events: OnDataReloaded, OnDataLoadError
- Graceful error handling (log and continue)
- Thread-safe reload queuing for hot-reload

### Integration
- Call Initialize() from Game1.Initialize()
- Call LoadAll() before game loop starts

---

## B.4: FileSystemWatcher Hot-Reload

Implement file watching for automatic content reload in DEBUG builds.

### File to Create
- `src/BeetWarriors/Data/ContentWatcher.cs`

### Requirements
- Wrap FileSystemWatcher
- Watch Content/Data/ directory
- Debounce rapid changes (100ms)
- Queue changes for main thread processing
- Conditional compilation (#if DEBUG)

### Integration
- Start watcher from ContentDataManager.Initialize()
- Process queue from Game1.Update()

---

## B.5: WeaponManager JSON Integration

Modify WeaponDefinition to check JSON data before falling back to static definitions.

### Files to Modify
- `src/BeetWarriors/Weapons/WeaponDefinition.cs`

### Changes
- Update GetDefinition() to check ContentDataManager.Weapons first
- Add WeaponType enum parsing from string
- Maintain backward compatibility (static definitions still work)

---

## B.6: PassiveManager JSON Integration

Modify PassiveDefinition to check JSON data before falling back to static definitions.

### Files to Modify
- `src/BeetWarriors/Passives/PassiveDefinition.cs`

### Changes
- Update GetDefinition() to check ContentDataManager.Passives first
- Add PassiveType enum parsing from string
- Maintain backward compatibility

---

## B.7: EnemyDefinitions JSON Integration

Modify EnemyDefinition to check JSON data before falling back to static definitions.

### Files to Modify
- `src/BeetWarriors/Entities/EnemyDefinition.cs`

### Changes
- Update Get() to check ContentDataManager.Enemies first
- Add EnemyType enum parsing from string
- Maintain backward compatibility

---

## B.8: Debug Console Reload Commands

Add console commands for manual content reload.

### File to Create
- `src/BeetWarriors/Debug/DataCommands.cs`

### Commands
- `reload weapons` - Reload weapons.json
- `reload passives` - Reload passives.json
- `reload enemies` - Reload enemies.json
- `reload all` - Reload all content
- `data status` - Show loaded content counts and file paths

### Integration
- Register commands in DebugConsole.Initialize()

---

## B.9: File Export API

Add ability to export current content to JSON (for dashboard integration).

### Files to Create/Modify
- `src/BeetWarriors/Data/ContentExporter.cs`

### Requirements
- Export all static definitions to JSON format
- Write to Content/Data/ directory
- Called via console command: `data export`

---

## B.15: Extended Schemas

Add JSON schemas for additional content types.

### Files to Create
- `src/BeetWarriors/Content/Data/waves.json`
- `src/BeetWarriors/Content/Data/characters.json`
- `src/BeetWarriors/Content/Data/powerups.json`

### Additional Models
- `src/BeetWarriors/Data/Models/WaveData.cs`
- `src/BeetWarriors/Data/Models/CharacterData.cs`
- `src/BeetWarriors/Data/Models/PowerUpData.cs`
