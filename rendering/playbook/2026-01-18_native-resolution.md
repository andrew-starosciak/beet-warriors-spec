# Playbook: Native Resolution Rendering (Phase 1.4)

**Created:** 2026-01-18
**Spec:** rendering
**Phase:** 1.4 - Native Resolution Rendering

## Overview

Switch from render target scaling (640x360 render target scaled to screen) to native resolution rendering. This approach renders directly at the user's screen resolution using transform matrices, matching the approach used by Vampire Survivors and Brotato for better visual quality.

**Current Architecture:**
```
Game Logic (640x360) -> RenderTarget2D (640x360) -> Scale to screen
```

**New Architecture:**
```
Game Logic (reference coords 1920x1080) -> Scale transform -> Screen (native resolution)
```

---

## Prerequisites

- Phase 1.3 completed (Basic Sprites working)
- ViewportManager exists and handles letterboxing
- RenderSystem exists with render target scaling

---

## Task 1: Update ViewportConstants with Reference Resolution

**File:** `src/BeetWarriors/Viewport/ViewportConstants.cs`

**Goal:** Add reference resolution constants (1920x1080) alongside legacy values for backwards compatibility.

### Steps

1. Add reference resolution constants:
   ```csharp
   // Reference resolution - coordinate system baseline (1080p)
   public const int ReferenceWidth = 1920;
   public const int ReferenceHeight = 1080;
   ```

2. Rename existing constants to indicate legacy status:
   ```csharp
   // Legacy virtual resolution (for calculating scale factor)
   public const int LegacyVirtualWidth = 640;
   public const int LegacyVirtualHeight = 360;
   ```

3. Add scale factor constant:
   ```csharp
   // Scale factor from legacy to reference (1920/640 = 3)
   public const float LegacyToReferenceScale = 3.0f;
   ```

4. Keep existing VirtualWidth/Height as aliases for backwards compatibility:
   ```csharp
   // Backwards compatibility - point to reference resolution
   public const int VirtualWidth = ReferenceWidth;
   public const int VirtualHeight = ReferenceHeight;
   ```

### Complete Updated File

```csharp
namespace BeetWarriors.Viewport;

/// <summary>
/// Centralized constants for viewport and resolution configuration.
/// </summary>
public static class ViewportConstants
{
    /// <summary>
    /// Reference resolution width - the coordinate system baseline (1080p).
    /// All game coordinates use this as the reference space.
    /// </summary>
    public const int ReferenceWidth = 1920;

    /// <summary>
    /// Reference resolution height.
    /// </summary>
    public const int ReferenceHeight = 1080;

    /// <summary>
    /// Legacy virtual resolution width (for scale factor calculation).
    /// Original pixel art target was 640x360.
    /// </summary>
    public const int LegacyVirtualWidth = 640;

    /// <summary>
    /// Legacy virtual resolution height.
    /// </summary>
    public const int LegacyVirtualHeight = 360;

    /// <summary>
    /// Scale factor from legacy to reference (1920/640 = 3).
    /// </summary>
    public const float LegacyToReferenceScale = 3.0f;

    /// <summary>
    /// Virtual width - now points to reference resolution.
    /// Kept for backwards compatibility.
    /// </summary>
    public const int VirtualWidth = ReferenceWidth;

    /// <summary>
    /// Virtual height - now points to reference resolution.
    /// Kept for backwards compatibility.
    /// </summary>
    public const int VirtualHeight = ReferenceHeight;

    /// <summary>
    /// Target aspect ratio (16:9).
    /// </summary>
    public const float TargetAspect = 16f / 9f;

    /// <summary>
    /// Minimum window width (2x scale of legacy resolution).
    /// </summary>
    public const int MinWindowWidth = 1280;  // 2x scale

    /// <summary>
    /// Minimum window height (2x scale of legacy resolution).
    /// </summary>
    public const int MinWindowHeight = 720;  // 2x scale

    /// <summary>
    /// Default window scale multiplier (3x = 1920x1080).
    /// </summary>
    public const int DefaultWindowScale = 3;
}
```

