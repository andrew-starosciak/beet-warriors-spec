# Basic AO Tinting Playbook

## Overview

Allow the Ambient Occlusion pass to output colored results instead of grayscale. Currently AO produces a grayscale darkening factor (white = no occlusion, darker = more occlusion). With tinting, AO can output blue for ice biomes, purple for gas/poison areas, or other colors for fruit abilities.

**Priority**: 3 (Biome/Fruit Effects)
**Estimated Effort**: 2-3 hours
**Unlocks**: 6+ biome and fruit effects including Ice (blue AO) and Gas (purple AO)

## Prerequisites

- [x] AO.fx shader compiles and loads
- [x] AO buffer created when `EnableAO = true`
- [x] `RenderAOPassGPU()` method working
- [x] GISettings struct exists with AO parameters
- [x] CompositeGI applies AO buffer multiplicatively

## Implementation Steps

### Step 1: Add AO Tint Parameters to AO.fx

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/AO.fx`

- [ ] Add AO tint parameters after existing parameters (line ~18)

```hlsl
// AO Tinting parameters
float3 AOTintColor;         // Tint color (RGB normalized 0-1)
float AOTintStrength;       // 0 = grayscale (default), 1 = full tint
```

### Step 2: Modify AOPixelShader for Tinting

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/AO.fx`

- [ ] Update `AOPixelShader()` to output tinted color (replace lines 52-90)

```hlsl
// Main AO pixel shader with optional tinting
float4 AOPixelShader(VertexShaderOutput input) : COLOR0
{
    float2 uv = input.TexCoord;

    // Sample center pixel occlusion
    float centerOcclusion = SampleOcclusion(uv);

    // If this pixel is an occluder itself, no AO darkening
    if (centerOcclusion > 0.5)
    {
        return float4(1.0, 1.0, 1.0, 1.0); // No darkening
    }

    // Accumulate occlusion from surrounding samples
    float totalOcclusion = 0.0;
    int actualSamples = min(SampleCount, 8);

    for (int i = 0; i < actualSamples; i++)
    {
        // Calculate sample position
        float2 offset = AOOffsets[i] * SampleRadius * TexelSize;
        float2 sampleUV = uv + offset;

        // Clamp to valid UV range
        sampleUV = saturate(sampleUV);

        // Sample and accumulate
        totalOcclusion += SampleOcclusion(sampleUV);
    }

    // Average the occlusion
    float avgOcclusion = totalOcclusion / float(actualSamples);

    // Apply max darkening limit
    float aoFactor = 1.0 - (avgOcclusion * MaxDarkening);

    // Calculate output color
    // When AOTintStrength = 0: grayscale (aoFactor, aoFactor, aoFactor)
    // When AOTintStrength = 1: tinted (aoFactor * AOTintColor) with white for no occlusion
    float3 grayscale = float3(aoFactor, aoFactor, aoFactor);

    // Tinted color: lerp between white (no AO) and tint color (full AO)
    // The tint is applied where occlusion occurs
    float3 tintedAO = lerp(float3(1.0, 1.0, 1.0), AOTintColor, avgOcclusion * MaxDarkening);

    // Blend between grayscale and tinted based on strength
    float3 finalColor = lerp(grayscale, tintedAO, AOTintStrength);

    return float4(finalColor, 1.0);
}
```

### Step 3: Modify AOPixelShaderHQ Similarly

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/AO.fx`

- [ ] Update `AOPixelShaderHQ()` to include tinting (replace lines 93-136)

```hlsl
// Multi-sample AO with distance weighting and tinting for higher quality
float4 AOPixelShaderHQ(VertexShaderOutput input) : COLOR0
{
    float2 uv = input.TexCoord;

    // Sample center pixel
    float centerOcclusion = SampleOcclusion(uv);

    if (centerOcclusion > 0.5)
    {
        return float4(1.0, 1.0, 1.0, 1.0);
    }

    // Two-ring sampling for better quality
    float totalOcclusion = 0.0;
    float totalWeight = 0.0;

    // Inner ring (closer samples, higher weight)
    for (int i = 0; i < 8; i++)
    {
        float2 offset = AOOffsets[i] * SampleRadius * 0.5 * TexelSize;
        float2 sampleUV = saturate(uv + offset);
        float occlusion = SampleOcclusion(sampleUV);
        float weight = 1.5;
        totalOcclusion += occlusion * weight;
        totalWeight += weight;
    }

    // Outer ring (farther samples, lower weight)
    for (int j = 0; j < 8; j++)
    {
        float2 offset = AOOffsets[j] * SampleRadius * TexelSize;
        float2 sampleUV = saturate(uv + offset);
        float occlusion = SampleOcclusion(sampleUV);
        float weight = 1.0;
        totalOcclusion += occlusion * weight;
        totalWeight += weight;
    }

    // Weighted average
    float avgOcclusion = totalOcclusion / totalWeight;
    float aoFactor = 1.0 - (avgOcclusion * MaxDarkening);

    // Calculate output color with tinting
    float3 grayscale = float3(aoFactor, aoFactor, aoFactor);
    float3 tintedAO = lerp(float3(1.0, 1.0, 1.0), AOTintColor, avgOcclusion * MaxDarkening);
    float3 finalColor = lerp(grayscale, tintedAO, AOTintStrength);

    return float4(finalColor, 1.0);
}
```

### Step 4: Add AO Tint Fields to GISettings

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/GISettings.cs`

