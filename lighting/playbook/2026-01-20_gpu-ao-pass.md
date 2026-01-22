# Playbook: GPU AO Pass Integration

**Date**: 2026-01-20
**Priority**: Medium
**Estimated Time**: 1-2 hours

## Objective

Enable GPU-accelerated ambient occlusion in the GISystem. The AO pass creates subtle darkening in corners and near occluders, adding depth perception to the scene.

## Prerequisites

- [x] AO.fx shader compiled and loading (verified)
- [x] `_aoEffect` field exists in GISystem
- [x] AO buffer created (full resolution)
- [ ] `RenderAOPass()` method exists (needs GPU implementation)

## Files to Modify

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`
   - Implement `RenderAOPassGPU()` method
   - Update `RenderAOPass()` to call GPU path
   - Update `CompositeGI()` to use AO buffer

2. `/home/a/Work/beet-warriors/engine/examples/GITest/GITestGame.cs`
   - Add AO visualization toggle
   - Add occluder objects for testing

## Step-by-Step Implementation

### Step 1: Verify Shader Loading

In `LoadShaders()`, confirm AO shader loads:
```
[GISystem] AO shader loaded
```

### Step 2: Create RenderAOPassGPU Method

Add a new method after `RenderAOPass()` (around line 1097):

```csharp
/// <summary>
/// Renders ambient occlusion using GPU shader.
/// Samples surrounding pixels for occlusion and outputs darkening factor.
/// </summary>
private void RenderAOPassGPU(SpriteBatch spriteBatch)
{
    if (_aoEffect == null || _aoBuffer == null || _occluderMask == null || _pixelTexture == null)
        return;

    // Choose technique based on quality
    string technique = _settings.AOSamples >= 16 ? "HighQualityAO" : "BasicAO";
    _aoEffect.CurrentTechnique = _aoEffect.Techniques[technique];

    // Set shader parameters
    var texelSize = new Vector2(1f / _aoBuffer.Width, 1f / _aoBuffer.Height);
    _aoEffect.Parameters["TexelSize"]?.SetValue(texelSize);
    _aoEffect.Parameters["MaxDarkening"]?.SetValue(_settings.MaxAODarkening);
    _aoEffect.Parameters["SampleCount"]?.SetValue(_settings.AOSamples);
    _aoEffect.Parameters["SampleRadius"]?.SetValue(_settings.AOSampleRadius);

    // Render to AO buffer
    _graphicsDevice.SetRenderTarget(_aoBuffer);
    _graphicsDevice.Clear(Color.White);  // White = no occlusion

    // The AO shader samples from OccluderMask (register s0)
    // SpriteBatch sets the texture to s0 automatically
    spriteBatch.Begin(
        SpriteSortMode.Immediate,
        BlendState.Opaque,
        SamplerState.PointClamp,
        null, null,
        _aoEffect);

    // Draw the occluder mask - shader reads it and outputs AO
    spriteBatch.Draw(_occluderMask, Vector2.Zero, Color.White);

    spriteBatch.End();
    _graphicsDevice.SetRenderTarget(null);
}
```

### Step 3: Update RenderAOPass to Use GPU

Modify the existing `RenderAOPass()` method (line ~1086-1097):

**Current**:
```csharp
public void RenderAOPass()
{
    if (!_settings.EnableAO || _aoBuffer == null)
        return;

    // AO would be implemented with a screen-space sampling shader
    // For now, this is a placeholder

    _graphicsDevice.SetRenderTarget(_aoBuffer);
    _graphicsDevice.Clear(Color.White); // No occlusion = white
    _graphicsDevice.SetRenderTarget(null);
}
```

**Updated**:
```csharp
public void RenderAOPass(SpriteBatch spriteBatch)
{
    if (!_settings.EnableAO || _aoBuffer == null)
        return;

    // Use GPU shader if available
    if (_aoEffect != null && _occluderMask != null)
    {
        RenderAOPassGPU(spriteBatch);
        return;
    }

    // Fallback: no AO (white = no darkening)
    _graphicsDevice.SetRenderTarget(_aoBuffer);
    _graphicsDevice.Clear(Color.White);
    _graphicsDevice.SetRenderTarget(null);
}
```

### Step 4: Add AO Settings if Missing

Check if `GISettings` has the required AO parameters. If not, add:

```csharp
public struct GISettings
{
    // ... existing fields ...

    /// <summary>AO maximum darkening factor (0.0-1.0, default 0.4).</summary>
    public float MaxAODarkening;

    /// <summary>AO sample radius in pixels (default 16).</summary>
    public float AOSampleRadius;

    // Ensure quality presets set these values
}
```

### Step 5: Enable AO in CompositeGI

Find and enable the AO section in `CompositeGI()` (around line ~1173-1179):

**Current (commented)**:
```csharp
// // Apply AO if enabled (multiplicative darkening)
// if (_settings.EnableAO && _aoBuffer != null)
// {
//     spriteBatch.Begin(SpriteSortMode.Immediate, multiplyBlend, SamplerState.LinearClamp);
//     spriteBatch.Draw(_aoBuffer, dest, Color.White);
//     spriteBatch.End();
// }
```

**Enable**:
```csharp
// Apply AO if enabled (multiplicative darkening)
if (_settings.EnableAO && _aoBuffer != null && _aoEffect != null)
{
    spriteBatch.Begin(SpriteSortMode.Immediate, multiplyBlend, SamplerState.LinearClamp);
    spriteBatch.Draw(_aoBuffer, dest, Color.White);
    spriteBatch.End();
}
```

### Step 6: Update Render Pipeline Calls

Ensure the AO pass is called with SpriteBatch. In RenderSystem or wherever GI is rendered:

```csharp
// After occluder pass
giSystem.RenderOccluderPass(spriteBatch, worldTransform);

// AO pass needs SpriteBatch now
giSystem.RenderAOPass(spriteBatch);
```

### Step 7: Test in GITest Scene

1. Add test occluders to GITestGame.cs:
   ```csharp
   // Register some shadow casters that will affect AO
   _giSystem.RegisterShadowCaster(new ShadowCaster
   {
       Position = new Vector2(200, 150),
       Radius = 30,
       Opacity = 1f
   });
   ```

2. Build and run:
   ```bash
   dotnet build
   ./examples/GITest/run.sh
   ```

3. Verify:
   - Console shows "[GISystem] AO shader loaded"
   - Areas near occluders appear slightly darker
   - Corners show subtle darkening
   - Performance is acceptable (< 0.5ms for AO pass)

## Success Criteria

1. [x] `_aoEffect` loads without errors
2. [ ] `RenderAOPassGPU()` method implemented
3. [ ] AO buffer contains occlusion data (not solid white)
4. [ ] `CompositeGI()` applies AO as multiplicative darkening
5. [ ] Visible darkening near occluders in GITest scene
6. [ ] No performance regression (< 0.5ms AO pass)

## Rollback

If issues occur:
1. Re-comment the AO section in `CompositeGI()`
2. Revert `RenderAOPass()` to just clear to white
3. AO will be disabled, no darkening applied

## Notes

- AO operates at full resolution
- BasicAO technique uses 8 samples in circular pattern
- HighQualityAO technique uses 16 samples (two rings)
- MaxDarkening of 0.4 means corners can be at most 40% darker
- The shader expects occluder mask in register s0 (alpha channel = solid)
- AO is multiplicative: result = scene * aoFactor (white = no change)