### Verification

```bash
dotnet build
```

No compile errors expected - this is additive only.

---

## Task 2: Update ViewportManager with Reference-to-Screen Transform

**File:** `src/BeetWarriors/Viewport/ViewportManager.cs`

**Goal:** Add properties for reference-to-screen transformation that RenderSystem will use.

### Steps

1. Add new properties:
   ```csharp
   /// <summary>
   /// Scale factor from reference resolution (1920x1080) to actual screen play area.
   /// </summary>
   public float ReferenceToScreenScale { get; private set; }

   /// <summary>
   /// The rectangle on screen where the game is rendered (letterboxed/pillarboxed area).
   /// </summary>
   public Rectangle ScreenPlayArea { get; private set; }
   ```

2. Add coordinate conversion methods:
   ```csharp
   /// <summary>
   /// Converts reference coordinates (1920x1080 space) to screen coordinates.
   /// </summary>
   public Vector2 ReferenceToScreen(Vector2 referencePosition)
   {
       return new Vector2(
           referencePosition.X * ReferenceToScreenScale + ScreenPlayArea.X,
           referencePosition.Y * ReferenceToScreenScale + ScreenPlayArea.Y);
   }

   /// <summary>
   /// Converts screen coordinates to reference coordinates (1920x1080 space).
   /// </summary>
   public Vector2 ScreenToReference(Vector2 screenPosition)
   {
       return new Vector2(
           (screenPosition.X - ScreenPlayArea.X) / ReferenceToScreenScale,
           (screenPosition.Y - ScreenPlayArea.Y) / ReferenceToScreenScale);
   }
   ```

3. Add a method to calculate the reference-to-screen transform:
   ```csharp
   private void RecalculateReferenceTransform()
   {
       int screenWidth = _graphicsDevice.Viewport.Width;
       int screenHeight = _graphicsDevice.Viewport.Height;
       float screenAspect = (float)screenWidth / screenHeight;

       if (screenAspect > ViewportConstants.TargetAspect)
       {
           // Wider than 16:9 - pillarbox (black bars on sides)
           int playHeight = screenHeight;
           int playWidth = (int)(playHeight * ViewportConstants.TargetAspect);
           int offsetX = (screenWidth - playWidth) / 2;
           ScreenPlayArea = new Rectangle(offsetX, 0, playWidth, playHeight);
           ReferenceToScreenScale = (float)playHeight / ViewportConstants.ReferenceHeight;
       }
       else
       {
           // Taller than 16:9 - letterbox (black bars on top/bottom)
           int playWidth = screenWidth;
           int playHeight = (int)(playWidth / ViewportConstants.TargetAspect);
           int offsetY = (screenHeight - playHeight) / 2;
           ScreenPlayArea = new Rectangle(0, offsetY, playWidth, playHeight);
           ReferenceToScreenScale = (float)playWidth / ViewportConstants.ReferenceWidth;
       }
   }
   ```

4. Call `RecalculateReferenceTransform()` from:
   - Constructor (after creating viewport adapter)
   - `OnClientSizeChanged` event handler

5. Update `Scale` property to use reference resolution:
   ```csharp
   public float Scale => ReferenceToScreenScale;
   ```

### Changes Summary

Add to ViewportManager.cs:

```csharp
// New properties (add after existing properties)
public float ReferenceToScreenScale { get; private set; }
public Rectangle ScreenPlayArea { get; private set; }

// New methods (add after existing methods)
public Vector2 ReferenceToScreen(Vector2 referencePosition) { ... }
public Vector2 ScreenToReference(Vector2 screenPosition) { ... }
private void RecalculateReferenceTransform() { ... }
```

### Verification

```bash
dotnet build
```

No compile errors expected.

---

## Task 3: Remove Render Target from RenderSystem

**File:** `src/BeetWarriors/Rendering/RenderSystem.cs`

