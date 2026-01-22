# Playbook: Create Biome Preset Profiles

## Metadata
- **Date**: 2026-01-21
- **Status**: Complete
- **Priority**: HIGH (Immediate Visual Improvement)
- **Task ID**: Phase1-Task3

## Objective

Create a static `LightingPresets` class with pre-configured lighting profiles for different biomes/areas: Default, Forest, Cave, Combat, and BossArena. These provide immediate visual variety and demonstrate the profile system's capabilities.

## Prerequisites

- Task 2 (LightingProfile class) must be complete

## Files to Create

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/LightingPresets.cs`

## Implementation Steps

### Step 1: Create LightingPresets.cs

Create a new file at `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/LightingPresets.cs`:

```csharp
using Microsoft.Xna.Framework;

namespace BeetWarriors.Rendering.Lighting;

/// <summary>
/// Pre-configured lighting profiles for different biomes and areas.
/// These serve as starting points and can be customized per-level.
/// </summary>
public static class LightingPresets
{
    /// <summary>
    /// Default neutral lighting - matches original system behavior.
    /// Use as baseline or for generic areas.
    /// </summary>
    public static LightingProfile Default { get; } = new()
    {
        ProfileId = "default",
        DisplayName = "Default - Neutral",

        // Ambient: 50% gray with slight blue tint (matches original)
        AmbientColor = new Color(128, 128, 140),
        AmbientIntensity = 1.0f,
        AmbientGroundColor = new Color(100, 80, 60),

        // No global adjustments
        GlobalLightIntensityMultiplier = 1.0f,
        GlobalShadowStrength = 1.0f,
        GlobalColorTint = Color.White,
        Saturation = 1.0f,
        Contrast = 1.0f,

        // No fog
        EnableFog = false,
        FogColor = new Color(80, 100, 120),
        FogDensity = 0.0f,
        FogStartDistance = 0f,
        FogEndDistance = 1000f,

        // Standard shadows
        ShadowSoftness = 4f,
        ShadowBias = 0.001f,
        ShadowColor = new Color(0, 0, 20, 128),

        // Standard AO
        AOIntensity = 0.4f,
        AORadius = 16f,

        // Standard bounce
        BounceIntensity = 0.3f,
        BounceIterations = 4,

        // No volumetrics
        EnableVolumetrics = false,
        EnableLightShafts = false,
        LightShaftIntensity = 0.5f,

        QualityOverride = null
    };

    /// <summary>
    /// Forest lighting - green-tinted ambient with dappled sunlight feel.
    /// Misty atmosphere with soft shadows and light shafts.
    /// </summary>
    public static LightingProfile Forest { get; } = new()
    {
        ProfileId = "forest",
        DisplayName = "Forest - Dappled Sunlight",

        // Green-tinted ambient for natural forest feel
        AmbientColor = new Color(100, 140, 80),
        AmbientIntensity = 0.6f,
        AmbientGroundColor = new Color(60, 80, 40),

        // Slight green tint to scene
        GlobalLightIntensityMultiplier = 1.0f,
        GlobalShadowStrength = 0.8f,
        GlobalColorTint = new Color(240, 255, 230),
        Saturation = 1.1f,
        Contrast = 1.0f,

        // Misty green fog for depth
        EnableFog = true,
        FogColor = new Color(180, 200, 160),
        FogDensity = 0.02f,
        FogStartDistance = 100f,
        FogEndDistance = 800f,

        // Soft dappled shadows
        ShadowSoftness = 8f,
        ShadowBias = 0.001f,
        ShadowColor = new Color(20, 40, 20, 100),

        // Subtle AO
        AOIntensity = 0.35f,
        AORadius = 20f,

        // Moderate bounce for light filtering through
        BounceIntensity = 0.35f,
        BounceIterations = 4,

        // Light shafts for sun rays through canopy
        EnableVolumetrics = true,
        EnableLightShafts = true,
        LightShaftIntensity = 0.3f,

        QualityOverride = null
    };

