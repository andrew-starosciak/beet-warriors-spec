# Playbook: Create DisplayMode and DisplaySettings

**Date**: 2026-01-18
**Estimated Time**: 20-25 minutes
**Todo Items**: #5 (Create DisplayMode enum and DisplaySettings class)

## Objective

Create the display mode enumeration and settings class for managing windowed, borderless fullscreen, and exclusive fullscreen modes along with VSync and integer scaling options.

## Prerequisites

- Playbook 01 completed (ViewportConstants exists)

## Files to Create

| Action | File Path |
|--------|-----------|
| Create | `/src/BeetWarriors/Viewport/DisplayMode.cs` |
| Create | `/src/BeetWarriors/Viewport/DisplaySettings.cs` |

## Step-by-Step Implementation

### Step 1: Create DisplayMode.cs

Create `/src/BeetWarriors/Viewport/DisplayMode.cs`:

```csharp
namespace BeetWarriors.Viewport;

/// <summary>
/// Available display modes for the game window.
/// </summary>
public enum DisplayMode
{
    /// <summary>
    /// Windowed mode with a resizable window.
    /// </summary>
    Windowed,

    /// <summary>
    /// Borderless fullscreen - window covers entire screen without exclusive access.
    /// Uses desktop resolution with letterboxing.
    /// </summary>
    BorderlessFullscreen,

    /// <summary>
    /// Exclusive fullscreen - takes full control of display adapter.
    /// Can use specific resolution settings.
    /// </summary>
    ExclusiveFullscreen
}
```

### Step 2: Create DisplaySettings.cs

