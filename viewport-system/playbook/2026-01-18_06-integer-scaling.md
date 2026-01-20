# Playbook: Add Integer Scaling Option

**Date**: 2026-01-18
**Estimated Time**: 25-30 minutes
**Todo Items**: #8 (Add integer scaling option)

## Objective

Implement integer scaling mode that ensures pixel-perfect rendering by only using whole number scale factors (1x, 2x, 3x, etc.). This may result in larger black borders but guarantees crisp pixels without any interpolation artifacts.

## Prerequisites

- Playbook 01-05 completed (ViewportConstants, ViewportManager, DisplaySettings, Game integration, RenderSystem refactor)

## Files to Modify

| Action | File Path |
|--------|-----------|
| Modify | `/src/BeetWarriors/Viewport/ViewportManager.cs` |
| Modify | `/src/BeetWarriors/Viewport/DisplaySettings.cs` |
| Modify | `/src/BeetWarriors/Game1.cs` |

## Step-by-Step Implementation

### Step 1: Add Integer Scaling to ViewportManager

Add a property and method to ViewportManager for integer scaling calculation:

```csharp
/// <summary>
/// Whether to use integer scaling (pixel-perfect) instead of smooth scaling.
/// </summary>
public bool UseIntegerScaling { get; set; } = false;

/// <summary>
/// Gets the viewport bounds, optionally using integer scaling.
/// </summary>
public Rectangle GetViewportBounds()
{
    if (!UseIntegerScaling)
    {
        return _viewportAdapter.Viewport.Bounds;
    }

    return CalculateIntegerScaledViewport();
}

/// <summary>
/// Calculates viewport rectangle using integer scaling.
/// This ensures pixel-perfect rendering but may result in larger black borders.
/// </summary>
private Rectangle CalculateIntegerScaledViewport()
{
    var screenWidth = _graphicsDevice.Viewport.Width;
    var screenHeight = _graphicsDevice.Viewport.Height;

    // Find largest integer scale that fits
    int maxScaleX = screenWidth / ViewportConstants.VirtualWidth;
    int maxScaleY = screenHeight / ViewportConstants.VirtualHeight;
    int integerScale = Math.Max(1, Math.Min(maxScaleX, maxScaleY));

    int viewportWidth = ViewportConstants.VirtualWidth * integerScale;
    int viewportHeight = ViewportConstants.VirtualHeight * integerScale;
    int offsetX = (screenWidth - viewportWidth) / 2;
    int offsetY = (screenHeight - viewportHeight) / 2;

    return new Rectangle(offsetX, offsetY, viewportWidth, viewportHeight);
}
```

Update the `ViewportBounds` property to use the new method:

```csharp
/// <summary>
/// Gets the viewport rectangle (the letterboxed game area on screen).
/// Respects UseIntegerScaling setting.
/// </summary>
public Rectangle ViewportBounds => GetViewportBounds();
```

Update the `Scale` property to account for integer scaling:

```csharp
/// <summary>
/// Gets the current scale factor from virtual to screen coordinates.
/// </summary>
public float Scale
{
    get
    {
        if (UseIntegerScaling)
        {
            return GetIntegerScale();
        }
        return (float)_viewportAdapter.Viewport.Width / ViewportConstants.VirtualWidth;
    }
}
```

### Step 2: Update VirtualToScreen for Integer Scaling

Update the `VirtualToScreen` method to work with integer scaling:

```csharp
/// <summary>
/// Converts virtual game coordinates to screen coordinates.
/// </summary>
/// <param name="virtualPosition">Position in virtual game coordinates.</param>
/// <returns>Position in screen coordinates.</returns>
public Vector2 VirtualToScreen(Vector2 virtualPosition)
{
    var viewport = GetViewportBounds();
    float currentScale = Scale;

    return new Vector2(
        virtualPosition.X * currentScale + viewport.X,
        virtualPosition.Y * currentScale + viewport.Y);
}
```

### Step 3: Update ScreenToVirtual for Integer Scaling

Update the `ScreenToVirtual` method:

```csharp
/// <summary>
/// Converts a screen position to virtual game coordinates.
/// Use this for mouse input handling.
/// </summary>
/// <param name="screenPosition">Position in screen coordinates.</param>
/// <returns>Position in virtual game coordinates.</returns>
public Vector2 ScreenToVirtual(Vector2 screenPosition)
{
    if (UseIntegerScaling)
    {
        var viewport = GetViewportBounds();
        float currentScale = Scale;

        return new Vector2(
            (screenPosition.X - viewport.X) / currentScale,
            (screenPosition.Y - viewport.Y) / currentScale);
    }

    // Use the viewport adapter's point conversion for smooth scaling
    return _viewportAdapter.PointToScreen(screenPosition.ToPoint()).ToVector2();
}
```

