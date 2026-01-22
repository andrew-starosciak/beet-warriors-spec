# GPU Flickering Playbook

## Overview

Move light flickering from CPU-only to GPU shader implementation. Currently flickering only works in the CPU fallback path (`DrawLight()`), but the GPU path (`RenderLightAccumulationGPU()`) renders lights without flicker. This creates inconsistency for Fire fruit effects across quality settings.

**Priority**: 2 (Fire Consistency)
**Estimated Effort**: 2-3 hours
**Unlocks**: Consistent Fire fruit effects at all quality levels

## Prerequisites

- [x] GISystem core class with render targets
- [x] LightAccum.fx shader working with GPU light accumulation
- [x] Light struct has `FlickerAmount` and `FlickerSpeed` fields
- [x] CPU path flickering works as reference implementation
- [x] Time tracking exists in GISystem (`_time` field)

## Implementation Steps

### Step 1: Add Time Uniform to LightAccum.fx

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/LightAccum.fx`

- [ ] Add Time uniform after screen parameters (line ~38)

```hlsl
// Animation time for flickering and effects
float Time;
```

### Step 2: Add FlickerParams Array to LightAccum.fx

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/LightAccum.fx`

- [ ] Add flicker params array after LightParams declaration (line ~26)

```hlsl
float4 LightFlickerParams[MAX_LIGHTS];  // x = amount (0-1), y = speed (Hz), z = seed (0-1), w = unused
```

### Step 3: Create FlickerLight Function

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/LightAccum.fx`

- [ ] Add FlickerLight function after SampleShadow (around line 86)

```hlsl
// Calculate flicker multiplier for a light based on time and params
// Returns intensity multiplier (0.5 to 1.0 range when flickering)
float FlickerLight(int lightIndex)
{
    float amount = LightFlickerParams[lightIndex].x;
    float speed = LightFlickerParams[lightIndex].y;
    float seed = LightFlickerParams[lightIndex].z;

    // No flicker if amount is 0
    if (amount <= 0.0)
        return 1.0;

    // Create unique phase offset per light using seed
    float phase = seed * TAU;

    // Primary oscillation - slow base flicker
    float flicker1 = sin(Time * speed + phase);

    // Secondary oscillation - faster, smaller variation for organic feel
    float flicker2 = sin(Time * speed * 2.3 + phase * 1.7) * 0.3;

    // Tertiary noise-like variation
    float flicker3 = sin(Time * speed * 5.1 + phase * 0.5) * 0.15;

    // Combine oscillations
    float combinedFlicker = flicker1 + flicker2 + flicker3;

    // Normalize to 0-1 range
    float normalizedFlicker = (combinedFlicker + 1.45) / 2.9;  // Adjusted for combined range

    // Apply amount: 0 = no effect, 1 = full flicker range
    // Result ranges from (1 - amount*0.5) to 1.0
    float result = 1.0 - amount * 0.5 * (1.0 - normalizedFlicker);

    return result;
}
```

### Step 4: Integrate Flickering into CalculateLight

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Effects/LightAccum.fx`

- [ ] Modify CalculateLight to apply flicker (in the function, before the return statement)

Find the line:
```hlsl
return lightColor * intensity * attenuation * shadow;
```

Replace with:
```hlsl
// Apply flickering
float flicker = FlickerLight(lightIndex);

return lightColor * intensity * attenuation * shadow * flicker;
```

**Note**: If shadow tinting is already implemented, the line will be:
```hlsl
return lightColor * intensity * attenuation * shadowContribution * flicker;
```

### Step 5: Add FlickerSeed Field to Light Struct

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/Light.cs`

- [ ] Add FlickerSeed field after FlickerSpeed (line ~60)

```csharp
/// <summary>
/// Random seed for flicker phase offset (0.0 - 1.0).
/// Different seeds create unsynchronized flicker between lights.
/// </summary>
public float FlickerSeed;
```

- [ ] Update factory methods to generate random seeds

In `CreateTorchLight()`:
```csharp
FlickerSeed = (float)Random.Shared.NextDouble(),
```

In `CreatePointLight()` and `CreateShadowLight()`:
```csharp
FlickerSeed = 0f,  // No flicker by default
```

### Step 6: Update GISystem to Pass Flicker Parameters

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`

- [ ] Add flicker params array in `RenderLightAccumulationGPU()` (after line 770, with other arrays)

```csharp
Vector4[] flickerParams = new Vector4[MAX_LIGHTS];

for (int i = 0; i < lightCount; i++)
{
    var light = _activeLights[i];

    // ... existing code ...

    // Flicker parameters: x=amount, y=speed, z=seed, w=unused
    flickerParams[i] = new Vector4(
        light.FlickerAmount,
        light.FlickerSpeed,
        light.FlickerSeed,
        0f);
}
```

- [ ] Set shader parameters (after existing parameters, around line 815)

```csharp
_lightAccumEffect.Parameters["Time"]?.SetValue(_time);
_lightAccumEffect.Parameters["LightFlickerParams"]?.SetValue(flickerParams);
```