    /// <summary>
    /// Cave lighting - dark and moody with strong point lights.
    /// Cool blue ambient, dense fog, dramatic shadows.
    /// </summary>
    public static LightingProfile Cave { get; } = new()
    {
        ProfileId = "cave",
        DisplayName = "Cave - Dark and Moody",

        // Cool dark blue ambient
        AmbientColor = new Color(40, 50, 70),
        AmbientIntensity = 0.25f,
        AmbientGroundColor = new Color(30, 30, 40),

        // Lights stand out more in darkness
        GlobalLightIntensityMultiplier = 1.2f,
        GlobalShadowStrength = 1.3f,
        GlobalColorTint = new Color(220, 230, 255),
        Saturation = 0.9f,
        Contrast = 1.15f,

        // Dense atmospheric fog
        EnableFog = true,
        FogColor = new Color(30, 40, 50),
        FogDensity = 0.08f,
        FogStartDistance = 50f,
        FogEndDistance = 500f,

        // Sharp dramatic shadows
        ShadowSoftness = 2f,
        ShadowBias = 0.001f,
        ShadowColor = new Color(0, 0, 0, 200),

        // Strong AO for depth perception
        AOIntensity = 0.6f,
        AORadius = 24f,

        // Less bounce (light doesn't travel far in caves)
        BounceIntensity = 0.2f,
        BounceIterations = 2,

        // Volumetric fog, no shafts
        EnableVolumetrics = true,
        EnableLightShafts = false,
        LightShaftIntensity = 0.0f,

        QualityOverride = null
    };

    /// <summary>
    /// Combat lighting - high contrast, warm tense atmosphere.
    /// Clear visibility with dramatic shadows.
    /// </summary>
    public static LightingProfile Combat { get; } = new()
    {
        ProfileId = "combat",
        DisplayName = "Combat - High Contrast",

        // Warm tense ambient
        AmbientColor = new Color(80, 60, 60),
        AmbientIntensity = 0.4f,
        AmbientGroundColor = new Color(60, 40, 40),

        // Standard lights with stronger shadows
        GlobalLightIntensityMultiplier = 1.1f,
        GlobalShadowStrength = 1.3f,
        GlobalColorTint = new Color(255, 240, 230),
        Saturation = 1.05f,
        Contrast = 1.2f,

        // No fog for clear visibility
        EnableFog = false,
        FogColor = Color.Transparent,
        FogDensity = 0.0f,
        FogStartDistance = 0f,
        FogEndDistance = 1000f,

        // Sharp shadows
        ShadowSoftness = 3f,
        ShadowBias = 0.001f,
        ShadowColor = new Color(20, 0, 0, 150),

        // Moderate AO
        AOIntensity = 0.45f,
        AORadius = 16f,

        // Standard bounce
        BounceIntensity = 0.25f,
        BounceIterations = 4,

        // No volumetrics for performance and clarity
        EnableVolumetrics = false,
        EnableLightShafts = false,
        LightShaftIntensity = 0.0f,

        QualityOverride = null
    };

    /// <summary>
    /// Boss arena lighting - dramatic purple/ominous atmosphere.
    /// Strong volumetrics and light shafts for epic feel.
    /// </summary>
    public static LightingProfile BossArena { get; } = new()
    {
        ProfileId = "boss_arena",
        DisplayName = "Boss Arena - Dramatic",

        // Purple ominous ambient
        AmbientColor = new Color(60, 40, 80),
        AmbientIntensity = 0.3f,
        AmbientGroundColor = new Color(40, 30, 50),

        // Dramatic lighting
        GlobalLightIntensityMultiplier = 1.3f,
        GlobalShadowStrength = 1.4f,
        GlobalColorTint = new Color(255, 220, 255),
        Saturation = 1.1f,
        Contrast = 1.25f,

        // Ominous purple fog
        EnableFog = true,
        FogColor = new Color(80, 60, 100),
        FogDensity = 0.05f,
        FogStartDistance = 100f,
        FogEndDistance = 600f,

        // Medium-sharp shadows
        ShadowSoftness = 4f,
        ShadowBias = 0.001f,
        ShadowColor = new Color(20, 0, 30, 180),

        // Strong AO for dramatic depth
        AOIntensity = 0.55f,
        AORadius = 20f,

        // Strong bounce for color bleeding
        BounceIntensity = 0.4f,
        BounceIterations = 4,

        // Full volumetrics for epic feel
        EnableVolumetrics = true,
        EnableLightShafts = true,
        LightShaftIntensity = 0.7f,

        // Force high quality for boss fights
        QualityOverride = GIQuality.High
    };

