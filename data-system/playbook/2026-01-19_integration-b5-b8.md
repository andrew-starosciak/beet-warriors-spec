# Playbook: Track B Integration Phase (B.5-B.8)

**Date:** 2026-01-19
**Phase:** Data-Driven Content System - Integration
**Prerequisites:** B.1-B.4 Complete (Foundation)

## Overview

This playbook implements the integration phase of the data-driven content system. The goal is to modify the existing definition lookup methods to prioritize JSON data while maintaining static definitions as a fallback for robustness. Additionally, debug console commands will be added for manual data reload operations.

## Strategy

The integration follows a "JSON-first, static-fallback" pattern:
1. When a definition is requested, check `ContentDataManager` first for JSON-loaded data
2. If not found in JSON, fall back to the static definition
3. This ensures the game works even without JSON files, while allowing runtime data modification

---

## Task B.5: WeaponManager JSON Integration

### File to Modify
`/home/a/Work/beet-warriors/engine/src/BeetWarriors/Weapons/WeaponDefinition.cs`

### Step 1: Add Required Using Statement

At the top of the file, add the using directive for the Data namespace:

```csharp
using System.Collections.Generic;
using BeetWarriors.Data;  // ADD THIS LINE

namespace BeetWarriors.Weapons;
```

### Step 2: Modify GetDefinition() Method

Replace the existing `GetDefinition()` method (around line 445-471) with a JSON-first lookup:

**Current code:**
```csharp
public static WeaponDefinition GetDefinition(WeaponType type)
{
    return type switch
    {
        // Base weapons
        WeaponType.PeaShooter => PeaShooter,
        WeaponType.BeetBlade => BeetBlade,
        // ... etc
        _ => throw new System.ArgumentException($"Unknown weapon type: {type}")
    };
}
```

**New code:**
```csharp
/// <summary>
/// Gets the definition for a weapon type.
/// Checks JSON data first, falls back to static definitions.
/// </summary>
public static WeaponDefinition GetDefinition(WeaponType type)
{
    // Try JSON data first (allows hot-reload)
    var jsonDef = ContentDataManager.TryGetWeapon(type);
    if (jsonDef.HasValue)
    {
        return jsonDef.Value;
    }

    // Fall back to static definitions
    return GetStaticDefinition(type);
}

/// <summary>
/// Gets the static (hardcoded) definition for a weapon type.
/// Used as fallback when JSON data is not available.
/// </summary>
public static WeaponDefinition GetStaticDefinition(WeaponType type)
{
    return type switch
    {
        // Base weapons
        WeaponType.PeaShooter => PeaShooter,
        WeaponType.BeetBlade => BeetBlade,
        WeaponType.CarrotMissiles => CarrotMissiles,
        WeaponType.TomatoSplat => TomatoSplat,
        WeaponType.LettuceShield => LettuceShield,
        WeaponType.OnionTears => OnionTears,
        WeaponType.RadishSpin => RadishSpin,
        WeaponType.CornCobLauncher => CornCobLauncher,

        // Evolved weapons
        WeaponType.GatlingPea => GatlingPea,
        WeaponType.CrimsonCleaver => CrimsonCleaver,
        WeaponType.GuidedCarrotBarrage => GuidedCarrotBarrage,
        WeaponType.TomatoMeteorStorm => TomatoMeteorStorm,
        WeaponType.SaladBarrier => SaladBarrier,
        WeaponType.TearGasCloud => TearGasCloud,
        WeaponType.RadishTornado => RadishTornado,
        WeaponType.PopcornExplosion => PopcornExplosion,

        _ => throw new System.ArgumentException($"Unknown weapon type: {type}")
    };
}
```

### Verification
1. Build the project: `dotnet build`
2. Verify no compile errors
3. Run the game and confirm weapons still work with JSON data
4. Delete `weapons.json` temporarily and confirm static fallback works

---

## Task B.6: PassiveManager JSON Integration

### File to Modify
`/home/a/Work/beet-warriors/engine/src/BeetWarriors/Passives/PassiveDefinition.cs`

### Step 1: Add Required Using Statement

At the top of the file, add the using directive for the Data namespace:

```csharp
using System;
using BeetWarriors.Data;  // ADD THIS LINE
using BeetWarriors.Stats;
using BeetWarriors.Weapons;

namespace BeetWarriors.Passives;
```

