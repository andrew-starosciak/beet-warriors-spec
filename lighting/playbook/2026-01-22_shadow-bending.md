# Playbook: Shadow Bending

**Priority**: 9
**Phase**: 3 - Advanced Effects
**Estimated Effort**: 4-6 hours
**Unlocks**: Conqueror's Haki, Dark fruit awakened effects

---

## Overview

Implement shadow bending that curves all shadows toward a focal point. When Conqueror's Haki is activated, shadows throughout the scene visibly bend toward the user, creating an intimidating visual effect. Dark fruit awakened can also use this for gravitational shadow distortion.

---

## Prerequisites

- [x] Phase 1 complete (shadow system working)
- [x] LightAccum.fx with SampleShadow() function
- [x] 1D polar shadow maps working

---

## Implementation Steps

### Step 1: Add Shadow Bend Parameters to GISettings

**File**: `src/BeetWarriors/Rendering/Lighting/GISettings.cs`

```csharp
/// <summary>
/// World position that shadows bend toward.
/// </summary>
public Vector2 ShadowBendPoint;

/// <summary>
/// Shadow bend intensity (0 = no bend, 1 = maximum bend).
/// </summary>
public float ShadowBendStrength;

/// <summary>
/// Maximum radius of shadow bend effect from bend point.
/// Shadows beyond this distance are unaffected.
/// </summary>
public float ShadowBendRadius;
```

Update quality presets to default these to zero.

---

### Step 2: Add Shader Uniforms

**File**: `src/BeetWarriors/Content/Effects/LightAccum.fx`

```hlsl
// Shadow bending parameters
float2 ShadowBendPoint;      // World position shadows bend toward
float ShadowBendStrength;    // 0 = no bend, 1 = full bend
float ShadowBendRadius;      // Maximum effect radius
```

---

### Step 3: Implement Shadow Bend Function

**File**: `src/BeetWarriors/Content/Effects/LightAccum.fx`

```hlsl
/// <summary>
/// Calculates shadow sampling offset to bend shadows toward a point.
/// Returns an angle offset to apply when sampling the shadow map.
/// </summary>
float CalculateShadowBend(float2 worldPos, float2 lightPos, float originalAngle)
{
    if (ShadowBendStrength <= 0)
        return 0;

    // Vector from world position to bend point
    float2 toBend = ShadowBendPoint - worldPos;
    float distToBend = length(toBend);

    // Falloff based on distance from bend point
    float falloff = 1.0;
    if (ShadowBendRadius > 0)
    {
        falloff = 1.0 - saturate(distToBend / ShadowBendRadius);
        falloff = falloff * falloff; // Quadratic falloff for smooth edges
    }

    if (falloff <= 0)
        return 0;

    // Angle from world position to bend point
    float bendAngle = atan2(toBend.y, toBend.x);

    // Angle from world position to light
    float2 toLight = lightPos - worldPos;
    float lightAngle = atan2(toLight.y, toLight.x);

    // Calculate angle difference (how much to bend)
    float angleDiff = bendAngle - lightAngle;

    // Normalize to [-PI, PI]
    while (angleDiff > 3.14159) angleDiff -= 6.28318;
    while (angleDiff < -3.14159) angleDiff += 6.28318;

    // Apply bend strength and falloff
    // Closer to bend point = stronger bend
    float bendAmount = angleDiff * ShadowBendStrength * falloff;

    // Limit maximum bend to prevent artifacts
    bendAmount = clamp(bendAmount, -1.57, 1.57); // Max 90 degrees

    return bendAmount;
}
```

---

### Step 4: Integrate Bend into Shadow Sampling

**File**: `src/BeetWarriors/Content/Effects/LightAccum.fx`

Modify the shadow sampling to apply bend offset:

```hlsl
ShadowResult SampleShadowWithTint(int lightIndex, float2 worldPos)
{
    ShadowResult result;
    result.Shadow = 1.0;
    result.TintColor = float3(0, 0, 0);

    float2 lightPos = LightPositions[lightIndex].xy;
    float2 toPixel = worldPos - lightPos;
    float dist = length(toPixel);
    float angle = atan2(toPixel.y, toPixel.x);

    // Apply shadow bending
    float bendOffset = CalculateShadowBend(worldPos, lightPos, angle);
    angle += bendOffset;

    // Convert angle to shadow map UV (0-1 range)
    float u = (angle + 3.14159) / 6.28318;

    // ... rest of existing shadow sampling ...
}
```

---

### Step 5: Update GISystem to Pass Bend Parameters

**File**: `src/BeetWarriors/Rendering/GISystem.cs`

In `RenderLightAccumulationGPU()`:

```csharp
_lightAccumEffect.Parameters["ShadowBendPoint"]?.SetValue(_settings.ShadowBendPoint);
_lightAccumEffect.Parameters["ShadowBendStrength"]?.SetValue(_settings.ShadowBendStrength);
_lightAccumEffect.Parameters["ShadowBendRadius"]?.SetValue(_settings.ShadowBendRadius);
```

---

### Step 6: Add Runtime Control Methods

**File**: `src/BeetWarriors/Rendering/GISystem.cs`

