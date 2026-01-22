# Playbook: Phase 1 GI Integration

**Date**: 2026-01-21
**Status**: Ready
**Estimated Effort**: 4-6 hours
**Prerequisites**: Phase 1 GI features complete (shadow tinting, GPU flickering, AO tinting)

## Overview

This playbook connects the completed Phase 1 GI features (shadow tinting, GPU flickering, AO tinting) to actual gameplay entities. After completion, fire projectiles will emit orange flickering light with orange-tinted shadows, ice projectiles will emit steady blue light with blue-tinted shadows, and player lights will adapt to equipped abilities.

## Key Files

- `src/BeetWarriors/Bullets/Bullet.cs` - Add Light attachment support
- `src/BeetWarriors/Bullets/BulletManager.cs` - Manage bullet light lifecycle
- `src/BeetWarriors/Scenes/GameplayScene.cs` - Light registration loop
- `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs` - Projectile light factory methods (new file)
- `src/BeetWarriors/Rendering/Lighting/LightingProfile.cs` - AO tint fields
- `src/BeetWarriors/Entities/Player.cs` - Enhanced player light

---

## Task 1: Add Light Attachment to Bullet Class

### 1.1 Add AttachedLight property to Bullet

**File**: `src/BeetWarriors/Bullets/Bullet.cs`

Add the following to the Visual Properties region:

```csharp
#region Lighting Properties

/// <summary>
/// Optional attached light that follows this bullet.
/// Set via LightingProfiles factory methods for fire/ice projectiles.
/// The light position is automatically synced to bullet position.
/// </summary>
public Light? AttachedLight { get; set; }

#endregion
```

### 1.2 Reset AttachedLight in OnDespawn

**File**: `src/BeetWarriors/Bullets/Bullet.cs`

Add to the `OnDespawn()` method, after the trail properties reset:

```csharp
// Reset lighting properties
AttachedLight = null;
```

### 1.3 Add using directive

**File**: `src/BeetWarriors/Bullets/Bullet.cs`

Add at the top:

```csharp
using BeetWarriors.Rendering.Lighting;
```

---

## Task 2: Create LightingProfiles Static Class

### 2.1 Create new file for projectile light profiles

**File**: `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs` (new)

