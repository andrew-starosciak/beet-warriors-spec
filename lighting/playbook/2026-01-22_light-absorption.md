# Playbook: Light Absorption (Anti-Light)

**Priority**: 7
**Phase**: 3 - Advanced Effects
**Estimated Effort**: 4-6 hours
**Unlocks**: Dark fruit vortex, Shadow fruit effects

---

## Overview

Implement subtractive light blending for Dark fruit vortex and Shadow fruit effects. Anti-lights reduce surrounding illumination instead of adding to it, creating darkness zones and light-absorbing vortexes.

---

## Prerequisites

- [x] Phase 1 complete (shadow tinting, GPU flickering, AO tinting)
- [x] Phase 2 complete (distortion system)
- [x] LightAccum.fx GPU path working
- [x] Light struct with all properties

---

## Implementation Steps

### Step 1: Add LightBlendMode Enum

**File**: `src/BeetWarriors/Rendering/Lighting/Light.cs`

Add blend mode enum and property to Light struct:

```csharp
/// <summary>
/// How this light blends with the scene.
/// </summary>
public enum LightBlendMode
{
    /// <summary>
    /// Normal additive lighting - adds brightness.
    /// </summary>
    Additive,

    /// <summary>
    /// Subtractive lighting - absorbs/removes light.
    /// Creates darkness zones for Dark/Shadow fruit effects.
    /// </summary>
    Subtractive
}
```

Add to Light struct:
```csharp
/// <summary>
/// Light blend mode: Additive (normal) or Subtractive (anti-light).
/// Subtractive lights absorb surrounding light for Dark/Shadow fruit effects.
/// </summary>
public LightBlendMode BlendMode;
```

Update factory methods to default to `Additive`.

---

### Step 2: Add Subtractive Light Shader Parameters

**File**: `src/BeetWarriors/Content/Effects/LightAccum.fx`

Add uniform array to track which lights are subtractive:

```hlsl
// Light blend modes: 0 = Additive, 1 = Subtractive
float LightBlendModes[MAX_LIGHTS];
```

---

### Step 3: Modify CalculateLight for Subtractive Mode

**File**: `src/BeetWarriors/Content/Effects/LightAccum.fx`

Update `CalculateLight()` to handle subtractive lights:

```hlsl
float3 CalculateLight(int lightIndex, float2 worldPos, float2 screenPos)
{
    // ... existing distance/falloff calculation ...

    float3 lightContribution = LightColors[lightIndex].rgb * intensity * attenuation * shadow;

    // Apply flicker
    lightContribution *= FlickerLight(lightIndex);

    // Handle blend mode
    if (LightBlendModes[lightIndex] > 0.5)
    {
        // Subtractive: return negative contribution
        // This will be subtracted from ambient in final accumulation
        return -lightContribution;
    }

    return lightContribution;
}
```

Update light accumulation loop to clamp result:

```hlsl
// Accumulate all lights
float3 totalLight = AmbientColor * AmbientIntensity;
for (int i = 0; i < LightCount; i++)
{
    totalLight += CalculateLight(i, worldPos, screenPos);
}

// Clamp to prevent negative light (pure black minimum)
totalLight = max(totalLight, float3(0, 0, 0));
```

---

### Step 4: Update GISystem to Pass Blend Modes

**File**: `src/BeetWarriors/Rendering/GISystem.cs`

Add blend mode array and pass to shader:

```csharp
private float[] _lightBlendModes = new float[MaxLights];

// In RenderLightAccumulationGPU:
for (int i = 0; i < _activeLightCount; i++)
{
    var light = _activeLights[i];
    _lightBlendModes[i] = light.BlendMode == LightBlendMode.Subtractive ? 1f : 0f;
}

_lightAccumEffect.Parameters["LightBlendModes"]?.SetValue(_lightBlendModes);
```

---

### Step 5: Create Dark Projectile Anti-Light Profile

**File**: `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs`

Add anti-light version of dark projectile:

```csharp
/// <summary>
/// Creates a dark vortex anti-light that absorbs surrounding illumination.
/// Use for Dark fruit awakened abilities and void effects.
/// </summary>
public static Light DarkVortex(Vector2 position, float scale = 1.0f)
{
    return new Light
    {
        Position = position,
        Color = new Color(100, 50, 150),      // Purple absorption color
        Radius = 100f * scale,                 // Large absorption radius
        Intensity = 0.8f * scale,
        Falloff = 2.0f,
        CastsShadows = false,
        ContributesToBounce = false,           // Don't bounce negative light
        HasVolumetric = false,
        FlickerAmount = 0.1f,
        FlickerSpeed = 2f,
        FlickerSeed = (float)Random.Shared.NextDouble(),
        ShadowTintColor = Color.Black,
        BlendMode = LightBlendMode.Subtractive,
        IsEmissive = false,                    // Not self-illuminating
        Id = -1
    };
}

/// <summary>
/// Creates a shadow zone that dims an area.
/// Use for Shadow fruit abilities.
/// </summary>
public static Light ShadowZone(Vector2 position, float radius)
{
    return new Light
    {
        Position = position,
        Color = new Color(50, 50, 80),         // Dark blue-gray
        Radius = radius,
        Intensity = 0.5f,
        Falloff = 1.5f,
        CastsShadows = false,
        ContributesToBounce = false,
        HasVolumetric = false,
        FlickerAmount = 0.05f,
        FlickerSpeed = 1f,
        FlickerSeed = (float)Random.Shared.NextDouble(),
        ShadowTintColor = Color.Black,
        BlendMode = LightBlendMode.Subtractive,
        IsEmissive = false,
        Id = -1
    };
}
```

---

### Step 6: Add Console Commands for Testing

**File**: `src/BeetWarriors/Debug/LightingCommands.cs`

Add commands to test anti-light:

```csharp
// gi antilight - Toggle anti-light at mouse position
// gi vortex - Spawn dark vortex effect
```

---

### Step 7: Add BulletManager Spawn Method

**File**: `src/BeetWarriors/Bullets/BulletManager.cs`

Add method to spawn dark vortex bullets:

```csharp
public Bullet SpawnDarkVortexBullet(Vector2 position, Vector2 velocity, float damage)
{
    var bullet = SpawnPlayerBullet(position, velocity, damage, "DarkVortex");
    if (bullet != null)
    {
        bullet.AttachedLight = LightingProfiles.DarkVortex(position);
        LightingProfiles.ConfigureDarkDistortion(bullet, damage);
    }
    return bullet;
}
```

---

## Testing Checklist

- [ ] Subtractive light creates visible darkness zone
- [ ] Darkness can reduce below ambient level (to near black)
- [ ] Multiple anti-lights stack correctly
- [ ] No visual artifacts at light boundary
- [ ] Anti-light doesn't affect emissive objects
- [ ] Console command `gi vortex` works
- [ ] Dark vortex bullet properly absorbs light

---

## Acceptance Criteria

1. Subtractive lights create dark regions that absorb surrounding light
2. Darkness can reduce ambient light below base level
3. No visual artifacts at light boundary transitions
4. Effect is visually distinct from simply not having light

---

## Files Modified

- `src/BeetWarriors/Rendering/Lighting/Light.cs` - Add BlendMode
- `src/BeetWarriors/Content/Effects/LightAccum.fx` - Subtractive calculation
- `src/BeetWarriors/Rendering/GISystem.cs` - Pass blend modes
- `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs` - DarkVortex, ShadowZone
- `src/BeetWarriors/Bullets/BulletManager.cs` - SpawnDarkVortexBullet
- `src/BeetWarriors/Debug/LightingCommands.cs` - Test commands
