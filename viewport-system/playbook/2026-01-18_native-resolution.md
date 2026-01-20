# Playbook: Phase 10 - Native Resolution Rendering

**Date:** 2026-01-18
**Feature:** Viewport System
**Phase:** 10 - Native Resolution Rendering
**Estimated Tasks:** 4 atomic tasks

## Overview

Switch from render target scaling (640x360 to screen) to native resolution rendering. ViewportManager will calculate reference-to-screen transforms instead of managing a BoxingViewportAdapter. This matches the approach used by games like Vampire Survivors and Brotato.

## Prerequisites

- Viewport system Phase 1-9 completed
- ViewportConstants.cs exists at `/src/BeetWarriors/Viewport/ViewportConstants.cs`
- ViewportManager.cs exists at `/src/BeetWarriors/Viewport/ViewportManager.cs`

---

## Task 10.1: Update ViewportConstants for Reference Resolution

**Goal:** Add reference resolution constants (1920x1080) alongside legacy values for migration.

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Viewport/ViewportConstants.cs`

### Changes

1. Add reference resolution constants after the existing virtual resolution:

```csharp
// After VirtualHeight constant, add:

/// <summary>
/// Reference resolution width for native rendering (1080p baseline).
/// The game coordinate system is based on this resolution.
/// </summary>
public const int ReferenceWidth = 1920;

/// <summary>
/// Reference resolution height for native rendering (1080p baseline).
/// </summary>
public const int ReferenceHeight = 1080;

/// <summary>
/// Legacy virtual resolution width (for migration reference).
/// The old render-target-based system used this resolution.
/// </summary>
public const int LegacyVirtualWidth = 640;

/// <summary>
/// Legacy virtual resolution height (for migration reference).
/// </summary>
public const int LegacyVirtualHeight = 360;

/// <summary>
/// Scale factor from legacy virtual to reference resolution.
/// 1920/640 = 3.0, used to convert old coordinates to new system.
/// </summary>
public const float LegacyToReferenceScale = 3.0f;
```

### Verification

```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

- Build succeeds with no errors
- Constants are accessible: `ViewportConstants.ReferenceWidth` returns `1920`

---

## Task 10.2: Refactor ViewportManager for Native Rendering

**Goal:** Replace BoxingViewportAdapter-based scaling with direct reference-to-screen transformation calculations.

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Viewport/ViewportManager.cs`

### Changes

#### 1. Update using statements

Remove MonoGame.Extended.ViewportAdapters if no longer needed (keep for now during transition):

```csharp
using System;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
// Remove: using MonoGame.Extended.ViewportAdapters;
```

#### 2. Replace fields

Remove `_viewportAdapter` field, add new fields:

```csharp
// Remove:
// private BoxingViewportAdapter _viewportAdapter;

// Add:
private float _referenceToScreenScale;
private Rectangle _screenPlayArea;
```

#### 3. Add new properties

```csharp
/// <summary>
/// Gets the scale factor from reference coordinates (1920x1080) to screen coordinates.
/// </summary>
public float ReferenceToScreenScale => _referenceToScreenScale;

/// <summary>
/// Gets the rectangle defining the playable area on screen after letterboxing.
/// This is where game content is rendered (excludes letterbox/pillarbox borders).
/// </summary>
public Rectangle ScreenPlayArea => _screenPlayArea;
```

#### 4. Update existing properties

```csharp
// Update Scale property to use reference resolution:
/// <summary>
/// Gets the current scale factor from reference to screen coordinates.
/// </summary>
public float Scale => _referenceToScreenScale;

// Update ViewportBounds to use ScreenPlayArea:
/// <summary>
/// Gets the viewport rectangle (the letterboxed game area on screen).
/// When integer scaling is enabled, returns an integer-scaled viewport.
/// </summary>
public Rectangle ViewportBounds => _useIntegerScaling ? _integerScaledBounds : _screenPlayArea;

// Update VirtualWidth/VirtualHeight to reference resolution:
/// <summary>
/// Gets the reference width (game's coordinate system width).
/// </summary>
public int VirtualWidth => ViewportConstants.ReferenceWidth;

