# Rendering System - Implementation Progress

## Status: Phase 1.5 Complete

## Progress: 20/20 work items complete

## Playbook Status

| Playbook | Status | Date |
|----------|--------|------|
| 2026-01-17_basic-sprites.md | [x] Complete | 2026-01-17 |
| 2026-01-18_native-resolution.md | [x] Complete | 2026-01-18 |
| 2026-01-18_prototype-asset-integration.md | [x] Complete | 2026-01-18 |

## Completed Work

### Phase 1.5: Prototype Asset Integration (2026-01-18)

Replaced colored rectangle placeholders with actual sprite textures for projectiles, pickups, and enemies.

**New Files Created:**
- `src/BeetWarriors/Bullets/ProjectileSprites.cs` - Static sprite helper for projectile textures
- `src/BeetWarriors/Pickups/PickupSprites.cs` - Static sprite helper for pickup textures
- `src/BeetWarriors/Entities/EnemySprites.cs` - Enemy type to sprite sheet mapping

**RenderSystem Changes:**
- `DrawBullet()`: Now draws weapon-specific sprites with rotation support, falls back to colored rectangles
- `DrawPickup()`: Now draws type-specific sprites with bobbing animation, size scaling, and gold tint for HealthFull
- Added `_totalTime` field and `UpdateTime()` method for pickup animations

**EntityManager Changes:**
- Both `SpawnEnemy()` overloads now use `EnemySprites.GetSpriteSheetName()` for type-specific visuals
- Swarmer/Normal enemies use "enemy_goblin" sprite
- Ranged/Tank/Elite/Boss enemies use "enemy_skeleton" sprite

**GameplayScene Changes:**
- Added sprite helper loading in `LoadContent()`: ProjectileSprites, PickupSprites, UISprites
- Added `_renderer.UpdateTime()` call before drawing pickups
- Added sprite helper unloading in `UnloadContent()`

### Phase 1.4: Native Resolution Rendering (2026-01-18)

Switched from render target scaling (640x360 → screen) to native resolution rendering. RenderSystem now draws directly to the backbuffer using reference-to-screen transform matrices.

**Architecture Change:**
- OLD: Game Logic (640x360) → RenderTarget2D (640x360) → Scale to screen
- NEW: Game Logic (reference coords 1920x1080) → Scale transform → Screen (native)

**RenderSystem changes:**
- Removed `_renderTarget` field and RenderTarget2D creation
- `BeginFrame()`: Clears backbuffer directly (no SetRenderTarget)
- `DrawEntities()`: Builds transform matrix (camera * scale * translation), passes to SpriteBatch.Begin()
- `DrawUI()`: Builds transform matrix (scale * translation, no camera)
- `EndFrame()`: Now a no-op (already on backbuffer)
- Updated `NativeWidth`/`NativeHeight` to use `ReferenceWidth`/`ReferenceHeight`

**Player entity changes:**
- MoveSpeed: 150 → 450 (3x for reference resolution)
- HitboxRadius: 12 → 36 (3x for reference resolution)

**Camera2D changes:**
- Uses ReferenceWidth/Height (1920x1080)
- WorldBounds: 2000x1124 → 6000x3372 (3x)
- MaxShakeOffset: 8 → 24 (3x)

**EntityManager changes:**
- PlayfieldBounds: 384x216 → 1920x1080

### Phase 1.3: Basic Sprites (2026-01-17)

1. **RenderTarget2D** - Native resolution render target (superseded by Phase 1.4)
2. **RenderSystem** - Layer-based rendering framework
3. **Player placeholder** - White rectangle with gray invincibility flash
4. **Pixel-perfect scaling** - Point sampling with letterboxing
5. **Game1 integration** - BeginFrame/DrawEntities/EndFrame pattern

## Files Created

- `src/BeetWarriors/Rendering/RenderLayer.cs`
- `src/BeetWarriors/Rendering/RenderSystem.cs`

## Files Modified

- `src/BeetWarriors/Game1.cs` - Added RenderSystem integration

## Integration Notes

- EntityManager provides entities for drawing
- RenderSystem uses native resolution constants
- Window size: 1152x648 (3x native)
- Player renders as 24x24 green square (HitboxRadius * 2)

## Deferred Items

| Feature | Phase | Notes |
|---------|-------|-------|
| Sprite atlas | 2+ | Load texture atlases |
| HUD | 2.4+ | HP bar, XP bar, weapon slots |
| Damage numbers | 2.6 | Floating text |
| Post-processing | 8.4 | Bloom, vignette |
| Screen effects | 8.5 | Shake, flash |
