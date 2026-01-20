# Global Illumination System - Design Specification

## Overview

The Global Illumination (GI) system extends the existing rendering pipeline with pixel-perfect 2D shadow casting, light propagation, ambient occlusion, and volumetric effects. This system adds atmospheric depth to the game while maintaining the pixel art aesthetic and 60fps performance target.

## Requirements

### Functional Requirements

1. **2D Shadow Casting**
   - Real-time shadows from point lights
   - 1D polar shadow maps for efficient computation
   - Support for multiple shadow-casting lights
   - Soft shadow edges for visual quality

2. **Light Propagation (Bounce Lighting)**
   - Simulated indirect lighting from lit surfaces
   - Color bleeding from bright objects
   - Half-resolution rendering for performance

3. **Ambient Occlusion**
   - Screen-space darkening in corners and crevices
   - Entity proximity darkening
   - Subtle effect for depth perception

4. **Volumetric Lighting**
   - Fog and atmospheric haze
   - Light shafts from bright sources
   - Local fog volumes for special areas

5. **Quality Scaling**
   - Multiple quality presets (Off, Low, Medium, High)
   - Individual feature toggles
   - Runtime quality adjustment

### Non-Functional Requirements

1. **Performance**
   - Total GI budget: ~7ms (42% of 16.6ms frame)
   - Support 16 shadow-casting lights simultaneously
   - Graceful degradation on lower-end hardware

2. **Visual Quality**
   - Pixel-perfect shadow edges
   - No temporal artifacts or flickering
   - Consistent look across quality levels

## Technical Design

### Render Pipeline Extension

```
Existing Pipeline          GI Additions
---------------           -------------
BeginFrame()
DrawLayer()               → OccluderPass (extract shadow casters)
                          → ShadowPass (1D polar shadow maps)
DrawLighting()            → LightAccumulation (multi-light + shadows)
                          → BouncePass (light propagation, half-res)
                          → AOPass (ambient occlusion)
                          → VolumetricPass (fog/shafts)
PostProcess()             → CompositePass (combine all GI)
DrawUI()
EndFrame()
```

### Data Structures

```csharp
/// <summary>
/// Extended light data with GI properties.
/// </summary>
struct Light
{
    Vector2 Position;
    Color Color;
    float Radius;
    float Intensity;
    float Falloff;           // 1.0 = linear, 2.0 = quadratic
    bool CastsShadows;
    bool ContributesToBounce;
    bool HasVolumetric;
    float FlickerAmount;     // 0.0 - 1.0
    float FlickerSpeed;      // Hz
}

/// <summary>
/// Shadow caster for occluding light.
/// </summary>
struct ShadowCaster
{
    Vector2 Position;
    float Radius;            // Circle occluder
    Texture2D SpriteMask;    // Or sprite-based occlusion
    bool IsStatic;           // Can be cached
}

/// <summary>
/// Quality settings for GI system.
/// </summary>
struct GISettings
{
    bool EnableShadows;
    bool EnableBounce;
    bool EnableAO;
    bool EnableVolumetrics;
    int ShadowMapResolution;   // 128, 256, 512
    int MaxShadowLights;       // 4, 8, 16
    int BounceIterations;      // 2, 4, 8
    int AOSamples;             // 4, 8, 16
    int VolumetricRaySteps;    // 8, 16, 32
    float GlobalFogDensity;    // 0.0 - 1.0
}

/// <summary>
/// Local fog volume for special areas.
/// </summary>
struct FogVolume
{
    Rectangle Bounds;
    float Density;
    Color Tint;
}
```

### Shadow Casting System

The shadow system uses 1D polar shadow maps for efficient 360-degree shadow calculation.

#### Shadow Map Generation

```csharp
class ShadowMapGenerator
{
    RenderTarget2D shadowAtlas;     // Single texture for all lights
    int atlasWidth;                  // LightCount * ShadowMapResolution
    int atlasHeight;                 // 1 (1D texture)

    /// <summary>
    /// Generate shadow map for a single light.
    /// Each texel represents distance to nearest occluder at that angle.
    /// </summary>
    void GenerateShadowMap(Light light, int atlasSlot)
    {
        // For each angle (0 to 360 degrees):
        //   Cast ray from light position
        //   Find first occluder intersection
        //   Store distance in shadow map
    }
}
```