/// <summary>
/// Gets the reference height (game's coordinate system height).
/// </summary>
public int VirtualHeight => ViewportConstants.ReferenceHeight;
```

#### 5. Remove ViewportAdapter property

```csharp
// Remove entirely:
// public BoxingViewportAdapter ViewportAdapter => _viewportAdapter;
```

#### 6. Update constructor

```csharp
public ViewportManager(GameWindow window, GraphicsDevice graphicsDevice)
{
    _window = window ?? throw new ArgumentNullException(nameof(window));
    _graphicsDevice = graphicsDevice ?? throw new ArgumentNullException(nameof(graphicsDevice));

    // Calculate initial viewport scaling
    RecalculateViewport();

    // Initialize integer scaled bounds
    RecalculateIntegerScaledBounds();

    // Subscribe to window resize events
    _window.ClientSizeChanged += OnClientSizeChanged;
}
```

#### 7. Add RecalculateViewport method

```csharp
/// <summary>
/// Recalculates the reference-to-screen scale and play area bounds.
/// Called on initialization and window resize.
/// </summary>
private void RecalculateViewport()
{
    int screenWidth = _graphicsDevice.Viewport.Width;
    int screenHeight = _graphicsDevice.Viewport.Height;
    float screenAspect = (float)screenWidth / screenHeight;

    if (screenAspect > ViewportConstants.TargetAspect)
    {
        // Screen is wider than 16:9 - pillarbox (black bars on sides)
        int playHeight = screenHeight;
        int playWidth = (int)(playHeight * ViewportConstants.TargetAspect);
        int offsetX = (screenWidth - playWidth) / 2;
        _screenPlayArea = new Rectangle(offsetX, 0, playWidth, playHeight);
        _referenceToScreenScale = (float)playHeight / ViewportConstants.ReferenceHeight;
    }
    else
    {
        // Screen is taller than 16:9 - letterbox (black bars on top/bottom)
        int playWidth = screenWidth;
        int playHeight = (int)(playWidth / ViewportConstants.TargetAspect);
        int offsetY = (screenHeight - playHeight) / 2;
        _screenPlayArea = new Rectangle(0, offsetY, playWidth, playHeight);
        _referenceToScreenScale = (float)playWidth / ViewportConstants.ReferenceWidth;
    }
}
```

#### 8. Update OnClientSizeChanged

```csharp
private void OnClientSizeChanged(object? sender, EventArgs e)
{
    // Recalculate viewport scaling
    RecalculateViewport();

    // Recalculate integer scaled bounds for pixel-perfect mode
    RecalculateIntegerScaledBounds();

    // Notify subscribers that viewport has changed
    ViewportResized?.Invoke();
}
```

### Verification

```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

- Build succeeds
- `ReferenceToScreenScale` property accessible
- `ScreenPlayArea` property accessible

---

## Task 10.3: Update Coordinate Conversion Methods

**Goal:** Rename and update coordinate conversion methods to work with reference resolution (1920x1080) instead of virtual resolution (640x360).

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Viewport/ViewportManager.cs`

### Changes

#### 1. Replace ScreenToVirtual methods with ScreenToReference

```csharp
/// <summary>
/// Converts a screen position to reference game coordinates (1920x1080 space).
/// Use this for mouse input handling.
/// </summary>
/// <param name="screenPosition">Position in screen coordinates.</param>
/// <returns>Position in reference game coordinates.</returns>
public Vector2 ScreenToReference(Vector2 screenPosition)
{
    // Account for letterbox/pillarbox offset, then scale to reference coordinates
    float refX = (screenPosition.X - _screenPlayArea.X) / _referenceToScreenScale;
    float refY = (screenPosition.Y - _screenPlayArea.Y) / _referenceToScreenScale;
    return new Vector2(refX, refY);
}