```csharp
using Microsoft.Xna.Framework;

namespace BeetWarriors.Rendering.Lighting;

/// <summary>
/// Factory methods for creating pre-configured lights for projectiles and abilities.
/// These profiles use Phase 1 GI features: shadow tinting, GPU flickering.
/// </summary>
public static class LightingProfiles
{
    #region Fire Projectiles

    /// <summary>
    /// Creates a flickering orange light for fire projectiles.
    /// Features: orange base, moderate flicker, warm shadow tint.
    /// </summary>
    /// <param name="position">Initial world position (updated each frame by bullet).</param>
    /// <param name="scale">Scale multiplier for radius/intensity (default 1.0).</param>
    public static Light FireProjectile(Vector2 position, float scale = 1.0f)
    {
        return new Light
        {
            Position = position,
            Color = new Color(255, 107, 0),      // #FF6B00 - bright orange
            Radius = 40f * scale,
            Intensity = 0.6f * scale,
            Falloff = 2.0f,
            CastsShadows = true,
            ContributesToBounce = true,
            HasVolumetric = false,
            FlickerAmount = 0.3f,                // Noticeable flicker
            FlickerSpeed = 8.0f,                 // Fast fire flicker
            FlickerSeed = (float)Random.Shared.NextDouble(),
            ShadowTintColor = new Color(255, 69, 0, 102),  // #FF4500 at ~40% (102/255)
            Id = -1
        };
    }

    /// <summary>
    /// Creates a fire projectile light with custom damage scaling.
    /// Higher damage = larger, brighter light.
    /// </summary>
    public static Light FireProjectileScaled(Vector2 position, float baseDamage)
    {
        // Scale based on damage: 10 damage = 1.0x, 50 damage = 1.5x, 100 damage = 2.0x
        float scale = 1.0f + (baseDamage - 10f) / 90f * 1.0f;
        scale = MathHelper.Clamp(scale, 0.5f, 2.0f);
        return FireProjectile(position, scale);
    }

    #endregion

    #region Ice Projectiles

    /// <summary>
    /// Creates a steady blue light for ice projectiles.
    /// Features: cool blue base, minimal flicker, cold shadow tint.
    /// </summary>
    /// <param name="position">Initial world position (updated each frame by bullet).</param>
    /// <param name="scale">Scale multiplier for radius/intensity (default 1.0).</param>
    public static Light IceProjectile(Vector2 position, float scale = 1.0f)
    {
        return new Light
        {
            Position = position,
            Color = new Color(77, 204, 255),     // #4DCCFF - bright cyan-blue
            Radius = 35f * scale,
            Intensity = 0.4f * scale,
            Falloff = 2.0f,
            CastsShadows = true,
            ContributesToBounce = true,
            HasVolumetric = false,
            FlickerAmount = 0.05f,               // Very subtle shimmer
            FlickerSpeed = 2.0f,                 // Slow, icy pulse
            FlickerSeed = (float)Random.Shared.NextDouble(),
            ShadowTintColor = new Color(30, 144, 255, 77),  // #1E90FF at ~30% (77/255)
            Id = -1
        };
    }

    /// <summary>
    /// Creates an ice projectile light with custom damage scaling.
    /// </summary>
    public static Light IceProjectileScaled(Vector2 position, float baseDamage)
    {
        float scale = 1.0f + (baseDamage - 10f) / 90f * 1.0f;
        scale = MathHelper.Clamp(scale, 0.5f, 2.0f);
        return IceProjectile(position, scale);
    }

    #endregion

    #region Electric Projectiles

    /// <summary>
    /// Creates a crackling electric/lightning light.
    /// Features: bright blue-white, high flicker, no shadow tint.
    /// </summary>
    public static Light ElectricProjectile(Vector2 position, float scale = 1.0f)
    {
        return new Light
        {
            Position = position,
            Color = new Color(200, 220, 255),    // Blue-white
            Radius = 45f * scale,
            Intensity = 0.7f * scale,
            Falloff = 2.5f,                      // Faster falloff
            CastsShadows = false,                // Electric doesn't cast clean shadows
            ContributesToBounce = true,
            HasVolumetric = false,
            FlickerAmount = 0.5f,                // Heavy crackle
            FlickerSpeed = 15.0f,                // Very fast
            FlickerSeed = (float)Random.Shared.NextDouble(),
            ShadowTintColor = Color.Black,       // No tint
            Id = -1
        };
    }

    #endregion

    #region Nuclear/Poison Projectiles

    /// <summary>
    /// Creates a sickly green nuclear/poison light.
    /// Features: green glow, slow pulse, green shadow tint.
    /// </summary>
    public static Light NuclearProjectile(Vector2 position, float scale = 1.0f)
    {
        return new Light
        {
            Position = position,
            Color = new Color(100, 255, 100),    // Bright green
            Radius = 50f * scale,
            Intensity = 0.5f * scale,
            Falloff = 2.0f,
            CastsShadows = true,
            ContributesToBounce = true,
            HasVolumetric = false,
            FlickerAmount = 0.15f,               // Slow pulse
            FlickerSpeed = 3.0f,                 // Slow, ominous
            FlickerSeed = (float)Random.Shared.NextDouble(),
            ShadowTintColor = new Color(50, 100, 50, 64),  // Dark green at 25%
            Id = -1
        };
    }

    #endregion

    #region Player Lights

    /// <summary>
    /// Creates enhanced player light with ability-based customization.
    /// Call this when player equips a new ability to update their glow.
    /// </summary>
    /// <param name="position">Player position.</param>
    /// <param name="radius">Base glow radius (from config).</param>
    /// <param name="abilityType">Active ability type for color/tint customization.</param>
    public static Light PlayerLight(Vector2 position, float radius, string? abilityType = null)
    {
        // Base player light - warm torch glow
        var light = new Light
        {
            Position = position,
            Color = new Color(255, 180, 80),     // Warm orange-amber
            Radius = radius,
            Intensity = 1.0f,
            Falloff = 1.5f,
            CastsShadows = false,
            ContributesToBounce = true,
            HasVolumetric = true,
            FlickerAmount = 0.1f,                // Subtle ambient flicker
            FlickerSpeed = 3.0f,
            FlickerSeed = 0.123f,                // Fixed seed for consistent player glow
            ShadowTintColor = Color.Black,
            Id = -1
        };

        // Customize based on equipped ability
        if (abilityType != null)
        {
            switch (abilityType.ToLowerInvariant())
            {
                case "fire":
                case "flame":
                    light.Color = new Color(255, 150, 60);
                    light.FlickerAmount = 0.2f;
                    light.FlickerSpeed = 6.0f;
                    light.ShadowTintColor = new Color(80, 40, 0);
                    break;

                case "ice":
                case "frost":
                    light.Color = new Color(150, 200, 255);
                    light.FlickerAmount = 0.05f;
                    light.FlickerSpeed = 2.0f;
                    light.ShadowTintColor = new Color(0, 40, 80);
                    break;

                case "electric":
                case "lightning":
                    light.Color = new Color(200, 220, 255);
                    light.FlickerAmount = 0.3f;
                    light.FlickerSpeed = 12.0f;
                    break;

                case "poison":
                case "nuclear":
                    light.Color = new Color(150, 255, 150);
                    light.FlickerAmount = 0.1f;
                    light.FlickerSpeed = 3.0f;
                    light.ShadowTintColor = new Color(30, 60, 30);
                    break;
            }
        }

        return light;
    }

    #endregion
}
```

