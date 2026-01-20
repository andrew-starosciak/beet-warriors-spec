# Viewport System - Implementation Progress

## Overview

Tracks implementation progress for the viewport system specification.

## Status: Complete

**Progress:** 13/13 work items complete

## Playbook Status

| Playbook | Status | Date |
|----------|--------|------|
| ViewportConstants class | [x] Complete | 2026-01-18 |
| ViewportManager with MonoGame.Extended | [x] Complete | 2026-01-18 |
| Coordinate conversion | [x] Complete | 2026-01-18 |
| Window resize handling | [x] Complete | 2026-01-18 |
| DisplaySettings class | [x] Complete | 2026-01-18 |
| Game1 integration | [x] Complete | 2026-01-18 |
| RenderSystem refactor | [x] Complete | 2026-01-18 |
| Integer scaling option | [x] Complete | 2026-01-18 |
| Virtual resolution update (640x360) | [x] Superseded | 2026-01-18 |
| **Phase 10: Native Resolution Rendering** | | |
| 10.1 ViewportConstants reference resolution | [x] Complete | 2026-01-18 |
| 10.2 ViewportManager native rendering | [x] Complete | 2026-01-18 |
| 10.3 Coordinate conversion methods | [x] Complete | 2026-01-18 |
| 10.4 Integer scaling for reference resolution | [x] Complete | 2026-01-18 |

## Completed Work

### Phase 10: Native Resolution Rendering (2026-01-18)

Switched from render target scaling to native resolution rendering. ViewportManager now calculates reference-to-screen transforms instead of managing a BoxingViewportAdapter.

**10.1 ViewportConstants reference resolution:**
- Added ReferenceWidth = 1920 and ReferenceHeight = 1080
- Added LegacyVirtualWidth = 640, LegacyVirtualHeight = 360
- Added LegacyToReferenceScale = 3.0f
- VirtualWidth/Height now point to ReferenceWidth/Height for backwards compat

**10.2 ViewportManager native rendering:**
- Added ReferenceToScreenScale property (float)
- Added ScreenPlayArea property (Rectangle - letterboxed area on screen)
- Implemented RecalculateViewport() for scale and bounds calculation
- Removed BoxingViewportAdapter dependency

**10.3 Coordinate conversion methods:**
- Added ScreenToReference(Vector2) and ScreenToReference(Point)
- Added ReferenceToScreen(Vector2)
- Legacy ScreenToVirtual/VirtualToScreen marked [Obsolete]
- Updated conversions to account for ScreenPlayArea offset

**10.4 Integer scaling for reference resolution:**
- GetIntegerScale() now uses ReferenceWidth/Height
- At 1920x1080: 1x scale, at 3840x2160: 2x scale
- Updated _integerScaledBounds calculation

### 9. Virtual resolution update (640x360) - SUPERSEDED
- Superseded by Phase 10 native resolution rendering

### 1. ViewportConstants class
- Created `src/BeetWarriors/Viewport/ViewportConstants.cs`
- Defined virtual resolution constants (640x360)
- Defined target aspect ratio (16:9)
- Defined minimum window size (1280x720, 2x scale)
- Defined default window scale (3x)

### 2. ViewportManager with MonoGame.Extended
- Created `src/BeetWarriors/Viewport/ViewportManager.cs`
- Integrated `BoxingViewportAdapter` from MonoGame.Extended
- Added ViewportAdapter property for camera integration
- Added Scale property for current scale factor
- Added ViewportBounds property for letterboxed area

### 3. Coordinate conversion
- Added `ScreenToVirtual(Vector2)` method
- Added `ScreenToVirtual(Point)` method
- Added `VirtualToScreen(Vector2)` method
- Added `IsInViewport(Vector2)` bounds check
- Added `IsInViewport(Point)` bounds check

### 4. Window resize handling
- Subscribed to `Window.ClientSizeChanged` event
- Reset viewport adapter on resize
- Added `ViewportResized` event for other systems to subscribe
- Recalculate integer scaled bounds on resize

### 5. DisplaySettings class
- Created `src/BeetWarriors/Viewport/DisplaySettings.cs`
- Used existing `BeetWarriors.Settings.DisplayMode` enum (already exists)
- Added display mode, window size, VSync, integer scaling settings
- Added `ApplySettings()` method for graphics configuration
- Added `CycleDisplayMode()` convenience method
- Added `SetWindowScale()` method

### 6. Game1 integration
- Added ViewportManager field to Game1
- Added public Viewport property for scene access
- Created ViewportManager in LoadContent (after GraphicsDevice ready)
- Subscribed to ViewportResized for debug logging
- Added F11 key for display mode cycling
- Added F12 key for integer scaling toggle

### 7. RenderSystem refactor
- Updated RenderSystem constructor to accept ViewportManager
- Removed duplicate CalculateDestinationRectangle() method
- Updated EndFrame() to use ViewportManager.ViewportBounds
- Updated GameplayScene to pass ViewportManager to RenderSystem
- Kept static NativeWidth/NativeHeight properties for backwards compatibility

### 8. Integer scaling option
- Added `UseIntegerScaling` property to ViewportManager
- Added `_integerScaledBounds` field for cached integer-scaled viewport
- Added `RecalculateIntegerScaledBounds()` method
- ViewportBounds returns integer-scaled bounds when UseIntegerScaling is true
- Triggers ViewportResized event when toggled

## Implementation Notes

### Architecture

The viewport system uses MonoGame.Extended's `BoxingViewportAdapter` for automatic letterbox/pillarbox handling. The system is centralized in `ViewportManager` which is owned by `Game1` and accessible to scenes via property.

**Key Design Decisions:**
- Used existing `Settings.DisplayMode` enum to avoid duplication
- ViewportManager is created in LoadContent (GraphicsDevice must be ready)
- RenderSystem takes ViewportManager as constructor parameter
- Integer scaling is optional and toggleable at runtime

### Testing

Manual testing available via:
- **F11**: Cycle display modes (Windowed -> Borderless -> Exclusive)
- **F12**: Toggle integer scaling on/off
- Window resizing in windowed mode

Debug output shows:
- Viewport dimensions and scale on resize
- Display mode changes
- Integer scaling state changes

### Dependencies

- MonoGame.Extended (BoxingViewportAdapter)
- BeetWarriors.Settings (DisplayMode enum)
- Used by: RenderSystem, GameplayScene

## Files Created/Modified

### Created
- `/src/BeetWarriors/Viewport/ViewportConstants.cs`
- `/src/BeetWarriors/Viewport/ViewportManager.cs`
- `/src/BeetWarriors/Viewport/DisplaySettings.cs`

### Modified
- `/src/BeetWarriors/Rendering/RenderSystem.cs` - Use ViewportManager instead of local calculation
- `/src/BeetWarriors/Game1.cs` - Added ViewportManager, F11/F12 hotkeys
- `/src/BeetWarriors/Scenes/GameplayScene.cs` - Pass ViewportManager to RenderSystem
- `/src/BeetWarriors/Scenes/Overlays/PauseOverlay.cs` - Added missing using statement (bug fix)
- `/src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs` - Added missing using statement (bug fix)

### Not Created (already existed)
- `/src/BeetWarriors/Settings/DisplayMode.cs` - Enum already existed in Settings namespace
