# Viewport System - Design Specification

## Overview

The viewport system defines how the game world maps to actual monitor pixels. It handles virtual resolution scaling, aspect ratio management, and pixel-perfect rendering to ensure consistent visual presentation across all display configurations.

## MonoGame.Extended Integration

This system leverages **MonoGame.Extended's ViewportAdapters**:

```csharp
// NuGet package
<PackageReference Include="MonoGame.Extended" Version="4.0.0" />
```

Key classes:
- `BoxingViewportAdapter` - Letterbox/pillarbox with aspect ratio preservation
- `ScalingViewportAdapter` - Stretch to fit (not recommended for pixel art)
- `DefaultViewportAdapter` - No scaling

### Using BoxingViewportAdapter

```csharp
using MonoGame.Extended;
using MonoGame.Extended.ViewportAdapters;

class ViewportManager
{
    private BoxingViewportAdapter viewportAdapter;

    public void Initialize(GameWindow window, GraphicsDevice graphicsDevice)
    {
        viewportAdapter = new BoxingViewportAdapter(
            window,
            graphicsDevice,
            ViewportConstants.VirtualWidth,   // 384
            ViewportConstants.VirtualHeight); // 216
    }

    public void OnWindowResize()
    {
        viewportAdapter.Reset();
    }

    // Use with camera
    public OrthographicCamera CreateCamera()
    {
        return new OrthographicCamera(viewportAdapter);
    }

    // Coordinate conversion
    public Vector2 PointToScreen(Vector2 virtualPoint)
    {
        return viewportAdapter.PointToScreen(virtualPoint.ToPoint()).ToVector2();
    }

    public Vector2 ScreenToVirtual(Vector2 screenPoint)
    {
        return viewportAdapter.PointToScreen(screenPoint.ToPoint()).ToVector2();
    }
}
```

This simplifies the implementation significantly compared to manual viewport calculation.

## Requirements

### Functional Requirements

1. **Virtual Resolution**
   - Fixed internal resolution the game is designed for
   - All game logic operates at virtual resolution coordinates
   - Assets designed for this resolution scale cleanly

2. **Reference Resolution**
   - Target: 384x216 (16:9 pixel art standard)
   - Scales to 1080p at 5x, 4K at 10x
   - Divisible for clean integer scaling

3. **Aspect Ratio Handling**
   - Letterbox/pillarbox for non-matching displays
   - Prevents gameplay advantage from wider screens
   - VS approach: black borders necessary for fairness

4. **Integer Scaling**
   - Pixel-perfect scaling (1x, 2x, 3x, 4x, 5x, etc.)
   - Crisp pixels without blur or filtering
   - Point sampling (nearest neighbor) for upscaling

5. **Upscale Render Texture**
   - Render game to low-res target (virtual resolution)
   - Upscale to fit display with letterboxing
   - Maintains pixel art clarity

6. **Display Modes**
   - Windowed: Resizable window with maintained aspect ratio
   - Borderless Fullscreen: Desktop resolution, letterboxed
   - Exclusive Fullscreen: Native resolution options

### Non-Functional Requirements

- Resolution changes should be instant (no reload)
- Viewport calculations must be fast (called on window resize)
- Clear API for coordinate conversion

## Technical Design

### Resolution Constants

```csharp
static class ViewportConstants
{
    // Virtual resolution (game designed for this)
    public const int VirtualWidth = 384;
    public const int VirtualHeight = 216;

    // Target aspect ratio (16:9)
    public const float TargetAspect = 16f / 9f;

    // Minimum window size (2x scale)
    public const int MinWindowWidth = VirtualWidth * 2;
    public const int MinWindowHeight = VirtualHeight * 2;
}
```

### Viewport Manager

```csharp
class ViewportManager
{
    // Current display settings
    int screenWidth;
    int screenHeight;
    bool isFullscreen;
    bool isBorderless;

    // Calculated viewport (letterboxed area)
    Rectangle viewport;
    float scale;

    // Render target at virtual resolution
    RenderTarget2D gameRenderTarget;

    // Initialize with graphics device
    void Initialize(GraphicsDevice graphicsDevice)
    {
        gameRenderTarget = new RenderTarget2D(
            graphicsDevice,
            ViewportConstants.VirtualWidth,
            ViewportConstants.VirtualHeight);
    }

    // Recalculate viewport on window resize
    void OnWindowResize(int newWidth, int newHeight)
    {
        screenWidth = newWidth;
        screenHeight = newHeight;
        CalculateViewport();
    }

    void CalculateViewport()
    {
        float screenAspect = (float)screenWidth / screenHeight;

        if (screenAspect > ViewportConstants.TargetAspect)
        {
            // Screen is wider - pillarbox (bars on sides)
            int viewportHeight = screenHeight;
            int viewportWidth = (int)(viewportHeight * ViewportConstants.TargetAspect);
            int offsetX = (screenWidth - viewportWidth) / 2;

            viewport = new Rectangle(offsetX, 0, viewportWidth, viewportHeight);
            scale = (float)viewportHeight / ViewportConstants.VirtualHeight;
        }
        else
        {
            // Screen is taller - letterbox (bars on top/bottom)
            int viewportWidth = screenWidth;
            int viewportHeight = (int)(viewportWidth / ViewportConstants.TargetAspect);
            int offsetY = (screenHeight - viewportHeight) / 2;

            viewport = new Rectangle(0, offsetY, viewportWidth, viewportHeight);
            scale = (float)viewportWidth / ViewportConstants.VirtualWidth;
        }
    }

    // Get integer scale for pixel-perfect rendering
    int GetIntegerScale()
    {
        return Math.Max(1, (int)Math.Floor(scale));
    }

    // Get the letterbox/pillarbox area for clearing
    Rectangle GetLetterboxArea() => viewport;
}
```