#### Shadow Map Layout

```
Shadow Atlas (256 texels per light, 16 lights = 4096 x 1)
+-------+-------+-------+-------+-------+-------+
| L0    | L1    | L2    | L3    | L4    | ...   |
| 0-255 |256-511|512-767|768-   | ...   | ...   |
+-------+-------+-------+-------+-------+-------+
```

#### Shadow Sampling

```hlsl
// Sample shadow map in light accumulation shader
float SampleShadow(float2 lightToPixel, int lightIndex)
{
    float angle = atan2(lightToPixel.y, lightToPixel.x);
    float normalizedAngle = (angle + PI) / (2.0 * PI);  // 0-1

    float u = (lightIndex + normalizedAngle) * InvLightCount;
    float shadowDist = tex2D(ShadowMapSampler, float2(u, 0.5)).r;
    float pixelDist = length(lightToPixel);

    // Soft shadow edge
    return smoothstep(0.0, SoftShadowSize, shadowDist - pixelDist);
}
```

### Light Propagation (Bounce)

Half-resolution flood-fill propagation for indirect lighting.

```csharp
class BounceLighting
{
    RenderTarget2D bounceBuffer;  // Half-res (192x108)
    int iterations = 4;
    float attenuation = 0.6f;     // 60% falloff per iteration

    void ComputeBounce()
    {
        // Initial pass: sample lit surfaces
        // For each iteration:
        //   Blur/spread light to neighbors
        //   Apply attenuation
        //   Preserve color for bleeding effect
    }
}
```

#### Bounce Algorithm

```
Iteration 0: Direct lighting (sample from light accumulation)
Iteration 1: Spread 1 pixel, 60% intensity
Iteration 2: Spread 2 pixels, 36% intensity
Iteration 3: Spread 3 pixels, 21% intensity
Iteration 4: Spread 4 pixels, 13% intensity
```

### Ambient Occlusion

Screen-space AO using occluder density sampling.

```csharp
class AmbientOcclusion
{
    int sampleCount = 8;
    float sampleRadius = 16;      // Pixels
    float maxDarkening = 0.4f;    // 40% max

    void ComputeAO()
    {
        // For each pixel:
        //   Sample occluder density in circular pattern
        //   More occluders = darker
        //   Entity proximity adds additional darkening
    }
}
```

#### AO Shader Pseudocode

```hlsl
float ComputeAO(float2 texCoord)
{
    float occlusion = 0.0;

    // 8 samples in circular pattern
    for (int i = 0; i < 8; i++)
    {
        float angle = (i / 8.0) * 2.0 * PI;
        float2 offset = float2(cos(angle), sin(angle)) * SampleRadius;
        float2 samplePos = texCoord + offset * InvScreenSize;

        // Sample occluder mask
        occlusion += tex2D(OccluderSampler, samplePos).a;
    }

    occlusion /= 8.0;
    return 1.0 - (occlusion * MaxDarkening);
}
```

### Volumetric Lighting

Ray-marched fog and light shafts at half resolution.

```csharp
class VolumetricLighting
{
    RenderTarget2D volumetricBuffer;  // Half-res
    int raySteps = 16;
    float fogDensity = 0.1f;

    List<FogVolume> localVolumes;

    void ComputeVolumetrics()
    {
        // For each pixel:
        //   Ray-march from camera through scene
        //   Accumulate fog density
        //   Sample lights along ray for shafts
        //   Add noise for organic variation
    }
}
```

#### Volumetric Shader Pseudocode