/// <summary>
/// Converts a screen position (as Point) to reference game coordinates.
/// Use this for mouse input handling.
/// </summary>
/// <param name="screenPosition">Position in screen coordinates.</param>
/// <returns>Position in reference game coordinates.</returns>
public Vector2 ScreenToReference(Point screenPosition)
{
    return ScreenToReference(screenPosition.ToVector2());
}
```

#### 2. Replace VirtualToScreen method with ReferenceToScreen

```csharp
/// <summary>
/// Converts reference game coordinates to screen coordinates.
/// </summary>
/// <param name="referencePosition">Position in reference game coordinates (1920x1080 space).</param>
/// <returns>Position in screen coordinates.</returns>
public Vector2 ReferenceToScreen(Vector2 referencePosition)
{
    // Scale from reference, then add letterbox/pillarbox offset
    return new Vector2(
        referencePosition.X * _referenceToScreenScale + _screenPlayArea.X,
        referencePosition.Y * _referenceToScreenScale + _screenPlayArea.Y);
}
```

#### 3. Keep legacy method names as aliases (optional, for backward compatibility)

```csharp
/// <summary>
/// Converts a screen position to virtual/reference game coordinates.
/// Legacy alias for ScreenToReference.
/// </summary>
[Obsolete("Use ScreenToReference instead")]
public Vector2 ScreenToVirtual(Vector2 screenPosition) => ScreenToReference(screenPosition);

/// <summary>
/// Converts a screen position (as Point) to virtual/reference game coordinates.
/// Legacy alias for ScreenToReference.
/// </summary>
[Obsolete("Use ScreenToReference instead")]
public Vector2 ScreenToVirtual(Point screenPosition) => ScreenToReference(screenPosition);

/// <summary>
/// Converts virtual/reference game coordinates to screen coordinates.
/// Legacy alias for ReferenceToScreen.
/// </summary>
[Obsolete("Use ReferenceToScreen instead")]
public Vector2 VirtualToScreen(Vector2 virtualPosition) => ReferenceToScreen(virtualPosition);
```

#### 4. Update IsInViewport to use ScreenPlayArea

```csharp
/// <summary>
/// Checks if a screen position is within the game viewport.
/// Positions outside the viewport are in the letterbox/pillarbox area.
/// </summary>
/// <param name="screenPosition">Position in screen coordinates.</param>
/// <returns>True if the position is within the game viewport.</returns>
public bool IsInViewport(Vector2 screenPosition)
{
    return _screenPlayArea.Contains(screenPosition.ToPoint());
}

/// <summary>
/// Checks if a screen position (as Point) is within the game viewport.
/// </summary>
/// <param name="screenPosition">Position in screen coordinates.</param>
/// <returns>True if the position is within the game viewport.</returns>
public bool IsInViewport(Point screenPosition)
{
    return _screenPlayArea.Contains(screenPosition);
}
```

### Verification

```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

- Build succeeds
- New methods `ScreenToReference` and `ReferenceToScreen` are accessible
- Legacy methods marked with `[Obsolete]` attribute

---

## Task 10.4: Update Integer Scaling for Reference Resolution

**Goal:** Update integer scaling calculations to work with reference resolution (1920x1080) instead of legacy virtual resolution (640x360).

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Viewport/ViewportManager.cs`

### Changes

#### 1. Update GetIntegerScale method

```csharp
/// <summary>
/// Gets the current integer scale (largest whole number scale that fits).
/// At 1920x1080 screen: 1x scale
/// At 3840x2160 screen: 2x scale
/// Useful for pixel-perfect rendering options.
/// </summary>
/// <returns>The integer scale factor (minimum 1).</returns>
public int GetIntegerScale()
{
    int scaleX = _graphicsDevice.Viewport.Width / ViewportConstants.ReferenceWidth;
    int scaleY = _graphicsDevice.Viewport.Height / ViewportConstants.ReferenceHeight;
    return Math.Max(1, Math.Min(scaleX, scaleY));
}
```

#### 2. Update RecalculateIntegerScaledBounds method

```csharp
/// <summary>
/// Recalculates the integer-scaled viewport bounds based on current window size.
/// Uses reference resolution (1920x1080) as the base.
/// </summary>
private void RecalculateIntegerScaledBounds()
{
    var screenWidth = _graphicsDevice.Viewport.Width;
    var screenHeight = _graphicsDevice.Viewport.Height;

    // Calculate the largest integer scale that fits
    int scale = GetIntegerScale();

    // Calculate scaled dimensions from reference resolution
    int scaledWidth = ViewportConstants.ReferenceWidth * scale;
    int scaledHeight = ViewportConstants.ReferenceHeight * scale;

    // Center the viewport
    int x = (screenWidth - scaledWidth) / 2;
    int y = (screenHeight - scaledHeight) / 2;

    _integerScaledBounds = new Rectangle(x, y, scaledWidth, scaledHeight);
}
```

### Integer Scaling Examples

| Screen Resolution | Integer Scale | Scaled Area | Notes |
|-------------------|---------------|-------------|-------|
| 1920x1080 | 1x | 1920x1080 | Exact fit |
| 2560x1440 | 1x | 1920x1080 | Centered with black borders |
| 3840x2160 | 2x | 3840x2160 | Exact fit at 4K |
| 1280x720 | 0x (clamped to 1x) | 1920x1080 | Will letterbox since smaller than ref |

### Verification

```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