### Step 2: Modify GetDefinition() Method

Replace the existing `GetDefinition()` method (around line 270-288) with a JSON-first lookup:

**Current code:**
```csharp
public static PassiveDefinition GetDefinition(PassiveType type)
{
    return type switch
    {
        PassiveType.Spinach => Spinach,
        PassiveType.Boots => Boots,
        // ... etc
        _ => throw new System.ArgumentException($"Unknown passive type: {type}")
    };
}
```

**New code:**
```csharp
/// <summary>
/// Gets the definition for a passive type.
/// Checks JSON data first, falls back to static definitions.
/// </summary>
public static PassiveDefinition GetDefinition(PassiveType type)
{
    // Try JSON data first (allows hot-reload)
    var jsonDef = ContentDataManager.TryGetPassive(type);
    if (jsonDef.HasValue)
    {
        return jsonDef.Value;
    }

    // Fall back to static definitions
    return GetStaticDefinition(type);
}

/// <summary>
/// Gets the static (hardcoded) definition for a passive type.
/// Used as fallback when JSON data is not available.
/// </summary>
public static PassiveDefinition GetStaticDefinition(PassiveType type)
{
    return type switch
    {
        PassiveType.Spinach => Spinach,
        PassiveType.Boots => Boots,
        PassiveType.Glasses => Glasses,
        PassiveType.Fertilizer => Fertilizer,
        PassiveType.Magnet => Magnet,
        PassiveType.Armor => ArmorPassive,
        PassiveType.Regen => Regen,
        PassiveType.Blessing => Blessing,
        PassiveType.Crown => Crown,
        PassiveType.Hourglass => Hourglass,
        PassiveType.Rapid => Rapid,
        PassiveType.Growth => GrowthPassive,
        _ => throw new System.ArgumentException($"Unknown passive type: {type}")
    };
}
```

### Verification
1. Build the project: `dotnet build`
2. Verify no compile errors
3. Run the game and confirm passives still work with JSON data
4. Delete `passives.json` temporarily and confirm static fallback works

---

## Task B.7: EnemyDefinitions JSON Integration

### File to Modify
`/home/a/Work/beet-warriors/engine/src/BeetWarriors/Entities/EnemyDefinition.cs`

### Step 1: Add Required Using Statement

At the top of the file, add the using directive for the Data namespace:

```csharp
using System.Collections.Generic;
using BeetWarriors.Data;  // ADD THIS LINE

namespace BeetWarriors.Entities;
```

### Step 2: Modify EnemyDefinitions.Get() Method

In the `EnemyDefinitions` static class (around line 381), replace the `Get()` method with a JSON-first lookup:

**Current code:**
```csharp
/// <summary>
/// Gets the definition for an enemy type.
/// </summary>
public static EnemyDefinition Get(EnemyType type) => _definitions[type];
```

**New code:**
```csharp
/// <summary>
/// Gets the definition for an enemy type.
/// Checks JSON data first, falls back to static definitions.
/// </summary>
public static EnemyDefinition Get(EnemyType type)
{
    // Try JSON data first (allows hot-reload)
    var jsonDef = ContentDataManager.TryGetEnemy(type);
    if (jsonDef.HasValue)
    {
        return jsonDef.Value;
    }

    // Fall back to static definitions
    return GetStatic(type);
}

/// <summary>
/// Gets the static (hardcoded) definition for an enemy type.
/// Used as fallback when JSON data is not available.
/// </summary>
public static EnemyDefinition GetStatic(EnemyType type) => _definitions[type];
```

### Step 3: Update CreateEliteVariant to Use GetStatic

The `CreateEliteVariant` method should use the static definition to avoid double-lookups. Update the method (around line 392):

**Current code:**
```csharp
public static EnemyDefinition CreateEliteVariant(EnemyType baseType)
{
    var baseDef = Get(baseType);
    // ...
}
```

**New code:**
```csharp
/// <summary>
/// Creates an elite variant of a base enemy type.
/// Elites have 3x HP, 1.5x damage, 5x XP, and glow effect.
/// Uses static definition as base to ensure consistency.
/// </summary>
public static EnemyDefinition CreateEliteVariant(EnemyType baseType)
{
    // Use static definition as base for elite variants
    // This ensures consistent elite scaling even with JSON overrides
    var baseDef = GetStatic(baseType);
    // ... rest remains the same
}
```

