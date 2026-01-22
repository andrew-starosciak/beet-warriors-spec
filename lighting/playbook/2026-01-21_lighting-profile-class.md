# Playbook: Create LightingProfile Data Structure

## Metadata
- **Date**: 2026-01-21
- **Status**: Complete
- **Priority**: HIGH (Foundation)
- **Task ID**: Phase1-Task2

## Objective

Create a comprehensive `LightingProfile` class that encapsulates all scene-level lighting configuration. This enables data-driven lighting that can be swapped per-scene/biome and interpolated during transitions.

## Prerequisites

- Task 1 (Shader Ambient Uniforms) should be complete for full functionality
- Can be implemented in parallel if needed

## Files to Create

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/LightingProfile.cs`

## Implementation Steps

### Step 1: Create LightingProfile.cs

Create a new file at `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/LightingProfile.cs`:

```csharp
using System;
using Microsoft.Xna.Framework;

namespace BeetWarriors.Rendering.Lighting;

/// <summary>
/// Serializable lighting configuration for a scene, biome, or area.
/// Designed for data-driven authoring - all visual lighting parameters
/// that define the look and feel of an area.
/// </summary>
[Serializable]
public class LightingProfile
{
    #region Identification

    /// <summary>
    /// Unique identifier for this profile (e.g., "forest", "cave", "boss_arena").
    /// Used for lookup and serialization.
    /// </summary>
    public string ProfileId { get; set; } = "default";

    /// <summary>
    /// Human-readable display name for debug/editor UI.
    /// </summary>
    public string DisplayName { get; set; } = "Default";

    #endregion

    #region Ambient Lighting

    /// <summary>
    /// Base ambient light color (RGB 0-255).
    /// Areas not directly lit will have this color.
    /// </summary>
    public Color AmbientColor { get; set; } = new Color(128, 128, 140);

    /// <summary>
    /// Ambient light intensity multiplier (0.0 - 2.0).
    /// 1.0 = normal, lower = darker ambient, higher = brighter.
    /// </summary>
    public float AmbientIntensity { get; set; } = 1.0f;

    /// <summary>
    /// Ground bounce ambient color (for upward bounce lighting).
    /// Used for simulating light bouncing off the ground.
    /// </summary>
    public Color AmbientGroundColor { get; set; } = new Color(100, 80, 60);

    #endregion

    #region Global Modifiers

    /// <summary>
    /// Multiplier applied to all light intensities in this scene.
    /// Use to make lights brighter in dark areas (caves) or dimmer outdoors.
    /// </summary>
    public float GlobalLightIntensityMultiplier { get; set; } = 1.0f;

    /// <summary>
    /// Shadow strength multiplier (0.0 - 2.0).
    /// Higher = darker, more prominent shadows.
    /// </summary>
    public float GlobalShadowStrength { get; set; } = 1.0f;

    /// <summary>
    /// Global color tint applied to the entire scene.
    /// White = no tint, colored = shifts entire palette.
    /// </summary>
    public Color GlobalColorTint { get; set; } = Color.White;

    /// <summary>
    /// Saturation adjustment (0.0 = grayscale, 1.0 = normal, 2.0 = oversaturated).
    /// </summary>
    public float Saturation { get; set; } = 1.0f;

    /// <summary>
    /// Contrast adjustment (0.5 = flat, 1.0 = normal, 1.5 = high contrast).
    /// </summary>
    public float Contrast { get; set; } = 1.0f;

    #endregion

    #region Fog / Atmosphere

    /// <summary>
    /// Enable fog/atmospheric haze effect.
    /// </summary>
    public bool EnableFog { get; set; } = false;

    /// <summary>
    /// Fog color (RGB).
    /// </summary>
    public Color FogColor { get; set; } = new Color(80, 100, 120);

    /// <summary>
    /// Global fog density (0.0 - 1.0).
    /// 0 = no fog, 1 = completely opaque.
    /// </summary>
    public float FogDensity { get; set; } = 0.0f;