Create `/src/BeetWarriors/Viewport/DisplaySettings.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

namespace BeetWarriors.Viewport;

/// <summary>
/// Manages display settings including resolution, display mode, and scaling options.
/// </summary>
public class DisplaySettings
{
    /// <summary>
    /// The current display mode.
    /// </summary>
    public DisplayMode Mode { get; set; } = DisplayMode.Windowed;

    /// <summary>
    /// Window width when in windowed mode.
    /// </summary>
    public int WindowedWidth { get; set; } = ViewportConstants.VirtualWidth * ViewportConstants.DefaultWindowScale;

    /// <summary>
    /// Window height when in windowed mode.
    /// </summary>
    public int WindowedHeight { get; set; } = ViewportConstants.VirtualHeight * ViewportConstants.DefaultWindowScale;

    /// <summary>
    /// Whether to use integer scaling (pixel-perfect) instead of smooth scaling.
    /// Integer scaling may result in larger black borders but ensures crisp pixels.
    /// </summary>
    public bool UseIntegerScaling { get; set; } = false;

    /// <summary>
    /// Whether vertical sync is enabled.
    /// </summary>
    public bool VSync { get; set; } = true;

    /// <summary>
    /// Creates default display settings.
    /// </summary>
    public DisplaySettings()
    {
    }

    /// <summary>
    /// Creates display settings with a specific window scale.
    /// </summary>
    /// <param name="windowScale">Scale multiplier for the window (1-10).</param>
    public DisplaySettings(int windowScale)
    {
        windowScale = System.Math.Clamp(windowScale, 1, 10);
        WindowedWidth = ViewportConstants.VirtualWidth * windowScale;
        WindowedHeight = ViewportConstants.VirtualHeight * windowScale;
    }

    /// <summary>
    /// Applies the current display settings to the graphics device manager.
    /// </summary>
    /// <param name="graphics">The graphics device manager to configure.</param>
    /// <param name="window">The game window (needed for borderless mode).</param>
    public void ApplySettings(GraphicsDeviceManager graphics, GameWindow window)
    {
        switch (Mode)
        {
            case DisplayMode.Windowed:
                ApplyWindowedMode(graphics, window);
                break;

            case DisplayMode.BorderlessFullscreen:
                ApplyBorderlessFullscreen(graphics, window);
                break;

            case DisplayMode.ExclusiveFullscreen:
                ApplyExclusiveFullscreen(graphics);
                break;
        }

        graphics.SynchronizeWithVerticalRetrace = VSync;
        graphics.ApplyChanges();
    }

    private void ApplyWindowedMode(GraphicsDeviceManager graphics, GameWindow window)
    {
        graphics.IsFullScreen = false;
        graphics.PreferredBackBufferWidth = System.Math.Max(WindowedWidth, ViewportConstants.MinWindowWidth);
        graphics.PreferredBackBufferHeight = System.Math.Max(WindowedHeight, ViewportConstants.MinWindowHeight);

        // Allow window resizing in windowed mode
        window.AllowUserResizing = true;

        // Reset window border
        window.IsBorderless = false;
    }

    private void ApplyBorderlessFullscreen(GraphicsDeviceManager graphics, GameWindow window)
    {
        // Get the current display resolution
        var displayMode = GraphicsAdapter.DefaultAdapter.CurrentDisplayMode;

        graphics.IsFullScreen = false;
        graphics.PreferredBackBufferWidth = displayMode.Width;
        graphics.PreferredBackBufferHeight = displayMode.Height;

        // Make window borderless and position at origin
        window.IsBorderless = true;
        window.Position = Point.Zero;
        window.AllowUserResizing = false;
    }

    private void ApplyExclusiveFullscreen(GraphicsDeviceManager graphics)
    {
        // For exclusive fullscreen, we use the current display mode
        // A more complete implementation would allow selecting specific resolutions
        var displayMode = GraphicsAdapter.DefaultAdapter.CurrentDisplayMode;

        graphics.IsFullScreen = true;
        graphics.PreferredBackBufferWidth = displayMode.Width;
        graphics.PreferredBackBufferHeight = displayMode.Height;
    }

    /// <summary>
    /// Cycles to the next display mode.
    /// </summary>
    public void CycleDisplayMode()
    {
        Mode = Mode switch
        {
            DisplayMode.Windowed => DisplayMode.BorderlessFullscreen,
            DisplayMode.BorderlessFullscreen => DisplayMode.ExclusiveFullscreen,
            DisplayMode.ExclusiveFullscreen => DisplayMode.Windowed,
            _ => DisplayMode.Windowed
        };
    }

    /// <summary>
    /// Sets the windowed mode scale (1x to 10x virtual resolution).
    /// </summary>
    /// <param name="scale">Scale multiplier.</param>
    public void SetWindowScale(int scale)
    {
        scale = System.Math.Clamp(scale, 1, 10);
        WindowedWidth = ViewportConstants.VirtualWidth * scale;
        WindowedHeight = ViewportConstants.VirtualHeight * scale;
    }

    /// <summary>
    /// Creates a copy of the current settings.
    /// </summary>
    /// <returns>A new DisplaySettings instance with the same values.</returns>
    public DisplaySettings Clone()
    {
        return new DisplaySettings
        {
            Mode = this.Mode,
            WindowedWidth = this.WindowedWidth,
            WindowedHeight = this.WindowedHeight,
            UseIntegerScaling = this.UseIntegerScaling,
            VSync = this.VSync
        };
    }
}
```

## Notes

- `ApplySettings()` modifies GraphicsDeviceManager and calls `ApplyChanges()`
- Borderless fullscreen uses desktop resolution, not a specific fullscreen resolution
- Window resizing is allowed in windowed mode, disabled in borderless
- UseIntegerScaling is stored but will be implemented in ViewportManager (Playbook 06)

## Acceptance Criteria

- [ ] DisplayMode.cs exists with Windowed, BorderlessFullscreen, ExclusiveFullscreen values
- [ ] DisplaySettings.cs exists with all properties
- [ ] ApplySettings() correctly configures graphics for each mode
- [ ] WindowedWidth/Height default to 3x virtual resolution
- [ ] VSync defaults to true
- [ ] UseIntegerScaling property exists (implementation comes later)
- [ ] CycleDisplayMode() rotates through all modes
- [ ] SetWindowScale() clamps to 1-10 range
- [ ] Project builds successfully (`dotnet build`)

## Testing

1. Build the project: `dotnet build`
2. DisplaySettings is not yet integrated into Game1, so just verify compilation
3. Full integration testing will happen in Playbook 04