---

## Task 3: Add Bullet Light Registration to GameplayScene

### 3.1 Extend the GI light registration loop

**File**: `src/BeetWarriors/Scenes/GameplayScene.cs`

Find the Draw method's GI registration section (around line 621-636) and extend it:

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
}
```

---

## Task 4: Add AO Tint Fields to LightingProfile

### 4.1 Add AOTintColor and AOTintStrength to LightingProfile

**File**: `src/BeetWarriors/Rendering/Lighting/LightingProfile.cs`

Add to the Ambient Occlusion region (after AORadius):

```csharp
/// <summary>
/// AO tint color (RGB 0-1). When AOTintStrength > 0, AO outputs
/// this color instead of grayscale.
/// Example: Blue for ice biomes, purple for gas/poison areas.
/// </summary>
public Color AOTintColor { get; set; } = Color.White;

/// <summary>
/// AO tint strength (0.0 = grayscale, 1.0 = full color tint).
/// Set > 0 to enable colored AO for biome effects.
/// </summary>
public float AOTintStrength { get; set; } = 0f;
```

### 4.2 Update ToGISettings to include AO tint

**File**: `src/BeetWarriors/Rendering/Lighting/LightingProfile.cs`

In the `ToGISettings()` method, add after the existing AO settings:

```csharp
// AO tinting from profile
if (AOTintStrength > 0)
{
    settings.AOTintColor = new Vector3(
        AOTintColor.R / 255f,
        AOTintColor.G / 255f,
        AOTintColor.B / 255f);
    settings.AOTintStrength = AOTintStrength;
}
```

### 4.3 Update Lerp to include AO tint fields

**File**: `src/BeetWarriors/Rendering/Lighting/LightingProfile.cs`

In the `Lerp()` method, add in the AO section:

```csharp
// AO
AOIntensity = MathHelper.Lerp(a.AOIntensity, b.AOIntensity, t),
AORadius = MathHelper.Lerp(a.AORadius, b.AORadius, t),
AOTintColor = Color.Lerp(a.AOTintColor, b.AOTintColor, t),
AOTintStrength = MathHelper.Lerp(a.AOTintStrength, b.AOTintStrength, t),
```

---

## Task 5: Create Biome Presets with AO Tinting

### 5.1 Add ice and poison biome presets

**File**: `src/BeetWarriors/Rendering/Lighting/LightingPresets.cs`

Add new preset profiles:

```csharp
/// <summary>
/// Ice/frozen biome lighting - blue tint, cold atmosphere.
/// Uses blue AO tinting for icy corners and crevices.
/// </summary>
public static LightingProfile IceBiome { get; } = new()
{
    ProfileId = "ice_biome",
    DisplayName = "Ice Biome - Frozen",

    // Cold blue ambient
    AmbientColor = new Color(120, 150, 180),
    AmbientIntensity = 0.5f,
    AmbientGroundColor = new Color(80, 100, 140),

    // Cool tint
    GlobalLightIntensityMultiplier = 1.0f,
    GlobalShadowStrength = 1.1f,
    GlobalColorTint = new Color(220, 240, 255),
    Saturation = 0.9f,
    Contrast = 1.1f,

    // Frosty fog
    EnableFog = true,
    FogColor = new Color(180, 200, 220),
    FogDensity = 0.025f,
    FogStartDistance = 100f,
    FogEndDistance = 700f,

    // Sharp icy shadows
    ShadowSoftness = 2f,
    ShadowBias = 0.001f,
    ShadowColor = new Color(20, 40, 60, 140),

    // Blue-tinted AO for icy corners
    AOIntensity = 0.5f,
    AORadius = 18f,
    AOTintColor = new Color(100, 150, 255),  // Ice blue
    AOTintStrength = 0.6f,

    // Moderate bounce
    BounceIntensity = 0.3f,
    BounceIterations = 4,

    // Subtle volumetrics
    EnableVolumetrics = true,
    EnableLightShafts = false,
    LightShaftIntensity = 0.0f,

    QualityOverride = null
};