    /// <summary>
    /// Distance at which fog starts (in pixels/world units).
    /// </summary>
    public float FogStartDistance { get; set; } = 0f;

    /// <summary>
    /// Distance at which fog is fully opaque.
    /// </summary>
    public float FogEndDistance { get; set; } = 1000f;

    #endregion

    #region Shadow Settings

    /// <summary>
    /// Shadow edge softness (pixels).
    /// Higher = softer, more diffuse shadow edges.
    /// </summary>
    public float ShadowSoftness { get; set; } = 4f;

    /// <summary>
    /// Shadow bias to prevent shadow acne.
    /// </summary>
    public float ShadowBias { get; set; } = 0.001f;

    /// <summary>
    /// Shadow tint color.
    /// Default: dark blue-black for natural look.
    /// </summary>
    public Color ShadowColor { get; set; } = new Color(0, 0, 20, 128);

    #endregion

    #region Ambient Occlusion

    /// <summary>
    /// AO intensity (0.0 - 1.0).
    /// How much darkening is applied in corners/crevices.
    /// </summary>
    public float AOIntensity { get; set; } = 0.4f;

    /// <summary>
    /// AO sample radius in pixels.
    /// Larger = wider area of darkening.
    /// </summary>
    public float AORadius { get; set; } = 16f;

    #endregion

    #region Bounce Lighting

    /// <summary>
    /// Bounce/indirect light intensity multiplier.
    /// </summary>
    public float BounceIntensity { get; set; } = 0.3f;

    /// <summary>
    /// Number of bounce iterations (2, 4, 8).
    /// More = softer, further-reaching bounce.
    /// </summary>
    public int BounceIterations { get; set; } = 4;

    #endregion

    #region Volumetrics

    /// <summary>
    /// Enable volumetric effects (fog scattering, density).
    /// </summary>
    public bool EnableVolumetrics { get; set; } = false;

    /// <summary>
    /// Enable light shaft (god ray) effects.
    /// </summary>
    public bool EnableLightShafts { get; set; } = false;

    /// <summary>
    /// Light shaft intensity (0.0 - 1.0).
    /// </summary>
    public float LightShaftIntensity { get; set; } = 0.5f;

    #endregion

    #region Quality Override

    /// <summary>
    /// Optional quality override for this profile.
    /// If null, uses global quality setting.
    /// Use to force higher/lower quality for specific areas.
    /// </summary>
    public GIQuality? QualityOverride { get; set; } = null;

    #endregion

    #region Factory Methods

    /// <summary>
    /// Creates a default lighting profile that matches the current system behavior.
    /// Ambient: 50% gray with slight blue tint.
    /// </summary>
    public static LightingProfile CreateDefault()
    {
        return new LightingProfile
        {
            ProfileId = "default",
            DisplayName = "Default",
            AmbientColor = new Color(128, 128, 140),
            AmbientIntensity = 1.0f,
            AmbientGroundColor = new Color(100, 80, 60),
            GlobalLightIntensityMultiplier = 1.0f,
            GlobalShadowStrength = 1.0f,
            GlobalColorTint = Color.White,
            Saturation = 1.0f,
            Contrast = 1.0f,
            EnableFog = false,
            FogColor = new Color(80, 100, 120),
            FogDensity = 0.0f,
            FogStartDistance = 0f,
            FogEndDistance = 1000f,
            ShadowSoftness = 4f,
            ShadowBias = 0.001f,
            ShadowColor = new Color(0, 0, 20, 128),
            AOIntensity = 0.4f,
            AORadius = 16f,
            BounceIntensity = 0.3f,
            BounceIterations = 4,
            EnableVolumetrics = false,
            EnableLightShafts = false,
            LightShaftIntensity = 0.5f,
            QualityOverride = null
        };
    }

    #endregion

    #region Interpolation