- [ ] Add AO tint fields after `AOSampleRadius` (line ~94)

```csharp
/// <summary>
/// AO tint color (RGB normalized 0-1).
/// Applied to occluded areas when AOTintStrength > 0.
/// Example: Blue (0.6, 0.7, 1.0) for ice, Purple (0.8, 0.5, 1.0) for gas.
/// </summary>
public Vector3 AOTintColor;

/// <summary>
/// AO tint strength (0.0 - 1.0).
/// 0 = grayscale AO (default), 1 = fully tinted.
/// </summary>
public float AOTintStrength;
```

- [ ] Update all preset definitions to include default values

In `Off`, `Low`, `Medium`, `High`, and `Ultra` presets, add:
```csharp
AOTintColor = Vector3.One,  // White = no tint effect
AOTintStrength = 0f,        // Disabled by default
```

### Step 5: Update RenderAOPassGPU to Set Tint Parameters

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`

- [ ] Add tint parameter setup in `RenderAOPassGPU()` (after line 1224)

```csharp
// Set AO tint parameters
_aoEffect.Parameters["AOTintColor"]?.SetValue(_settings.AOTintColor);
_aoEffect.Parameters["AOTintStrength"]?.SetValue(_settings.AOTintStrength);
```

### Step 6: Verify CompositeGI Handles Colored AO

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`

- [ ] Review `CompositeGI()` method (lines 1364-1429)

The existing multiplicative blend should work correctly with colored AO:
```csharp
// Apply AO if enabled (multiplicative darkening)
if (_settings.EnableAO && _aoBuffer != null && _aoEffect != null)
{
    spriteBatch.Begin(SpriteSortMode.Immediate, multiplyBlend, SamplerState.LinearClamp);
    spriteBatch.Draw(_aoBuffer, dest, Color.White);
    spriteBatch.End();
}
```

When AO outputs blue tint (e.g., `0.6, 0.7, 1.0`):
- Red channel is multiplied by 0.6 (darkened)
- Green channel is multiplied by 0.7 (darkened)
- Blue channel is multiplied by 1.0 (preserved)

Result: occluded areas shift toward blue, which is the desired effect.

### Step 7: Add Console Command for Testing

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Debug/LightingCommands.cs`

- [ ] Add `gi aotint <r> <g> <b> [strength]` command

```csharp
case "aotint":
    if (args.Length >= 4 &&
        float.TryParse(args[1], out float aoR) &&
        float.TryParse(args[2], out float aoG) &&
        float.TryParse(args[3], out float aoB))
    {
        float aoStrength = 1.0f;
        if (args.Length >= 5 && float.TryParse(args[4], out float s))
            aoStrength = s;

        var newSettings = _giSystem.Settings;
        newSettings.AOTintColor = new Vector3(aoR, aoG, aoB);
        newSettings.AOTintStrength = aoStrength;
        _giSystem.ApplySettings(newSettings);

        return $"AO tint set to RGB({aoR:F2}, {aoG:F2}, {aoB:F2}) strength={aoStrength:F2}";
    }
    return "Usage: gi aotint <r 0-1> <g 0-1> <b 0-1> [strength 0-1]";
```

### Step 8: Create Ice Biome Preset (Example)

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/GISettings.cs` or `LightingPresets.cs`

- [ ] Add an ice biome AO configuration example

```csharp
/// <summary>
/// AO settings for ice/frozen biomes.
/// Blue-tinted occlusion for cold atmosphere.
/// </summary>
public static GISettings WithIceAO(this GISettings settings)
{
    settings.AOTintColor = new Vector3(0.6f, 0.75f, 1.0f);  // Ice blue
    settings.AOTintStrength = 0.7f;  // Noticeable but not overwhelming
    return settings;
}

/// <summary>
/// AO settings for poison/gas areas.
/// Purple-tinted occlusion for toxic atmosphere.
/// </summary>
public static GISettings WithGasAO(this GISettings settings)
{
    settings.AOTintColor = new Vector3(0.8f, 0.5f, 1.0f);  // Purple
    settings.AOTintStrength = 0.5f;
    return settings;
}
```