```hlsl
float4 ComputeVolumetric(float2 texCoord)
{
    float3 rayDir = GetRayDirection(texCoord);
    float3 rayPos = CameraPosition;
    float3 accumColor = 0;
    float accumDensity = 0;

    for (int i = 0; i < 16; i++)
    {
        rayPos += rayDir * StepSize;

        // Sample fog density (global + local volumes)
        float density = GlobalFogDensity;
        density += SampleLocalVolumes(rayPos);
        density *= NoiseTexture.Sample(rayPos * NoiseScale);

        // Accumulate light contribution
        for (int l = 0; l < LightCount; l++)
        {
            float lightAtten = ComputeLightAttenuation(rayPos, Lights[l]);
            float shadow = SampleShadow(rayPos, l);
            accumColor += Lights[l].Color * lightAtten * shadow * density;
        }

        accumDensity += density;
    }

    return float4(accumColor, accumDensity);
}
```

### Shader Requirements

| Shader | Purpose | Input | Output |
|--------|---------|-------|--------|
| OccluderGen.fx | Extract occluder mask from sprites | Scene sprites | R8 occluder mask |
| ShadowMap.fx | Generate 1D polar shadow maps | Occluder mask, light positions | Shadow atlas (R16F) |
| LightAccum.fx | Multi-light accumulation with shadows | Scene, shadow atlas, lights | Light buffer (RGBA8) |
| Bounce.fx | Light propagation iteration | Light buffer | Bounce buffer (RGBA8) |
| AO.fx | Ambient occlusion calculation | Occluder mask | AO buffer (R8) |
| Volumetric.fx | Fog/shaft ray-marching | Shadow atlas, lights, fog params | Volumetric buffer (RGBA8) |
| Composite.fx | Combine all GI with scene | All buffers | Final scene |

### Performance Budget

| Pass | Target Time | Resolution | Notes |
|------|-------------|------------|-------|
| Occluder extraction | 0.5ms | Full | Simple alpha threshold |
| Shadow maps (16 lights) | 2.0ms | 256 x 16 | Batched atlas generation |
| Light accumulation | 1.0ms | Full | Single full-screen pass |
| Bounce (4 iterations) | 1.0ms | Half | 192x108 buffer |
| Ambient occlusion | 0.5ms | Full | 8 samples |
| Volumetrics | 1.5ms | Half | 16 ray steps |
| Composite | 0.5ms | Full | Simple blend |
| **Total GI** | **~7ms** | - | 42% of frame budget |

### Quality Presets

| Level | Shadows | Max Lights | Bounce | AO | Volumetrics |
|-------|---------|------------|--------|-----|-------------|
| Off | Disabled | 0 | Disabled | Disabled | Disabled |
| Low | 128 res | 4 | Disabled | Disabled | Disabled |
| Medium | 256 res | 8 | 2 iter | 8 samples | Disabled |
| High | 256 res | 16 | 4 iter | 16 samples | 16 steps |
| Ultra | 512 res | 16 | 8 iter | 16 samples | 32 steps |

```csharp
static class GIPresets
{
    public static readonly GISettings Off = new()
    {
        EnableShadows = false,
        EnableBounce = false,
        EnableAO = false,
        EnableVolumetrics = false
    };

    public static readonly GISettings Low = new()
    {
        EnableShadows = true,
        ShadowMapResolution = 128,
        MaxShadowLights = 4,
        EnableBounce = false,
        EnableAO = false,
        EnableVolumetrics = false
    };

    public static readonly GISettings Medium = new()
    {
        EnableShadows = true,
        ShadowMapResolution = 256,
        MaxShadowLights = 8,
        EnableBounce = true,
        BounceIterations = 2,
        EnableAO = true,
        AOSamples = 8,
        EnableVolumetrics = false
    };

    public static readonly GISettings High = new()
    {
        EnableShadows = true,
        ShadowMapResolution = 256,
        MaxShadowLights = 16,
        EnableBounce = true,
        BounceIterations = 4,
        EnableAO = true,
        AOSamples = 16,
        EnableVolumetrics = true,
        VolumetricRaySteps = 16
    };
}
```

### GI System Class