### Verification
1. Build the project: `dotnet build`
2. Verify no compile errors
3. Run the game and confirm enemies spawn with correct stats
4. Delete `enemies.json` temporarily and confirm static fallback works

---

## Task B.8: Debug Console Reload Commands

### File to Create
`/home/a/Work/beet-warriors/engine/src/BeetWarriors/Debug/DataCommands.cs`

### Step 1: Create DataCommands.cs

Create a new file with the following content:

```csharp
#if DEBUG
using BeetWarriors.Data;

namespace BeetWarriors.Debug;

/// <summary>
/// Registers debug commands for data management with the DebugConsole.
/// Commands allow manual reload of JSON content data.
/// Only available in DEBUG builds.
/// </summary>
public static class DataCommands
{
    /// <summary>
    /// Register all data commands with the DebugConsole.
    /// Call this after DebugConsole.Initialize().
    /// </summary>
    public static void Register()
    {
        RegisterReloadWeaponsCommand();
        RegisterReloadPassivesCommand();
        RegisterReloadEnemiesCommand();
        RegisterReloadAllCommand();
        RegisterDataStatusCommand();
    }

    /// <summary>
    /// Unregister all data commands.
    /// Call this during scene cleanup.
    /// </summary>
    public static void Unregister()
    {
        DebugConsole.UnregisterCommand("reload_weapons");
        DebugConsole.UnregisterCommand("reload_passives");
        DebugConsole.UnregisterCommand("reload_enemies");
        DebugConsole.UnregisterCommand("reload_data");
        DebugConsole.UnregisterCommand("data_status");
    }

    /// <summary>
    /// Reload weapons.json from disk.
    /// </summary>
    private static void RegisterReloadWeaponsCommand()
    {
        DebugConsole.RegisterCommand("reload_weapons", "Reload weapons.json from disk", args =>
        {
            int countBefore = ContentDataManager.Weapons.Count;
            ContentDataManager.LoadWeapons();
            int countAfter = ContentDataManager.Weapons.Count;
            DebugConsole.LogSuccess($"Reloaded weapons: {countAfter} definitions loaded (was {countBefore})");
        });
    }

    /// <summary>
    /// Reload passives.json from disk.
    /// </summary>
    private static void RegisterReloadPassivesCommand()
    {
        DebugConsole.RegisterCommand("reload_passives", "Reload passives.json from disk", args =>
        {
            int countBefore = ContentDataManager.Passives.Count;
            ContentDataManager.LoadPassives();
            int countAfter = ContentDataManager.Passives.Count;
            DebugConsole.LogSuccess($"Reloaded passives: {countAfter} definitions loaded (was {countBefore})");
        });
    }

    /// <summary>
    /// Reload enemies.json from disk.
    /// </summary>
    private static void RegisterReloadEnemiesCommand()
    {
        DebugConsole.RegisterCommand("reload_enemies", "Reload enemies.json from disk", args =>
        {
            int countBefore = ContentDataManager.Enemies.Count;
            ContentDataManager.LoadEnemies();
            int countAfter = ContentDataManager.Enemies.Count;
            DebugConsole.LogSuccess($"Reloaded enemies: {countAfter} definitions loaded (was {countBefore})");
        });
    }

    /// <summary>
    /// Reload all JSON data files from disk.
    /// </summary>
    private static void RegisterReloadAllCommand()
    {
        DebugConsole.RegisterCommand("reload_data", "Reload all JSON data files from disk", args =>
        {
            ContentDataManager.ReloadAll();
            DebugConsole.LogSuccess($"Reloaded all data: {ContentDataManager.Weapons.Count} weapons, {ContentDataManager.Passives.Count} passives, {ContentDataManager.Enemies.Count} enemies");
        });
    }

    /// <summary>
    /// Show current data loading status.
    /// </summary>
    private static void RegisterDataStatusCommand()
    {
        DebugConsole.RegisterCommand("data_status", "Show data loading status", args =>
        {
            DebugConsole.Log("=== Data Status ===");
            DebugConsole.Log($"Loaded: {(ContentDataManager.IsLoaded ? "Yes" : "No")}");
            DebugConsole.Log($"Content Path: {ContentDataManager.ContentPath}");
            DebugConsole.Log($"Weapons: {ContentDataManager.Weapons.Count} loaded");
            DebugConsole.Log($"Passives: {ContentDataManager.Passives.Count} loaded");
            DebugConsole.Log($"Enemies: {ContentDataManager.Enemies.Count} loaded");

            // List loaded weapon types
            if (ContentDataManager.Weapons.Count > 0)
            {
                DebugConsole.Log("Weapon types:");
                foreach (var kvp in ContentDataManager.Weapons)
                {
                    DebugConsole.Log($"  - {kvp.Key}: {kvp.Value.Name}");
                }
            }
        });
    }
}
#endif
```

