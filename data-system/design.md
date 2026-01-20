# Data System - Design Specification

## Overview

The data system enables JSON-based content definitions with hot-reload capability. It separates game content (weapons, passives, enemies) from code, allowing rapid iteration and supporting future designer-friendly tooling.

## Requirements

### Functional Requirements

1. **JSON Content Loading**
   - Load weapon definitions from `Content/Data/weapons.json`
   - Load passive definitions from `Content/Data/passives.json`
   - Load enemy definitions from `Content/Data/enemies.json`
   - Validate JSON structure on load
   - Graceful fallback to static definitions when JSON unavailable

2. **Hot-Reload Support**
   - FileSystemWatcher monitors JSON files (DEBUG only)
   - Automatic reload on file change
   - Update active game content without restart
   - Debounce rapid file changes (100ms)

3. **Console Commands**
   - `reload weapons` - Reload weapon definitions
   - `reload passives` - Reload passive definitions
   - `reload enemies` - Reload enemy definitions
   - `reload all` - Reload all content data
   - `data status` - Show loaded content counts

4. **Backward Compatibility**
   - Static definitions remain as fallback
   - JSON overrides static when present
   - No breaking changes to existing managers

### Non-Functional Requirements

- JSON loading should be fast (< 100ms for typical content)
- Hot-reload should not cause frame drops
- Clear error messages for invalid JSON

## Technical Design

### JSON Schema - Weapons

```json
{
  "weapons": [
    {
      "id": "pea_shooter",
      "name": "Pea Shooter",
      "description": "Fires peas in your movement direction.",
      "category": "Projectile",
      "baseDamage": 10,
      "baseCooldown": 0.5,
      "baseArea": 1.0,
      "baseSpeed": 650,
      "baseProjectileCount": 1,
      "baseDuration": 0,
      "maxLevel": 8,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 0,
      "arcAngle": 0,
      "isEvolved": false,
      "evolvedFrom": null,
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    }
  ]
}
```

### JSON Schema - Passives

```json
{
  "passives": [
    {
      "id": "spinach",
      "name": "Spinach",
      "description": "Raises Might by 10% per level.",
      "affectedStat": "Might",
      "baseBonusPerLevel": 0.10,
      "bonusType": "Additive",
      "maxLevel": 5,
      "evolutionTargets": ["BeetBlade", "LettuceShield", "PeaShooter"],
      "trailZoneType": "None",
      "trailSpawnInterval": 0,
      "trailDuration": 0
    }
  ]
}
```

### JSON Schema - Enemies

```json
{
  "enemies": [
    {
      "id": "swarmer",
      "name": "Swarmer",
      "category": "Swarmer",
      "maxHp": 10,
      "damage": 5,
      "moveSpeed": 80,
      "xpValue": 1,
      "sprite": "enemy_swarmer",
      "behavior": {
        "type": "Chase",
        "aggroRange": 500
      },
      "scaling": {
        "hpPerMinute": 0.1,
        "damagePerMinute": 0.05
      }
    }
  ]
}
```

### C# Data Models

```csharp
namespace BeetWarriors.Data.Models;

public class WeaponData
{
    public string Id { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public string Category { get; set; }
    public float BaseDamage { get; set; }
    public float BaseCooldown { get; set; }
    public float BaseArea { get; set; }
    public float BaseSpeed { get; set; }
    public int BaseProjectileCount { get; set; }
    public float BaseDuration { get; set; }
    public int MaxLevel { get; set; }
    public bool IsPiercing { get; set; }
    public int PierceCount { get; set; }
    public float OrbitRadius { get; set; }
    public float ArcAngle { get; set; }
    public bool IsEvolved { get; set; }
    public string? EvolvedFrom { get; set; }
    public bool HasDamageAura { get; set; }
    public bool IsContinuousSpin { get; set; }
    public bool PullsEnemies { get; set; }
    public bool ExplodesOnHit { get; set; }

    public WeaponDefinition ToWeaponDefinition();
}

public class PassiveData
{
    public string Id { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public string AffectedStat { get; set; }
    public float BaseBonusPerLevel { get; set; }
    public string BonusType { get; set; }
    public int MaxLevel { get; set; }
    public string[] EvolutionTargets { get; set; }
    public string TrailZoneType { get; set; }
    public float TrailSpawnInterval { get; set; }
    public float TrailDuration { get; set; }

    public PassiveDefinition ToPassiveDefinition();
}

public class EnemyData
{
    public string Id { get; set; }
    public string Name { get; set; }
    public string Category { get; set; }
    public int MaxHp { get; set; }
    public int Damage { get; set; }
    public float MoveSpeed { get; set; }
    public int XpValue { get; set; }
    public string Sprite { get; set; }
    public EnemyBehaviorData Behavior { get; set; }
    public EnemyScalingData Scaling { get; set; }

    public EnemyDefinition ToEnemyDefinition();
}
```

