# Global Illumination System - Claude Context

## Purpose

This document provides context for Claude when implementing the Global Illumination (GI) system.

## Key Files

- `specs/lighting/design.md` - Full technical specification
- `specs/rendering/design.md` - Base rendering system (dependency)
- `engine/src/BeetWarriors/Game1.cs` - Main game class with Draw method
- `engine/src/BeetWarriors/Content/` - Shader files (.fx)

## Implementation Notes

### MonoGame Shader Specifics

- Use HLSL with MonoGame's Effect system
- Shaders go in `Content/Effects/` with `.fx` extension
- Build via MGCB Content Pipeline
- Use `SamplerState.PointClamp` for pixel-perfect sampling

```csharp
// Loading a shader
Effect giShader = Content.Load<Effect>("Effects/LightAccum");

// Setting parameters
giShader.Parameters["LightPosition"].SetValue(light.Position);
giShader.Parameters["ShadowAtlas"].SetValue(shadowAtlasTexture);
```

### Render Target Management

```csharp
// Create render targets at appropriate resolutions
occluderMask = new RenderTarget2D(device, GameWidth, GameHeight,
    false, SurfaceFormat.Alpha8, DepthFormat.None);

// Half-resolution buffers
bounceBuffer = new RenderTarget2D(device, GameWidth / 2, GameHeight / 2,
    false, SurfaceFormat.Color, DepthFormat.None);

// Shadow atlas (1D texture per light)
shadowAtlas = new RenderTarget2D(device, ShadowMapResolution * MaxLights, 1,
    false, SurfaceFormat.HalfSingle, DepthFormat.None);
```

### Shader Development

MonoGame HLSL uses SM 3.0 or 4.0 depending on platform:

```hlsl
// Effect file structure
sampler2D SceneSampler : register(s0);
sampler2D ShadowSampler : register(s1);

float2 LightPosition;
float LightRadius;
float4 LightColor;

float4 LightAccumPS(float2 texCoord : TEXCOORD0) : COLOR0
{
    // Shader implementation
}

technique LightAccumulation
{
    pass P0
    {
        PixelShader = compile ps_3_0 LightAccumPS();
    }
}
```

## Common Tasks

### Adding a New GI Pass

1. Create shader file in `Content/Effects/`
2. Add to MGCB content project
3. Create render target in GISystem
4. Implement render method
5. Hook into render pipeline
6. Test with quality presets

### Registering Shadow Casters

```csharp
// Entities register themselves each frame
public override void Draw(GISystem gi)
{
    if (CastsShadow)
    {
        gi.RegisterShadowCaster(new ShadowCaster
        {
            Position = Position,
            Radius = HitboxRadius,
            SpriteMask = CurrentSprite,
            IsStatic = false
        });
    }
}
```

### Adding Light Sources

```csharp
// Transient lights (projectiles, effects)
gi.RegisterLight(new Light
{
    Position = Position,
    Color = Color.Orange,
    Radius = 64,
    Intensity = 1.0f,
    CastsShadows = false,
    ContributesToBounce = true
});

// Static lights (level features)
gi.RegisterLight(new Light
{
    Position = TorchPosition,
    Color = Color.Yellow,
    Radius = 128,
    Intensity = 0.8f,
    CastsShadows = true,
    FlickerAmount = 0.1f,
    FlickerSpeed = 5.0f
});
```

### Adjusting Quality at Runtime

```csharp
// Apply preset
giSystem.ApplyPreset(GIPresets.Medium);

// Or modify individual settings
var settings = giSystem.CurrentSettings;
settings.EnableVolumetrics = false;
giSystem.SetQualitySetting(settings);
```

## Performance Tips

- Shadow casters should use simple circle bounds when possible
- Limit shadow-casting lights to those near the camera
- Bounce and volumetrics at half-res are key optimizations
- Profile each pass individually to find bottlenecks
- Consider static shadow map caching for immobile objects

## Dependencies

- **Requires**: Rendering system (base pipeline, render targets)
- **Extends**: LightingSystem from rendering spec
- **Integrates with**: Entity system (shadow casters), Weapon system (projectile lights)

## Debugging

```csharp
// Visualize intermediate buffers
spriteBatch.Draw(shadowAtlas, new Rectangle(0, 0, 256, 16), Color.White);
spriteBatch.Draw(aoBuffer, new Rectangle(0, 20, 192, 108), Color.White);
spriteBatch.Draw(bounceBuffer, new Rectangle(0, 130, 192, 108), Color.White);
```

## References

- MonoGame Effects documentation
- Existing rendering spec: `specs/rendering/design.md`
- 2D shadow casting techniques (1D shadow maps)
- Screen-space ambient occlusion algorithms

## Data-Driven Configuration (B.16)

The lighting system should use `game_config.json` for quality and performance parameters with hot-reload support.

### Config Location
- **JSON**: `src/BeetWarriors/Content/Data/game_config.json`
- **Model**: `src/BeetWarriors/Data/Models/GameConfigData.cs`
- **Manager**: `src/BeetWarriors/Data/ContentDataManager.cs`

### Recommended Lighting Config Section
Add to `GameConfigData.cs`:
```csharp
public class LightingConfigData
{
    [JsonPropertyName("enabled")]
    public bool Enabled { get; set; } = false;

    [JsonPropertyName("quality")]
    public string Quality { get; set; } = "medium"; // low, medium, high

    [JsonPropertyName("maxLights")]
    public int MaxLights { get; set; } = 8;

    [JsonPropertyName("ambientColor")]
    public string AmbientColor { get; set; } = "#404040";

    [JsonPropertyName("shadowsEnabled")]
    public bool ShadowsEnabled { get; set; } = true;

    [JsonPropertyName("bounceEnabled")]
    public bool BounceEnabled { get; set; } = false;

    [JsonPropertyName("aoEnabled")]
    public bool AoEnabled { get; set; } = false;
}
```

Add property to `GameConfigData`:
```csharp
[JsonPropertyName("lighting")]
public LightingConfigData Lighting { get; set; } = new();
```

Add to `game_config.json`:
```json
"lighting": {
  "enabled": false,
  "quality": "medium",
  "maxLights": 8,
  "ambientColor": "#404040",
  "shadowsEnabled": true,
  "bounceEnabled": false,
  "aoEnabled": false
}
```

### Accessing Config in GISystem
```csharp
using BeetWarriors.Data;

private void LoadConfig()
{
    var config = ContentDataManager.GameConfig.Lighting;
    _enabled = config.Enabled;
    _maxLights = config.MaxLights;
    _shadowsEnabled = config.ShadowsEnabled;
    _bounceEnabled = config.BounceEnabled;
    ApplyQualityPreset(config.Quality);
}
```

### Hot-Reload Support (DEBUG only)
Quality changes can be applied at runtime:
```csharp
#if DEBUG
ContentDataManager.OnDataReloaded += (dataType) =>
{
    if (dataType == "game_config" || dataType == "all")
    {
        LoadConfig();
        // Note: Some changes may require render target recreation
        if (NeedsRenderTargetResize())
        {
            RecreateRenderTargets();
        }
    }
};
#endif
```

### Debug Commands
- `reload_config` - Reload game_config.json from disk
- `config_status` - Display current config values

### Quality Presets via Config
The `quality` string maps to presets:
- `"low"` - No shadows, no bounce, no AO
- `"medium"` - Shadows only, 4 max lights
- `"high"` - Full GI with bounce and AO
