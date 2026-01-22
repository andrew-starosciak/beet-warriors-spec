# Playbook: Phase 2 GI Integration - Distortion Effects

**Date**: 2026-01-21
**Status**: Ready
**Estimated Effort**: 4-6 hours
**Prerequisites**:
- Phase 2 GI features complete (Distortion shader, render target, source registration)
- Phase 1 Integration playbook completed (bullet lights)

## Overview

This playbook connects the Phase 2 distortion system to gameplay entities. After completion, fire projectiles will emit heat shimmer distortion that follows their movement, and the distortion registration loop will be integrated into GameplayScene. The GITestGame will be updated to demonstrate distortion with a moving projectile.

## Key Files

- `src/BeetWarriors/Bullets/Bullet.cs` - Add IDistortionEmitter implementation
- `src/BeetWarriors/Bullets/BulletManager.cs` - Distortion-enabled bullet spawning
- `src/BeetWarriors/Scenes/GameplayScene.cs` - Distortion registration loop
- `src/BeetWarriors/Rendering/Lighting/DistortionSource.cs` - Already exists with IDistortionEmitter
- `examples/GITest/GITestGame.cs` - Add distortion test with moving entity

---

## Task 1: Implement IDistortionEmitter on Bullet Class

### 1.1 Add IDistortionEmitter interface to Bullet

**File**: `src/BeetWarriors/Bullets/Bullet.cs`

Update the class declaration to implement IDistortionEmitter:

```csharp
public class Bullet : IPoolable, ICollidable, IUpdatable, IDistortionEmitter
```

### 1.2 Add distortion properties to Bullet

**File**: `src/BeetWarriors/Bullets/Bullet.cs`

Add after the Lighting Properties region:

```csharp
#region Distortion Properties

/// <summary>
/// Type of distortion this bullet emits (null = no distortion).
/// Set via bullet spawning methods for fire/dark projectiles.
/// </summary>
public DistortionType? EmittedDistortionType { get; set; }

/// <summary>
/// Distortion effect strength (0.0 - 1.0).
/// Higher values create more visible distortion.
/// </summary>
public float DistortionStrength { get; set; } = 0.3f;

/// <summary>
/// Distortion effect radius in pixels.
/// </summary>
public float DistortionRadius { get; set; } = 50f;

/// <summary>
/// Shimmer frequency for heat shimmer effect.
/// </summary>
public float DistortionFrequency { get; set; } = 30f;

/// <summary>
/// Shimmer animation speed.
/// </summary>
public float DistortionSpeed { get; set; } = 3f;

#endregion
```

### 1.3 Implement GetDistortionSource method

**File**: `src/BeetWarriors/Bullets/Bullet.cs`

Add after the distortion properties:

```csharp
#region IDistortionEmitter Implementation

/// <summary>
/// Gets the distortion source for this bullet.
/// Returns null if bullet doesn't emit distortion.
/// </summary>
public DistortionSource? GetDistortionSource()
{
    if (!IsActive || !EmittedDistortionType.HasValue)
        return null;

    return EmittedDistortionType.Value switch
    {
        DistortionType.HeatShimmer => new DistortionSource
        {
            Position = Position,
            Type = DistortionType.HeatShimmer,
            Strength = DistortionStrength,
            Radius = DistortionRadius,
            ShimmerFrequency = DistortionFrequency,
            ShimmerSpeed = DistortionSpeed,
            GravityFalloff = 2f,
            Desaturation = 0f
        },
        DistortionType.GravityLens => new DistortionSource
        {
            Position = Position,
            Type = DistortionType.GravityLens,
            Strength = DistortionStrength,
            Radius = DistortionRadius,
            ShimmerFrequency = 30f,
            ShimmerSpeed = 3f,
            GravityFalloff = 2f,
            Desaturation = 0f
        },
        DistortionType.TimeFreeze => new DistortionSource
        {
            Position = Position,
            Type = DistortionType.TimeFreeze,
            Strength = DistortionStrength,
            Radius = DistortionRadius,
            ShimmerFrequency = 30f,
            ShimmerSpeed = 3f,
            GravityFalloff = 2f,
            Desaturation = 0.8f
        },
        _ => null
    };
}

#endregion
```

### 1.4 Reset distortion properties in OnDespawn

**File**: `src/BeetWarriors/Bullets/Bullet.cs`

Add to `OnDespawn()` method after the lighting reset:

```csharp
// Reset distortion properties
EmittedDistortionType = null;
DistortionStrength = 0.3f;
DistortionRadius = 50f;
DistortionFrequency = 30f;
DistortionSpeed = 3f;
```

---

## Task 2: Add Distortion Profiles to LightingProfiles

### 2.1 Add distortion configuration methods

**File**: `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs`

Add new region after Player Lights:

```csharp
#region Distortion Configurations

/// <summary>
/// Configures a bullet for fire heat shimmer distortion.
/// Call after spawning a fire bullet.
/// </summary>
/// <param name="bullet">The bullet to configure.</param>
/// <param name="baseDamage">Base damage for scaling intensity.</param>
public static void ConfigureFireDistortion(Bullet bullet, float baseDamage)
{
    // Scale distortion with damage: 10 dmg = 0.3, 50 dmg = 0.5, 100 dmg = 0.7
    float strengthScale = 0.3f + (baseDamage - 10f) / 90f * 0.4f;
    strengthScale = MathHelper.Clamp(strengthScale, 0.2f, 0.7f);

    // Scale radius with damage: 10 dmg = 50, 100 dmg = 100
    float radiusScale = 50f + (baseDamage - 10f) / 90f * 50f;
    radiusScale = MathHelper.Clamp(radiusScale, 30f, 100f);

    bullet.EmittedDistortionType = DistortionType.HeatShimmer;
    bullet.DistortionStrength = strengthScale;
    bullet.DistortionRadius = radiusScale;
    bullet.DistortionFrequency = 35f;   // Tight shimmer waves
    bullet.DistortionSpeed = 4f;        // Fast animation
}

/// <summary>
/// Configures a bullet for dark/gravity distortion.
/// Creates a gravitational lensing effect.
/// </summary>
public static void ConfigureDarkDistortion(Bullet bullet, float baseDamage)
{
    float strengthScale = 0.4f + (baseDamage - 10f) / 90f * 0.4f;
    strengthScale = MathHelper.Clamp(strengthScale, 0.3f, 0.8f);

    float radiusScale = 60f + (baseDamage - 10f) / 90f * 60f;
    radiusScale = MathHelper.Clamp(radiusScale, 40f, 120f);

    bullet.EmittedDistortionType = DistortionType.GravityLens;
    bullet.DistortionStrength = strengthScale;
    bullet.DistortionRadius = radiusScale;
}

/// <summary>
/// Configures a bullet for slow/time distortion.
/// Creates a freezing, desaturated effect.
/// </summary>
public static void ConfigureSlowDistortion(Bullet bullet)
{
    bullet.EmittedDistortionType = DistortionType.TimeFreeze;
    bullet.DistortionStrength = 0.3f;
    bullet.DistortionRadius = 80f;
}

#endregion
```

### 2.2 Add using directive for Bullet

**File**: `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs`

Add at top:

```csharp
using BeetWarriors.Bullets;
```

---

## Task 3: Add Distortion-Enabled Bullet Spawning to BulletManager

### 3.1 Update SpawnFireBullet to include distortion

**File**: `src/BeetWarriors/Bullets/BulletManager.cs`

Update the `SpawnFireBullet` method (if created in Phase 1 playbook, otherwise create it):

```csharp
/// <summary>
/// Spawns a fire player bullet with attached flickering light AND heat shimmer distortion.
/// </summary>
public Bullet? SpawnFireBullet(
    Vector2 position,
    Vector2 direction,
    float speed,
    float baseDamage,
    float lifetime = 3f,
    string? sourceWeapon = null)
{
    var bullet = SpawnPlayerBullet(position, direction, speed, baseDamage, lifetime, sourceWeapon);
    if (bullet != null)
    {
        // Add fire light
        bullet.AttachedLight = LightingProfiles.FireProjectileScaled(position, baseDamage);

        // Add heat shimmer distortion
        LightingProfiles.ConfigureFireDistortion(bullet, baseDamage);
    }
    return bullet;
}
```

### 3.2 Add dark bullet spawning with gravity distortion

**File**: `src/BeetWarriors/Bullets/BulletManager.cs`

Add new method:

```csharp
/// <summary>
/// Spawns a dark/gravity player bullet with gravity lens distortion.
/// </summary>
public Bullet? SpawnDarkBullet(
    Vector2 position,
    Vector2 direction,
    float speed,
    float baseDamage,
    float lifetime = 3f,
    string? sourceWeapon = null)
{
    var bullet = SpawnPlayerBullet(position, direction, speed, baseDamage, lifetime, sourceWeapon);
    if (bullet != null)
    {
        // Dark bullets have a dim purple light
        bullet.AttachedLight = new Light
        {
            Position = position,
            Color = new Color(80, 40, 100),
            Radius = 30f,
            Intensity = 0.4f,
            Falloff = 2.0f,
            CastsShadows = false,
            ContributesToBounce = true,
            HasVolumetric = false,
            FlickerAmount = 0.1f,
            FlickerSpeed = 5f,
            FlickerSeed = (float)Random.Shared.NextDouble(),
            ShadowTintColor = new Color(40, 0, 60),
            Id = -1
        };

        // Add gravity lens distortion
        LightingProfiles.ConfigureDarkDistortion(bullet, baseDamage);
    }
    return bullet;
}
```

---

## Task 4: Add Distortion Registration Loop to GameplayScene

### 4.1 Extend the GI registration to include distortion

**File**: `src/BeetWarriors/Scenes/GameplayScene.cs`

After the bullet light registration loop (added in Phase 1), add distortion registration:

```csharp
// GI frame management - MUST happen at start of Draw, before RenderGIBuffers
// This ensures lights are registered before rendering, even on the first frame
_giSystem?.BeginFrame();
if (_giSystem != null && _giSystem.IsEnabled)
{
    var player = _entities.Player;

    // Register player's light if available
    if (player?.AttachedLight != null)
    {
        _giSystem.RegisterLight(player.AttachedLight.Value);
    }
    var shadowCaster = player?.GetShadowCaster();
    if (shadowCaster.HasValue)
    {
        _giSystem.RegisterShadowCaster(shadowCaster.Value);
    }

    // Register bullet lights (Phase 1 integration)
    foreach (var bullet in _bulletManager.PlayerBullets)
    {
        if (bullet.IsActive && bullet.AttachedLight.HasValue)
        {
            // Update light position to match bullet
            var light = bullet.AttachedLight.Value;
            light.Position = bullet.Position;
            _giSystem.RegisterLight(light);
        }
    }

    // Enemy bullets can also have lights (for visibility/fairness)
    foreach (var bullet in _bulletManager.EnemyBullets)
    {
        if (bullet.IsActive && bullet.AttachedLight.HasValue)
        {
            var light = bullet.AttachedLight.Value;
            light.Position = bullet.Position;
            _giSystem.RegisterLight(light);
        }
    }

    // Register bullet distortion sources (Phase 2 integration)
    foreach (var bullet in _bulletManager.PlayerBullets)
    {
        if (bullet.IsActive)
        {
            var distortion = bullet.GetDistortionSource();
            if (distortion.HasValue)
            {
                _giSystem.RegisterDistortionSource(distortion.Value);
            }
        }
    }

    // Enemy bullets can also emit distortion
    foreach (var bullet in _bulletManager.EnemyBullets)
    {
        if (bullet.IsActive)
        {
            var distortion = bullet.GetDistortionSource();
            if (distortion.HasValue)
            {
                _giSystem.RegisterDistortionSource(distortion.Value);
            }
        }
    }
}
```

---

## Task 5: Update GITestGame with Distortion Demo

### 5.1 Add distortion toggle and demonstration

**File**: `examples/GITest/GITestGame.cs`

Add fields after the projectile fields (around line 52):

```csharp
// Phase 2 Distortion Features
private bool _enableDistortion = true;
private int _distortionMode = 0; // 0=none, 1=heat shimmer, 2=gravity lens
private static readonly string[] DistortionModeNames = { "None", "HeatShimmer", "GravityLens" };
```

### 5.2 Add distortion keyboard controls to Update

**File**: `examples/GITest/GITestGame.cs`

Add in the Update method after the projectile controls:

```csharp
// D to toggle distortion on/off
if (keyboard.IsKeyDown(Keys.D) && !_prevKeyboard.IsKeyDown(Keys.D))
{
    _enableDistortion = !_enableDistortion;
    Console.WriteLine($"[GITest] Distortion: {_enableDistortion}");
}

// G to cycle distortion mode for projectile
if (keyboard.IsKeyDown(Keys.G) && !_prevKeyboard.IsKeyDown(Keys.G))
{
    _distortionMode = (_distortionMode + 1) % DistortionModeNames.Length;
    Console.WriteLine($"[GITest] Projectile Distortion: {DistortionModeNames[_distortionMode]}");
}
```

