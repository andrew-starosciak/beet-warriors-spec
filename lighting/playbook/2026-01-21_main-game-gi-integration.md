# Playbook: Main Game GI Integration

**Date**: 2026-01-21
**Priority**: High
**Estimated Effort**: Small

## Overview

Complete the GI integration in the main game by:
1. Registering player shadow caster (not just light)
2. Updating RenderSystem.CompositeGI() to apply all GI effects (bounce, AO, volumetrics)

## Prerequisites

- [x] All GPU shaders verified working in GI test scene
- [x] Player implements IGIEntity with AttachedLight and GetShadowCaster()
- [x] GameplayScene registers player light

## Tasks

### Task 1: Register Player Shadow Caster

**File**: `src/BeetWarriors/Scenes/GameplayScene.cs`

After registering the player light (line 410), also register the shadow caster:

```csharp
// Register player light for GI system
if (_giSystem != null && _giSystem.IsEnabled && _entities.Player?.AttachedLight != null)
{
    _giSystem.RegisterLight(_entities.Player.AttachedLight.Value);

    // Also register player shadow caster for self-shadowing
    var shadowCaster = _entities.Player.GetShadowCaster();
    if (shadowCaster.HasValue)
    {
        _giSystem.RegisterShadowCaster(shadowCaster.Value);
    }
}
```

### Task 2: Update RenderSystem.CompositeGI()

**File**: `src/BeetWarriors/Rendering/RenderSystem.cs`

The current implementation only applies light buffer. Update to apply all GI effects:

```csharp
public void CompositeGI()
{
    if (!_giEnabled || _giSystem == null || !_giSystem.IsEnabled)
        return;

    if (_giSystem.LightBuffer == null)
        return;

    var destRect = new Rectangle(0, 0, NativeWidth, NativeHeight);

    // Multiplicative blend for lighting and AO
    var multiplyBlend = new BlendState
    {
        ColorBlendFunction = BlendFunction.Add,
        ColorSourceBlend = Blend.DestinationColor,
        ColorDestinationBlend = Blend.Zero,
        AlphaBlendFunction = BlendFunction.Add,
        AlphaSourceBlend = Blend.One,
        AlphaDestinationBlend = Blend.Zero
    };

    // 1. MULTIPLICATIVE LIGHT PASS: Darken unlit areas
    _spriteBatch.Begin(SpriteSortMode.Immediate, multiplyBlend, SamplerState.LinearClamp);
    _spriteBatch.Draw(_giSystem.LightBuffer, destRect, Color.White);
    _spriteBatch.End();

    // 2. ADDITIVE GLOW PASS: Makes lit areas brighter
    _spriteBatch.Begin(SpriteSortMode.Immediate, BlendState.Additive, SamplerState.LinearClamp);
    _spriteBatch.Draw(_giSystem.LightBuffer, destRect, new Color(60, 60, 60));
    _spriteBatch.End();

    // 3. BOUNCE LIGHTING: Color bleeding effect (additive)
    if (_giSystem.BounceBuffer != null)
    {
        _spriteBatch.Begin(SpriteSortMode.Immediate, BlendState.Additive, SamplerState.LinearClamp);
        _spriteBatch.Draw(_giSystem.BounceBuffer, destRect, new Color(76, 76, 76)); // ~0.3 strength
        _spriteBatch.End();
    }

    // 4. AMBIENT OCCLUSION: Darken corners/edges (multiplicative)
    if (_giSystem.AOBuffer != null)
    {
        _spriteBatch.Begin(SpriteSortMode.Immediate, multiplyBlend, SamplerState.LinearClamp);
        _spriteBatch.Draw(_giSystem.AOBuffer, destRect, Color.White);
        _spriteBatch.End();
    }

    // 5. VOLUMETRICS: Fog and light shafts (additive)
    if (_giSystem.VolumetricBuffer != null)
    {
        _spriteBatch.Begin(SpriteSortMode.Immediate, BlendState.Additive, SamplerState.LinearClamp);
        _spriteBatch.Draw(_giSystem.VolumetricBuffer, destRect, Color.White);
        _spriteBatch.End();
    }
}
```

### Task 3: Test in Main Game

1. Run the game: `dotnet run --project src/BeetWarriors`
2. Start gameplay
3. Verify player has visible light glow around them
4. Open debug console (tilde) and type `gi on` if needed
5. Verify console remains visible after enabling GI
6. Check for bounce lighting (subtle color bleeding)
7. Check for AO darkening near edges

## Verification

- [ ] Player light visible in gameplay
- [ ] Player casts shadow (self-shadowing)
- [ ] Bounce lighting visible (color bleeding)
- [ ] AO darkening visible near obstacles
- [ ] Debug console works with GI enabled
- [ ] No performance issues

## Notes

- The player light is configured via `game_config.json` at `lighting.playerGlowRadius`
- Default radius is 200f with warm orange-amber color
- Light has 15% flicker at 6Hz for torch effect
