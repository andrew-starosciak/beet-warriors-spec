# Viewport System - Current Work Items

## Status: Phase 10 Complete

## Active Work Items

None - Phase 10 completed.

## Completed Work Items

### Phase 10: Native Resolution Rendering (Completed 2026-01-18)

Switch from render target scaling to native resolution rendering. ViewportManager now calculates reference-to-screen transforms instead of managing a BoxingViewportAdapter.

- [x] **10.1 Update ViewportConstants for reference resolution**
  - Added `ReferenceWidth = 1920` constant
  - Added `ReferenceHeight = 1080` constant
  - Added `LegacyVirtualWidth = 640` (for migration reference)
  - Added `LegacyVirtualHeight = 360` (for migration reference)
  - Added `LegacyToReferenceScale = 3.0f` constant
  - Kept existing `TargetAspect`, `MinWindowWidth`, `MinWindowHeight`

- [x] **10.2 Refactor ViewportManager for native rendering**
  - Added `ReferenceToScreenScale` property (float)
  - Added `ScreenPlayArea` property (Rectangle - letterboxed area on screen)
  - Implemented `RecalculateViewport()` to compute scale and letterbox bounds
  - Removed BoxingViewportAdapter dependency
  - Kept window resize event handling

- [x] **10.3 Update coordinate conversion methods**
  - Added `ScreenToReference(Vector2)` and `ScreenToReference(Point)`
  - Added `ReferenceToScreen(Vector2)`
  - Updated conversion math for reference resolution (1920x1080)
  - Account for ScreenPlayArea offset in conversions
  - Legacy methods `ScreenToVirtual` and `VirtualToScreen` marked with `[Obsolete]`

- [x] **10.4 Update integer scaling for reference resolution**
  - `GetIntegerScale()` calculates largest integer that fits reference in screen
  - At 1920x1080 screen: 1x scale
  - At 3840x2160 screen: 2x scale
  - Updated `_integerScaledBounds` calculation

- [x] **9. Update virtual resolution to 640x360**
  - Changed VirtualWidth from 384 to 640 in ViewportConstants.cs
  - Changed VirtualHeight from 216 to 360 in ViewportConstants.cs
  - Updated MinWindowWidth to 1280 (2x scale)
  - Updated MinWindowHeight to 720 (2x scale)
  - DefaultWindowScale remains 3 (3x = 1920x1080)
  - Clean integer scaling: 2x=1280x720, 3x=1920x1080, 4x=2560x1440

- [x] **1. Create ViewportConstants class**
  - Create `/src/BeetWarriors/Viewport/ViewportConstants.cs`
  - Define VirtualWidth (384) and VirtualHeight (216)
  - Define TargetAspect (16:9)
  - Define MinWindowWidth/MinWindowHeight (2x scale)
  - Update RenderSystem to use ViewportConstants instead of its own constants

## Pending Work Items

- [x] **2. Create ViewportManager class with MonoGame.Extended integration**
  - Create `/src/BeetWarriors/Viewport/ViewportManager.cs`
  - Use MonoGame.Extended BoxingViewportAdapter for letterbox/pillarbox
  - Initialize with GameWindow and GraphicsDevice
  - Store reference to BoxingViewportAdapter
  - Provide access to viewport scale and bounds

- [x] **3. Implement coordinate conversion methods**
  - Add ScreenToVirtual(Vector2) method
  - Add VirtualToScreen(Vector2) method
  - Add IsInViewport(Vector2) method for bounds checking
  - Ensure conversions work correctly with BoxingViewportAdapter

- [x] **4. Implement window resize handling**
  - Subscribe to Window.ClientSizeChanged event
  - Call viewportAdapter.Reset() on resize
  - Fire event for other systems that need to respond

- [x] **5. Create DisplayMode enum and DisplaySettings class**
  - Define DisplayMode enum (Windowed, BorderlessFullscreen, ExclusiveFullscreen)
  - Create DisplaySettings class with mode, window size, VSync, integer scaling
  - Implement ApplySettings() method to apply graphics changes

- [x] **6. Integrate ViewportManager into Game1**
  - Create ViewportManager instance in Game1.Initialize()
  - Wire up window resize events
  - Pass ViewportManager reference to systems that need it

- [x] **7. Refactor RenderSystem to use ViewportManager**
  - Remove duplicate viewport calculation logic from RenderSystem
  - Use ViewportManager for letterbox rectangle
  - Keep RenderTarget2D in RenderSystem (render pipeline responsibility)
  - Update to use ViewportConstants for native resolution

- [x] **8. Add integer scaling option**
  - Add UseIntegerScaling flag to DisplaySettings
  - Implement CalculateViewportIntegerScaled() in ViewportManager
  - Allow toggle between smooth and integer scaling

## Completed Work Items

- [x] All 8 work items completed (2026-01-18)

## Notes

The existing RenderSystem already has basic letterbox calculation. The viewport system
will extract this into a dedicated ViewportManager and add:
- MonoGame.Extended BoxingViewportAdapter integration
- Coordinate conversion (critical for mouse input)
- Display mode management
- Window resize handling
- Integer scaling option

This refactoring improves separation of concerns:
- ViewportManager: resolution scaling, coordinate conversion, display modes
- RenderSystem: rendering pipeline, draw calls, render targets