## Testing

### Test Case 1: Blue-Tinted AO (Ice Biome)
- [ ] Set `AOTintColor = (0.6, 0.75, 1.0)`, `AOTintStrength = 1.0`
- [ ] Verify occluded areas (corners, near objects) have blue hue
- [ ] Non-occluded areas remain normally colored

### Test Case 2: Purple-Tinted AO (Gas/Poison)
- [ ] Set `AOTintColor = (0.8, 0.5, 1.0)`, `AOTintStrength = 0.8`
- [ ] Verify purple tint in occluded areas
- [ ] Check that the effect enhances atmosphere

### Test Case 3: Default Grayscale Preserved
- [ ] Set `AOTintStrength = 0.0` (any tint color)
- [ ] Verify AO produces grayscale darkening only
- [ ] Confirm no color shift

### Test Case 4: Partial Tint Strength
- [ ] Set `AOTintStrength = 0.5`
- [ ] Verify partial blend between grayscale and tinted
- [ ] Good for subtle biome hints

### Test Case 5: HQ vs Basic Consistency
- [ ] Test with `AOSamples = 8` (BasicAO technique)
- [ ] Test with `AOSamples = 16` (HighQualityAO technique)
- [ ] Verify both produce similar tinting results

## Verification Checklist

- [ ] Shader compiles without errors (`dotnet build`)
- [ ] Game runs without GPU exceptions
- [ ] Ice blue AO tint visually works
- [ ] Purple gas AO tint visually works
- [ ] Default (strength 0) produces grayscale
- [ ] No performance regression
- [ ] Multiplicative composition works correctly with colored AO

## Rollback Plan

If implementation causes issues:

1. **Shader won't compile**: Remove `AOTintColor` and `AOTintStrength` uniforms
2. **Visual artifacts**: Set `AOTintStrength = 0` in GISettings
3. **Composition issues**: Skip colored AO, use only grayscale output

**Git commands to revert**:
```bash
git checkout HEAD -- src/BeetWarriors/Content/Effects/AO.fx
git checkout HEAD -- src/BeetWarriors/Rendering/Lighting/GISettings.cs
git checkout HEAD -- src/BeetWarriors/Rendering/GISystem.cs
```

## Files Modified

| File | Changes |
|------|---------|
| `src/BeetWarriors/Content/Effects/AO.fx` | Add `AOTintColor`, `AOTintStrength`, update pixel shaders |
| `src/BeetWarriors/Rendering/Lighting/GISettings.cs` | Add tint fields to struct and presets |
| `src/BeetWarriors/Rendering/GISystem.cs` | Pass tint parameters to shader |
| `src/BeetWarriors/Debug/LightingCommands.cs` | Add test command (optional) |

## Dependencies

- No external dependencies
- Requires working AO pass
- Uses existing multiplicative blend in CompositeGI

## Technical Notes

### How Colored AO Compositing Works

The AO buffer is applied multiplicatively to the scene:
```
final_color = scene_color * ao_color
```

For grayscale AO (e.g., `0.7, 0.7, 0.7`):
- All color channels are equally darkened
- Result: darker shadows, neutral color

For blue-tinted AO (e.g., `0.6, 0.75, 1.0`):
- Red is darkened most (0.6)
- Green is darkened moderately (0.75)
- Blue is preserved (1.0)
- Result: shadows shift toward blue

This is the correct behavior for ice/cold areas where shadows should feel colder.

### Tint Strength Rationale

- `AOTintStrength = 0`: Pure grayscale, traditional AO
- `AOTintStrength = 0.3-0.5`: Subtle hint of color, good for minor biome variations
- `AOTintStrength = 0.7-0.8`: Noticeable effect, good for themed areas
- `AOTintStrength = 1.0`: Full tint, strong thematic effect

### Performance Impact

The tinting adds:
- 2 vector lerp operations per pixel
- 1 additional uniform read

This is negligible on modern GPUs (<0.1ms even at 4K).

## Next Steps After Completion

1. Add AO tint to `LightingProfile` for biome presets
2. Create ice biome lighting profile with blue AO
3. Create poison/gas area lighting profile with purple AO
4. Consider per-ability AO tint overrides for fruit powers
5. Add smooth transitions when AO tint changes (biome boundaries)
