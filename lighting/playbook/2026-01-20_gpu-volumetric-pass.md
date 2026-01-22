# Playbook: GPU Volumetric Pass Integration

**Date**: 2026-01-20
**Priority**: Medium
**Estimated Time**: 2-3 hours

## Objective

Enable GPU-accelerated volumetric lighting in the GISystem. The volumetric pass creates fog effects and light shafts (god rays) that add atmospheric depth to the scene.

## Prerequisites

- [x] Volumetric.fx shader compiled and loading (verified)
- [x] `_volumetricEffect` field exists in GISystem
- [x] Volumetric buffer created (half-resolution)
- [x] FogVolume registration system exists
- [ ] `RenderVolumetricPass()` needs GPU implementation

## Files to Modify

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`
   - Implement `RenderVolumetricPassGPU()` method
   - Update `RenderVolumetricPass()` to call GPU path
   - Update `CompositeGI()` to use volumetric buffer

2. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/FogVolume.cs`
   - Verify FogVolume struct has required properties

3. `/home/a/Work/beet-warriors/engine/examples/GITest/GITestGame.cs`
   - Add fog volume testing
   - Add light shaft visualization

## Step-by-Step Implementation

### Step 1: Verify Shader Loading

Confirm volumetric shader loads:
```
[GISystem] Volumetric shader loaded
```

### Step 2: Add Time Tracking

The volumetric shader needs a time parameter for animated noise. Add to GISystem:

```csharp
// In class fields
private float _time;

// In BeginFrame() or Update()
public void Update(float deltaTime)
{
    _time += deltaTime;
}
```

### Step 3: Create RenderVolumetricPassGPU Method

Add after `RenderVolumetricPass()` (around line 1113):

```csharp
/// <summary>
/// Renders volumetric effects (fog and light shafts) using GPU shader.
/// </summary>
private void RenderVolumetricPassGPU(SpriteBatch spriteBatch)
{
    if (_volumetricEffect == null || _volumetricBuffer == null || _lightBuffer == null || _pixelTexture == null)
        return;

    // Choose technique based on settings
    string technique = "Fog";  // Options: Fog, LightShafts, VolumetricCombined
    if (_settings.EnableLightShafts && _settings.GlobalFogDensity > 0)
        technique = "VolumetricCombined";
    else if (_settings.EnableLightShafts)
        technique = "LightShafts";

    _volumetricEffect.CurrentTechnique = _volumetricEffect.Techniques[technique];

    // Set shader parameters
    var texelSize = new Vector2(1f / _volumetricBuffer.Width, 1f / _volumetricBuffer.Height);
    _volumetricEffect.Parameters["TexelSize"]?.SetValue(texelSize);
    _volumetricEffect.Parameters["GlobalFogDensity"]?.SetValue(_settings.GlobalFogDensity);
    _volumetricEffect.Parameters["FogColor"]?.SetValue(_settings.FogColor.ToVector3());
    _volumetricEffect.Parameters["Time"]?.SetValue(_time);
    _volumetricEffect.Parameters["RaySteps"]?.SetValue(_settings.VolumetricRaySteps);

    // Light shaft parameters
    if (_activeLights.Count > 0)
    {
        // Use the brightest/primary light for light shafts
        var primaryLight = _activeLights[0];
        var screenPos = new Vector2(
            primaryLight.Position.X / _screenWidth,
            primaryLight.Position.Y / _screenHeight);
        _volumetricEffect.Parameters["LightPosition"]?.SetValue(screenPos);
    }
    _volumetricEffect.Parameters["LightShaftDensity"]?.SetValue(_settings.LightShaftDensity);
    _volumetricEffect.Parameters["LightShaftDecay"]?.SetValue(_settings.LightShaftDecay);

    // Set fog volumes (up to 4)
    _volumetricEffect.Parameters["FogVolumeCount"]?.SetValue(Math.Min(_fogVolumes.Count, 4));
    if (_fogVolumes.Count > 0)
        _volumetricEffect.Parameters["FogVolume0"]?.SetValue(FogVolumeToVector4(_fogVolumes[0]));
    if (_fogVolumes.Count > 1)
        _volumetricEffect.Parameters["FogVolume1"]?.SetValue(FogVolumeToVector4(_fogVolumes[1]));
    if (_fogVolumes.Count > 2)
        _volumetricEffect.Parameters["FogVolume2"]?.SetValue(FogVolumeToVector4(_fogVolumes[2]));
    if (_fogVolumes.Count > 3)
        _volumetricEffect.Parameters["FogVolume3"]?.SetValue(FogVolumeToVector4(_fogVolumes[3]));

    // Render to volumetric buffer
    _graphicsDevice.SetRenderTarget(_volumetricBuffer);
    _graphicsDevice.Clear(Color.Transparent);

    // Set light buffer as texture input
    _volumetricEffect.Parameters["LightBuffer"]?.SetValue(_lightBuffer);
    if (_occluderMask != null)
        _volumetricEffect.Parameters["OccluderMask"]?.SetValue(_occluderMask);

    spriteBatch.Begin(
        SpriteSortMode.Immediate,
        BlendState.Opaque,
        SamplerState.LinearClamp,
        null, null,
        _volumetricEffect);

    // Draw fullscreen quad
    spriteBatch.Draw(
        _pixelTexture,
        new Rectangle(0, 0, _volumetricBuffer.Width, _volumetricBuffer.Height),
        Color.White);

    spriteBatch.End();
    _graphicsDevice.SetRenderTarget(null);
}

/// <summary>
/// Converts FogVolume to Vector4 for shader (xy=pos, z=radius, w=density).
/// </summary>
private Vector4 FogVolumeToVector4(FogVolume volume)
{
    // Convert bounds center to normalized screen coords
    float x = (volume.Bounds.X + volume.Bounds.Width / 2f) / _screenWidth;
    float y = (volume.Bounds.Y + volume.Bounds.Height / 2f) / _screenHeight;
    float radius = Math.Max(volume.Bounds.Width, volume.Bounds.Height) / 2f / _screenWidth;
    return new Vector4(x, y, radius, volume.Density);
}
```

