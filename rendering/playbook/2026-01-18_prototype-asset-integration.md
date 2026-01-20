# Playbook: Phase 1.5 - Prototype Asset Integration

**Date**: 2026-01-18
**Spec**: rendering
**Goal**: Replace colored rectangle placeholders with actual sprite textures for projectiles, pickups, and enemies.

## Overview

This playbook creates static sprite helper classes (following the `UISprites.cs` pattern) and updates rendering/spawning code to use actual textures instead of colored rectangles.

## Prerequisites

- All asset textures are already loaded in `Content.mgcb`:
  - Projectiles: `bullet_pea`, `bullet_carrot`, `bullet_tomato`, `bullet_lettuce`, `bullet_onion`, `bullet_radish`, `bullet_corn`, `bullet_basic`
  - Pickups: `xp_small`, `xp_medium`, `xp_large`, `health_drop`
  - Enemy sprites: `enemy_goblin`, `enemy_skeleton` (already loaded for animations)

---

## Task 1: Create ProjectileSprites.cs

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Bullets/ProjectileSprites.cs`

Create a static helper class that maps weapon types to projectile textures.

```csharp
using Microsoft.Xna.Framework.Content;
using Microsoft.Xna.Framework.Graphics;
using BeetWarriors.Weapons;

namespace BeetWarriors.Bullets;

/// <summary>
/// Static helper class for loading and accessing projectile sprite textures.
/// Maps weapon types to their corresponding bullet textures.
/// </summary>
public static class ProjectileSprites
{
    #region Asset Path Constants

    public const string BulletBasic = "Sprites/Projectiles/bullet_basic";
    public const string BulletPea = "Sprites/Projectiles/bullet_pea";
    public const string BulletCarrot = "Sprites/Projectiles/bullet_carrot";
    public const string BulletTomato = "Sprites/Projectiles/bullet_tomato";
    public const string BulletLettuce = "Sprites/Projectiles/bullet_lettuce";
    public const string BulletOnion = "Sprites/Projectiles/bullet_onion";
    public const string BulletRadish = "Sprites/Projectiles/bullet_radish";
    public const string BulletCorn = "Sprites/Projectiles/bullet_corn";

    #endregion

    #region Loaded Textures

    private static Dictionary<string, Texture2D>? _textures;
    private static Texture2D? _defaultTexture;

    #endregion

    /// <summary>
    /// Whether the projectile sprites have been loaded.
    /// </summary>
    public static bool IsLoaded { get; private set; }

    /// <summary>
    /// Loads all projectile sprite textures from the content manager.
    /// Call this during scene initialization after ContentManager is ready.
    /// </summary>
    /// <param name="content">The content manager to load textures from.</param>
    public static void LoadContent(ContentManager content)
    {
        if (IsLoaded) return;

        _defaultTexture = content.Load<Texture2D>(BulletBasic);

        _textures = new Dictionary<string, Texture2D>
        {
            [nameof(WeaponType.PeaShooter)] = content.Load<Texture2D>(BulletPea),
            [nameof(WeaponType.BeetBlade)] = content.Load<Texture2D>(BulletBasic), // Melee uses default
            [nameof(WeaponType.CarrotMissiles)] = content.Load<Texture2D>(BulletCarrot),
            [nameof(WeaponType.TomatoSplat)] = content.Load<Texture2D>(BulletTomato),
            [nameof(WeaponType.LettuceShield)] = content.Load<Texture2D>(BulletLettuce),
            [nameof(WeaponType.OnionTears)] = content.Load<Texture2D>(BulletOnion),
            [nameof(WeaponType.RadishSpin)] = content.Load<Texture2D>(BulletRadish),
            [nameof(WeaponType.CornCobLauncher)] = content.Load<Texture2D>(BulletCorn),
        };

        IsLoaded = true;
    }