### Step 4: Add F12 Toggle for Testing

Update Game1.cs to add F12 as integer scaling toggle:

```csharp
private bool _previousF12State;

// In Update method, after F11 handling:
if (keyState.IsKeyDown(Keys.F12) && !_previousF12State)
{
    _viewport.UseIntegerScaling = !_viewport.UseIntegerScaling;
    System.Diagnostics.Debug.WriteLine(
        $"Integer scaling: {(_viewport.UseIntegerScaling ? "ON" : "OFF")} " +
        $"(Scale: {_viewport.Scale}x)");
}
_previousF12State = keyState.IsKeyDown(Keys.F12);
```

### Step 5: Sync DisplaySettings with ViewportManager

Add a method to apply DisplaySettings to ViewportManager:

In DisplaySettings.cs, add:

```csharp
/// <summary>
/// Applies scaling settings to the ViewportManager.
/// </summary>
/// <param name="viewport">The viewport manager to configure.</param>
public void ApplyToViewport(ViewportManager viewport)
{
    viewport.UseIntegerScaling = this.UseIntegerScaling;
}
```

### Complete Updated ViewportManager.cs

Here is the updated ViewportManager with integer scaling support:

```csharp
using System;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using MonoGame.Extended.ViewportAdapters;

namespace BeetWarriors.Viewport;

/// <summary>
/// Manages viewport scaling, coordinate conversion, and display modes.
/// Uses MonoGame.Extended's BoxingViewportAdapter for letterbox/pillarbox handling.
/// </summary>
public class ViewportManager
{
    private readonly GameWindow _window;
    private readonly GraphicsDevice _graphicsDevice;
    private BoxingViewportAdapter _viewportAdapter;

    /// <summary>
    /// Event fired when the viewport is resized.
    /// Other systems can subscribe to respond to resolution changes.
    /// </summary>
    public event Action? ViewportResized;

    /// <summary>
    /// Whether to use integer scaling (pixel-perfect) instead of smooth scaling.
    /// Integer scaling ensures crisp pixels but may result in larger black borders.
    /// </summary>
    public bool UseIntegerScaling { get; set; } = false;

    /// <summary>
    /// Gets the current viewport adapter for use with camera and rendering.
    /// </summary>
    public BoxingViewportAdapter ViewportAdapter => _viewportAdapter;

    /// <summary>
    /// Gets the current scale factor from virtual to screen coordinates.
    /// </summary>
    public float Scale
    {
        get
        {
            if (UseIntegerScaling)
            {
                return GetIntegerScale();
            }
            return (float)_viewportAdapter.Viewport.Width / ViewportConstants.VirtualWidth;
        }
    }

    /// <summary>
    /// Gets the viewport rectangle (the letterboxed game area on screen).
    /// Respects UseIntegerScaling setting.
    /// </summary>
    public Rectangle ViewportBounds => GetViewportBounds();

    /// <summary>
    /// Gets the virtual width (game's internal resolution width).
    /// </summary>
    public int VirtualWidth => ViewportConstants.VirtualWidth;

    /// <summary>
    /// Gets the virtual height (game's internal resolution height).
    /// </summary>
    public int VirtualHeight => ViewportConstants.VirtualHeight;

    /// <summary>
    /// Creates a new ViewportManager.
    /// </summary>
    public ViewportManager(GameWindow window, GraphicsDevice graphicsDevice)
    {
        _window = window ?? throw new ArgumentNullException(nameof(window));
        _graphicsDevice = graphicsDevice ?? throw new ArgumentNullException(nameof(graphicsDevice));

        _viewportAdapter = new BoxingViewportAdapter(
            window,
            graphicsDevice,
            ViewportConstants.VirtualWidth,
            ViewportConstants.VirtualHeight);

        _window.ClientSizeChanged += OnClientSizeChanged;
    }

    private void OnClientSizeChanged(object? sender, EventArgs e)
    {
        _viewportAdapter.Reset();
        ViewportResized?.Invoke();
    }

    /// <summary>
    /// Gets the viewport bounds, accounting for integer scaling setting.
    /// </summary>
    private Rectangle GetViewportBounds()
    {
        if (!UseIntegerScaling)
        {
            return _viewportAdapter.Viewport.Bounds;
        }

        return CalculateIntegerScaledViewport();
    }

    /// <summary>
    /// Calculates viewport rectangle using integer scaling.
    /// </summary>
    private Rectangle CalculateIntegerScaledViewport()
    {
        var screenWidth = _graphicsDevice.Viewport.Width;
        var screenHeight = _graphicsDevice.Viewport.Height;

        int maxScaleX = screenWidth / ViewportConstants.VirtualWidth;
        int maxScaleY = screenHeight / ViewportConstants.VirtualHeight;
        int integerScale = Math.Max(1, Math.Min(maxScaleX, maxScaleY));

        int viewportWidth = ViewportConstants.VirtualWidth * integerScale;
        int viewportHeight = ViewportConstants.VirtualHeight * integerScale;
        int offsetX = (screenWidth - viewportWidth) / 2;
        int offsetY = (screenHeight - viewportHeight) / 2;

        return new Rectangle(offsetX, offsetY, viewportWidth, viewportHeight);
    }

    /// <summary>
    /// Converts a screen position to virtual game coordinates.
    /// </summary>
    public Vector2 ScreenToVirtual(Vector2 screenPosition)
    {
        if (UseIntegerScaling)
        {
            var viewport = GetViewportBounds();
            float currentScale = Scale;

            return new Vector2(
                (screenPosition.X - viewport.X) / currentScale,
                (screenPosition.Y - viewport.Y) / currentScale);
        }

        return _viewportAdapter.PointToScreen(screenPosition.ToPoint()).ToVector2();
    }

    /// <summary>
    /// Converts a screen position (as Point) to virtual game coordinates.
    /// </summary>
    public Vector2 ScreenToVirtual(Point screenPosition)
    {
        return ScreenToVirtual(screenPosition.ToVector2());
    }

    /// <summary>
    /// Converts virtual game coordinates to screen coordinates.
    /// </summary>
    public Vector2 VirtualToScreen(Vector2 virtualPosition)
    {
        var viewport = GetViewportBounds();
        float currentScale = Scale;

        return new Vector2(
            virtualPosition.X * currentScale + viewport.X,
            virtualPosition.Y * currentScale + viewport.Y);
    }

    /// <summary>
    /// Checks if a screen position is within the game viewport.
    /// </summary>
    public bool IsInViewport(Vector2 screenPosition)
    {
        return GetViewportBounds().Contains(screenPosition.ToPoint());
    }

    /// <summary>
    /// Checks if a screen position (as Point) is within the game viewport.
    /// </summary>
    public bool IsInViewport(Point screenPosition)
    {
        return GetViewportBounds().Contains(screenPosition);
    }

    /// <summary>
    /// Gets the current integer scale (largest whole number scale that fits).
    /// </summary>
    public int GetIntegerScale()
    {
        int scaleX = _graphicsDevice.Viewport.Width / ViewportConstants.VirtualWidth;
        int scaleY = _graphicsDevice.Viewport.Height / ViewportConstants.VirtualHeight;
        return Math.Max(1, Math.Min(scaleX, scaleY));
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

## Acceptance Criteria

- [ ] ViewportManager.UseIntegerScaling property exists and defaults to false
- [ ] GetViewportBounds() returns integer-scaled rectangle when enabled
- [ ] Integer scale is calculated as largest whole number that fits
- [ ] ScreenToVirtual works correctly with integer scaling
- [ ] VirtualToScreen works correctly with integer scaling
- [ ] Scale property returns integer value when integer scaling enabled
- [ ] F12 toggles integer scaling for testing
- [ ] Project builds successfully (`dotnet build`)
- [ ] Game runs correctly with integer scaling off (default)
- [ ] Game runs correctly with integer scaling on (F12 toggle)

## Testing

1. Build the project: `dotnet build`
2. Run the game: `dotnet run --project src/BeetWarriors`
3. Default state: smooth scaling, game fills most of window
4. Press F12 to enable integer scaling
5. Observe: larger black borders, but pixels are perfectly crisp
6. Resize window - verify integer scale adjusts (jumps between 1x, 2x, 3x, etc.)
7. Compare visual quality between smooth and integer scaling modes

### Visual Comparison

At non-integer scales (e.g., 3.5x):
- **Smooth scaling**: Game fills more of the screen, but pixels may appear slightly blurred
- **Integer scaling**: Game uses 3x scale with larger borders, but pixels are perfectly sharp

This is a user preference - some prefer the larger display area, others prefer the pixel purity.
