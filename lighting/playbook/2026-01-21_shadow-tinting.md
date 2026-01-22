# Shadow Tinting Playbook

## Overview

Implement per-light shadow tinting, allowing colored shadows instead of pure darkening. This enables Fire (orange-tinted), Ice (blue-tinted), and Conqueror's Haki effects where shadows carry the light's color influence.

**Priority**: 1 (Critical Foundation)
**Estimated Effort**: 4-6 hours
**Unlocks**: 10+ fruit effects including Fire, Ice, and Conqueror's Haki

## Prerequisites

- [x] GISystem core class with render targets and settings
- [x] LightAccum.fx shader compiles and loads
- [x] GPU path for light accumulation verified working
- [x] Light struct exists in `Light.cs`
- [x] Shadow sampling works in `SampleShadow()` function

## Implementation Steps

### Step 1: Add ShadowTintColor Field to Light Struct

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/Light.cs`

- [ ] Add `ShadowTintColor` field after `FlickerSpeed` (line ~60)

```csharp
/// <summary>
/// Shadow tint color (RGB). Shadows are tinted toward this color.
/// Default: Black (0,0,0) = normal dark shadows.
/// Example: Orange for fire, Blue for ice.
/// </summary>
public Color ShadowTintColor;
```

- [ ] Update `CreatePointLight()` to initialize with black tint (default behavior)

```csharp
ShadowTintColor = Color.Black,
```

- [ ] Update `CreateShadowLight()` similarly
- [ ] Update `CreateTorchLight()` to use orange shadow tint for fire effect

```csharp
ShadowTintColor = new Color(80, 40, 0),  // Warm orange shadow tint
```

### Step 2: Add Shadow Tint Uniform Arrays to LightAccum.fx

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/LightAccum.fx`

- [ ] Add shadow tint array after `LightParams` declaration (line ~26)

```hlsl
float3 ShadowTints[MAX_LIGHTS];         // rgb = shadow tint color per light
```

### Step 3: Modify SampleShadow to Return Tint Color

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/LightAccum.fx`

The current `SampleShadow()` returns a float (0-1 shadow factor). We need to extend it to also provide tint information.

- [ ] Create a new struct for shadow result (add after constants, ~line 20)

```hlsl
// Shadow sampling result with tint
struct ShadowResult
{
    float factor;       // 0 = fully shadowed, 1 = fully lit
    float3 tint;        // Shadow tint color (blended when in shadow)
};
```

- [ ] Create new function `SampleShadowWithTint()` (add after current `SampleShadow()`, ~line 86)

```hlsl
// Sample shadow map with tint color for a specific light
ShadowResult SampleShadowWithTint(float2 lightToPixel, int lightIndex, float3 shadowTint)
{
    ShadowResult result;

    // Calculate angle from light to pixel
    float angle = atan2(lightToPixel.y, lightToPixel.x);

    // Normalize angle to 0-1 range
    float normalizedAngle = (angle + PI) / TAU;

    // Calculate UV in shadow atlas
    float atlasWidth = ShadowMapResolution * MAX_LIGHTS;
    float u = (lightIndex * ShadowMapResolution + normalizedAngle * (ShadowMapResolution - 1)) / atlasWidth;

    // Sample shadow map
    float shadowDist = tex2D(ShadowSampler, float2(u, 0.5)).r;

    // Get actual distance to pixel
    float pixelDist = length(lightToPixel);

    // Apply bias and soft shadow
    float shadowCompare = shadowDist * LightParams[lightIndex].x; // Multiply by light radius
    float diff = shadowCompare - pixelDist + ShadowBias;

    // Calculate shadow factor (0 = shadowed, 1 = lit)
    result.factor = smoothstep(0.0, SoftShadowSize, diff);

    // Calculate tint: blend from shadow tint (in shadow) to white (fully lit)
    // When factor = 0 (shadowed), use shadowTint
    // When factor = 1 (lit), use white (no tint)
    result.tint = lerp(shadowTint, float3(1.0, 1.0, 1.0), result.factor);

    return result;
}
```

### Step 4: Update CalculateLight to Use Shadow Tinting

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/LightAccum.fx`

- [ ] Modify `CalculateLight()` function to accept and use shadow tint (replace lines 88-117)

```hlsl
// Calculate light contribution with shadow tinting
float3 CalculateLight(float2 pixelPos, int lightIndex)
{
    float2 lightPos = LightPositions[lightIndex].xy;
    float3 lightColor = LightColors[lightIndex].rgb;
    float intensity = LightColors[lightIndex].a;
    float radius = LightParams[lightIndex].x;
    float falloff = LightParams[lightIndex].y;
    int shadowIndex = (int)LightParams[lightIndex].z;

    // Get shadow tint for this light (default to black = normal shadows)
    float3 shadowTint = ShadowTints[lightIndex];

    // Distance from light to pixel
    float2 lightToPixel = pixelPos - lightPos;
    float dist = length(lightToPixel);

    // Check if pixel is within light radius
    if (dist > radius)
        return float3(0.0, 0.0, 0.0);

    // Calculate attenuation (falloff)
    float normalizedDist = dist / radius;
    float attenuation = pow(1.0 - normalizedDist, falloff);

    // Apply shadow with tinting if this light casts shadows
    float3 shadowContribution = float3(1.0, 1.0, 1.0);
    if (shadowIndex >= 0)
    {
        ShadowResult shadow = SampleShadowWithTint(lightToPixel, shadowIndex, shadowTint);
        // Apply shadow factor and blend in tint
        // Tinted shadows add color contribution even in shadow
        shadowContribution = shadow.tint * shadow.factor + shadowTint * (1.0 - shadow.factor);
    }

    return lightColor * intensity * attenuation * shadowContribution;
}
```

