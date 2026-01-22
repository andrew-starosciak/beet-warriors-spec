# Playbook: Make Ambient Color Configurable in LightAccum.fx

## Metadata
- **Date**: 2026-01-21
- **Status**: Complete
- **Priority**: HIGH (Foundation)
- **Task ID**: Phase1-Task1

## Objective

Replace the hardcoded ambient color in `LightAccum.fx` shader (line 125: `float3(0.5, 0.5, 0.55)`) with configurable shader uniforms that can be set at runtime from C# code. This enables per-scene/biome lighting configurations.

## Prerequisites

- None (this is a foundation task)

## Files to Modify

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/LightAccum.fx`
2. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/GISettings.cs`
3. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`

## Implementation Steps

### Step 1: Add Shader Uniforms to LightAccum.fx

Open `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/LightAccum.fx` and add the following uniforms after line 35 (after `float2 ScreenSize;`):

```hlsl
// Ambient lighting parameters (configurable per-scene)
float3 AmbientColor;        // Base ambient color (default: 0.5, 0.5, 0.55)
float AmbientIntensity;     // Ambient strength multiplier (default: 1.0)
```

### Step 2: Update PS_LightAccum Function

Replace line 125:
```hlsl
float3 totalLight = float3(0.5, 0.5, 0.55); // Moderate ambient for good contrast
```

With:
```hlsl
// Use configurable ambient (profile-driven per-scene lighting)
float3 totalLight = AmbientColor * AmbientIntensity;
```

### Step 3: Add Fields to GISettings Struct

Open `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/GISettings.cs` and add after line 104 (after `ShadowBias`):

```csharp
/// <summary>
/// Ambient light color (RGB normalized 0-1).
/// This is the base lighting in areas not directly lit.
/// Default: (0.5, 0.5, 0.55) - moderate gray with slight blue tint.
/// </summary>
public Vector3 AmbientColor;

/// <summary>
/// Ambient light intensity multiplier (0.0 - 2.0).
/// Controls how bright the ambient lighting is.
/// Default: 1.0
/// </summary>
public float AmbientIntensity;
```

**Note**: Add `using Microsoft.Xna.Framework;` if not already present (it is).

### Step 4: Update GISettings Presets

Update each preset in `GISettings.cs` to include the new ambient fields:

**Off preset** (after line 133):
```csharp
AmbientColor = new Vector3(0.5f, 0.5f, 0.55f),
AmbientIntensity = 1.0f
```

**Low preset** (after line 159):
```csharp
AmbientColor = new Vector3(0.5f, 0.5f, 0.55f),
AmbientIntensity = 1.0f
```

**Medium preset** (after line 185):
```csharp
AmbientColor = new Vector3(0.5f, 0.5f, 0.55f),
AmbientIntensity = 1.0f
```

**High preset** (after line 211):
```csharp
AmbientColor = new Vector3(0.5f, 0.5f, 0.55f),
AmbientIntensity = 1.0f
```

**Ultra preset** (after line 237):
```csharp
AmbientColor = new Vector3(0.5f, 0.5f, 0.55f),
AmbientIntensity = 1.0f
```

### Step 5: Update GISystem GPU Path

Open `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs` and update `RenderLightAccumulationGPU()` method. After line 802 (after setting `ShadowBias`), add:

```csharp
// Set ambient parameters from settings
_lightAccumEffect.Parameters["AmbientColor"]?.SetValue(_settings.AmbientColor);
_lightAccumEffect.Parameters["AmbientIntensity"]?.SetValue(_settings.AmbientIntensity);
```

### Step 6: Update GISystem CPU Fallback Path

In `GISystem.cs`, update the `RenderLightAccumulation()` method. Replace lines 733-735:

```csharp
// CPU path: clear to ambient, then add lights
// Must match shader ambient (0.5, 0.5, 0.55) for multiplicative blending
var ambientColor = new Color(128, 128, 140);
```

With:
```csharp
// CPU path: clear to ambient from settings, then add lights
// Converts Vector3 (0-1) to Color (0-255) for multiplicative blending
var ambientColor = new Color(
    (int)(_settings.AmbientColor.X * _settings.AmbientIntensity * 255),
    (int)(_settings.AmbientColor.Y * _settings.AmbientIntensity * 255),
    (int)(_settings.AmbientColor.Z * _settings.AmbientIntensity * 255));
```

Also update the "No lights" case (lines 740-744):
```csharp
// No lights: just ambient from settings
var ambientColor = new Color(
    (int)(_settings.AmbientColor.X * _settings.AmbientIntensity * 255),
    (int)(_settings.AmbientColor.Y * _settings.AmbientIntensity * 255),
    (int)(_settings.AmbientColor.Z * _settings.AmbientIntensity * 255));
_graphicsDevice.Clear(ambientColor);
```

## Verification

### Test 1: Default Behavior Unchanged
1. Run the game: `dotnet run --project src/BeetWarriors`
2. Start a gameplay session
3. Verify lighting looks identical to before (50% gray with slight blue tint)
4. No visual regression should occur

### Test 2: Console Ambient Override
1. Open debug console (tilde key)
2. Run: `gi info` - verify AmbientColor shows in output
3. Temporarily modify code to test different ambient values

### Test 3: Shader Compilation
1. Build the project: `dotnet build`
2. Verify no shader compilation errors
3. Check `/tmp/gi_shader_log.txt` for LightAccum shader status

## Completion Criteria

- [x] `AmbientColor` shader uniform added to LightAccum.fx
- [x] `AmbientIntensity` shader uniform added to LightAccum.fx
- [x] Hardcoded ambient replaced with `AmbientColor * AmbientIntensity`
- [x] `AmbientColor` and `AmbientIntensity` fields added to GISettings struct
- [x] All quality presets updated with default ambient values
- [x] GPU path in GISystem sets the new shader parameters
- [x] CPU fallback path uses configurable ambient from settings
- [x] Default values match original behavior: (0.5, 0.5, 0.55) with intensity 1.0
- [x] Visual output unchanged with default settings
- [x] Project builds without errors

## Code Reference

**Original hardcoded ambient (LightAccum.fx line 125)**:
```hlsl
float3 totalLight = float3(0.5, 0.5, 0.55);
```

**Default ambient color breakdown**:
- R: 0.5 (50% red) = 128 in 0-255 range
- G: 0.5 (50% green) = 128 in 0-255 range
- B: 0.55 (55% blue) = 140 in 0-255 range
- Result: Slight cool/blue tint to ambient light