    /// <summary>
    /// Sunset/dusk lighting - warm orange ambient with long shadows.
    /// </summary>
    public static LightingProfile Sunset { get; } = new()
    {
        ProfileId = "sunset",
        DisplayName = "Sunset - Golden Hour",

        // Warm orange-gold ambient
        AmbientColor = new Color(180, 120, 80),
        AmbientIntensity = 0.55f,
        AmbientGroundColor = new Color(140, 80, 50),

        // Warm tint
        GlobalLightIntensityMultiplier = 1.1f,
        GlobalShadowStrength = 1.1f,
        GlobalColorTint = new Color(255, 230, 200),
        Saturation = 1.15f,
        Contrast = 1.05f,

        // Warm haze
        EnableFog = true,
        FogColor = new Color(200, 150, 100),
        FogDensity = 0.03f,
        FogStartDistance = 150f,
        FogEndDistance = 700f,

        // Long soft shadows
        ShadowSoftness = 6f,
        ShadowBias = 0.001f,
        ShadowColor = new Color(40, 20, 60, 120),

        // Standard AO
        AOIntensity = 0.4f,
        AORadius = 18f,

        // Warm bounce
        BounceIntensity = 0.35f,
        BounceIterations = 4,

        // Light shafts for sunset rays
        EnableVolumetrics = true,
        EnableLightShafts = true,
        LightShaftIntensity = 0.4f,

        QualityOverride = null
    };

    /// <summary>
    /// Gets a preset profile by ID string.
    /// Returns Default if not found.
    /// </summary>
    public static LightingProfile GetByName(string name)
    {
        return name?.ToLowerInvariant() switch
        {
            "default" => Default,
            "forest" => Forest,
            "cave" => Cave,
            "combat" => Combat,
            "boss_arena" or "bossarena" or "boss" => BossArena,
            "sunset" or "dusk" => Sunset,
            _ => Default
        };
    }

    /// <summary>
    /// Returns all available preset names for UI/console display.
    /// </summary>
    public static string[] GetAllPresetNames()
    {
        return new[] { "default", "forest", "cave", "combat", "boss_arena", "sunset" };
    }
}
```

## Verification

### Test 1: Compilation
1. Build the project: `dotnet build`
2. Verify no compilation errors

### Test 2: Preset Access
Add temporary test code:
```csharp
Console.WriteLine(LightingPresets.Forest.ToString());
Console.WriteLine(LightingPresets.Cave.ToString());
Console.WriteLine(LightingPresets.GetByName("boss_arena").DisplayName);
```

Expected output:
```
LightingProfile[forest]: Ambient=(100,140,80) x0.60, Fog=True(0.02)
LightingProfile[cave]: Ambient=(40,50,70) x0.25, Fog=True(0.08)
Boss Arena - Dramatic
```

### Test 3: Preset Names
```csharp
foreach (var name in LightingPresets.GetAllPresetNames())
{
    var profile = LightingPresets.GetByName(name);
    Console.WriteLine($"{name}: {profile.DisplayName}");
}
```

### Test 4: Visual Distinction
When integrated with LightingManager (Task 5), each preset should produce visually distinct results:
- **Default**: Neutral, slightly cool lighting
- **Forest**: Green tint, misty, soft shadows
- **Cave**: Dark, cool blue, dramatic shadows
- **Combat**: Warm, high contrast, no fog
- **BossArena**: Purple/ominous, dramatic volumetrics
- **Sunset**: Warm orange, golden glow

## Completion Criteria

- [x] `LightingPresets.cs` file created in Rendering/Lighting/
- [x] `Default` profile matches current system behavior exactly
- [x] `Forest` profile: green ambient (100,140,80), misty fog, light shafts
- [x] `Cave` profile: dark blue ambient (40,50,70), low intensity (0.25), strong AO
- [x] `Combat` profile: warm ambient (80,60,60), high contrast, no fog
- [x] `BossArena` profile: purple ambient (60,40,80), dramatic volumetrics, high quality override
- [x] `Sunset` profile: warm orange ambient, golden tint, long soft shadows
- [x] `GetByName()` method returns correct profiles
- [x] `GetAllPresetNames()` returns all preset names
- [x] Project compiles without errors
- [x] Each preset is visually distinct from others

## Design Notes

### Color Choices
- **Forest**: Green (100,140,80) - vegetation, nature
- **Cave**: Cool blue (40,50,70) - underground, moisture
- **Combat**: Warm red-brown (80,60,60) - tension, danger
- **BossArena**: Purple (60,40,80) - ominous, magical
- **Sunset**: Orange-gold (180,120,80) - warm, atmospheric

### Ambient Intensity Guide
- 1.0 = Normal daylight equivalent
- 0.6 = Overcast/shaded
- 0.4 = Indoor/dim
- 0.25 = Underground/very dark

### Performance Considerations
- Combat disables fog for clarity and performance
- BossArena forces High quality for cinematic effect
- Cave uses fewer bounce iterations (light doesn't travel far)
