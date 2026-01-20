# UI System - Claude Context

## Purpose

This document provides context for Claude when working on the UI system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/ui-system/design.md` - Design specification
- `specs/ui-system/implementation.md` - Playbook-level progress tracking
- `specs/ui-system/playbooks/` - Execution playbooks

## Implementation Notes

- UI is separate from rendering (sprites/shaders)
- UI renders in screen space, not world space
- Pool damage numbers to avoid allocations
- Level-up overlay pauses gameplay

## Common Tasks

### Adding a HUD Element

1. Create element class with bounds, content
2. Add to HUDManager
3. Implement Update() to pull data from game state
4. Implement Draw() for rendering
5. Position in screen layout

### Implementing Level-Up Cards

1. Create UpgradeCard with option data and bounds
2. Implement selection highlight
3. Show type indicator (weapon vs passive, new vs upgrade)
4. Display name, icon, description, level change

### Implementing Damage Numbers

1. Pool DamageNumber structs
2. Spawn at damage location with random offset
3. Color by damage type
4. Scale by damage amount
5. Animate upward with fade

## Integration Dependencies

- Progression System: Level, XP bar data
- Entity System: HP, weapon/passive slots
- Input System: Menu navigation
- Audio System: UI feedback sounds

## Data-Driven Configuration (B.16)

The UI system uses `game_config.json` for tuning visual parameters with hot-reload support.

### Config Location
- **JSON**: `src/BeetWarriors/Content/Data/game_config.json`
- **Model**: `src/BeetWarriors/Data/Models/GameConfigData.cs`
- **Manager**: `src/BeetWarriors/Data/ContentDataManager.cs`

### Damage Number Config (Already Implemented)
```json
"damageNumbers": {
  "maxCount": 100,
  "lifetime": 1.0,
  "floatSpeed": 80,
  "spreadRange": 20,
  "scaleThresholds": { "medium": 50, "large": 100 },
  "scaleValues": { "small": 1.0, "medium": 1.2, "large": 1.5 }
}
```

### Accessing Config in UI Components
```csharp
using BeetWarriors.Data;

// In Initialize or LoadConfig method
var config = ContentDataManager.GameConfig.DamageNumbers;
_lifetime = config.Lifetime;
_floatSpeed = config.FloatSpeed;
_spreadRange = config.SpreadRange;
```

### Adding New UI Config (e.g., HUD settings)
1. Add new class to `GameConfigData.cs`:
```csharp
public class HUDConfigData
{
    [JsonPropertyName("healthBarWidth")]
    public int HealthBarWidth { get; set; } = 200;

    [JsonPropertyName("xpBarHeight")]
    public int XPBarHeight { get; set; } = 8;

    [JsonPropertyName("flashDuration")]
    public float FlashDuration { get; set; } = 0.3f;
}
```

2. Add property to `GameConfigData`:
```csharp
[JsonPropertyName("hud")]
public HUDConfigData HUD { get; set; } = new();
```

3. Add to `game_config.json`

### Hot-Reload Support (DEBUG only)
```csharp
#if DEBUG
ContentDataManager.OnDataReloaded += OnDataReloaded;

private void OnDataReloaded(string dataType)
{
    if (dataType == "game_config" || dataType == "all")
    {
        // Reload visual settings (some may require re-init)
        var config = ContentDataManager.GameConfig.DamageNumbers;
        _lifetime = config.Lifetime;
        _floatSpeed = config.FloatSpeed;
    }
}
#endif
```

### Debug Commands
- `reload_config` - Reload game_config.json from disk
- `config_status` - Display current config values
