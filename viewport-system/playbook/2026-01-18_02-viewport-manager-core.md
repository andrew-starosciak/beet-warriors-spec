# Playbook: Create ViewportManager Core with MonoGame.Extended

**Date**: 2026-01-18
**Estimated Time**: 30-40 minutes
**Todo Items**: #2 (Create ViewportManager class), #3 (Coordinate conversion), #4 (Window resize)

## Objective

Create the ViewportManager class using MonoGame.Extended's BoxingViewportAdapter for automatic letterbox/pillarbox handling, coordinate conversion, and window resize support.

## Prerequisites

- Playbook 01 completed (ViewportConstants exists)
- MonoGame.Extended package already referenced in project

## Files to Create/Modify

| Action | File Path |
|--------|-----------|
| Create | `/src/BeetWarriors/Viewport/ViewportManager.cs` |

## Step-by-Step Implementation

### Step 1: Create ViewportManager.cs

Create `/src/BeetWarriors/Viewport/ViewportManager.cs`:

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
    /// Gets the current viewport adapter for use with camera and rendering.
    /// </summary>
    public BoxingViewportAdapter ViewportAdapter => _viewportAdapter;

    /// <summary>
    /// Gets the current scale factor from virtual to screen coordinates.
    /// </summary>
    public float Scale => (float)_viewportAdapter.Viewport.Width / ViewportConstants.VirtualWidth;

    /// <summary>
    /// Gets the viewport rectangle (the letterboxed game area on screen).
    /// </summary>
    public Rectangle ViewportBounds => _viewportAdapter.Viewport.Bounds;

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
    /// <param name="window">The game window.</param>
    /// <param name="graphicsDevice">The graphics device.</param>
    public ViewportManager(GameWindow window, GraphicsDevice graphicsDevice)
    {
        _window = window ?? throw new ArgumentNullException(nameof(window));
        _graphicsDevice = graphicsDevice ?? throw new ArgumentNullException(nameof(graphicsDevice));

        // Create the viewport adapter with virtual resolution
        _viewportAdapter = new BoxingViewportAdapter(
            window,
            graphicsDevice,
            ViewportConstants.VirtualWidth,
            ViewportConstants.VirtualHeight);

        // Subscribe to window resize events
        _window.ClientSizeChanged += OnClientSizeChanged;
    }

    /// <summary>
    /// Handles window resize events.
    /// </summary>
    private void OnClientSizeChanged(object? sender, EventArgs e)
    {
        // Reset the viewport adapter to recalculate letterboxing
        _viewportAdapter.Reset();

        // Notify subscribers that viewport has changed
        ViewportResized?.Invoke();
    }

    /// <summary>
    /// Converts a screen position to virtual game coordinates.
    /// Use this for mouse input handling.
    /// </summary>
    /// <param name="screenPosition">Position in screen coordinates.</param>
    /// <returns>Position in virtual game coordinates.</returns>
    public Vector2 ScreenToVirtual(Vector2 screenPosition)
    {
        // Use the viewport adapter's point conversion
        return _viewportAdapter.PointToScreen(screenPosition.ToPoint()).ToVector2();
    }

    /// <summary>
    /// Converts a screen position (as Point) to virtual game coordinates.
    /// Use this for mouse input handling.
    /// </summary>
    /// <param name="screenPosition">Position in screen coordinates.</param>
    /// <returns>Position in virtual game coordinates.</returns>
    public Vector2 ScreenToVirtual(Point screenPosition)
    {
        return _viewportAdapter.PointToScreen(screenPosition).ToVector2();
    }

    /// <summary>
    /// Converts virtual game coordinates to screen coordinates.
    /// </summary>
    /// <param name="virtualPosition">Position in virtual game coordinates.</param>
    /// <returns>Position in screen coordinates.</returns>
    public Vector2 VirtualToScreen(Vector2 virtualPosition)
    {
        // Manual calculation since BoxingViewportAdapter doesn't have reverse method
        var viewport = _viewportAdapter.Viewport;
        float scaleX = (float)viewport.Width / ViewportConstants.VirtualWidth;
        float scaleY = (float)viewport.Height / ViewportConstants.VirtualHeight;

        return new Vector2(
            virtualPosition.X * scaleX + viewport.X,
            virtualPosition.Y * scaleY + viewport.Y);
    }

    /// <summary>
    /// Checks if a screen position is within the game viewport.
    /// Positions outside the viewport are in the letterbox/pillarbox area.
    /// </summary>
    /// <param name="screenPosition">Position in screen coordinates.</param>
    /// <returns>True if the position is within the game viewport.</returns>
    public bool IsInViewport(Vector2 screenPosition)
    {
        return _viewportAdapter.Viewport.Bounds.Contains(screenPosition.ToPoint());
    }

    /// <summary>
    /// Checks if a screen position (as Point) is within the game viewport.
    /// </summary>
    /// <param name="screenPosition">Position in screen coordinates.</param>
    /// <returns>True if the position is within the game viewport.</returns>
    public bool IsInViewport(Point screenPosition)
    {
        return _viewportAdapter.Viewport.Bounds.Contains(screenPosition);
    }

    /// <summary>
    /// Gets the current integer scale (largest whole number scale that fits).
    /// Useful for pixel-perfect rendering options.
    /// </summary>
    /// <returns>The integer scale factor.</returns>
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

### Step 2: Verify MonoGame.Extended Reference

Check that the project file includes MonoGame.Extended:

```xml
<PackageReference Include="MonoGame.Extended" Version="4.0.0" />
```

If not present, the package needs to be added.

## Notes on BoxingViewportAdapter

The MonoGame.Extended `BoxingViewportAdapter` automatically:
- Calculates letterbox/pillarbox based on window vs virtual resolution
- Maintains aspect ratio
- Provides coordinate conversion via `PointToScreen()`
- Needs `Reset()` called on window resize

The `PointToScreen` method name is a bit confusing - it actually converts FROM screen TO virtual coordinates (the "screen" in the name refers to the virtual screen, not the physical screen).

## Acceptance Criteria

- [ ] ViewportManager.cs exists in `/src/BeetWarriors/Viewport/`
- [ ] Uses BoxingViewportAdapter from MonoGame.Extended
- [ ] Constructor takes GameWindow and GraphicsDevice
- [ ] ScreenToVirtual() method implemented
- [ ] VirtualToScreen() method implemented
- [ ] IsInViewport() method implemented
- [ ] ViewportResized event fires on window resize
- [ ] Window.ClientSizeChanged triggers adapter reset
- [ ] Project builds successfully (`dotnet build`)

## Testing

1. Build the project: `dotnet build`
2. ViewportManager is not yet integrated into Game1, so just verify compilation
3. Integration testing will happen in Playbook 04