    /// <summary>
    /// Gets the texture for a bullet based on its source weapon type.
    /// </summary>
    /// <param name="sourceWeapon">The weapon type name that spawned the bullet.</param>
    /// <returns>The appropriate texture, or the default texture if not found.</returns>
    public static Texture2D? GetTexture(string? sourceWeapon)
    {
        if (!IsLoaded)
            return null;

        if (sourceWeapon != null && _textures != null && _textures.TryGetValue(sourceWeapon, out var texture))
        {
            return texture;
        }

        return _defaultTexture;
    }

    /// <summary>
    /// Unloads all projectile sprite textures. Called when the scene is unloading.
    /// </summary>
    public static void UnloadContent()
    {
        _textures = null;
        _defaultTexture = null;
        IsLoaded = false;
    }
}
```

### Verification
- File compiles: `dotnet build src/BeetWarriors`
- Check for no errors related to ProjectileSprites

---

## Task 2: Create PickupSprites.cs

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Pickups/PickupSprites.cs`

Create a static helper class that maps pickup types to textures.

```csharp
using Microsoft.Xna.Framework.Content;
using Microsoft.Xna.Framework.Graphics;

namespace BeetWarriors.Pickups;

/// <summary>
/// Static helper class for loading and accessing pickup sprite textures.
/// Maps pickup types to their corresponding textures.
/// </summary>
public static class PickupSprites
{
    #region Asset Path Constants

    public const string XpSmall = "Sprites/Pickups/xp_small";
    public const string XpMedium = "Sprites/Pickups/xp_medium";
    public const string XpLarge = "Sprites/Pickups/xp_large";
    public const string HealthDrop = "Sprites/Pickups/health_drop";

    #endregion

    #region Loaded Textures

    private static Dictionary<PickupType, Texture2D>? _textures;

    #endregion

    /// <summary>
    /// Whether the pickup sprites have been loaded.
    /// </summary>
    public static bool IsLoaded { get; private set; }

    /// <summary>
    /// Loads all pickup sprite textures from the content manager.
    /// Call this during scene initialization after ContentManager is ready.
    /// </summary>
    /// <param name="content">The content manager to load textures from.</param>
    public static void LoadContent(ContentManager content)
    {
        if (IsLoaded) return;

        _textures = new Dictionary<PickupType, Texture2D>
        {
            [PickupType.XPSmall] = content.Load<Texture2D>(XpSmall),
            [PickupType.XPMedium] = content.Load<Texture2D>(XpMedium),
            [PickupType.XPLarge] = content.Load<Texture2D>(XpLarge),
            [PickupType.HealthSmall] = content.Load<Texture2D>(HealthDrop),
            [PickupType.HealthLarge] = content.Load<Texture2D>(HealthDrop),
            [PickupType.HealthFull] = content.Load<Texture2D>(HealthDrop),
        };

        IsLoaded = true;
    }

    /// <summary>
    /// Gets the texture for a pickup based on its type.
    /// </summary>
    /// <param name="type">The pickup type.</param>
    /// <returns>The appropriate texture, or null if not loaded.</returns>
    public static Texture2D? GetTexture(PickupType type)
    {
        if (!IsLoaded || _textures == null)
            return null;

        return _textures.TryGetValue(type, out var texture) ? texture : null;
    }

    /// <summary>
    /// Unloads all pickup sprite textures. Called when the scene is unloading.
    /// </summary>
    public static void UnloadContent()
    {
        _textures = null;
        IsLoaded = false;
    }
}
```

### Verification
- File compiles: `dotnet build src/BeetWarriors`
- Check for no errors related to PickupSprites

---

## Task 3: Create EnemySprites.cs

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Entities/EnemySprites.cs`

Create a static helper class that maps enemy types to sprite sheet names.

```csharp
namespace BeetWarriors.Entities;

/// <summary>
/// Static helper class for mapping enemy types to sprite sheet names.
/// Used by EntityManager when spawning enemies to select the appropriate animation.
/// </summary>
public static class EnemySprites
{
    private static readonly Dictionary<EnemyType, string> _spriteSheets = new()
    {
        [EnemyType.Swarmer] = "enemy_goblin",
        [EnemyType.Normal] = "enemy_goblin",
        [EnemyType.Ranged] = "enemy_skeleton",
        [EnemyType.Tank] = "enemy_skeleton",
        [EnemyType.Elite] = "enemy_skeleton",
        [EnemyType.Boss] = "enemy_skeleton",
    };