**Goal:** Remove the render target and switch to direct backbuffer rendering.

### Steps

1. Update `NativeWidth`/`NativeHeight` properties to use reference resolution:
   ```csharp
   public static int NativeWidth => ViewportConstants.ReferenceWidth;
   public static int NativeHeight => ViewportConstants.ReferenceHeight;
   ```

2. Remove the `_renderTarget` field (line 23):
   ```csharp
   // DELETE THIS LINE:
   private RenderTarget2D _renderTarget;
   ```

3. Remove RenderTarget2D creation from constructor (lines 32-42):
   ```csharp
   // DELETE THIS BLOCK:
   _renderTarget = new RenderTarget2D(
       graphicsDevice,
       ViewportConstants.VirtualWidth,
       ViewportConstants.VirtualHeight,
       false,
       SurfaceFormat.Color,
       DepthFormat.None,
       0,
       RenderTargetUsage.PreserveContents
   );
   ```

4. Update `BeginFrame()` to clear backbuffer directly:
   ```csharp
   public void BeginFrame()
   {
       _graphicsDevice.SetRenderTarget(null);
       _graphicsDevice.Clear(Color.Black);  // Letterbox/pillarbox color
   }
   ```

5. Update `EndFrame()` to be a no-op:
   ```csharp
   public void EndFrame()
   {
       // No-op - already drawing to backbuffer
   }
   ```

### Verification

```bash
dotnet build
```

Build should succeed. Game will not render correctly yet (entities will be tiny/mispositioned) until Task 4 is complete.

---

## Task 4: Add Reference-to-Screen Transform to DrawEntities

**File:** `src/BeetWarriors/Rendering/RenderSystem.cs`

**Goal:** Apply transform matrix to scale reference coordinates to screen.

### Steps

1. Update `DrawEntities()` to build and apply transform:
   ```csharp
   public void DrawEntities(EntityManager entities, Camera2D? camera = null)
   {
       // Build transform matrix: camera * scale * translation
       Matrix transform = Matrix.Identity;

       if (camera != null)
       {
           transform = camera.GetTransformMatrix();
       }

       // Apply reference-to-screen scaling and translation
       transform *= Matrix.CreateScale(_viewport.ReferenceToScreenScale);
       transform *= Matrix.CreateTranslation(
           _viewport.ScreenPlayArea.X,
           _viewport.ScreenPlayArea.Y,
           0);

       _spriteBatch.Begin(
           SpriteSortMode.Deferred,
           BlendState.AlphaBlend,
           SamplerState.PointClamp,
           transformMatrix: transform);

       // Draw player as a colored rectangle (placeholder until we have sprites)
       if (entities.Player.IsActive)
       {
           DrawPlayer(entities.Player);
       }

       _spriteBatch.End();
   }
   ```

### Key Points

- Camera transform comes first (handles camera position/zoom in reference space)
- Then scale by `ReferenceToScreenScale` to convert reference coords to screen pixels
- Then translate by `ScreenPlayArea.X/Y` to offset for letterboxing

### Verification

```bash
dotnet build
dotnet run --project src/BeetWarriors
```

Player should now appear at correct size and position. If player appears in wrong position or wrong size, check:
- Camera2D is providing correct transform
- Player position is in reference coordinates (1920x1080 space)

---

## Task 5: Add Reference-to-Screen Transform to DrawUI

**File:** `src/BeetWarriors/Rendering/RenderSystem.cs`

**Goal:** Apply transform to UI drawing (no camera, just scale + offset).

### Steps

1. Update `DrawUI()` to apply reference-to-screen transform:
   ```csharp
   public void DrawUI()
   {
       // UI transform: scale + translation only (no camera)
       Matrix uiTransform = Matrix.CreateScale(_viewport.ReferenceToScreenScale) *
           Matrix.CreateTranslation(
               _viewport.ScreenPlayArea.X,
               _viewport.ScreenPlayArea.Y,
               0);

       _spriteBatch.Begin(
           SpriteSortMode.Deferred,
           BlendState.AlphaBlend,
           SamplerState.PointClamp,
           transformMatrix: uiTransform);

       // TODO: Add UI drawing calls here (HUD, menus, damage numbers)
       // All coordinates should be in reference space (0-1920 x 0-1080)

       _spriteBatch.End();
   }
   ```

