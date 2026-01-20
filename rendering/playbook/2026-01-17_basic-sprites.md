# Playbook: Basic Sprites Rendering

**Generated:** 2026-01-17
**Spec:** rendering
**Phase:** 1.3
**Estimated Files:** 2 new files + 1 modified

---

## Overview

Implement minimal rendering to display the player on screen with pixel-perfect scaling. No shaders, no HUD, just basic sprite rendering.

---

## Pre-Implementation Checklist

- [x] EntityManager complete (Phase 1.2)
- [x] Player has Position property

---

## Tasks

### Task 1: Create Rendering Directory

```bash
mkdir -p src/BeetWarriors/Rendering
```

### Task 2: Create RenderLayer Enum

**File:** `src/BeetWarriors/Rendering/RenderLayer.cs`

```csharp
namespace BeetWarriors.Rendering;

/// <summary>
/// Defines draw order for sprites. Lower values draw first (behind).
/// </summary>
public enum RenderLayer
{
    Background = 0,
    Enemies = 1,
    Player = 2,
    Projectiles = 3,
    Pickups = 4,
    Effects = 5,
    UI = 6
}
```

### Task 3: Create RenderSystem Class

**File:** `src/BeetWarriors/Rendering/RenderSystem.cs`

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using BeetWarriors.Entities;

namespace BeetWarriors.Rendering;

/// <summary>
/// Handles all rendering with pixel-perfect scaling.
/// Renders to native resolution render target, then scales to window.
/// </summary>
public class RenderSystem
{
    // Native resolution (16:9 pixel art)
    public const int NativeWidth = 384;
    public const int NativeHeight = 216;

    private readonly GraphicsDevice _graphicsDevice;
    private readonly SpriteBatch _spriteBatch;
    private RenderTarget2D _renderTarget;
    private Texture2D _pixelTexture; // 1x1 white texture for primitives

    public RenderSystem(GraphicsDevice graphicsDevice, SpriteBatch spriteBatch)
    {
        _graphicsDevice = graphicsDevice;
        _spriteBatch = spriteBatch;

        // Create render target at native resolution
        _renderTarget = new RenderTarget2D(
            graphicsDevice,
            NativeWidth,
            NativeHeight,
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
    /// </summary>
    public void EndFrame()
    {
        // Switch to back buffer
        _graphicsDevice.SetRenderTarget(null);
        _graphicsDevice.Clear(Color.Black);

        // Calculate scaling to fit window while maintaining aspect ratio
        var destRect = CalculateDestinationRectangle();

        // Draw render target scaled to screen with point sampling (pixel-perfect)
        _spriteBatch.Begin(SpriteSortMode.Deferred, BlendState.Opaque, SamplerState.PointClamp);
        _spriteBatch.Draw(_renderTarget, destRect, Color.White);
        _spriteBatch.End();
    }

    private Rectangle CalculateDestinationRectangle()
    {
        var viewport = _graphicsDevice.Viewport;
        float screenAspect = (float)viewport.Width / viewport.Height;
        float targetAspect = (float)NativeWidth / NativeHeight;

        int destWidth, destHeight, destX, destY;

        if (screenAspect > targetAspect)
        {
            // Screen is wider - letterbox on sides
            destHeight = viewport.Height;
            destWidth = (int)(viewport.Height * targetAspect);
            destX = (viewport.Width - destWidth) / 2;
            destY = 0;
        }
        else
        {
            // Screen is taller - letterbox on top/bottom
            destWidth = viewport.Width;
            destHeight = (int)(viewport.Width / targetAspect);
            destX = 0;
            destY = (viewport.Height - destHeight) / 2;
        }

        return new Rectangle(destX, destY, destWidth, destHeight);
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

### Task 4: Update Game1 to Use RenderSystem

**File:** `src/BeetWarriors/Game1.cs` (modify existing)

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using BeetWarriors.Input;
using BeetWarriors.Entities;
using BeetWarriors.Rendering;

namespace BeetWarriors;

public class Game1 : Game
{
    private GraphicsDeviceManager _graphics;
    private SpriteBatch _spriteBatch;
    private InputSystem _input;
    private EntityManager _entities;
    private RenderSystem _renderer;

    public Game1()
    {
        _graphics = new GraphicsDeviceManager(this);
        Content.RootDirectory = "Content";
        IsMouseVisible = true;

        // Set window size (3x scale of native)
        _graphics.PreferredBackBufferWidth = RenderSystem.NativeWidth * 3;
        _graphics.PreferredBackBufferHeight = RenderSystem.NativeHeight * 3;
    }

    protected override void Initialize()
    {
        _input = new InputSystem();
        _entities = new EntityManager();

        base.Initialize();
    }

    protected override void LoadContent()
    {
        _spriteBatch = new SpriteBatch(GraphicsDevice);
        _renderer = new RenderSystem(GraphicsDevice, _spriteBatch);
    }

    protected override void Update(GameTime gameTime)
    {
        float deltaTime = (float)gameTime.ElapsedGameTime.TotalSeconds;

        _input.Update();

        // Handle pause/exit
        if (_input.IsActionPressed(GameAction.Pause))
        {
            Exit();
        }

        // Process player input
        _entities.Player.ProcessInput(_input);

        // Update all entities
        _entities.Update(deltaTime);

        base.Update(gameTime);
    }

    protected override void Draw(GameTime gameTime)
    {
        // Render to native resolution
        _renderer.BeginFrame();
        _renderer.DrawEntities(_entities);
        _renderer.EndFrame();

        base.Draw(gameTime);
    }
}
```

---

## Post-Implementation Checklist

- [ ] Project builds without errors
- [ ] Game window shows (1152x648)
- [ ] Green square visible on black background
- [ ] Player moves when pressing arrow keys
- [ ] Player stays within visible bounds
- [ ] No blur/smearing on scaled output

---

## Verification Commands

```bash
# Build
dotnet build

# Run
dotnet run --project src/BeetWarriors

# Test: Arrow keys should move green square
# Test: Square should stay within bounds
# Test: Pressing Escape exits
```

---

## Rollback Instructions

If implementation fails:
1. Delete `src/BeetWarriors/Rendering/` directory
2. Restore Game1.cs from previous version

---

## Success Criteria

This playbook is complete when:
- Green square renders at center of screen
- Moving with arrow keys works visually
- Player is constrained to visible bounds
- Pixel-perfect scaling (no blur)
- Black letterbox bars if window aspect differs