    /// <summary>
    /// Gets the sprite sheet name for a given enemy type.
    /// </summary>
    /// <param name="type">The enemy type.</param>
    /// <returns>The sprite sheet name to use for this enemy type.</returns>
    public static string GetSpriteSheetName(EnemyType type)
    {
        return _spriteSheets.TryGetValue(type, out var name) ? name : "enemy_goblin";
    }
}
```

### Verification
- File compiles: `dotnet build src/BeetWarriors`
- Check for no errors related to EnemySprites

---

## Task 4: Update RenderSystem.DrawBullet()

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/RenderSystem.cs`

Update the `DrawBullet` method to use sprites instead of colored rectangles.

### Step 4.1: Add using statement at top of file

Find the using statements block (lines 1-13) and add:
```csharp
using BeetWarriors.Bullets;
```

Note: `BeetWarriors.Bullets` may already be imported. Check first.

### Step 4.2: Replace DrawBullet method

Replace the existing `DrawBullet` method (lines 176-189) with:

```csharp
    /// <summary>
    /// Draw a single bullet using its weapon-specific sprite.
    /// Falls back to colored rectangle if texture is not available.
    /// </summary>
    private void DrawBullet(Bullet bullet, Color color)
    {
        var texture = ProjectileSprites.GetTexture(bullet.SourceWeapon);

        if (texture != null)
        {
            // Draw sprite with rotation centered on position
            var origin = new Vector2(texture.Width / 2f, texture.Height / 2f);
            _spriteBatch.Draw(
                texture,
                bullet.Position,
                null,
                color,
                bullet.Rotation,
                origin,
                bullet.Scale,
                SpriteEffects.None,
                0f);
        }
        else
        {
            // Fallback: draw colored rectangle
            int size = (int)(bullet.HitboxRadius * 2);
            var rect = new Rectangle(
                (int)(bullet.Position.X - bullet.HitboxRadius),
                (int)(bullet.Position.Y - bullet.HitboxRadius),
                size,
                size);

            _spriteBatch.Draw(_pixelTexture, rect, color);
        }
    }
```

### Verification
- File compiles: `dotnet build src/BeetWarriors`
- No compile errors in RenderSystem.cs

---

## Task 5: Update RenderSystem.DrawPickup()

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/RenderSystem.cs`

Update the `DrawPickup` method to use sprites with a bobbing animation effect.

### Step 5.1: Add totalTime field to RenderSystem

Add a field to track total time for animations. Near line 33, after `private Texture2D _pixelTexture;`, add:

```csharp
    private float _totalTime;
```

### Step 5.2: Add UpdateTime method

Add a method to update the total time. Add after the constructor (around line 45):

```csharp
    /// <summary>
    /// Update the total time for animation effects.
    /// Call this each frame before drawing pickups.
    /// </summary>
    public void UpdateTime(float totalTime)
    {
        _totalTime = totalTime;
    }
