# Playbook: Refactor RenderSystem to Use ViewportManager

**Date**: 2026-01-18
**Estimated Time**: 30-40 minutes
**Todo Items**: #7 (Refactor RenderSystem to use ViewportManager)

## Objective

Refactor RenderSystem to delegate viewport calculation to ViewportManager while keeping render target and drawing responsibilities. This improves separation of concerns.

## Prerequisites

- Playbook 01 completed (ViewportConstants)
- Playbook 02 completed (ViewportManager)
- Playbook 04 completed (Game1 integration)

## Files to Modify

| Action | File Path |
|--------|-----------|
| Modify | `/src/BeetWarriors/Rendering/RenderSystem.cs` |
| Modify | `/src/BeetWarriors/Game1.cs` |

## Step-by-Step Implementation

### Step 1: Update RenderSystem Constructor

Modify RenderSystem to accept ViewportManager reference:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using BeetWarriors.Entities;
using BeetWarriors.Viewport;

namespace BeetWarriors.Rendering;

/// <summary>
/// Handles all rendering with pixel-perfect scaling.
/// Renders to native resolution render target, then scales to window.
/// Uses ViewportManager for letterbox calculations.
/// </summary>
public class RenderSystem
{
    // Delegate to ViewportConstants for native resolution (backwards compat)
    public static int NativeWidth => ViewportConstants.VirtualWidth;
    public static int NativeHeight => ViewportConstants.VirtualHeight;

    private readonly GraphicsDevice _graphicsDevice;
    private readonly SpriteBatch _spriteBatch;
    private readonly ViewportManager _viewport;
    private RenderTarget2D _renderTarget;
    private Texture2D _pixelTexture;

    public RenderSystem(GraphicsDevice graphicsDevice, SpriteBatch spriteBatch, ViewportManager viewport)
    {
        _graphicsDevice = graphicsDevice;
        _spriteBatch = spriteBatch;
        _viewport = viewport;

        // Create render target at native resolution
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

        // Create 1x1 white pixel texture for drawing rectangles
        _pixelTexture = new Texture2D(graphicsDevice, 1, 1);
        _pixelTexture.SetData(new[] { Color.White });
    }