### Step 5: Update GISystem to Pass Shadow Tints to Shader

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`

- [ ] Add shadow tint array preparation in `RenderLightAccumulationGPU()` (after line 770)

```csharp
Vector3[] shadowTints = new Vector3[MAX_LIGHTS];

for (int i = 0; i < lightCount; i++)
{
    var light = _activeLights[i];

    // ... existing position/color/params code ...

    // Shadow tint (normalize Color to Vector3 0-1 range)
    shadowTints[i] = new Vector3(
        light.ShadowTintColor.R / 255f,
        light.ShadowTintColor.G / 255f,
        light.ShadowTintColor.B / 255f);
}
```

- [ ] Set shader parameter after existing parameters (around line 805)

```csharp
_lightAccumEffect.Parameters["ShadowTints"]?.SetValue(shadowTints);
```

### Step 6: Update CPU Fallback Path (Optional but Recommended)

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`

- [ ] Modify `DrawLight()` method to incorporate shadow tinting for visual consistency in CPU path

The CPU path in `DrawLight()` currently just multiplies by flicker. For tinted shadows, we can apply a subtle tint to the outer edges:

```csharp
// In DrawLight(), after calculating layerColor:
// Apply shadow tint influence at outer edges (approximate effect)
if (light.ShadowTintColor != Color.Black)
{
    float tintInfluence = t * 0.3f; // More tint at edges
    layerColor = Color.Lerp(layerColor,
        new Color(light.ShadowTintColor.R, light.ShadowTintColor.G, light.ShadowTintColor.B, 255),
        tintInfluence);
}
```

### Step 7: Add Console Command for Testing

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Debug/LightingCommands.cs`

- [ ] Add `gi shadowtint <r> <g> <b>` command for testing

```csharp
case "shadowtint":
    if (args.Length >= 4 &&
        int.TryParse(args[1], out int stR) &&
        int.TryParse(args[2], out int stG) &&
        int.TryParse(args[3], out int stB))
    {
        // Apply shadow tint to test light
        // Implementation depends on how test lights are managed
        return $"Shadow tint set to RGB({stR}, {stG}, {stB})";
    }
    return "Usage: gi shadowtint <r> <g> <b>";
```

## Testing

### Test Case 1: Orange-Tinted Shadows (Fire)
- [ ] Create a fire light with orange shadow tint
- [ ] Verify shadows have orange hue instead of pure black
- [ ] Confirm lit areas remain normally colored

### Test Case 2: Blue-Tinted Shadows (Ice)
- [ ] Create an ice light with blue shadow tint
- [ ] Verify shadows have blue hue
- [ ] Check that the effect is subtle, not overwhelming

### Test Case 3: Default Behavior Preserved
- [ ] Create a light with default ShadowTintColor (black)
- [ ] Verify shadows are pure black/gray as before
- [ ] Confirm no regression in existing lighting

### Test Case 4: Multiple Lights with Different Tints
- [ ] Create two lights: one orange tint, one blue tint
- [ ] Verify each light's shadows have correct independent tinting
- [ ] Check overlapping shadow regions blend correctly

## Verification Checklist

- [ ] Shader compiles without errors (`dotnet build`)
- [ ] Game runs without GPU exceptions
- [ ] Fire light creates orange-tinted shadows
- [ ] Ice light creates blue-tinted shadows
- [ ] Default (black tint) produces normal dark shadows
- [ ] CPU fallback path doesn't crash (even if effect is minimal)
- [ ] No performance regression (< 0.5ms additional cost)

## Rollback Plan

If implementation causes issues:

1. **Shader won't compile**: Revert `LightAccum.fx` changes, keep `SampleShadow()` as float return
2. **Visual artifacts**: Set all `ShadowTints` to `Vector3.Zero` in GISystem
3. **Performance issues**: Skip `ShadowTints` parameter entirely, shader will use uninitialized (zero) values

**Git commands to revert**:
```bash
git checkout HEAD -- src/BeetWarriors/Content/Effects/LightAccum.fx
git checkout HEAD -- src/BeetWarriors/Rendering/Lighting/Light.cs
git checkout HEAD -- src/BeetWarriors/Rendering/GISystem.cs
```

## Files Modified

| File | Changes |
|------|---------|
| `src/BeetWarriors/Rendering/Lighting/Light.cs` | Add `ShadowTintColor` field |
| `src/BeetWarriors/Content/Effects/LightAccum.fx` | Add `ShadowTints[]`, `ShadowResult` struct, `SampleShadowWithTint()`, update `CalculateLight()` |
| `src/BeetWarriors/Rendering/GISystem.cs` | Pass shadow tints to shader |
| `src/BeetWarriors/Debug/LightingCommands.cs` | Add test command (optional) |

## Dependencies

- No external dependencies
- No new NuGet packages required
- Compatible with existing GI pipeline

## Next Steps After Completion

1. Update `LightingProfile` to include shadow tint presets per biome
2. Add shadow tint to Fire fruit ability configuration
3. Add shadow tint to Ice fruit ability configuration
4. Document shadow tinting in lighting spec