    /// <summary>
    /// Linearly interpolates between two lighting profiles.
    /// Used for smooth transitions between areas/biomes.
    /// </summary>
    /// <param name="a">Starting profile (t=0)</param>
    /// <param name="b">Ending profile (t=1)</param>
    /// <param name="t">Interpolation factor (0.0 - 1.0)</param>
    /// <returns>New profile with interpolated values</returns>
    public static LightingProfile Lerp(LightingProfile a, LightingProfile b, float t)
    {
        t = MathHelper.Clamp(t, 0f, 1f);

        return new LightingProfile
        {
            // Identification - take target at t >= 0.5
            ProfileId = t >= 0.5f ? b.ProfileId : a.ProfileId,
            DisplayName = t >= 0.5f ? b.DisplayName : a.DisplayName,

            // Ambient - color lerp
            AmbientColor = Color.Lerp(a.AmbientColor, b.AmbientColor, t),
            AmbientIntensity = MathHelper.Lerp(a.AmbientIntensity, b.AmbientIntensity, t),
            AmbientGroundColor = Color.Lerp(a.AmbientGroundColor, b.AmbientGroundColor, t),

            // Global modifiers
            GlobalLightIntensityMultiplier = MathHelper.Lerp(a.GlobalLightIntensityMultiplier, b.GlobalLightIntensityMultiplier, t),
            GlobalShadowStrength = MathHelper.Lerp(a.GlobalShadowStrength, b.GlobalShadowStrength, t),
            GlobalColorTint = Color.Lerp(a.GlobalColorTint, b.GlobalColorTint, t),
            Saturation = MathHelper.Lerp(a.Saturation, b.Saturation, t),
            Contrast = MathHelper.Lerp(a.Contrast, b.Contrast, t),

            // Fog - lerp values, snap booleans at 0.5
            EnableFog = t >= 0.5f ? b.EnableFog : a.EnableFog,
            FogColor = Color.Lerp(a.FogColor, b.FogColor, t),
            FogDensity = MathHelper.Lerp(a.FogDensity, b.FogDensity, t),
            FogStartDistance = MathHelper.Lerp(a.FogStartDistance, b.FogStartDistance, t),
            FogEndDistance = MathHelper.Lerp(a.FogEndDistance, b.FogEndDistance, t),

            // Shadows
            ShadowSoftness = MathHelper.Lerp(a.ShadowSoftness, b.ShadowSoftness, t),
            ShadowBias = MathHelper.Lerp(a.ShadowBias, b.ShadowBias, t),
            ShadowColor = Color.Lerp(a.ShadowColor, b.ShadowColor, t),

            // AO
            AOIntensity = MathHelper.Lerp(a.AOIntensity, b.AOIntensity, t),
            AORadius = MathHelper.Lerp(a.AORadius, b.AORadius, t),

            // Bounce
            BounceIntensity = MathHelper.Lerp(a.BounceIntensity, b.BounceIntensity, t),
            BounceIterations = (int)MathHelper.Lerp(a.BounceIterations, b.BounceIterations, t),

            // Volumetrics - snap booleans at 0.5
            EnableVolumetrics = t >= 0.5f ? b.EnableVolumetrics : a.EnableVolumetrics,
            EnableLightShafts = t >= 0.5f ? b.EnableLightShafts : a.EnableLightShafts,
            LightShaftIntensity = MathHelper.Lerp(a.LightShaftIntensity, b.LightShaftIntensity, t),

            // Quality override - snap at 0.5
            QualityOverride = t >= 0.5f ? b.QualityOverride : a.QualityOverride
        };
    }

    /// <summary>
    /// Instance method for lerping from this profile to another.
    /// </summary>
    public LightingProfile LerpTo(LightingProfile target, float t)
    {
        return Lerp(this, target, t);
    }

    #endregion

    #region Conversion

    /// <summary>
    /// Converts this profile's ambient settings to a Vector3 for shader use.
    /// Returns ambient color normalized to 0-1 range.
    /// </summary>
    public Vector3 GetAmbientColorVector3()
    {
        return new Vector3(
            AmbientColor.R / 255f,
            AmbientColor.G / 255f,
            AmbientColor.B / 255f);
    }

