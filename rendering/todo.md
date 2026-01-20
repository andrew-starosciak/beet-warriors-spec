# Rendering System Todo

## Phase 1.5: Prototype Asset Integration

### Completed

- [x] **Create ProjectileSprites.cs** - Static sprite helper for projectile textures (2026-01-18)
- [x] **Create PickupSprites.cs** - Static sprite helper for pickup textures (2026-01-18)
- [x] **Create EnemySprites.cs** - Enemy type to sprite sheet mapping (2026-01-18)
- [x] **Update RenderSystem.DrawBullet()** - Use sprites with rotation support (2026-01-18)
- [x] **Update RenderSystem.DrawPickup()** - Use sprites with bobbing animation (2026-01-18)
- [x] **Update EntityManager.SpawnEnemy()** - Use EnemySprites lookup (2026-01-18)
- [x] **Load sprites in GameplayScene.LoadContent()** - Initialize sprite helpers (2026-01-18)

## Phase 1.4: Native Resolution Rendering

### Completed

- [x] **Remove render target from RenderSystem** (2026-01-18)
  - Deleted `_renderTarget` field
  - Removed RenderTarget2D creation in constructor
  - Updated `BeginFrame()` to clear backbuffer directly (no SetRenderTarget)
  - Updated `EndFrame()` to be no-op (no render target scaling)

- [x] **Add reference-to-screen transform to DrawEntities** (2026-01-18)
  - Get `ReferenceToScreenScale` and `ScreenPlayArea` from ViewportManager
  - Build transform matrix: camera * scale * translation
  - Pass transform to SpriteBatch.Begin()

- [x] **Add reference-to-screen transform to DrawUI** (2026-01-18)
  - Build transform matrix without camera (just scale + translation)
  - UI draws in reference coordinates (1920x1080)

- [x] **Update NativeWidth/NativeHeight properties** (2026-01-18)
  - Changed from VirtualWidth/Height (640x360) to ReferenceWidth/Height (1920x1080)

- [x] **Update ViewportConstants with Reference Resolution** (2026-01-18)
  - Added ReferenceWidth/ReferenceHeight (1920x1080)
  - Added LegacyVirtualWidth/LegacyVirtualHeight (640x360)
  - Added LegacyToReferenceScale (3.0f)
  - VirtualWidth/Height now point to ReferenceWidth/Height

- [x] **Update ViewportManager for native rendering** (2026-01-18)
  - Removed BoxingViewportAdapter dependency
  - Added ReferenceToScreenScale and ScreenPlayArea properties
  - Added RecalculateViewport() for letterbox/pillarbox calculation
  - Updated coordinate conversion methods

- [x] **Scale Player values for reference resolution** (2026-01-18)
  - MoveSpeed: 150f -> 450f (3x)
  - HitboxRadius: 12f -> 36f (3x)
  - EntityManager.PlayfieldBounds: 384x216 -> 1920x1080

- [x] **Update Camera2D for reference resolution** (2026-01-18)
  - Default constructor uses ReferenceWidth/Height
  - WorldBounds: 2000x1124 -> 6000x3372 (3x)
  - MaxShakeOffset: 8f -> 24f (3x)

## Phase 1.3: Basic Sprites

### Completed

- [x] **Change player placeholder color to white** (2026-01-18)
  - Changed `Color.LimeGreen` to `Color.White` for normal player color
  - Changed invincibility flash from `Color.White` to `Color.Gray`

- [x] Create RenderTarget2D at native resolution (384x216) (2026-01-17)
- [x] Create RenderSystem class with layer-based drawing (2026-01-17)
- [x] Draw player as colored rectangle (placeholder) (2026-01-17)
- [x] Implement pixel-perfect scaling to window (2026-01-17)
- [x] Integrate RenderSystem into Game1.Draw() (2026-01-17)

## Deferred to Later Phases

- Sprite atlas loading (Phase 2+)
- Post-processing shaders (Phase 8)
- Bloom/vignette effects (Phase 8)
- Screen shake/flash (Phase 8)
- HUD elements (Phase 2)
- Damage numbers (Phase 2)
- Level-up overlay (Phase 4)