```

### Step 5.3: Replace DrawPickup method

Replace the existing `DrawPickup` method (lines 231-255) with:

```csharp
    /// <summary>
    /// Draw a single pickup using its type-specific sprite with bobbing animation.
    /// Falls back to colored rectangle if texture is not available.
    /// </summary>
    private void DrawPickup(Pickup pickup)
    {
        var texture = PickupSprites.GetTexture(pickup.Type);

        if (texture != null)
        {
            // Calculate bobbing offset using sine wave
            float bob = MathF.Sin(_totalTime * 3f + pickup.Position.X * 0.1f) * 4f;

            // Scale based on pickup type
            float scale = pickup.Type switch
            {
                PickupType.XPSmall => 1f,
                PickupType.XPMedium => 1.25f,
                PickupType.XPLarge => 1.5f,
                PickupType.HealthSmall => 1f,
                PickupType.HealthLarge => 1.5f,
                PickupType.HealthFull => 2f,
                _ => 1f
            };

            // Gold tint for HealthFull (rare/special)
            Color tint = pickup.Type == PickupType.HealthFull ? Color.Gold : Color.White;

            // Draw sprite centered with bobbing offset
            var origin = new Vector2(texture.Width / 2f, texture.Height / 2f);
            var position = new Vector2(pickup.Position.X, pickup.Position.Y + bob);

            _spriteBatch.Draw(
                texture,
                position,
                null,
                tint,
                0f,
                origin,
                scale,
                SpriteEffects.None,
                0f);
        }
        else
        {
            // Fallback: draw colored rectangle
            Color color = pickup.Type switch
            {
                PickupType.XPSmall => Color.LightBlue,
                PickupType.XPMedium => Color.Blue,
                PickupType.XPLarge => Color.Purple,
                PickupType.HealthSmall => Color.LightGreen,
                PickupType.HealthLarge => Color.Green,
                PickupType.HealthFull => Color.Gold,
                _ => Color.White
            };

            int size = (int)(pickup.HitboxRadius * 2);
            var rect = new Rectangle(
                (int)(pickup.Position.X - pickup.HitboxRadius),
                (int)(pickup.Position.Y - pickup.HitboxRadius),
                size,
                size);

            _spriteBatch.Draw(_pixelTexture, rect, color);
        }
    }
```

### Verification
- File compiles: `dotnet build src/BeetWarriors`
- No compile errors in RenderSystem.cs

---

## Task 6: Update EntityManager.SpawnEnemy()

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Entities/EntityManager.cs`

Update both `SpawnEnemy` overloads to use `EnemySprites` for sprite sheet selection.

### Step 6.1: Update first SpawnEnemy overload (lines 191-211)

Replace the hardcoded `"enemy_goblin"` with dynamic sprite sheet lookup.

Find this block:
```csharp
        // Initialize animation if factory is available
        if (_animationFactory != null && _animationFactory.HasSpriteSheet("enemy_goblin"))
        {
            var sprite = _animationFactory.CreateSprite("enemy_goblin", AnimationNames.Walk);
            enemy.InitializeAnimation(sprite);
        }
```

Replace with:
```csharp
        // Initialize animation if factory is available
        string sheetName = EnemySprites.GetSpriteSheetName(type);
        if (_animationFactory != null && _animationFactory.HasSpriteSheet(sheetName))
        {
            var sprite = _animationFactory.CreateSprite(sheetName, AnimationNames.Walk);
            enemy.InitializeAnimation(sprite);
        }
```

### Step 6.2: Update second SpawnEnemy overload (lines 219-239)

Find this block:
```csharp
        // Initialize animation if factory is available
        if (_animationFactory != null && _animationFactory.HasSpriteSheet("enemy_goblin"))
        {
            var sprite = _animationFactory.CreateSprite("enemy_goblin", AnimationNames.Walk);
            enemy.InitializeAnimation(sprite);
        }
```

Replace with:
```csharp
        // Initialize animation if factory is available
        string sheetName = EnemySprites.GetSpriteSheetName(definition.Type);
        if (_animationFactory != null && _animationFactory.HasSpriteSheet(sheetName))
        {
            var sprite = _animationFactory.CreateSprite(sheetName, AnimationNames.Walk);
            enemy.InitializeAnimation(sprite);
        }
```

### Verification
- File compiles: `dotnet build src/BeetWarriors`
- No compile errors in EntityManager.cs

---

## Task 7: Load Sprites in GameplayScene.LoadContent()

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/GameplayScene.cs`

Initialize the sprite helpers during scene loading.

### Step 7.1: Add LoadContent calls

Find the animation factory initialization section (around line 158-196) and add the sprite loading calls after the skeleton sprite sheet registration. Insert after line 189 (after `_entities.SetAnimationFactory(_animationFactory);` and before `#if DEBUG`):

