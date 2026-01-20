# Particle System Implementation Playbook
**Date:** 2026-01-18
**Phase:** 1.5 - Runtime Systems

## Overview
Implementation of the particle system for Beet Warriors engine using MonoGame.Extended particle capabilities.

## Tasks Completed

### 1. Create Particles Directory Structure
- [x] Created `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Particles/` directory
- [x] Created `ParticleManager.cs` with stub implementation

### 2. ParticleManager Public API
The ParticleManager provides the following public interface:

```csharp
public class ParticleManager : IDisposable
{
    // Initialization
    public void Initialize(GraphicsDevice graphicsDevice);

    // Event subscription for automatic triggering
    public void SubscribeToEvents();
    public void UnsubscribeFromEvents();

    // Manual effect triggering
    public void TriggerEffect(string effectName, Vector2 position);
    public void TriggerDeathEffect(Vector2 position, bool isElite = false, bool isBoss = false);

    // Update/Draw cycle
    public void Update(GameTime gameTime);
    public void Draw(SpriteBatch spriteBatch);

    // Performance monitoring
    public int GetActiveParticleCount();
}
```

### 3. Event Integration
ParticleManager subscribes to these game events:
- `EnemyKilledEvent` - triggers death effects at enemy position
- `PlayerDamagedEvent` - triggers hit effects
- `WeaponEvolvedEvent` - triggers evolution sparkle effects
- `BossKilledEvent` - triggers large boss death effects

### 4. GameplayScene Integration
- [x] Added `_particles` field to GameplayScene
- [x] Initialize ParticleManager in `Initialize()`
- [x] Call `Initialize(GraphicsDevice)` and `SubscribeToEvents()` in `LoadContent()`
- [x] Call `Update(gameTime)` in scene update loop
- [x] Clean up with `Dispose()` in `UnloadContent()`

### 5. RenderSystem Integration
- [x] Added optional `ParticleManager` parameter to `DrawEntities()`
- [x] Particles are drawn after entities but before UI (effects layer)
- [x] Uses camera transform for world-space positioning

## Effect Presets (Documented for Future Implementation)

The following effect presets should be implemented when the MonoGame.Extended particle API is clarified:

| Effect Name | Description | Use Case |
|-------------|-------------|----------|
| `enemy_death` | Orange/red burst, 10-15 particles | Regular enemy deaths |
| `elite_death` | Purple burst, 25-35 particles + sparkles | Elite enemy deaths |
| `boss_death` | Large explosion, 50-70 particles + secondary | Boss deaths |
| `weapon_evolution` | Golden sparkles with upward drift | Weapon evolution moment |
| `xp_collect` | Green sparkle trail | XP orb collection |
| `player_hit` | Red flash particles | Player taking damage |

## Technical Notes

### MonoGame.Extended 5.x API Issue
The MonoGame.Extended 5.3.1 package's particle API differs from the documented API. The following classes referenced in documentation were not found in the 5.3.1 package:
- `ParticleReleaseParameters`
- `ParticleInt32Parameter`
- `ParticleFloatParameter`
- `ParticleColorParameter`
- `ParticleVector2Parameter`

**Resolution:** The implementation currently uses a stub that maintains the public API for build compatibility. When the actual MonoGame.Extended particle API is determined, the stub methods should be replaced with actual particle effect creation and management.

### Files Modified
1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Particles/ParticleManager.cs` - New file
2. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/GameplayScene.cs` - Integration
3. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/RenderSystem.cs` - Draw support

## Verification
- [x] Project builds successfully with 0 errors
- [x] All public API methods are documented
- [x] Event subscriptions are properly managed (subscribe/unsubscribe)
- [x] IDisposable pattern implemented correctly

## Next Steps (Future Work)
1. Determine correct MonoGame.Extended 5.x particle API through GitHub source inspection
2. Implement actual particle effect creation in the stub methods
3. Add particle effect loading from JSON/XML files (MonoGame.Extended 5.1+ supports this)
4. Consider creating custom particle system if MonoGame.Extended proves incompatible