```csharp
/// <summary>
/// Activates shadow bending toward a point (for Conqueror's Haki, etc.).
/// </summary>
/// <param name="point">World position shadows bend toward.</param>
/// <param name="strength">Bend intensity (0-1).</param>
/// <param name="radius">Maximum effect radius (0 = infinite).</param>
public void SetShadowBend(Vector2 point, float strength, float radius = 0)
{
    _settings.ShadowBendPoint = point;
    _settings.ShadowBendStrength = MathHelper.Clamp(strength, 0, 1);
    _settings.ShadowBendRadius = Math.Max(0, radius);
}

/// <summary>
/// Disables shadow bending.
/// </summary>
public void ClearShadowBend()
{
    _settings.ShadowBendStrength = 0;
}
```

---

### Step 7: Create Ability Helper Methods

**File**: `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs`

```csharp
/// <summary>
/// Activates Conqueror's Haki shadow bend effect.
/// Shadows throughout the scene bend toward the user.
/// </summary>
/// <param name="giSystem">GI system reference.</param>
/// <param name="userPosition">Position of Haki user.</param>
/// <param name="intensity">Haki intensity (0-1).</param>
public static void ActivateConquerorsHaki(GISystem giSystem, Vector2 userPosition, float intensity)
{
    // Large radius for scene-wide effect
    giSystem.SetShadowBend(userPosition, intensity * 0.7f, 800f);
}

/// <summary>
/// Activates Dark fruit gravitational shadow distortion.
/// Shadows bend toward vortex center more intensely.
/// </summary>
/// <param name="giSystem">GI system reference.</param>
/// <param name="vortexCenter">Center of dark vortex.</param>
/// <param name="vortexRadius">Radius of vortex effect.</param>
public static void ActivateDarkGravity(GISystem giSystem, Vector2 vortexCenter, float vortexRadius)
{
    giSystem.SetShadowBend(vortexCenter, 0.9f, vortexRadius * 2f);
}

/// <summary>
/// Deactivates any shadow bending effect.
/// </summary>
public static void DeactivateShadowBend(GISystem giSystem)
{
    giSystem.ClearShadowBend();
}
```

---

### Step 8: Add Console Commands

**File**: `src/BeetWarriors/Debug/LightingCommands.cs`

```csharp
// gi shadowbend <x> <y> <strength> [radius] - Bend shadows toward point
// gi shadowbend off - Disable shadow bending
// gi haki - Activate Conqueror's Haki effect at player position
// gi haki <intensity> - Activate with custom intensity
```

---

### Step 9: Add Smooth Transition Support

**File**: `src/BeetWarriors/Rendering/GISystem.cs`

For gradual activation/deactivation:

```csharp
private float _targetShadowBendStrength;
private float _shadowBendTransitionSpeed = 2f;

/// <summary>
/// Smoothly transitions shadow bend strength over time.
/// Call in Update() for gradual effect.
/// </summary>
public void UpdateShadowBendTransition(float deltaTime)
{
    if (Math.Abs(_settings.ShadowBendStrength - _targetShadowBendStrength) > 0.001f)
    {
        _settings.ShadowBendStrength = MathHelper.Lerp(
            _settings.ShadowBendStrength,
            _targetShadowBendStrength,
            _shadowBendTransitionSpeed * deltaTime
        );
    }
}

/// <summary>
/// Sets target shadow bend strength for smooth transition.
/// </summary>
public void SetShadowBendTarget(float targetStrength)
{
    _targetShadowBendStrength = MathHelper.Clamp(targetStrength, 0, 1);
}
```

---

## Testing Checklist

- [ ] `gi shadowbend 960 540 0.5` bends shadows toward screen center
- [ ] Bend strength scales correctly (0 = none, 1 = max)
- [ ] Radius falloff creates smooth edge
- [ ] No artifacts at extreme bend angles
- [ ] `gi haki` creates dramatic shadow bend effect
- [ ] Shadows return to normal when effect disabled
- [ ] Smooth transition when activating/deactivating
- [ ] Multiple lights' shadows all bend correctly

---

## Acceptance Criteria

1. Shadows visibly curve toward bend point
2. Effect has distance-based falloff from bend center
3. Can be activated/deactivated per-frame
4. No visual artifacts at light boundary transitions
5. Works with all shadow-casting lights simultaneously

---

## Visual Reference

```
Before (normal):          After (Conqueror's Haki):

    ████                      ████
    █  █                      █  █
    █  █   <-- User           █ ╱█   <-- User
    ████                      █╱ █
      │                       ╱  │
      │ shadow               ╱   │ shadows bend toward user
      ▼                     ╱    ▼
```

---

## Files Modified

- `src/BeetWarriors/Rendering/Lighting/GISettings.cs` - ShadowBend parameters
- `src/BeetWarriors/Content/Effects/LightAccum.fx` - CalculateShadowBend, modified sampling
- `src/BeetWarriors/Rendering/GISystem.cs` - SetShadowBend, ClearShadowBend, transition
- `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs` - ActivateConquerorsHaki, ActivateDarkGravity
- `src/BeetWarriors/Debug/LightingCommands.cs` - Test commands