```csharp
        // Load sprite helpers for rendering
        ProjectileSprites.LoadContent(Content);
        PickupSprites.LoadContent(Content);
        if (!UISprites.IsLoaded)
        {
            UISprites.LoadContent(Content);
        }
```

### Step 7.2: Update Draw to pass totalTime

In the `Draw` method, before `_renderer.DrawPickups()`, add a call to update the time:

Find line ~373:
```csharp
        // Draw pickups
        _renderer.DrawPickups(_pickupManager, _camera);
```

Change to:
```csharp
        // Update time for pickup bobbing animation
        _renderer.UpdateTime((float)gameTime.TotalGameTime.TotalSeconds);

        // Draw pickups
        _renderer.DrawPickups(_pickupManager, _camera);
```

### Step 7.3: Add UnloadContent calls (optional but good practice)

In `UnloadContent()`, before `base.UnloadContent();` (around line 444), add:

```csharp
        // Unload sprite helpers
        ProjectileSprites.UnloadContent();
        PickupSprites.UnloadContent();
```

### Verification
- File compiles: `dotnet build src/BeetWarriors`
- No compile errors in GameplayScene.cs

---

## Task 8: Final Build and Test

### Step 8.1: Full Build
```bash
dotnet build src/BeetWarriors
```

Should complete with 0 errors.

### Step 8.2: Run Game
```bash
dotnet run --project src/BeetWarriors
```

### Step 8.3: Visual Verification Checklist

- [ ] **Projectiles**: Player fires sprite projectiles (not cyan rectangles)
- [ ] **Projectile Rotation**: Bullets rotate to face their movement direction
- [ ] **XP Orbs**: XP pickups appear as blue gems with subtle bobbing animation
- [ ] **XP Scaling**: Medium XP orbs are slightly larger than small, large orbs are noticeably bigger
- [ ] **Health Drops**: Health pickups appear as red hearts
- [ ] **Health Full**: Full heal pickups have a gold tint
- [ ] **Swarmer/Normal Enemies**: Use Goblin sprite sheet (green)
- [ ] **Ranged/Tank/Elite/Boss Enemies**: Use Skeleton sprite sheet (white/gray)

### Step 8.4: Use Debug Commands for Testing

If debug mode is enabled (`#if DEBUG`):
- Press backtick (`) to open debug console
- Type `spawn goblin` to spawn a Swarmer enemy (should use goblin sprite)
- Type `spawn skeleton` to spawn a Ranged enemy (should use skeleton sprite)
- Type `spawn xp` to spawn XP orbs (should use gem sprites with bobbing)

---

## Files Changed Summary

| File | Change Type | Description |
|------|-------------|-------------|
| `src/BeetWarriors/Bullets/ProjectileSprites.cs` | **NEW** | Static sprite helper for projectile textures |
| `src/BeetWarriors/Pickups/PickupSprites.cs` | **NEW** | Static sprite helper for pickup textures |
| `src/BeetWarriors/Entities/EnemySprites.cs` | **NEW** | Enemy type to sprite sheet mapping |
| `src/BeetWarriors/Rendering/RenderSystem.cs` | **MODIFY** | Updated `DrawBullet()` and `DrawPickup()` methods |
| `src/BeetWarriors/Entities/EntityManager.cs` | **MODIFY** | Updated both `SpawnEnemy()` overloads |
| `src/BeetWarriors/Scenes/GameplayScene.cs` | **MODIFY** | Added sprite loading and time update calls |

---

## Completion Criteria

This playbook is complete when:

1. All three new sprite helper classes are created and compile without errors
2. `RenderSystem.DrawBullet()` draws weapon-specific sprites with rotation
3. `RenderSystem.DrawPickup()` draws pickup-specific sprites with bobbing animation
4. `EntityManager.SpawnEnemy()` uses `EnemySprites` to select appropriate sprite sheets
5. Game runs and visual verification checklist passes
6. No colored rectangles appear for projectiles, pickups, or enemies (unless textures fail to load)