### Key Points

- UI uses reference coordinates (1920x1080)
- No camera transform - UI is fixed to screen
- Scale and translation handle letterboxing

### Verification

```bash
dotnet build
```

UI rendering path is now ready for future HUD elements.

---

## Task 6: Scale Player Values for Reference Resolution

**File:** `src/BeetWarriors/Entities/Player.cs`

**Goal:** Scale player speed and hitbox for reference coordinate system (multiply by 3).

### Steps

1. Find and update `MoveSpeed`:
   ```csharp
   // Old: 150f (for 640x360)
   // New: 450f (for 1920x1080)
   public float MoveSpeed { get; set; } = 450f;
   ```

2. Find and update `HitboxRadius`:
   ```csharp
   // Old: 12f (for 640x360)
   // New: 36f (for 1920x1080)
   public float HitboxRadius = 36f;
   ```

3. Check any spawn position constants and scale them:
   ```csharp
   // If spawn position is center of screen:
   // Old: 320, 180
   // New: 960, 540
   ```

### Verification

```bash
dotnet build
dotnet run --project src/BeetWarriors
```

- Player should appear at correct size
- Player movement speed should feel the same as before
- Player should spawn at center of play area

---

## Task 7: Update Camera2D for Reference Resolution

**File:** `src/BeetWarriors/Camera/Camera2D.cs`

**Goal:** Update camera to use reference resolution for viewport dimensions.

### Steps

1. Update default constructor or initialization to use reference dimensions:
   ```csharp
   // If camera stores viewport dimensions, update to:
   ViewportWidth = ViewportConstants.ReferenceWidth;   // 1920
   ViewportHeight = ViewportConstants.ReferenceHeight; // 1080
   ```

2. Scale world bounds (3x from original):
   ```csharp
   // Old: 2000x1124
   // New: 6000x3372
   WorldBounds = new Rectangle(0, 0, 6000, 3372);
   ```

### Verification

```bash
dotnet build
dotnet run --project src/BeetWarriors
```

Camera should follow player correctly without any offset issues.

---

## Final Verification Checklist

Run these tests after all tasks are complete:

1. **Build succeeds**
   ```bash
   dotnet build
   ```

2. **Game launches and renders**
   ```bash
   dotnet run --project src/BeetWarriors
   ```

3. **Visual checks:**
   - [ ] Boot scene shows with proper letterboxing (if any)
   - [ ] Player renders at correct size and position
   - [ ] Player movement speed feels identical to before
   - [ ] Camera follows player correctly
   - [ ] Letterboxing/pillarboxing works at different window sizes

4. **Resolution tests (resize window to test):**
   - [ ] 1280x720 - should fill screen with no bars
   - [ ] 1920x1080 - should fill screen with no bars
   - [ ] 2560x1440 - should have pillarboxing (black bars on sides)
   - [ ] 800x600 (4:3) - should have letterboxing (black bars on top/bottom)

5. **Performance check:**
   - [ ] No visible frame drops
   - [ ] Smooth player movement

---

## Rollback Plan

If issues arise, the following can be reverted:

1. Restore `_renderTarget` field and creation in RenderSystem
2. Restore original `BeginFrame()` and `EndFrame()` implementations
3. Restore original `DrawEntities()` without transform
4. Restore original player MoveSpeed (150) and HitboxRadius (12)
5. Restore ViewportConstants original values

---

## Notes

- This approach eliminates one render target copy per frame (better performance)
- All future coordinate systems should use reference resolution (1920x1080)
- Sprites can now be higher resolution (64x64, 128x128) without looking out of place
- Scene classes (MainMenuScene, etc.) will need updates in a follow-up phase