```csharp
class GISystem
{
    // Buffers
    RenderTarget2D occluderMask;
    RenderTarget2D shadowAtlas;
    RenderTarget2D lightBuffer;
    RenderTarget2D bounceBuffer;
    RenderTarget2D aoBuffer;
    RenderTarget2D volumetricBuffer;

    // Shaders
    Effect occluderGenShader;
    Effect shadowMapShader;
    Effect lightAccumShader;
    Effect bounceShader;
    Effect aoShader;
    Effect volumetricShader;
    Effect compositeShader;

    // State
    GISettings settings;
    List<Light> activeLights;
    List<ShadowCaster> shadowCasters;
    List<FogVolume> fogVolumes;

    // Lifecycle
    void Initialize(GraphicsDevice device, GISettings settings);
    void Resize(int width, int height);
    void Dispose();

    // Per-frame
    void BeginFrame();
    void RegisterLight(Light light);
    void RegisterShadowCaster(ShadowCaster caster);
    void RegisterFogVolume(FogVolume volume);

    // Render passes
    void RenderOccluderPass(SpriteBatch spriteBatch);
    void RenderShadowPass();
    void RenderLightAccumulation();
    void RenderBouncePass();
    void RenderAOPass();
    void RenderVolumetricPass();
    void CompositeGI(RenderTarget2D scene);

    // Settings
    void ApplyPreset(GIPresets preset);
    void SetQualitySetting(GISettings settings);
}
```

## Integration Points

### Entity System

```csharp
// Entity properties for GI integration
interface IGIEntity
{
    bool CastsShadow { get; }
    ShadowCaster GetShadowCaster();
    Light? AttachedLight { get; }
}
```

### Weapon System

- Projectiles emit light while in flight
- Muzzle flash creates temporary point light
- Explosions create expanding light with falloff

```csharp
// Projectile light emission
class Projectile : IGIEntity
{
    public Light? AttachedLight => new Light
    {
        Position = Position,
        Color = WeaponData.GlowColor,
        Radius = WeaponData.LightRadius,
        Intensity = 1.0f,
        CastsShadows = false,  // Performance: projectiles don't cast
        ContributesToBounce = true
    };
}
```

### Rendering System

The GI system hooks into the existing render pipeline:

```csharp
// In RenderSystem.Draw()
void Draw()
{
    BeginFrame();

    // Existing layers
    DrawLayer(RenderLayer.Background);
    DrawLayer(RenderLayer.Enemies);
    DrawLayer(RenderLayer.Player);
    DrawLayer(RenderLayer.Projectiles);
    DrawLayer(RenderLayer.Pickups);
    DrawLayer(RenderLayer.Effects);

    // GI passes (new)
    giSystem.RenderOccluderPass(spriteBatch);
    giSystem.RenderShadowPass();

    // Existing lighting (extended)
    DrawLighting();
    giSystem.RenderLightAccumulation();
    giSystem.RenderBouncePass();
    giSystem.RenderAOPass();
    giSystem.RenderVolumetricPass();

    // Existing post-process (extended)
    PostProcess();
    giSystem.CompositeGI(sceneTarget);

    DrawUI();
    EndFrame();
}
```

## Acceptance Criteria

### Shadow Casting
- [ ] 1D polar shadow map generation working
- [ ] Shadow atlas batching 16 lights
- [ ] Soft shadow edges via smoothstep
- [ ] No shadow acne or peter-panning

### Light Propagation
- [ ] Half-resolution bounce buffer
- [ ] Color bleeding from lit surfaces
- [ ] 4-iteration propagation working
- [ ] 60% attenuation per iteration

### Ambient Occlusion
- [ ] Screen-space AO calculation
- [ ] 8-sample circular pattern
- [ ] Max 40% darkening in corners
- [ ] Entity proximity darkening

### Volumetric Lighting
- [ ] Global fog density working
- [ ] Local fog volumes
- [ ] 16-step ray-march for shafts
- [ ] Noise-based variation

### Quality Scaling
- [ ] All 5 presets functional
- [ ] Individual feature toggles
- [ ] Runtime quality switching
- [ ] Performance within budget

### Integration
- [ ] Entity shadow casting
- [ ] Projectile light emission
- [ ] Render pipeline integration
- [ ] No visual artifacts