### Step 4: Add Volumetric Settings

Ensure `GISettings` has required volumetric parameters:

```csharp
public struct GISettings
{
    // ... existing fields ...

    /// <summary>Global fog density (0.0-1.0).</summary>
    public float GlobalFogDensity;

    /// <summary>Fog tint color.</summary>
    public Color FogColor;

    /// <summary>Whether light shafts are enabled.</summary>
    public bool EnableLightShafts;

    /// <summary>Light shaft intensity.</summary>
    public float LightShaftDensity;

    /// <summary>Light shaft falloff per step.</summary>
    public float LightShaftDecay;
}
```

### Step 5: Update RenderVolumetricPass

Modify the existing method (line ~1102-1113):

**Current**:
```csharp
public void RenderVolumetricPass()
{
    if (!_settings.EnableVolumetrics || _volumetricBuffer == null)
        return;

    // Volumetrics would be implemented with a ray-marching shader
    // For now, this is a placeholder

    _graphicsDevice.SetRenderTarget(_volumetricBuffer);
    _graphicsDevice.Clear(Color.Transparent);
    _graphicsDevice.SetRenderTarget(null);
}
```

**Updated**:
```csharp
public void RenderVolumetricPass(SpriteBatch spriteBatch)
{
    if (!_settings.EnableVolumetrics || _volumetricBuffer == null)
        return;

    // Use GPU shader if available
    if (_volumetricEffect != null && _lightBuffer != null)
    {
        RenderVolumetricPassGPU(spriteBatch);
        return;
    }

    // Fallback: no volumetrics
    _graphicsDevice.SetRenderTarget(_volumetricBuffer);
    _graphicsDevice.Clear(Color.Transparent);
    _graphicsDevice.SetRenderTarget(null);
}
```

### Step 6: Enable Volumetrics in CompositeGI

Find and enable the volumetric section (around line ~1181-1186):

**Current (commented)**:
```csharp
// // Apply volumetrics if enabled (additive fog/shafts)
// if (_settings.EnableVolumetrics && _volumetricBuffer != null)
// {
//     spriteBatch.Begin(SpriteSortMode.Immediate, BlendState.Additive, SamplerState.LinearClamp);
//     spriteBatch.Draw(_volumetricBuffer, dest, Color.White);
//     spriteBatch.End();
// }
```

**Enable**:
```csharp
// Apply volumetrics if enabled (additive fog/shafts)
if (_settings.EnableVolumetrics && _volumetricBuffer != null && _volumetricEffect != null)
{
    spriteBatch.Begin(SpriteSortMode.Immediate, BlendState.Additive, SamplerState.LinearClamp);
    spriteBatch.Draw(_volumetricBuffer, dest, Color.White);
    spriteBatch.End();
}
```

### Step 7: Test in GITest Scene

1. Add fog testing to GITestGame.cs:
   ```csharp
   // Register a fog volume
   _giSystem.RegisterFogVolume(new FogVolume
   {
       Bounds = new Rectangle(100, 50, 200, 150),
       Density = 0.5f,
       Tint = new Color(100, 120, 140)
   });

   // Set global fog in settings
   var settings = GISettings.High;
   settings.GlobalFogDensity = 0.1f;
   settings.FogColor = new Color(80, 100, 120);
   settings.EnableLightShafts = true;
   settings.LightShaftDensity = 0.5f;
   settings.LightShaftDecay = 0.95f;
   _giSystem.ApplySettings(settings);
   ```

2. Build and run:
   ```bash
   dotnet build
   ./examples/GITest/run.sh
   ```

3. Verify:
   - Console shows "[GISystem] Volumetric shader loaded"
   - Fog is visible as a subtle haze
   - Light shafts (god rays) emanate from bright lights
   - Local fog volumes appear denser than global fog
   - Performance is acceptable (< 1.5ms for volumetric pass)

## Success Criteria

1. [x] `_volumetricEffect` loads without errors
2. [ ] `RenderVolumetricPassGPU()` method implemented
3. [ ] Fog volume registration works
4. [ ] Volumetric buffer contains fog/shaft data
5. [ ] `CompositeGI()` blends volumetrics additively
6. [ ] Fog effect visible in GITest scene
7. [ ] Light shafts visible when enabled
8. [ ] No performance regression (< 1.5ms volumetric pass)

## Rollback

If issues occur:
1. Re-comment the volumetric section in `CompositeGI()`
2. Revert `RenderVolumetricPass()` to just clear to transparent
3. Volumetrics will be disabled

## Notes

- Volumetrics operate at half-resolution for performance
- Three techniques available:
  - `Fog`: Global + local fog density
  - `LightShafts`: Ray-marched god rays only
  - `VolumetricCombined`: Both fog and light shafts
- Ray steps default: 16 (configurable via VolumetricRaySteps)
- Light shafts march from each pixel toward the light source
- Noise animation requires time parameter for natural variation
- Up to 4 local fog volumes supported
