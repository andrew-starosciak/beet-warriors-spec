# Playbook: GPU Shadow Pass Integration

**Date**: 2026-01-20
**Priority**: High
**Estimated Time**: 2-3 hours

## Objective

Enable GPU-accelerated shadow map generation in the GISystem. The shadow pass creates 1D polar shadow maps for each light, which are then used by the light accumulation shader to apply real-time shadows.

## Prerequisites

- [x] ShadowMap.fx shader compiled and loading (verified)
- [x] `_shadowMapEffect` field exists in GISystem
- [x] Shadow atlas render target created
- [x] Occluder mask render target created
- [x] Light registration system working
- [ ] `RenderShadowPass()` needs GPU implementation

## Current State

The `RenderShadowPass()` method currently:
1. Checks if shader is loaded
2. If no shader: clears shadow atlas to white (no shadows)
3. If shader available: calls `GenerateShadowMaps()` which uses CPU-based ray marching

The CPU path is too slow due to `GetData()` calls causing GPU stalls. We need to implement proper GPU shader rendering.

## Files to Modify

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`
   - Implement `RenderShadowPassGPU()` method
   - Update `RenderShadowPass()` to use GPU path
   - Remove or disable CPU fallback

2. `/home/a/Work/beet-warriors/engine/examples/GITest/GITestGame.cs`
   - Add occluders for shadow testing
   - Verify shadow visibility

## Step-by-Step Implementation

### Step 1: Verify Shader Loading

Confirm shadow shader loads:
```
[GISystem] ShadowMap shader loaded
```

### Step 2: Understand Shadow Atlas Layout

The shadow atlas is a 1D texture:
- Width = MaxLights * ShadowMapResolution (e.g., 16 * 256 = 4096)
- Height = 1
- Each light gets `ShadowMapResolution` texels for its polar shadow map
- Light 0: texels [0, 255]
- Light 1: texels [256, 511]
- etc.

### Step 3: Create RenderShadowPassGPU Method

Replace the CPU-based `GenerateShadowMaps()` with GPU rendering. Add after `RenderShadowPass()`:

```csharp
/// <summary>
/// Renders 1D polar shadow maps for all active lights using GPU shader.
/// Each light's shadow map is rendered to its slice of the shadow atlas.
/// </summary>
private void RenderShadowPassGPU(SpriteBatch spriteBatch)
{
    if (_shadowMapEffect == null || _shadowAtlas == null || _occluderMask == null || _pixelTexture == null)
        return;

    int resolution = _settings.ShadowMapResolution;

    // Set render target to shadow atlas
    _graphicsDevice.SetRenderTarget(_shadowAtlas);
    _graphicsDevice.Clear(Color.White);  // White = full distance = no shadow

    // Set the occluder texture for the shader
    _shadowMapEffect.Parameters["OccluderTexture"]?.SetValue(_occluderMask);
    _shadowMapEffect.Parameters["OccluderTextureSize"]?.SetValue(
        new Vector2(_occluderMask.Width, _occluderMask.Height));
    _shadowMapEffect.Parameters["ShadowMapResolution"]?.SetValue(resolution);

    _shadowMapEffect.CurrentTechnique = _shadowMapEffect.Techniques["ShadowMapGeneration"];

    // Render each light's shadow map to its atlas slot
    foreach (var light in _activeLights)
    {
        if (light.Id < 0 || !light.CastsShadows)
            continue;

        // Set light-specific parameters
        _shadowMapEffect.Parameters["LightPosition"]?.SetValue(light.Position);
        _shadowMapEffect.Parameters["LightRadius"]?.SetValue(light.Radius);

        // Calculate the destination rectangle in the atlas
        int atlasX = light.Id * resolution;
        var destRect = new Rectangle(atlasX, 0, resolution, 1);

        // Use a viewport to render to just this light's slice
        // Note: SpriteBatch doesn't support partial render targets directly,
        // so we render a strip that maps to this light's UV range

        spriteBatch.Begin(
            SpriteSortMode.Immediate,
            BlendState.Opaque,
            SamplerState.PointClamp,
            null, null,
            _shadowMapEffect);

        // Draw a 1-pixel high strip for this light
        // The shader's UV.x maps to angle (0-2PI)
        spriteBatch.Draw(
            _pixelTexture,
            destRect,
            null,
            Color.White,
            0f,
            Vector2.Zero,
            SpriteEffects.None,
            0f);

        spriteBatch.End();
    }

    _graphicsDevice.SetRenderTarget(null);
}
```

### Step 4: Alternative: Single-Pass Atlas Rendering

If per-light rendering is too slow, implement single-pass with light array:

```csharp
/// <summary>
/// Renders all shadow maps in a single pass using light arrays.
/// More efficient but requires shader modifications.
/// </summary>
private void RenderShadowPassGPUSinglePass(SpriteBatch spriteBatch)
{
    if (_shadowMapEffect == null || _shadowAtlas == null || _occluderMask == null || _pixelTexture == null)
        return;

    int resolution = _settings.ShadowMapResolution;
    int lightCount = Math.Min(_activeLights.Count, MaxLights);

    // Prepare light data arrays
    Vector4[] lightPositions = new Vector4[MaxLights];
    float[] lightRadii = new float[MaxLights];

    for (int i = 0; i < lightCount; i++)
    {
        var light = _activeLights[i];
        if (light.CastsShadows && light.Id >= 0)
        {
            lightPositions[light.Id] = new Vector4(light.Position, 0, 0);
            lightRadii[light.Id] = light.Radius;
        }
    }

    // Set render target
    _graphicsDevice.SetRenderTarget(_shadowAtlas);
    _graphicsDevice.Clear(Color.White);

    // Set shader parameters
    _shadowMapEffect.Parameters["OccluderTexture"]?.SetValue(_occluderMask);
    _shadowMapEffect.Parameters["OccluderTextureSize"]?.SetValue(
        new Vector2(_occluderMask.Width, _occluderMask.Height));
    _shadowMapEffect.Parameters["ShadowMapResolution"]?.SetValue(resolution);
    _shadowMapEffect.Parameters["LightCount"]?.SetValue(lightCount);
    // These would need to be added to the shader:
    // _shadowMapEffect.Parameters["LightPositions"]?.SetValue(lightPositions);
    // _shadowMapEffect.Parameters["LightRadii"]?.SetValue(lightRadii);

    _shadowMapEffect.CurrentTechnique = _shadowMapEffect.Techniques["ShadowMapGeneration"];

    spriteBatch.Begin(
        SpriteSortMode.Immediate,
        BlendState.Opaque,
        SamplerState.PointClamp,
        null, null,
        _shadowMapEffect);

    // Draw the entire atlas
    spriteBatch.Draw(
        _pixelTexture,
        new Rectangle(0, 0, _shadowAtlas.Width, 1),
        Color.White);

    spriteBatch.End();

    _graphicsDevice.SetRenderTarget(null);
}
```

### Step 5: Update RenderShadowPass

Modify the existing method (line ~521-539):

**Current**:
```csharp
public void RenderShadowPass()
{
    if (!_settings.EnableShadows || _shadowAtlas == null || _occluderMask == null)
        return;

    if (_shadowMapEffect == null)
    {
        // Clear shadow atlas to "no shadows" (full distance = white)
        _graphicsDevice.SetRenderTarget(_shadowAtlas);
        _graphicsDevice.Clear(Color.White);
        _graphicsDevice.SetRenderTarget(null);
        return;
    }

    // GPU shader path for actual shadow generation
    GenerateShadowMaps();
}
```

**Updated**:
```csharp
public void RenderShadowPass(SpriteBatch spriteBatch)
{
    if (!_settings.EnableShadows || _shadowAtlas == null || _occluderMask == null)
        return;

    if (_shadowMapEffect == null)
    {
        // Clear shadow atlas to "no shadows" (full distance = white)
        _graphicsDevice.SetRenderTarget(_shadowAtlas);
        _graphicsDevice.Clear(Color.White);
        _graphicsDevice.SetRenderTarget(null);
        return;
    }

    // GPU shader path
    RenderShadowPassGPU(spriteBatch);
}
```

### Step 6: Remove CPU Fallback

The `GenerateShadowMaps()` and `CastShadowRay()` methods can be removed or kept as reference. They're too slow for real-time use.

### Step 7: Verify Shadow Atlas Connection to LightAccum

Check that `RenderLightAccumulationGPU()` passes the shadow atlas to the light accumulation shader (already implemented around line 714-717):

```csharp
// Set shadow atlas texture
if (_shadowAtlas != null)
{
    _lightAccumEffect.Parameters["ShadowAtlas"]?.SetValue(_shadowAtlas);
}
```

### Step 8: Test in GITest Scene

1. Add occluders to GITestGame.cs:
   ```csharp
   // In Draw() or Update(), after BeginFrame()
   _giSystem.RegisterShadowCaster(new ShadowCaster
   {
       Position = new Vector2(200, 150),
       Radius = 25,
       Opacity = 1f
   });

   _giSystem.RegisterShadowCaster(new ShadowCaster
   {
       Position = new Vector2(300, 100),
       Radius = 20,
       Opacity = 1f
   });
   ```

2. Build and run:
   ```bash
   dotnet build
   ./examples/GITest/run.sh
   ```

3. Verify:
   - Console shows "[GISystem] ShadowMap shader loaded"
   - Occluders cast shadows away from light sources
   - Shadows have soft edges (if soft shadow enabled)
   - Moving light updates shadows in real-time
   - Performance is acceptable (< 2ms for shadow pass)

## Success Criteria

1. [x] `_shadowMapEffect` loads without errors
2. [ ] `RenderShadowPassGPU()` method implemented
3. [ ] Shadow atlas contains valid distance data (not all white)
4. [ ] LightAccum shader samples shadows correctly
5. [ ] Occluders block light and cast visible shadows
6. [ ] No CPU-based ray casting (no `GetData()` calls)
7. [ ] Performance acceptable (< 2ms for 16 lights)

## Rollback

If issues occur:
1. Revert `RenderShadowPass()` to clear to white
2. Shadows will be disabled but lighting continues to work

## Technical Notes

### Shadow Map Encoding

Each texel in the shadow map stores:
- R channel: normalized distance to nearest occluder (0=at light, 1=at radius)
- Distance = R * LightRadius

### Shadow Sampling in LightAccum

The light accumulation shader samples shadows like this:
```hlsl
float angle = atan2(lightToPixel.y, lightToPixel.x);
float normalizedAngle = (angle + PI) / TAU;  // 0-1
float u = (lightIndex + normalizedAngle) / LightCount;
float shadowDist = tex2D(ShadowAtlas, float2(u, 0.5)).r * LightRadius;
float pixelDist = length(lightToPixel);
float shadow = smoothstep(0.0, SoftShadowSize, shadowDist - pixelDist);
```

### Performance Considerations

- Each light requires one shader pass (or use array-based single pass)
- 128-step ray march per texel in shadow map
- Resolution 256 per light = 256 * 128 = 32,768 ray samples per light
- GPU parallelism makes this fast compared to CPU
- Consider reducing resolution for distant/small lights