- Build succeeds
- At 1080p window: `GetIntegerScale()` returns `1`
- At 4K window: `GetIntegerScale()` returns `2`
- Integer scaled bounds are correctly centered

---

## Complete ViewportManager.cs After All Tasks

For reference, here is the complete refactored ViewportManager class:

```csharp
using System;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

namespace BeetWarriors.Viewport;

/// <summary>
/// Manages viewport scaling, coordinate conversion, and display modes.
/// Uses reference resolution (1920x1080) with native screen rendering.
/// </summary>
public class ViewportManager
{
    private readonly GameWindow _window;
    private readonly GraphicsDevice _graphicsDevice;
    private float _referenceToScreenScale;
    private Rectangle _screenPlayArea;
    private bool _useIntegerScaling;
    private Rectangle _integerScaledBounds;

    /// <summary>
    /// Event fired when the viewport is resized.
    /// Other systems can subscribe to respond to resolution changes.
    /// </summary>
    public event Action? ViewportResized;

    /// <summary>
    /// Gets or sets whether to use integer scaling (pixel-perfect).
    /// When enabled, the viewport will only use whole number scale factors,
    /// which may result in larger black borders but ensures crisp pixels.
    /// </summary>
    public bool UseIntegerScaling
    {
        get => _useIntegerScaling;
        set
        {
            if (_useIntegerScaling != value)
            {
                _useIntegerScaling = value;
                RecalculateIntegerScaledBounds();
                ViewportResized?.Invoke();
            }
        }
    }

    /// <summary>
    /// Gets the scale factor from reference coordinates (1920x1080) to screen coordinates.
    /// </summary>
    public float ReferenceToScreenScale => _referenceToScreenScale;

    /// <summary>
    /// Gets the rectangle defining the playable area on screen after letterboxing.
    /// This is where game content is rendered (excludes letterbox/pillarbox borders).
    /// </summary>
    public Rectangle ScreenPlayArea => _screenPlayArea;

    /// <summary>
    /// Gets the current scale factor from reference to screen coordinates.
    /// </summary>
    public float Scale => _referenceToScreenScale;

    /// <summary>
    /// Gets the viewport rectangle (the letterboxed game area on screen).
    /// When integer scaling is enabled, returns an integer-scaled viewport.
    /// </summary>
    public Rectangle ViewportBounds => _useIntegerScaling ? _integerScaledBounds : _screenPlayArea;

    /// <summary>
    /// Gets the reference width (game's coordinate system width).
    /// </summary>
    public int VirtualWidth => ViewportConstants.ReferenceWidth;

    /// <summary>
    /// Gets the reference height (game's coordinate system height).
    /// </summary>
    public int VirtualHeight => ViewportConstants.ReferenceHeight;

    /// <summary>
    /// Creates a new ViewportManager.
    /// </summary>
    /// <param name="window">The game window.</param>
    /// <param name="graphicsDevice">The graphics device.</param>
    public ViewportManager(GameWindow window, GraphicsDevice graphicsDevice)
    {
        _window = window ?? throw new ArgumentNullException(nameof(window));
        _graphicsDevice = graphicsDevice ?? throw new ArgumentNullException(nameof(graphicsDevice));

        // Calculate initial viewport scaling
        RecalculateViewport();

        // Initialize integer scaled bounds
        RecalculateIntegerScaledBounds();

        // Subscribe to window resize events
        _window.ClientSizeChanged += OnClientSizeChanged;
    }

    /// <summary>
    /// Recalculates the reference-to-screen scale and play area bounds.
    /// Called on initialization and window resize.
    /// </summary>
    private void RecalculateViewport()
    {
        int screenWidth = _graphicsDevice.Viewport.Width;
        int screenHeight = _graphicsDevice.Viewport.Height;
        float screenAspect = (float)screenWidth / screenHeight;

        if (screenAspect > ViewportConstants.TargetAspect)
        {
            // Screen is wider than 16:9 - pillarbox (black bars on sides)
            int playHeight = screenHeight;
            int playWidth = (int)(playHeight * ViewportConstants.TargetAspect);
            int offsetX = (screenWidth - playWidth) / 2;
            _screenPlayArea = new Rectangle(offsetX, 0, playWidth, playHeight);
            _referenceToScreenScale = (float)playHeight / ViewportConstants.ReferenceHeight;
        }
        else
        {
            // Screen is taller than 16:9 - letterbox (black bars on top/bottom)
            int playWidth = screenWidth;
            int playHeight = (int)(playWidth / ViewportConstants.TargetAspect);
            int offsetY = (screenHeight - playHeight) / 2;
            _screenPlayArea = new Rectangle(0, offsetY, playWidth, playHeight);
            _referenceToScreenScale = (float)playWidth / ViewportConstants.ReferenceWidth;
        }
    }

    /// <summary>
    /// Handles window resize events.
    /// </summary>
    private void OnClientSizeChanged(object? sender, EventArgs e)
    {
        // Recalculate viewport scaling
        RecalculateViewport();

        // Recalculate integer scaled bounds for pixel-perfect mode
        RecalculateIntegerScaledBounds();

        // Notify subscribers that viewport has changed
        ViewportResized?.Invoke();
    }

    /// <summary>
    /// Converts a screen position to reference game coordinates (1920x1080 space).
    /// Use this for mouse input handling.
    /// </summary>
    /// <param name="screenPosition">Position in screen coordinates.</param>
    /// <returns>Position in reference game coordinates.</returns>
    public Vector2 ScreenToReference(Vector2 screenPosition)
    {
        // Account for letterbox/pillarbox offset, then scale to reference coordinates
        float refX = (screenPosition.X - _screenPlayArea.X) / _referenceToScreenScale;
        float refY = (screenPosition.Y - _screenPlayArea.Y) / _referenceToScreenScale;
        return new Vector2(refX, refY);
    }

    /// <summary>
    /// Converts a screen position (as Point) to reference game coordinates.
    /// Use this for mouse input handling.
    /// </summary>
    /// <param name="screenPosition">Position in screen coordinates.</param>
    /// <returns>Position in reference game coordinates.</returns>
    public Vector2 ScreenToReference(Point screenPosition)
    {
        return ScreenToReference(screenPosition.ToVector2());
    }

    /// <summary>
    /// Converts reference game coordinates to screen coordinates.
    /// </summary>
    /// <param name="referencePosition">Position in reference game coordinates (1920x1080 space).</param>
    /// <returns>Position in screen coordinates.</returns>
    public Vector2 ReferenceToScreen(Vector2 referencePosition)
    {
        // Scale from reference, then add letterbox/pillarbox offset
        return new Vector2(
            referencePosition.X * _referenceToScreenScale + _screenPlayArea.X,
            referencePosition.Y * _referenceToScreenScale + _screenPlayArea.Y);
    }

    /// <summary>
    /// Converts a screen position to virtual/reference game coordinates.
    /// Legacy alias for ScreenToReference.
    /// </summary>
    [Obsolete("Use ScreenToReference instead")]
    public Vector2 ScreenToVirtual(Vector2 screenPosition) => ScreenToReference(screenPosition);

    /// <summary>
    /// Converts a screen position (as Point) to virtual/reference game coordinates.
    /// Legacy alias for ScreenToReference.
    /// </summary>
    [Obsolete("Use ScreenToReference instead")]
    public Vector2 ScreenToVirtual(Point screenPosition) => ScreenToReference(screenPosition);

    /// <summary>
    /// Converts virtual/reference game coordinates to screen coordinates.
    /// Legacy alias for ReferenceToScreen.
    /// </summary>
    [Obsolete("Use ReferenceToScreen instead")]
    public Vector2 VirtualToScreen(Vector2 virtualPosition) => ReferenceToScreen(virtualPosition);

    /// <summary>
    /// Checks if a screen position is within the game viewport.
    /// Positions outside the viewport are in the letterbox/pillarbox area.
    /// </summary>
    /// <param name="screenPosition">Position in screen coordinates.</param>
    /// <returns>True if the position is within the game viewport.</returns>
    public bool IsInViewport(Vector2 screenPosition)
    {
        return _screenPlayArea.Contains(screenPosition.ToPoint());
    }

    /// <summary>
    /// Checks if a screen position (as Point) is within the game viewport.
    /// </summary>
    /// <param name="screenPosition">Position in screen coordinates.</param>
    /// <returns>True if the position is within the game viewport.</returns>
    public bool IsInViewport(Point screenPosition)
    {
        return _screenPlayArea.Contains(screenPosition);
    }

    /// <summary>
    /// Gets the current integer scale (largest whole number scale that fits).
    /// At 1920x1080 screen: 1x scale
    /// At 3840x2160 screen: 2x scale
    /// Useful for pixel-perfect rendering options.
    /// </summary>
    /// <returns>The integer scale factor (minimum 1).</returns>
    public int GetIntegerScale()
    {
        int scaleX = _graphicsDevice.Viewport.Width / ViewportConstants.ReferenceWidth;
        int scaleY = _graphicsDevice.Viewport.Height / ViewportConstants.ReferenceHeight;
        return Math.Max(1, Math.Min(scaleX, scaleY));
    }

    /// <summary>
    /// Recalculates the integer-scaled viewport bounds based on current window size.
    /// Uses reference resolution (1920x1080) as the base.
    /// </summary>
    private void RecalculateIntegerScaledBounds()
    {
        var screenWidth = _graphicsDevice.Viewport.Width;
        var screenHeight = _graphicsDevice.Viewport.Height;

        // Calculate the largest integer scale that fits
        int scale = GetIntegerScale();

        // Calculate scaled dimensions from reference resolution
        int scaledWidth = ViewportConstants.ReferenceWidth * scale;
        int scaledHeight = ViewportConstants.ReferenceHeight * scale;

        // Center the viewport
        int x = (screenWidth - scaledWidth) / 2;
        int y = (screenHeight - scaledHeight) / 2;

        _integerScaledBounds = new Rectangle(x, y, scaledWidth, scaledHeight);
    }

    /// <summary>
    /// Disposes resources and unsubscribes from events.
    /// </summary>
    public void Dispose()
    {
        _window.ClientSizeChanged -= OnClientSizeChanged;
    }
}
```

---

## Completion Checklist

- [ ] Task 10.1: ViewportConstants updated with reference resolution constants
- [ ] Task 10.2: ViewportManager refactored for native rendering
- [ ] Task 10.3: Coordinate conversion methods updated
- [ ] Task 10.4: Integer scaling updated for reference resolution
- [ ] All tasks verified with `dotnet build`

## Next Steps (After This Playbook)

After completing this playbook, the following areas will need updates in subsequent phases:

1. **RenderSystem** - Remove render target, use transform matrix
2. **Camera2D** - Update to use reference resolution dimensions
3. **BaseScene** - Remove SceneRenderTarget, add transform helper
4. **All Scene classes** - Scale coordinates 3x, use transform
5. **Player entity** - Scale movement speed and hitbox size

These changes are tracked in the todo.md and will be addressed in future playbooks.