### Display Mode Management

```csharp
enum DisplayMode
{
    Windowed,
    BorderlessFullscreen,
    ExclusiveFullscreen
}

class DisplaySettings
{
    DisplayMode Mode;
    int WindowedWidth;
    int WindowedHeight;
    bool UseIntegerScaling;
    bool VSync;

    void ApplySettings(GraphicsDeviceManager graphics)
    {
        switch (Mode)
        {
            case DisplayMode.Windowed:
                graphics.IsFullScreen = false;
                graphics.PreferredBackBufferWidth = WindowedWidth;
                graphics.PreferredBackBufferHeight = WindowedHeight;
                break;

            case DisplayMode.BorderlessFullscreen:
                graphics.IsFullScreen = false;
                graphics.PreferredBackBufferWidth = GraphicsAdapter.DefaultAdapter.CurrentDisplayMode.Width;
                graphics.PreferredBackBufferHeight = GraphicsAdapter.DefaultAdapter.CurrentDisplayMode.Height;
                // Set window to borderless
                break;

            case DisplayMode.ExclusiveFullscreen:
                graphics.IsFullScreen = true;
                // Use selected resolution
                break;
        }

        graphics.SynchronizeWithVerticalRetrace = VSync;
        graphics.ApplyChanges();
    }
}
```

### Coordinate Conversion

```csharp
// Part of ViewportManager
class ViewportManager
{
    // Convert screen coordinates to virtual game coordinates
    Vector2 ScreenToVirtual(Vector2 screenPos)
    {
        // Offset by viewport position
        float x = screenPos.X - viewport.X;
        float y = screenPos.Y - viewport.Y;

        // Scale down to virtual resolution
        x /= scale;
        y /= scale;

        return new Vector2(x, y);
    }

    // Convert virtual game coordinates to screen coordinates
    Vector2 VirtualToScreen(Vector2 virtualPos)
    {
        // Scale up from virtual resolution
        float x = virtualPos.X * scale;
        float y = virtualPos.Y * scale;

        // Offset by viewport position
        x += viewport.X;
        y += viewport.Y;

        return new Vector2(x, y);
    }

    // Check if a screen position is within the game viewport
    bool IsInViewport(Vector2 screenPos)
    {
        return viewport.Contains((int)screenPos.X, (int)screenPos.Y);
    }
}
```

### Render Pipeline Integration

```csharp
class ViewportManager
{
    // Begin rendering to virtual resolution target
    void BeginRender(GraphicsDevice graphicsDevice)
    {
        graphicsDevice.SetRenderTarget(gameRenderTarget);
        graphicsDevice.Clear(Color.Black);
    }

    // End rendering and draw scaled result to screen
    void EndRender(GraphicsDevice graphicsDevice, SpriteBatch spriteBatch)
    {
        // Switch to screen render target
        graphicsDevice.SetRenderTarget(null);
        graphicsDevice.Clear(Color.Black);  // Letterbox color

        // Draw game at scaled size with point sampling
        spriteBatch.Begin(
            samplerState: SamplerState.PointClamp,
            blendState: BlendState.Opaque);

        spriteBatch.Draw(
            gameRenderTarget,
            viewport,
            Color.White);

        spriteBatch.End();
    }
}
```

### Integer Scaling Option

```csharp
// Optional: Force integer scaling for purist pixel-perfect look
void CalculateViewportIntegerScaled()
{
    // Find largest integer scale that fits
    int maxScaleX = screenWidth / ViewportConstants.VirtualWidth;
    int maxScaleY = screenHeight / ViewportConstants.VirtualHeight;
    int integerScale = Math.Max(1, Math.Min(maxScaleX, maxScaleY));

    int viewportWidth = ViewportConstants.VirtualWidth * integerScale;
    int viewportHeight = ViewportConstants.VirtualHeight * integerScale;
    int offsetX = (screenWidth - viewportWidth) / 2;
    int offsetY = (screenHeight - viewportHeight) / 2;

    viewport = new Rectangle(offsetX, offsetY, viewportWidth, viewportHeight);
    scale = integerScale;
}
```

## Common Resolutions

| Display | Resolution | Scale | Notes |
|---------|------------|-------|-------|
| 720p | 1280x720 | 3.33x | Letterboxed |
| 1080p | 1920x1080 | 5x | Perfect fit |
| 1440p | 2560x1440 | 6.67x | Letterboxed |
| 4K | 3840x2160 | 10x | Perfect fit |
| Ultrawide 1080 | 2560x1080 | 5x | Pillarboxed |
| Ultrawide 1440 | 3440x1440 | 6.67x | Pillarboxed |

## Integration Points

- **Camera System**: Uses virtual resolution for world bounds
- **Rendering System**: Uses render target and scaling
- **Input System**: Mouse position needs ScreenToVirtual conversion
- **UI System**: Renders at virtual resolution coordinates

## Acceptance Criteria

- [ ] Virtual resolution (384x216) established
- [ ] Render target created at virtual resolution
- [ ] Letterboxing works for tall displays
- [ ] Pillarboxing works for wide displays
- [ ] ScreenToVirtual coordinate conversion accurate
- [ ] VirtualToScreen coordinate conversion accurate
- [ ] Point sampling (no blur) on upscale
- [ ] Display mode switching (windowed/fullscreen)
- [ ] Integer scaling option available
- [ ] Window resize handled correctly