### Step 2: Register DataCommands in GameplayScene

Modify `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/GameplayScene.cs` to register the data commands.

**Find this section (around line 264-267):**
```csharp
ToggleCommands.Register();
StatCommands.Register(this);
GiveCommands.Register(this);
SpawnCommands.Register(this);
```

**Add DataCommands.Register() after the existing registrations:**
```csharp
ToggleCommands.Register();
StatCommands.Register(this);
GiveCommands.Register(this);
SpawnCommands.Register(this);
DataCommands.Register();  // ADD THIS LINE
```

**Find the cleanup section (around line 558-559):**
```csharp
StatCommands.Unregister();
SpawnCommands.Unregister();
```

**Add DataCommands.Unregister():**
```csharp
StatCommands.Unregister();
SpawnCommands.Unregister();
DataCommands.Unregister();  // ADD THIS LINE
```

### Verification
1. Build the project: `dotnet build`
2. Verify no compile errors
3. Run the game and open the debug console (tilde key `~`)
4. Type `help` and verify the new commands appear:
   - `reload_weapons` - Reload weapons.json from disk
   - `reload_passives` - Reload passives.json from disk
   - `reload_enemies` - Reload enemies.json from disk
   - `reload_data` - Reload all JSON data files from disk
   - `data_status` - Show data loading status
5. Test `data_status` command to see loaded data counts
6. Modify a JSON file and test `reload_weapons` to verify hot-reload works

---

## Summary of Changes

| Task | File | Change |
|------|------|--------|
| B.5 | `WeaponDefinition.cs` | Add `using BeetWarriors.Data;`, modify `GetDefinition()` to check JSON first, add `GetStaticDefinition()` method |
| B.6 | `PassiveDefinition.cs` | Add `using BeetWarriors.Data;`, modify `GetDefinition()` to check JSON first, add `GetStaticDefinition()` method |
| B.7 | `EnemyDefinition.cs` | Add `using BeetWarriors.Data;`, modify `Get()` to check JSON first, add `GetStatic()` method |
| B.8 | `DataCommands.cs` (NEW) | Create new file with reload and status commands |
| B.8 | `GameplayScene.cs` | Register/unregister `DataCommands` |

## Final Verification Checklist

- [ ] All files compile without errors
- [ ] Game runs normally with JSON data loaded
- [ ] Game runs normally when JSON files are missing (static fallback)
- [ ] Debug console shows new commands in `help`
- [ ] `data_status` command shows correct counts
- [ ] `reload_*` commands successfully reload data
- [ ] Hot-reload via FileWatcher still works (JSON changes auto-detected in DEBUG)
- [ ] Modified weapon stats via JSON are reflected in-game
- [ ] Modified enemy stats via JSON are reflected in-game
- [ ] Modified passive stats via JSON are reflected in-game

## Notes

1. **Thread Safety**: The integration reads from ContentDataManager which uses thread-safe `ConcurrentQueue` for reload requests. The actual reload happens on the main thread via `ProcessPendingReloads()`.

2. **Performance**: The JSON lookup adds one dictionary lookup per definition request. This is negligible since definitions are typically cached by the game systems that use them.

3. **Fallback Robustness**: If JSON parsing fails or files are missing, the game will silently fall back to static definitions. Errors are logged to Debug output.

4. **Evolution Lookup**: The static evolution lookup methods (`GetEvolvedType`, `GetBaseType`, `IsEvolvedWeapon`) remain unchanged as they don't need JSON override capability.