    // ... rest of the class
}
```

### Step 2: Update EndFrame to Use ViewportManager

Replace the `CalculateDestinationRectangle()` call with ViewportManager:

```csharp
/// <summary>
/// End rendering and scale to screen.
/// </summary>
public void EndFrame()
{
    // Switch to back buffer
    _graphicsDevice.SetRenderTarget(null);
    _graphicsDevice.Clear(Color.Black);  // Letterbox/pillarbox color

    // Get the viewport rectangle from ViewportManager
    var destRect = _viewport.ViewportBounds;

    // Draw render target scaled to screen with point sampling (pixel-perfect)
    _spriteBatch.Begin(SpriteSortMode.Deferred, BlendState.Opaque, SamplerState.PointClamp);
    _spriteBatch.Draw(_renderTarget, destRect, Color.White);
    _spriteBatch.End();
}
```

### Step 3: Remove Duplicate CalculateDestinationRectangle Method

Remove the entire `CalculateDestinationRectangle()` method from RenderSystem since ViewportManager now handles this.

### Step 4: Update Game1 to Pass ViewportManager to RenderSystem

Modify Game1.cs to pass the ViewportManager when creating RenderSystem:

```csharp
protected override void LoadContent()
{
    _spriteBatch = new SpriteBatch(GraphicsDevice);

    // Create viewport manager (needs GraphicsDevice to be ready)
    _viewport = new ViewportManager(Window, GraphicsDevice);

    // Subscribe to viewport resize events for debugging/logging
    _viewport.ViewportResized += OnViewportResized;

    // Pass ViewportManager to RenderSystem
    _renderer = new RenderSystem(GraphicsDevice, _spriteBatch, _viewport);
}
```

### Complete Updated RenderSystem.cs

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using BeetWarriors.Entities;
using BeetWarriors.Viewport;

namespace BeetWarriors.Rendering;

/// <summary>
/// Handles all rendering with pixel-perfect scaling.
/// Renders to native resolution render target, then scales to window.
/// Uses ViewportManager for letterbox calculations.
/// </summary>
public class RenderSystem
{
    // Delegate to ViewportConstants for native resolution (backwards compat)
    public static int NativeWidth => ViewportConstants.VirtualWidth;
    public static int NativeHeight => ViewportConstants.VirtualHeight;

    private readonly GraphicsDevice _graphicsDevice;
    private readonly SpriteBatch _spriteBatch;
    private readonly ViewportManager _viewport;
    private RenderTarget2D _renderTarget;
    private Texture2D _pixelTexture; // 1x1 white texture for primitives

    public RenderSystem(GraphicsDevice graphicsDevice, SpriteBatch spriteBatch, ViewportManager viewport)
    {
        _graphicsDevice = graphicsDevice;
        _spriteBatch = spriteBatch;
        _viewport = viewport;

        // Create render target at native resolution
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

        // Create 1x1 white pixel texture for drawing rectangles
        _pixelTexture = new Texture2D(graphicsDevice, 1, 1);
        _pixelTexture.SetData(new[] { Color.White });
    }

    /// <summary>
    /// Begin rendering frame to native resolution render target.
    /// </summary>
    public void BeginFrame()
    {
        _graphicsDevice.SetRenderTarget(_renderTarget);
        _graphicsDevice.Clear(Color.Black);
    }

    /// <summary>
    /// Draw all entities.
    /// </summary>
    public void DrawEntities(EntityManager entities)
    {
        _spriteBatch.Begin(SpriteSortMode.Deferred, BlendState.AlphaBlend, SamplerState.PointClamp);

        // Draw player as a colored rectangle (placeholder until we have sprites)
        if (entities.Player.IsActive)
        {
            DrawPlayer(entities.Player);
        }

        _spriteBatch.End();
    }

    private void DrawPlayer(Player player)
    {
        // Placeholder: draw player as a green rectangle
        int size = (int)(player.HitboxRadius * 2);
        var rect = new Rectangle(
            (int)(player.Position.X - player.HitboxRadius),
            (int)(player.Position.Y - player.HitboxRadius),
            size,
            size
        );

        // Flash white during invincibility
        Color color = player.IsInvincible && ((int)(player.InvincibilityTimer * 10) % 2 == 0)
            ? Color.White
            : Color.LimeGreen;

        _spriteBatch.Draw(_pixelTexture, rect, color);
    }

    /// <summary>
    /// End rendering and scale to screen.
    /// Uses ViewportManager for letterbox rectangle calculation.
    /// </summary>
    public void EndFrame()
    {
        // Switch to back buffer
        _graphicsDevice.SetRenderTarget(null);
        _graphicsDevice.Clear(Color.Black);  // Letterbox/pillarbox color

        // Get the viewport rectangle from ViewportManager
        var destRect = _viewport.ViewportBounds;

        // Draw render target scaled to screen with point sampling (pixel-perfect)
        _spriteBatch.Begin(SpriteSortMode.Deferred, BlendState.Opaque, SamplerState.PointClamp);
        _spriteBatch.Draw(_renderTarget, destRect, Color.White);
        _spriteBatch.End();
    }

    /// <summary>
    /// Draw a filled rectangle (utility for debug/placeholder).
    /// </summary>
    public void DrawRectangle(Rectangle rect, Color color)
    {
        _spriteBatch.Draw(_pixelTexture, rect, color);
    }
}
```

## Notes on Separation of Concerns

After this refactor:

**ViewportManager responsibilities:**
- Viewport/letterbox rectangle calculation
- Coordinate conversion (screen <-> virtual)
- Display mode management
- Window resize handling

**RenderSystem responsibilities:**
- Render target management
- SpriteBatch operations
- Draw calls
- Visual effects (shaders, etc. in future)

This separation allows:
- Input system to use ViewportManager for mouse coordinate conversion
- UI system to use ViewportManager for layout calculations
- RenderSystem to focus purely on drawing

## Acceptance Criteria

- [ ] RenderSystem constructor accepts ViewportManager parameter
- [ ] RenderSystem uses ViewportManager.ViewportBounds for destination rectangle
- [ ] CalculateDestinationRectangle() removed from RenderSystem
- [ ] RenderSystem still uses ViewportConstants for render target size
- [ ] Game1 passes ViewportManager to RenderSystem constructor
- [ ] Project builds successfully (`dotnet build`)
- [ ] Game runs and displays correctly (`dotnet run --project src/BeetWarriors`)
- [ ] Letterboxing still works correctly when resizing window
- [ ] F11 fullscreen toggle still works

## Testing

1. Build the project: `dotnet build`
2. Run the game: `dotnet run --project src/BeetWarriors`
3. Resize window to various sizes - verify letterboxing still works
4. Resize to wide aspect ratio - verify pillarboxing (bars on sides)
5. Resize to tall aspect ratio - verify letterboxing (bars on top/bottom)
6. Press F11 to toggle fullscreen modes
7. Verify no visual differences from before refactor