    /// <summary>
    /// Converts this profile to GISettings for GISystem consumption.
    /// Merges profile visual settings with quality preset technical settings.
    /// </summary>
    /// <param name="baseQuality">Base quality preset for technical settings</param>
    public GISettings ToGISettings(GIQuality baseQuality)
    {
        // Start with quality preset for technical settings
        var settings = (QualityOverride ?? baseQuality).GetSettings();

        // Override with profile visual settings
        settings.AmbientColor = GetAmbientColorVector3();
        settings.AmbientIntensity = AmbientIntensity;
        settings.GlobalFogDensity = FogDensity;
        settings.FogColor = FogColor;
        settings.SoftShadowSize = ShadowSoftness;
        settings.ShadowBias = ShadowBias;
        settings.MaxAODarkening = AOIntensity;
        settings.AOSampleRadius = AORadius;
        settings.BounceIterations = BounceIterations;
        settings.EnableVolumetrics = EnableVolumetrics || FogDensity > 0.001f;
        settings.EnableLightShafts = EnableLightShafts;
        settings.LightShaftDensity = LightShaftIntensity;

        return settings;
    }

    #endregion

    #region Debug

    /// <summary>
    /// Returns a string representation for debugging.
    /// </summary>
    public override string ToString()
    {
        return $"LightingProfile[{ProfileId}]: Ambient=({AmbientColor.R},{AmbientColor.G},{AmbientColor.B}) x{AmbientIntensity:F2}, Fog={EnableFog}({FogDensity:F2})";
    }

    #endregion
}
```

## Verification

### Test 1: Compilation
1. Build the project: `dotnet build`
2. Verify no compilation errors

### Test 2: Default Profile Creation
Add temporary test code in any scene:
```csharp
var profile = LightingProfile.CreateDefault();
Console.WriteLine(profile.ToString());
// Expected: "LightingProfile[default]: Ambient=(128,128,140) x1.00, Fog=False(0.00)"
```

### Test 3: Interpolation
```csharp
var a = LightingProfile.CreateDefault();
var b = new LightingProfile { AmbientColor = Color.Red, FogDensity = 0.5f };
var mid = LightingProfile.Lerp(a, b, 0.5f);
Console.WriteLine($"Mid ambient: {mid.AmbientColor}"); // Should be ~(191, 64, 70)
```

### Test 4: GISettings Conversion
```csharp
var profile = LightingProfile.CreateDefault();
var settings = profile.ToGISettings(GIQuality.Medium);
Console.WriteLine($"AmbientColor: {settings.AmbientColor}");
// Expected: ~(0.5, 0.5, 0.55)
```

## Completion Criteria

- [x] `LightingProfile.cs` file created in Rendering/Lighting/
- [x] All identification fields implemented (ProfileId, DisplayName)
- [x] All ambient settings implemented (AmbientColor, AmbientIntensity, AmbientGroundColor)
- [x] All global modifiers implemented (intensity multiplier, shadow strength, tint, saturation, contrast)
- [x] All fog/atmosphere settings implemented
- [x] All shadow settings implemented
- [x] All AO settings implemented
- [x] All bounce settings implemented
- [x] All volumetric settings implemented
- [x] Optional quality override field implemented
- [x] `CreateDefault()` factory method returns profile matching current behavior
- [x] `Lerp()` static method properly interpolates all values
- [x] `LerpTo()` instance method works correctly
- [x] `ToGISettings()` conversion method implemented
- [x] Project compiles without errors
- [x] `[Serializable]` attribute present for future JSON/XML serialization

## Notes

- Color interpolation uses `Color.Lerp()` for proper RGB blending
- Boolean values snap at t >= 0.5 during interpolation
- Integer values (like BounceIterations) are linearly interpolated then cast
- QualityOverride is nullable to allow falling back to global setting