### Step 7: Ensure Time is Updated Each Frame

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`

- [ ] Verify `Update()` method is called each frame (already exists at line 407)

The existing implementation accumulates time:
```csharp
public void Update(float deltaTime)
{
    _time += deltaTime;
}
```

- [ ] Ensure `_time` doesn't overflow over long play sessions

Add wrap-around to prevent float precision issues:
```csharp
public void Update(float deltaTime)
{
    _time += deltaTime;
    // Wrap at ~27 hours to prevent float precision loss
    if (_time > 100000f)
        _time -= 100000f;
}
```

### Step 8: Add Console Command for Testing Flicker

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Debug/LightingCommands.cs`

- [ ] Add `gi flicker <amount> <speed>` command

```csharp
case "flicker":
    if (args.Length >= 3 &&
        float.TryParse(args[1], out float flickerAmt) &&
        float.TryParse(args[2], out float flickerSpd))
    {
        // Apply to test/debug light
        return $"Flicker set: amount={flickerAmt:F2}, speed={flickerSpd:F1}Hz";
    }
    return "Usage: gi flicker <amount 0-1> <speed Hz>";
```

## Testing

### Test Case 1: Single Flickering Light
- [ ] Create a torch light with `FlickerAmount = 0.3`, `FlickerSpeed = 8.0`
- [ ] Verify light intensity oscillates visibly
- [ ] Confirm flicker looks organic (not mechanical sine wave)

### Test Case 2: Multiple Independent Flickers
- [ ] Create 3 torch lights with same amount/speed but different seeds
- [ ] Verify each light flickers independently (not synchronized)
- [ ] Confirm no visible pattern between lights

### Test Case 3: Flicker Amount = 0 (Default)
- [ ] Create a point light with `FlickerAmount = 0`
- [ ] Verify no flickering occurs (steady light)
- [ ] Confirm default behavior unchanged

### Test Case 4: GPU vs CPU Consistency
- [ ] Create a flickering light
- [ ] Toggle between GPU and CPU paths (if possible via debug)
- [ ] Verify flicker behavior is similar in both paths

### Test Case 5: Performance Under Load
- [ ] Create 16 flickering lights (max)
- [ ] Verify no frame rate impact from flicker calculations
- [ ] Monitor GPU timing

## Verification Checklist

- [ ] Shader compiles without errors (`dotnet build`)
- [ ] Game runs without GPU exceptions
- [ ] Torch lights flicker visibly in GPU path
- [ ] Multiple torches flicker independently
- [ ] Non-flickering lights remain steady
- [ ] No performance regression (flicker is nearly free on GPU)
- [ ] Time parameter doesn't cause issues over long sessions

## Rollback Plan

If implementation causes issues:

1. **Shader won't compile**: Remove `LightFlickerParams` array and `FlickerLight()` function
2. **Visual glitches**: Set all `LightFlickerParams` to zero in GISystem
3. **Time sync issues**: Set `Time` uniform to 0, disabling animation

**Git commands to revert**:
```bash
git checkout HEAD -- src/BeetWarriors/Content/Effects/LightAccum.fx
git checkout HEAD -- src/BeetWarriors/Rendering/Lighting/Light.cs
git checkout HEAD -- src/BeetWarriors/Rendering/GISystem.cs
```

## Files Modified

| File | Changes |
|------|---------|
| `src/BeetWarriors/Content/Effects/LightAccum.fx` | Add `Time`, `LightFlickerParams[]`, `FlickerLight()`, update `CalculateLight()` |
| `src/BeetWarriors/Rendering/Lighting/Light.cs` | Add `FlickerSeed` field |
| `src/BeetWarriors/Rendering/GISystem.cs` | Pass flicker params and time to shader |
| `src/BeetWarriors/Debug/LightingCommands.cs` | Add test command (optional) |

## Dependencies

- No external dependencies
- Requires working GPU light accumulation path
- Time must be passed each frame

## Technical Notes

### Why Multi-Frequency Oscillation?

A simple sine wave looks mechanical. By combining three frequencies:
- **Primary** (1x speed): Base flicker rhythm
- **Secondary** (2.3x speed, 30% amplitude): Adds variation
- **Tertiary** (5.1x speed, 15% amplitude): Adds noise-like detail

The irrational frequency ratios (2.3, 5.1) prevent the pattern from repeating predictably.

### Why Per-Light Seed?

Without unique seeds, all lights with the same speed would flicker in sync, which looks artificial. The seed offsets each light's phase, creating natural-looking independent movement.

### Performance Impact

The `FlickerLight()` function uses:
- 3 sine calculations per light
- Simple arithmetic operations
- No texture samples or branching

On modern GPUs, this adds negligible cost even with 16 lights.

## Next Steps After Completion

1. Add flicker presets for different fire intensities
2. Create `Light.CreateFireLight()` factory with fire-appropriate flicker
3. Add flicker to Fire fruit ability projectiles
4. Consider flicker for other effects (electrical sparks, magical glows)
