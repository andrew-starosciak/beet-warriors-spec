# Camera System - Current Work Items

## Status: Complete

All camera system features have been fully implemented and integrated.

## Prerequisites
- MonoGame.Extended 5.3.1 already added to project
- RenderSystem exists with 384x216 native resolution
- Player entity has Position property

## Active Work Items

_None - all work complete._

## Pending Work Items

_None - all work complete._

## Completed Work Items

### 1. Camera2D Core Class
- [x] Create `src/BeetWarriors/Camera/Camera2D.cs`
- [x] Add Position, Rotation, Zoom properties
- [x] Add TargetZoom for smooth transitions
- [x] Implement dirty flag pattern for transform caching
- [x] Add WorldBounds rectangle for camera constraints
- [x] Use RenderSystem.NativeWidth/NativeHeight for viewport dimensions
- [x] Initialize to world center position

### 2. Transform Matrix Calculation
- [x] Implement CalculateTransform() method
- [x] Build matrix: translate(-position) * scale(zoom) * rotate * translate(viewport center)
- [x] Add GetTransformMatrix() with dirty flag check
- [x] Include ShakeOffset in position calculation
- [x] Cache TransformMatrix to avoid recalculation

### 3. Player Follow
- [x] Implement FollowTarget(Vector2 targetPosition) method
- [x] Set Position directly (instant follow, no lerp)
- [x] Implement ClampToWorldBounds() to prevent showing void
- [x] Account for zoom level when calculating clamp boundaries
- [x] Set isDirty = true when position changes

### 4. Visible Area Calculation
- [x] Implement GetVisibleWorldBounds() returning Rectangle
- [x] Calculate width/height based on viewport and zoom
- [x] Add IsInView(Vector2 worldPosition, float margin) helper
- [x] Add IsInView(Rectangle worldRect, float margin) overload
- [x] Account for zoom in all calculations

### 5. Screen Shake System
- [x] Add Trauma property (0.0 to 1.0 range)
- [x] Add MaxShakeOffset (8 pixels), MaxShakeRotation (0.02 radians)
- [x] Add TraumaDecay (1.5 per second), ShakeFrequency (15)
- [x] Implement AddTrauma(float amount) method (clamped to 1.0)
- [x] Implement UpdateShake(float deltaTime, float gameTime)
- [x] Use Perlin noise or simplex noise for smooth displacement
- [x] Apply shake = trauma * trauma (exponential falloff)
- [x] Update ShakeOffset vector each frame when trauma > 0

### 6. Coordinate Conversion
- [x] Implement WorldToScreen(Vector2 worldPosition) method
- [x] Implement ScreenToWorld(Vector2 screenPosition) method
- [x] Use Matrix.Invert for ScreenToWorld transform
- [x] Ensure both methods handle zoom correctly
- [x] Test with various zoom levels

### 7. Zoom Control
- [x] Add Zoom and TargetZoom properties
- [x] Implement SetZoom(float targetZoom, bool instant) method
- [x] Clamp zoom to valid range (0.5f to 2.0f)
- [x] Implement UpdateZoom(float deltaTime) with lerp
- [x] Use smooth interpolation (5f * deltaTime factor)
- [x] Set isDirty = true when zoom changes

### 8. Update Loop Integration
- [x] Implement Update(float deltaTime, float gameTime) method
- [x] Call UpdateShake(deltaTime, gameTime)
- [x] Call UpdateZoom(deltaTime)
- [x] Recalculate transform if isDirty

### 9. RenderSystem Integration
- [x] Modify RenderSystem to accept Camera2D reference
- [x] Apply camera.GetTransformMatrix() to SpriteBatch.Begin()
- [x] Ensure UI rendering (separate batch) does NOT use camera transform
- [x] Keep pixel-perfect render target workflow intact

### 10. Game1 Integration
- [x] Create Camera2D instance in Game1
- [x] Initialize camera with viewport dimensions and world bounds
- [x] Call camera.FollowTarget(player.Position) in Update
- [x] Call camera.Update(deltaTime, gameTime) in Update
- [x] Pass camera to RenderSystem.DrawEntities()

## Implementation Notes

- The existing RenderSystem already handles render target scaling (384x216 -> screen)
- Camera operates in the native 384x216 coordinate space
- MonoGame.Extended's OrthographicCamera could be used, but a custom implementation gives more control over trauma/shake system
- World bounds should default to something like 2000x1124 for a large playfield

## Files to Create/Modify

| File | Action | Purpose |
|------|--------|---------|
| `src/BeetWarriors/Camera/Camera2D.cs` | Create | Core camera class |
| `src/BeetWarriors/Rendering/RenderSystem.cs` | Modify | Add camera transform support |
| `src/BeetWarriors/Game1.cs` | Modify | Camera initialization and update |

---

## Phase B.16.2: Camera Config Integration

**Depends On**: B.16.0 (data-system infrastructure) must be complete first
**Track B Task**: B.16.2

### Pending

- [ ] **B.16.2 Data-Driven Camera Settings** - Consume camera config from game_config.json
  - **Issue**: Camera shake/zoom constants are hardcoded in Camera2D.cs
  - **Fix**: Read camera settings from `ContentDataManager.GameConfig.Camera`
  - **Modify Files**:
    - `src/BeetWarriors/Camera/Camera2D.cs` - Read from GameConfig instead of hardcoded values
  - **Settings to consume**:
    - `maxShakeOffset` (currently 24f) - Max shake displacement in pixels
    - `maxShakeRotation` (currently 0.02f) - Max shake rotation in radians
    - `traumaDecay` (currently 1.5f) - How fast shake fades
    - `shakeFrequency` (currently 15f) - Noise sampling frequency
    - `minZoom` (currently 0.5f) - Minimum zoom level
    - `maxZoom` (currently 2.0f) - Maximum zoom level
    - `zoomLerpSpeed` (currently 5f) - Zoom interpolation speed
  - **Implementation**:
    ```csharp
    // In Camera2D constructor or Initialize
    private void LoadConfig()
    {
        var config = ContentDataManager.GameConfig.Camera;
        _maxShakeOffset = config.MaxShakeOffset;
        _maxShakeRotation = config.MaxShakeRotation;
        _traumaDecay = config.TraumaDecay;
        _shakeFrequency = config.ShakeFrequency;
        _minZoom = config.MinZoom;
        _maxZoom = config.MaxZoom;
        _zoomLerpSpeed = config.ZoomLerpSpeed;
    }
    ```
  - **Hot-Reload Support**:
    - Subscribe to `ContentDataManager.OnDataReloaded`
    - On "game_config" reload, call `LoadConfig()` to refresh values
  - **Verification**: Changes to game_config.json camera section immediately affect camera behavior (DEBUG builds)