### 5.3 Update debug info string

**File**: `examples/GITest/GITestGame.cs`

Update the `_debugInfo` assignment to include distortion info:

```csharp
_debugInfo = $"=== PHASE 1 & 2 GI TEST ===\n" +
             $"Shadow Tint: {ShadowTintNames[_shadowTintMode]} (T) - shadows get colored\n" +
             $"{aoInfo}\n" +
             $"Flicker: {_flickerAmount:F2} (+/-) | Projectile: {(_projectileActive ? "ACTIVE" : "P to spawn")}\n" +
             $"Distortion: {(_enableDistortion ? "ON" : "OFF")}(D) | Mode: {DistortionModeNames[_distortionMode]}(G)\n" +
             $"---\n" +
             $"GPU:{_useGpuShader} Shd:{_enableShadows}(H) AO:{_enableAO}(A) Vol:{_enableVolumetrics}(F)\n" +
             $"View: Tab=Light B=Bounce S=Shadow O=AO M=Occluder V=Vol\n" +
             $"Light: 1-4=color Up/Down=radius | Mouse=position";
```

### 5.4 Register distortion source for projectile

**File**: `examples/GITest/GITestGame.cs`

Add in the Draw method after registering the projectile light:

```csharp
// Register projectile distortion if active and distortion enabled
if (_projectileActive && _enableDistortion && _distortionMode > 0)
{
    var distortion = _distortionMode switch
    {
        1 => DistortionSource.CreateHeatShimmer(_projectilePos, 80f, 0.4f),
        2 => DistortionSource.CreateGravityLens(_projectilePos, 100f, 0.5f),
        _ => (DistortionSource?)null
    };

    if (distortion.HasValue)
    {
        _giSystem.RegisterDistortionSource(distortion.Value);
    }
}
```

### 5.5 Add static distortion test source at mouse position

**File**: `examples/GITest/GITestGame.cs`

Add after the projectile distortion registration:

```csharp
// Also register distortion at mouse position for testing (weaker)
if (_enableDistortion && _distortionMode > 0)
{
    var mouseDistortion = _distortionMode switch
    {
        1 => DistortionSource.CreateHeatShimmer(_lightPosition, 120f, 0.25f),
        2 => DistortionSource.CreateGravityLens(_lightPosition, 150f, 0.3f),
        _ => (DistortionSource?)null
    };

    if (mouseDistortion.HasValue)
    {
        _giSystem.RegisterDistortionSource(mouseDistortion.Value);
    }
}
```

### 5.6 Call distortion render pass

**File**: `examples/GITest/GITestGame.cs`

Add after the volumetric pass in the Draw method (around line 414):

```csharp
// 7. Render distortion pass (Phase 2)
if (_enableDistortion)
{
    _giSystem.RenderDistortionPass(_spriteBatch);
}
```

### 5.7 Apply distortion in composite

**File**: `examples/GITest/GITestGame.cs`

After the volumetric buffer application, add distortion application. Find the section that applies buffers (around line 604) and add:

```csharp
// Apply distortion effect (Phase 2)
if (_enableDistortion && _giSystem.DistortionBuffer != null)
{
    // Distortion is applied as the final post-process
    // This requires drawing the current backbuffer through the distortion shader
    // For testing, we'll just show the distortion buffer overlaid
    _spriteBatch.Begin(SpriteSortMode.Immediate, BlendState.Additive, SamplerState.LinearClamp);
    _spriteBatch.Draw(
        _giSystem.DistortionBuffer,
        new Rectangle(0, 0, GraphicsDevice.Viewport.Width, GraphicsDevice.Viewport.Height),
        new Color(30, 30, 30)); // Subtle overlay
    _spriteBatch.End();
}
```

---

## Task 6: Add Distortion Buffer View Toggle

### 6.1 Add distortion buffer view flag

**File**: `examples/GITest/GITestGame.cs`

Add field after `_showVolumetricBuffer`:

```csharp
private bool _showDistortionBuffer = false;
```

### 6.2 Add keyboard toggle

**File**: `examples/GITest/GITestGame.cs`

Add in Update after the volumetric toggle:

```csharp
// X to toggle distortion buffer view
if (keyboard.IsKeyDown(Keys.X) && !_prevKeyboard.IsKeyDown(Keys.X))
    _showDistortionBuffer = !_showDistortionBuffer;
```