### ContentDataManager

```csharp
namespace BeetWarriors.Data;

public static class ContentDataManager
{
    public static Dictionary<string, WeaponData> Weapons { get; private set; }
    public static Dictionary<string, PassiveData> Passives { get; private set; }
    public static Dictionary<string, EnemyData> Enemies { get; private set; }

    public static bool IsLoaded { get; private set; }
    public static string ContentPath { get; private set; }

    public static event Action<string> OnDataReloaded;
    public static event Action<string, Exception> OnDataLoadError;

    public static void Initialize(string contentPath);
    public static void LoadAll();
    public static void ReloadWeapons();
    public static void ReloadPassives();
    public static void ReloadEnemies();
    public static void ReloadAll();

    // For hot-reload (DEBUG only)
    internal static void ProcessPendingReloads();
}
```

### ContentWatcher (DEBUG only)

```csharp
namespace BeetWarriors.Data;

#if DEBUG
internal class ContentWatcher : IDisposable
{
    private FileSystemWatcher _watcher;
    private Queue<string> _pendingReloads;
    private DateTime _lastReloadTime;
    private const float DebounceMs = 100f;

    public ContentWatcher(string path);
    public void Start();
    public void Stop();
    public bool HasPendingReloads { get; }
    public string DequeueReload();
    public void Dispose();
}
#endif
```

### Manager Integration Pattern

```csharp
// In WeaponDefinition.cs - Add JSON loading support
public static WeaponDefinition GetDefinition(WeaponType type)
{
    var typeId = type.ToString().ToLowerInvariant();

    // Check JSON data first
    if (ContentDataManager.IsLoaded &&
        ContentDataManager.Weapons.TryGetValue(typeId, out var data))
    {
        return data.ToWeaponDefinition();
    }

    // Fall back to static definitions
    return type switch
    {
        WeaponType.PeaShooter => PeaShooter,
        // ... etc
    };
}
```

### File Structure

```
src/BeetWarriors/
├── Data/
│   ├── ContentDataManager.cs
│   ├── ContentWatcher.cs
│   └── Models/
│       ├── WeaponData.cs
│       ├── PassiveData.cs
│       ├── EnemyData.cs
│       └── ContentRoot.cs
├── Content/
│   └── Data/
│       ├── weapons.json
│       ├── passives.json
│       └── enemies.json
└── Debug/
    └── DataCommands.cs
```

## Integration Points

- **Weapon System**: WeaponDefinition.GetDefinition() checks JSON first
- **Passive System**: PassiveDefinition.GetDefinition() checks JSON first
- **Entity System**: EnemyDefinitions.Get() checks JSON first
- **Debug Console**: Registers reload commands
- **Game Loop**: Calls ContentDataManager.ProcessPendingReloads() for hot-reload

## Acceptance Criteria

- [ ] JSON files load successfully on game start
- [ ] Missing JSON files fall back to static definitions
- [ ] Invalid JSON logs error and falls back gracefully
- [ ] Hot-reload updates content without restart (DEBUG)
- [ ] Console commands work for manual reload
- [ ] No performance regression in game loop
- [ ] Existing tests continue to pass
