# Playbook: System Integration

**Date**: 2026-01-18
**Estimated Time**: 30-45 minutes
**Tasks Covered**: Todo items 8, 9, 10

## Objective

Integrate the Camera2D system with the game loop. This includes adding the main Update method, modifying RenderSystem to use the camera transform, and wiring everything up in Game1.

## Prerequisites

- Playbooks `01`, `02`, and `03` completed
- Camera2D.cs has all features implemented (follow, visible area, coordinate conversion, zoom, shake)
- Existing RenderSystem and Game1 classes

## Files to Modify

| File | Action |
|------|--------|
| `src/BeetWarriors/Camera/Camera2D.cs` | Modify - add Update method |
| `src/BeetWarriors/Rendering/RenderSystem.cs` | Modify - camera transform support |
| `src/BeetWarriors/Game1.cs` | Modify - camera integration |

## Implementation Steps

### Step 1: Add Update Method to Camera2D

Add the main Update method to `Camera2D.cs`:

```csharp
/// <summary>
/// Updates the camera state. Call this every frame.
/// </summary>
/// <param name="deltaTime">Time since last frame in seconds</param>
/// <param name="gameTime">Total elapsed game time for noise sampling</param>
public void Update(float deltaTime, float gameTime)
{
    // Update shake effect (decay trauma, calculate offset)
    UpdateShake(deltaTime, gameTime);

    // Update zoom interpolation
    UpdateZoom(deltaTime);

    // Note: Transform matrix recalculation happens lazily in GetTransformMatrix()
    // when _isDirty is true, so we don't need to explicitly recalculate here
}
```

### Step 2: Modify RenderSystem for Camera Support

Update `src/BeetWarriors/Rendering/RenderSystem.cs` to accept a camera transform.

#### Add using statement at top:
```csharp
using BeetWarriors.Camera;
```

#### Modify DrawEntities method:

Change the signature and implementation:

```csharp
/// <summary>
/// Draw all entities with camera transform applied.
/// </summary>
/// <param name="entities">Entity manager containing all game entities</param>
/// <param name="camera">Camera for world-space transform (null for no transform)</param>
public void DrawEntities(EntityManager entities, Camera2D? camera = null)
{
    // Get transform matrix from camera, or identity if no camera
    Matrix? transformMatrix = camera?.GetTransformMatrix();

    _spriteBatch.Begin(
        SpriteSortMode.Deferred,
        BlendState.AlphaBlend,
        SamplerState.PointClamp,
        transformMatrix: transformMatrix);

    // Draw player as a colored rectangle (placeholder until we have sprites)
    if (entities.Player.IsActive)
    {
        DrawPlayer(entities.Player);
    }

    _spriteBatch.End();
}
```

#### Add UI Drawing Method (for future use):

```csharp
/// <summary>
/// Draw UI elements without camera transform.
/// UI is rendered in screen space at native resolution.
/// </summary>
public void DrawUI()
{
    // UI rendering - no camera transform applied
    _spriteBatch.Begin(
        SpriteSortMode.Deferred,
        BlendState.AlphaBlend,
        SamplerState.PointClamp);

    // TODO: Add UI drawing calls here (HUD, menus, damage numbers)

    _spriteBatch.End();
}
```

### Step 3: Integrate Camera in Game1

Update `src/BeetWarriors/Game1.cs` to create and use the camera.

#### Add using statement:
```csharp
using BeetWarriors.Camera;
```

#### Add camera field:
```csharp
private Camera2D _camera;
```

#### Initialize camera in Initialize():
```csharp
protected override void Initialize()
{
    _input = new InputSystem();
    _entities = new EntityManager();

    // Create camera with default viewport (384x216) and world bounds
    _camera = new Camera2D();
    // Optional: Set custom world bounds
    // _camera.SetWorldBounds(new Rectangle(0, 0, 2000, 1124));

    base.Initialize();
}
```

#### Update camera in Update():
```csharp
protected override void Update(GameTime gameTime)
{
    float deltaTime = (float)gameTime.ElapsedGameTime.TotalSeconds;
    float totalTime = (float)gameTime.TotalGameTime.TotalSeconds;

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

    // Camera follows player
    _camera.FollowTarget(_entities.Player.Position);

    // Update camera (shake decay, zoom interpolation)
    _camera.Update(deltaTime, totalTime);

    base.Update(gameTime);
}
```