### 6.3 Add distortion buffer display

**File**: `examples/GITest/GITestGame.cs`

Add in the buffer display switch (after volumetric buffer display):

```csharp
else if (_showDistortionBuffer && _giSystem.DistortionBuffer != null)
{
    // Show distortion buffer (UV offset visualization)
    _spriteBatch.Begin(SpriteSortMode.Immediate, BlendState.Opaque, SamplerState.PointClamp);
    _spriteBatch.Draw(
        _giSystem.DistortionBuffer,
        new Rectangle(0, 0, GraphicsDevice.Viewport.Width, GraphicsDevice.Viewport.Height),
        Color.White);
    _spriteBatch.End();

    // Draw debug info
    if (_font != null)
    {
        _spriteBatch.Begin();
        string distInfo = $"Distortion Buffer: {_giSystem.DistortionBuffer.Width}x{_giSystem.DistortionBuffer.Height} (RG=UV offset)";
        _spriteBatch.DrawString(_font, distInfo, new Vector2(10, 10), Color.Yellow);
        _spriteBatch.End();
    }
}
```

---

## Testing Checklist

### Visual Verification

- [ ] Fire projectiles create visible heat shimmer as they move
- [ ] Heat shimmer follows projectile position smoothly
- [ ] Multiple fire projectiles create independent shimmer sources
- [ ] Gravity lens distortion pulls pixels toward center (if implemented)
- [ ] Distortion intensity scales with projectile damage/size
- [ ] GITestGame shows distortion at mouse cursor when enabled
- [ ] GITestGame shows distortion following moving projectile

### Functional Testing

- [ ] Distortion sources are properly cleared each frame
- [ ] Distortion doesn't persist after bullet despawns
- [ ] Distortion toggle (D key) enables/disables the effect
- [ ] Distortion mode cycling (G key) changes effect type
- [ ] Distortion buffer view (X key) shows UV offset visualization

### Performance Testing

- [ ] 20+ distortion sources maintain stable framerate
- [ ] Distortion pass doesn't cause noticeable frame drops
- [ ] No memory leaks from distortion source cycling

### Edge Cases

- [ ] Distortion looks correct at screen edges
- [ ] Distortion doesn't cause artifacts when sources overlap
- [ ] Distortion disables cleanly when bullet pool is cleared

---

## Console Commands for Testing

After implementation, use these console commands in GameplayScene:

```
# Enable GI with distortion
gi enable
gi distortion enable

# Spawn test fire bullets
spawn bullet fire 10
spawn bullet fire 50
spawn bullet fire 100

# Spawn test dark bullets
spawn bullet dark 50

# Toggle distortion
gi distortion toggle

# Test distortion intensity
gi distortion heat 0.5
gi distortion gravity 0.3
```

---

## GITestGame Controls Reference

After implementation, GITestGame will have these controls:

| Key | Function |
|-----|----------|
| P | Spawn/reset moving projectile |
| D | Toggle distortion on/off |
| G | Cycle distortion mode (None/HeatShimmer/GravityLens) |
| X | Show distortion buffer |
| T | Cycle shadow tint |
| C | Cycle AO tint |
| +/- | Adjust flicker amount |
| Tab | Toggle raw light buffer view |
| B | Show bounce buffer |
| S | Show shadow atlas |
| O | Show AO buffer |
| V | Show volumetric buffer |
| H | Toggle shadows |
| A | Toggle AO |
| F | Toggle volumetrics |
| 1-4 | Change light color |
| Up/Down | Adjust light radius |
| Space | Toggle GPU/CPU shader |
| ESC | Exit |

---

## Rollback Plan

If issues arise:

1. Remove IDistortionEmitter implementation from Bullet class
2. Remove distortion registration loop from GameplayScene
3. Revert GITestGame to pre-distortion state
4. Keep LightingProfiles distortion methods for future use

The changes are additive and don't break existing functionality.

---

## Dependencies

This playbook depends on:

- Phase 2 GI features being complete:
  - `Distortion.fx` shader with HeatShimmer and GravityLens techniques
  - `GISystem.RegisterDistortionSource()` method
  - `GISystem.RenderDistortionPass()` method
  - `GISystem.DistortionBuffer` render target
- Phase 1 Integration playbook (LightingProfiles.cs exists, Bullet.AttachedLight exists)

If Phase 2 GI features are incomplete, this playbook cannot be executed.
