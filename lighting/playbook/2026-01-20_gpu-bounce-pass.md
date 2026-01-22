# Playbook: GPU Bounce Pass Integration

**Date**: 2026-01-20
**Priority**: High
**Estimated Time**: 1-2 hours

## Objective

Enable GPU-accelerated bounce lighting (light propagation) in the GISystem. The bounce pass creates indirect lighting with color bleeding effects by iteratively spreading light from lit surfaces.

## Prerequisites

- [x] Bounce.fx shader compiled and loading (verified)
- [x] `_bounceEffect` field exists in GISystem
- [x] Bounce buffers created (half-resolution ping-pong pair)
- [x] `RenderBouncePassWithShader()` method exists (needs enabling)

## Files to Modify

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`
   - Enable GPU path in `RenderBouncePassGPU()`
   - Update `CompositeGI()` to use bounce buffer

2. `/home/a/Work/beet-warriors/engine/examples/GITest/GITestGame.cs`
   - Add bounce visualization toggle
   - Test bounce effect visibility

## Step-by-Step Implementation

### Step 1: Verify Shader Loading

In `LoadShaders()`, confirm bounce shader loads successfully:

```csharp
// Already implemented - verify log shows:
// "[GISystem] Bounce shader loaded"
```

### Step 2: Enable GPU Bounce Path

The `RenderBouncePassWithShader()` method already exists but may not be called properly. Update `RenderBouncePassGPU()` to ensure it's invoked:

**Current code** (line ~988-1004):
```csharp
public void RenderBouncePassGPU(SpriteBatch spriteBatch)
{
    if (!_settings.EnableBounce || _bounceBuffer == null || _bounceBufferTemp == null || _lightBuffer == null)
        return;

    int iterations = _settings.BounceIterations;
    if (iterations <= 0)
        return;

    // Only run bounce pass if GPU shader is available
    if (_bounceEffect != null)
    {
        RenderBouncePassWithShader(spriteBatch);
    }
    // CPU fallback is too slow - skip entirely
}
```

**Verify** this method is being called from the render pipeline. If not, add call in appropriate location.

### Step 3: Verify Shader Parameters

In `RenderBouncePassWithShader()` (line ~1009-1071), verify all parameters are set:

```csharp
// Required parameters:
_bounceEffect.Parameters["SourceTexture"]?.SetValue(...);  // Light buffer or previous bounce
_bounceEffect.Parameters["TexelSize"]?.SetValue(texelSize);  // 1/width, 1/height
_bounceEffect.Parameters["Attenuation"]?.SetValue(attenuation);  // 0.6^iteration
_bounceEffect.Parameters["SpreadPixels"]?.SetValue(spreadPixels);  // 1-4 per iteration
```

### Step 4: Enable Bounce in CompositeGI

Update `CompositeGI()` to include bounce buffer contribution. Find the commented-out section (line ~1164-1171) and enable it:

**Current (commented)**:
```csharp
// // Apply bounce lighting if enabled (additive for color bleeding effect)
// if (_settings.EnableBounce && _bounceBuffer != null)
// {
//     const float BounceStrength = 0.3f;
//     spriteBatch.Begin(SpriteSortMode.Immediate, BlendState.Additive, SamplerState.LinearClamp);
//     spriteBatch.Draw(_bounceBuffer, dest, new Color(BounceStrength, BounceStrength, BounceStrength, 1f));
//     spriteBatch.End();
// }
```

**Enable**:
```csharp
// Apply bounce lighting if enabled (additive for color bleeding effect)
if (_settings.EnableBounce && _bounceBuffer != null && _bounceEffect != null)
{
    const float BounceStrength = 0.3f;
    spriteBatch.Begin(SpriteSortMode.Immediate, BlendState.Additive, SamplerState.LinearClamp);
    spriteBatch.Draw(_bounceBuffer, dest, new Color(BounceStrength, BounceStrength, BounceStrength, 1f));
    spriteBatch.End();
}
```

### Step 5: Add Bounce Buffer Property for Debug

Add a public property if not present:

```csharp
/// <summary>
/// Gets the bounce buffer (for debugging).
/// </summary>
public RenderTarget2D? BounceBuffer => _bounceBuffer;
```

### Step 6: Test in GITest Scene

1. Build the project:
   ```bash
   cd /home/a/Work/beet-warriors/engine
   dotnet build
   ```

2. Run GI test:
   ```bash
   ./examples/GITest/run.sh
   ```

3. Verify:
   - Console shows "[GISystem] Bounce shader loaded"
   - Color bleeding is visible around bright lights
   - Performance is acceptable (< 1ms for bounce pass)

## Success Criteria

1. [x] `_bounceEffect` loads without errors
2. [ ] `RenderBouncePassGPU()` executes the shader path
3. [ ] Bounce buffer contains propagated light data
4. [ ] `CompositeGI()` blends bounce buffer additively
5. [ ] Color bleeding effect visible in GITest scene
6. [ ] No performance regression (< 1ms bounce pass)

## Rollback

If issues occur:
1. Re-comment the bounce section in `CompositeGI()`
2. Add `return;` at top of `RenderBouncePassWithShader()`
3. Bounce will be disabled, falling back to direct lighting only

## Notes

- Bounce operates at half-resolution (192x108 for 384x216 native)
- Uses ping-pong rendering between `_bounceBuffer` and `_bounceBufferTemp`
- Attenuation is 0.6 (60% falloff) per iteration
- Default iterations: 4 (configurable via GISettings.BounceIterations)
- Techniques available: Downsample, Propagate, PropagateHQ, PropagateGaussian