/// <summary>
/// Poison/gas biome lighting - sickly purple-green atmosphere.
/// Uses purple AO tinting for toxic feel.
/// </summary>
public static LightingProfile PoisonBiome { get; } = new()
{
    ProfileId = "poison_biome",
    DisplayName = "Poison Biome - Toxic",

    // Sickly green-purple ambient
    AmbientColor = new Color(80, 100, 60),
    AmbientIntensity = 0.45f,
    AmbientGroundColor = new Color(50, 70, 40),

    // Poisonous tint
    GlobalLightIntensityMultiplier = 0.95f,
    GlobalShadowStrength = 1.0f,
    GlobalColorTint = new Color(230, 255, 220),
    Saturation = 1.1f,
    Contrast = 1.0f,

    // Toxic purple fog
    EnableFog = true,
    FogColor = new Color(120, 80, 140),
    FogDensity = 0.04f,
    FogStartDistance = 50f,
    FogEndDistance = 500f,

    // Medium shadows
    ShadowSoftness = 4f,
    ShadowBias = 0.001f,
    ShadowColor = new Color(40, 20, 50, 150),

    // Purple-tinted AO for toxic corners
    AOIntensity = 0.55f,
    AORadius = 22f,
    AOTintColor = new Color(140, 80, 180),  // Toxic purple
    AOTintStrength = 0.7f,

    // Moderate bounce
    BounceIntensity = 0.25f,
    BounceIterations = 4,

    // Heavy volumetrics for gas feel
    EnableVolumetrics = true,
    EnableLightShafts = false,
    LightShaftIntensity = 0.0f,

    QualityOverride = null
};
```

### 5.2 Update GetByName to include new presets

**File**: `src/BeetWarriors/Rendering/Lighting/LightingPresets.cs`

Update the switch statement:

```csharp
public static LightingProfile GetByName(string name)
{
    return name?.ToLowerInvariant() switch
    {
        "default" => Default,
        "forest" => Forest,
        "cave" => Cave,
        "combat" => Combat,
        "boss_arena" or "bossarena" or "boss" => BossArena,
        "sunset" or "dusk" => Sunset,
        "dramatic" or "cinematic" or "full" => Dramatic,
        "ice" or "ice_biome" or "frozen" => IceBiome,
        "poison" or "poison_biome" or "toxic" or "gas" => PoisonBiome,
        _ => Default
    };
}
```

### 5.3 Update GetAllPresetNames

```csharp
public static string[] GetAllPresetNames()
{
    return new[] { "default", "forest", "cave", "combat", "boss_arena", "sunset", "dramatic", "ice_biome", "poison_biome" };
}
```

---

## Task 6: Enhance Player Light with Ability Customization

### 6.1 Add ability type tracking to Player

**File**: `src/BeetWarriors/Entities/Player.cs`

Add field after `_glowRadius`:

```csharp
// Current ability type for light customization
private string? _activeAbilityType;
```

### 6.2 Add method to set ability type

**File**: `src/BeetWarriors/Entities/Player.cs`

Add method:

```csharp
/// <summary>
/// Sets the active ability type, which customizes the player's glow.
/// Called when player equips fire/ice/etc. abilities.
/// </summary>
public void SetActiveAbilityType(string? abilityType)
{
    _activeAbilityType = abilityType;
}
```

### 6.3 Update AttachedLight property to use LightingProfiles

**File**: `src/BeetWarriors/Entities/Player.cs`

Replace the `AttachedLight` property implementation:

```csharp
/// <summary>
/// Gets the attached light for the player.
/// Color and behavior adapts to equipped ability type.
/// Returns null when player is inactive or dying.
/// </summary>
public Light? AttachedLight
{
    get
    {
        if (!IsActive || _isDying)
            return null;

        return LightingProfiles.PlayerLight(Position, _glowRadius, _activeAbilityType);
    }
}
```

### 6.4 Reset ability type in OnSpawn

**File**: `src/BeetWarriors/Entities/Player.cs`

Add to `OnSpawn()` method:

```csharp
// Reset ability type
_activeAbilityType = null;
```

---

## Task 7: Add Convenience Methods to BulletManager

### 7.1 Add fire projectile spawning with light

**File**: `src/BeetWarriors/Bullets/BulletManager.cs`

Add new methods:

```csharp
/// <summary>
/// Spawns a fire player bullet with attached flickering light.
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
        bullet.AttachedLight = LightingProfiles.FireProjectileScaled(position, baseDamage);
    }
    return bullet;
}

