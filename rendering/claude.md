# Rendering System - Claude Context

## Purpose

This document provides context for Claude when working on the rendering system.

## Key Files

- `engine/src/BeetWarriors/Game1.cs` - Main game class with Draw method
- `specs/rendering/design.md` - Design specification

## Implementation Notes

- Use MonoGame's SpriteBatch with BlendState.AlphaBlend
- RenderTarget2D for native resolution rendering
- SamplerState.PointClamp for pixel-perfect scaling
- SpriteSortMode.Deferred for batching efficiency

## Common Tasks

### Adding a New Layer

1. Add enum value to RenderLayer
2. Create sprite list for layer
3. Add draw call in layer order
4. Test z-ordering with other layers

### Creating Sprite Atlas

1. Create texture file (PNG)
2. Define sprite regions in JSON
3. Load atlas in content loading
4. Reference sprites by name

### Adding Screen Effect

1. Add effect state variables
2. Implement trigger method
3. Add update logic for decay
4. Apply effect in render pipeline

## MonoGame Specifics

```csharp
// Pixel-perfect rendering setup
_spriteBatch.Begin(
    SpriteSortMode.Deferred,
    BlendState.AlphaBlend,
    SamplerState.PointClamp,  // No texture filtering
    null, null, null,
    transformMatrix);
```

## Performance Tips

- Minimize SpriteBatch.Begin/End calls
- Sort sprites by texture before drawing
- Use texture atlases to reduce state changes
- Profile draw calls with MonoGame diagnostics

## Data-Driven Configuration (B.16)

The rendering system can use `game_config.json` for tuning visual parameters with hot-reload support.

### Config Location
- **JSON**: `src/BeetWarriors/Content/Data/game_config.json`
- **Model**: `src/BeetWarriors/Data/Models/GameConfigData.cs`
- **Manager**: `src/BeetWarriors/Data/ContentDataManager.cs`

### Related Config Sections
Camera shake settings are already configured:
```json
"camera": {
  "maxShakeOffset": 24,
  "maxShakeRotation": 0.02,
  "traumaDecay": 1.5,
  "shakeFrequency": 15
}
```

Damage number visuals are configured:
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

### Adding Rendering Config (e.g., Bloom/Vignette)
1. Add new class to `GameConfigData.cs`:
```csharp
public class RenderingConfigData
{
    [JsonPropertyName("bloomEnabled")]
    public bool BloomEnabled { get; set; } = true;

    [JsonPropertyName("bloomThreshold")]
    public float BloomThreshold { get; set; } = 0.8f;

    [JsonPropertyName("vignetteStrength")]
    public float VignetteStrength { get; set; } = 0.3f;
}
```

2. Add property to `GameConfigData`:
```csharp
[JsonPropertyName("rendering")]
public RenderingConfigData Rendering { get; set; } = new();
```

3. Add to `game_config.json`:
```json
"rendering": {
  "bloomEnabled": true,
  "bloomThreshold": 0.8,
  "vignetteStrength": 0.3
}
```

### Hot-Reload Pattern
```csharp
#if DEBUG
ContentDataManager.OnDataReloaded += (dataType) =>
{
    if (dataType == "game_config" || dataType == "all")
    {
        var config = ContentDataManager.GameConfig.Rendering;
        _bloomThreshold = config.BloomThreshold;
        // ... reload other values
    }
};
#endif
```

### Debug Commands
- `reload_config` - Reload game_config.json from disk
- `config_status` - Display current config values