#### Pass camera to RenderSystem in Draw():
```csharp
protected override void Draw(GameTime gameTime)
{
    // Render to native resolution
    _renderer.BeginFrame();

    // Draw world entities with camera transform
    _renderer.DrawEntities(_entities, _camera);

    // Draw UI without camera transform
    _renderer.DrawUI();

    _renderer.EndFrame();

    base.Draw(gameTime);
}
```

### Complete Game1.cs After Changes

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using BeetWarriors.Input;
using BeetWarriors.Entities;
using BeetWarriors.Rendering;
using BeetWarriors.Camera;

namespace BeetWarriors;

public class Game1 : Game
{
    private GraphicsDeviceManager _graphics;
    private SpriteBatch _spriteBatch;
    private InputSystem _input;
    private EntityManager _entities;
    private RenderSystem _renderer;
    private Camera2D _camera;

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
        _camera = new Camera2D();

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
        float totalTime = (float)gameTime.TotalGameTime.TotalSeconds;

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

        // Camera follows player
        _camera.FollowTarget(_entities.Player.Position);

        // Update camera (shake decay, zoom interpolation)
        _camera.Update(deltaTime, totalTime);

        base.Update(gameTime);
    }

    protected override void Draw(GameTime gameTime)
    {
        // Render to native resolution
        _renderer.BeginFrame();

        // Draw world entities with camera transform
        _renderer.DrawEntities(_entities, _camera);

        // Draw UI without camera transform
        _renderer.DrawUI();

        _renderer.EndFrame();

        base.Draw(gameTime);
    }
}
```

### Testing the Integration

To visually verify the camera is working:

1. **Player stays centered**: When the player moves, they should remain in the center of the screen while the world appears to scroll.

2. **World bounds work**: When the player reaches the edge of the world bounds (default 2000x1124), the camera should stop scrolling while the player can continue toward the edge (if player movement allows).

3. **Screen shake test**: Add a temporary test in Update to trigger shake:
   ```csharp
   // Temporary test: press Space to add trauma
   if (Keyboard.GetState().IsKeyDown(Keys.Space))
   {
       _camera.AddTrauma(0.5f);
   }
   ```

4. **Zoom test**: Add temporary zoom controls:
   ```csharp
   // Temporary test: press Q/E to zoom
   if (Keyboard.GetState().IsKeyDown(Keys.Q))
       _camera.SetZoom(_camera.Zoom - 0.5f * deltaTime);
   if (Keyboard.GetState().IsKeyDown(Keys.E))
       _camera.SetZoom(_camera.Zoom + 0.5f * deltaTime);
   ```

## Verification

1. **Build and run successfully**:
   ```bash
   dotnet build && dotnet run --project src/BeetWarriors
   ```

2. **Player follows correctly**:
   - Move player with WASD
   - Player should stay centered on screen
   - Background/world should scroll

3. **UI renders in screen space**:
   - Any UI elements should not move with camera
   - (Will be tested more thoroughly when UI is added)

4. **Pixel-perfect rendering maintained**:
   - The render target workflow still works
   - Sprites remain crisp at window scale

## Acceptance Criteria

- [x] `Update(float, float)` method calls UpdateShake and UpdateZoom
- [x] RenderSystem.DrawEntities accepts optional Camera2D parameter
- [x] Camera transform matrix applied to SpriteBatch.Begin()
- [x] UI rendering (DrawUI) does NOT use camera transform
- [x] Pixel-perfect render target workflow preserved
- [x] Camera2D created in Game1.Initialize()
- [x] Camera follows player position in Update()
- [x] Camera.Update() called with deltaTime and gameTime
- [x] Camera passed to DrawEntities()

## Summary

With this playbook complete, the camera system is fully integrated:

1. **Camera2D.cs**: Complete 2D camera with follow, bounds, coordinate conversion, zoom, and shake
2. **SimplexNoise.cs**: Smooth noise for screen shake
3. **RenderSystem.cs**: Camera transform support for world-space rendering
4. **Game1.cs**: Camera lifecycle management and integration

The camera system is now ready for use by other systems (spawn bounds, UI damage numbers, etc.).