/// <summary>
/// Spawns an ice player bullet with attached steady blue light.
/// </summary>
public Bullet? SpawnIceBullet(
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
        bullet.AttachedLight = LightingProfiles.IceProjectileScaled(position, baseDamage);
    }
    return bullet;
}
```

### 7.2 Add using directive

**File**: `src/BeetWarriors/Bullets/BulletManager.cs`

Add at the top:

```csharp
using BeetWarriors.Rendering.Lighting;
```

---

## Testing Checklist

### Visual Verification

- [ ] Fire projectiles emit visible orange glow that follows the bullet
- [ ] Fire projectile shadows have warm orange tint
- [ ] Fire projectiles flicker noticeably
- [ ] Ice projectiles emit visible blue glow
- [ ] Ice projectile shadows have cool blue tint
- [ ] Ice projectiles have minimal/subtle flicker
- [ ] Player light changes color when ability type is set
- [ ] AO tinting is visible in ice biome preset (blue corners)
- [ ] AO tinting is visible in poison biome preset (purple corners)

### Functional Testing

- [ ] Bullet lights are properly cleaned up when bullets despawn
- [ ] Multiple projectiles on screen don't cause performance issues
- [ ] Biome lighting transitions work with AO tint fields
- [ ] Console command `gi profile ice_biome` applies blue AO tint
- [ ] Console command `gi profile poison_biome` applies purple AO tint

### Performance Testing

- [ ] 50+ lit projectiles maintain stable framerate
- [ ] No memory leaks from bullet light cycling

---

## Console Commands for Testing

After implementation, use these console commands to test:

```
# Test fire projectile lighting
gi spawn fire 100 100
spawn bullet fire

# Test ice projectile lighting
gi spawn ice 200 200
spawn bullet ice

# Test biome AO tinting
gi profile ice_biome
gi profile poison_biome
gi profile default

# Test player ability light
player ability fire
player ability ice
player ability none
```

---

## Rollback Plan

If issues arise:

1. Remove `AttachedLight` property from Bullet class
2. Remove bullet light registration loop from GameplayScene
3. Revert Player.AttachedLight to original implementation
4. Keep LightingProfiles.cs for future use

The changes are additive and don't modify existing behavior unless explicitly used.
