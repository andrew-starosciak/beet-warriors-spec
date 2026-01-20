# Data System - Implementation Context

## Quick Reference

### Key Files
- `src/BeetWarriors/Data/ContentDataManager.cs` - Central loading/caching
- `src/BeetWarriors/Data/ContentWatcher.cs` - FileSystemWatcher (DEBUG only)
- `src/BeetWarriors/Data/Models/*.cs` - JSON-serializable data models
- `src/BeetWarriors/Content/Data/*.json` - JSON content files
- `src/BeetWarriors/Debug/DataCommands.cs` - Console reload commands

### Existing Patterns to Follow

1. **JSON Serialization** - Use `System.Text.Json` (see SettingsManager.cs)
2. **Static Definitions** - WeaponDefinition.cs, PassiveDefinition.cs use static factory properties
3. **Definition Lookup** - `GetDefinition(Type type)` pattern with switch expression
4. **Console Commands** - DebugConsole.RegisterCommand() pattern

### Integration Strategy

The data system adds a JSON loading layer without modifying the existing definition structs:

```
JSON File → WeaponData (model) → ToWeaponDefinition() → WeaponDefinition (struct)
                                        ↑
                                Conversion method
```

This preserves backward compatibility - existing code continues to use `WeaponDefinition` struct.

## Existing Code Reference

### WeaponDefinition Pattern
```csharp
// From src/BeetWarriors/Weapons/WeaponDefinition.cs
public static WeaponDefinition GetDefinition(WeaponType type)
{
    return type switch
    {
        WeaponType.PeaShooter => PeaShooter,
        // ... static properties
    };
}
```

### SettingsManager JSON Pattern
```csharp
// From src/BeetWarriors/Settings/SettingsManager.cs
private static readonly JsonSerializerOptions JsonOptions = new()
{
    WriteIndented = true,
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase
};

public static void Save()
{
    var json = JsonSerializer.Serialize(Current, JsonOptions);
    File.WriteAllText(SettingsPath, json);
}
```

### Console Command Pattern
```csharp
// From src/BeetWarriors/Debug/DebugConsole.cs
RegisterCommand("spawn", "Spawn enemies", args => { ... });
```

## Implementation Notes

### Hot-Reload Debouncing

FileSystemWatcher can fire multiple events for a single save. Use debouncing:

```csharp
private DateTime _lastReloadTime;
private const float DebounceMs = 100f;

private void OnFileChanged(object sender, FileSystemEventArgs e)
{
    var now = DateTime.Now;
    if ((now - _lastReloadTime).TotalMilliseconds < DebounceMs)
        return;

    _lastReloadTime = now;
    _pendingReloads.Enqueue(e.Name);
}
```

### Processing Reloads in Game Loop

Call from Game1.Update() to process reloads on main thread:

```csharp
#if DEBUG
ContentDataManager.ProcessPendingReloads();
#endif
```

### JSON Naming Convention

Use camelCase in JSON (matching JsonNamingPolicy.CamelCase):
- C#: `BaseDamage` → JSON: `"baseDamage"`
- C#: `WeaponType.PeaShooter` → JSON: `"pea_shooter"` (snake_case for IDs)

### Error Handling

Log errors but don't crash:
```csharp
try
{
    var json = File.ReadAllText(path);
    var root = JsonSerializer.Deserialize<WeaponRoot>(json, JsonOptions);
    // ... process
}
catch (Exception ex)
{
    Console.WriteLine($"[Data] Failed to load {path}: {ex.Message}");
    OnDataLoadError?.Invoke(path, ex);
    // Fall back to static definitions
}
```

## Gotchas

1. **Enum Conversion** - Use string names in JSON, parse to enum in C#
2. **Nullable References** - Mark optional fields as nullable (`string?`)
3. **Array Initialization** - Initialize arrays to empty in constructors
4. **File Paths** - Use `Path.Combine()` for cross-platform paths
5. **Thread Safety** - FileSystemWatcher fires on background thread, queue for main thread

---

## B.16: Game Config System

### Overview

The game config system (`game_config.json`) centralizes tuning parameters that were previously hardcoded. This enables rapid iteration without recompilation.

### Key Files

- **JSON**: `src/BeetWarriors/Content/Data/game_config.json`
- **Model**: `src/BeetWarriors/Data/Models/GameConfigData.cs`
- **Access**: `ContentDataManager.GameConfig`

### Config Structure

```json
{
  "version": 1,
  "player": { "baseMoveSpeed": 450, "hitboxRadius": 16, ... },
  "camera": { "maxShakeOffset": 24, "traumaDecay": 1.5, ... },
  "stats": { "defaults": {...}, "caps": {...} },
  "waves": { "eliteSpawnStartTime": 300, "deathModeStartTime": 1800, ... },
  "progression": { "baseRareChance": 0.05, ... },
  "meta": { "standardUpgradeCosts": [100, 250, 500, 1000, 2000], ... },
  "bullets": { "playerPoolInitial": 500, ... },
  "damageNumbers": { "maxCount": 100, "lifetime": 1.0, ... }
}
```

### Adding a New Config Section

1. **Add model class** to `GameConfigData.cs`:
```csharp
public class AudioConfigData
{
    [JsonPropertyName("masterVolume")]
    public float MasterVolume { get; set; } = 1.0f;
}
```

2. **Add property** to `GameConfigData`:
```csharp
[JsonPropertyName("audio")]
public AudioConfigData Audio { get; set; } = new();
```

3. **Add JSON** to `game_config.json`:
```json
"audio": {
  "masterVolume": 1.0
}
```

### Consumer Integration Pattern

```csharp
using BeetWarriors.Data;

public class MySystem
{
    private float _configValue;

    public MySystem()
    {
        LoadConfig();
#if DEBUG
        ContentDataManager.OnDataReloaded += OnDataReloaded;
#endif
    }

    private void LoadConfig()
    {
        var config = ContentDataManager.GameConfig.MySection;
        _configValue = config.MyValue;
    }

#if DEBUG
    private void OnDataReloaded(string dataType)
    {
        if (dataType == "game_config" || dataType == "all")
        {
            LoadConfig();
            System.Diagnostics.Debug.WriteLine("[MySystem] Config reloaded");
        }
    }
#endif
}
```

### Debug Commands

- `reload_config` - Reload game_config.json from disk
- `config_status` - Display current config values

### Integrated Consumers

| System | Config Section | Fields |
|--------|---------------|--------|
| Player.cs | `player` | baseMoveSpeed, hitboxRadius, acceleration, deceleration |
| Camera2D.cs | `camera` | maxShakeOffset, traumaDecay, minZoom, maxZoom |
| PlayerStats.cs | `stats.defaults/caps` | stat defaults, speed/armor caps |
| StatCalculations.cs | `progression` | luck-based chances |
| WaveManager.cs | `waves` | eliteSpawnStartTime, deathModeStartTime |
| BulletManager.cs | `bullets` | pool sizes |
| DamageNumberManager.cs | `damageNumbers` | lifetime, floatSpeed, scale thresholds |

### Hot-Reload Limitations

- **Pool sizes** (bullets, damage numbers) require scene restart
- **Render targets** may need recreation for size changes
- **Audio** volumes can change immediately
- Most gameplay tuning values apply immediately
