# Playbook: Integrate ViewportManager into Game1

**Date**: 2026-01-18
**Estimated Time**: 25-30 minutes
**Todo Items**: #6 (Integrate ViewportManager into Game1)

## Objective

Integrate ViewportManager and DisplaySettings into the main Game1 class, wiring up window resize handling and providing viewport access to other systems.

## Prerequisites

- Playbook 01 completed (ViewportConstants)
- Playbook 02 completed (ViewportManager)
- Playbook 03 completed (DisplaySettings)

## Files to Modify

| Action | File Path |
|--------|-----------|
| Modify | `/src/BeetWarriors/Game1.cs` |

## Step-by-Step Implementation

### Step 1: Update Game1.cs

Modify `/src/BeetWarriors/Game1.cs` with the following changes:

#### Add Using Statement

```csharp
using BeetWarriors.Viewport;
```

#### Add Fields

Add new fields for ViewportManager and DisplaySettings:

```csharp
private ViewportManager _viewport;
private DisplaySettings _displaySettings;
```

#### Update Constructor

Replace the hard-coded window size setup with DisplaySettings:

```csharp
public Game1()
{
    _graphics = new GraphicsDeviceManager(this);
    Content.RootDirectory = "Content";
    IsMouseVisible = true;

    // Initialize display settings with default 3x scale
    _displaySettings = new DisplaySettings(ViewportConstants.DefaultWindowScale);

    // Apply initial window size
    _graphics.PreferredBackBufferWidth = _displaySettings.WindowedWidth;
    _graphics.PreferredBackBufferHeight = _displaySettings.WindowedHeight;

    // Allow window resizing
    Window.AllowUserResizing = true;
}
```

#### Update Initialize Method

Create ViewportManager after GraphicsDevice is ready:

```csharp
protected override void Initialize()
{
    _input = new InputSystem();
    _entities = new EntityManager();

    base.Initialize();
}
```

#### Update LoadContent Method

Create ViewportManager here (GraphicsDevice is available):

```csharp
protected override void LoadContent()
{
    _spriteBatch = new SpriteBatch(GraphicsDevice);

    // Create viewport manager (needs GraphicsDevice to be ready)
    _viewport = new ViewportManager(Window, GraphicsDevice);

    // Subscribe to viewport resize events for debugging/logging
    _viewport.ViewportResized += OnViewportResized;

    _renderer = new RenderSystem(GraphicsDevice, _spriteBatch);
}

private void OnViewportResized()
{
    // Placeholder for systems that need to respond to viewport changes
    // For example: UI system might need to recalculate layouts
    System.Diagnostics.Debug.WriteLine(
        $"Viewport resized: {_viewport.ViewportBounds.Width}x{_viewport.ViewportBounds.Height} " +
        $"(Scale: {_viewport.Scale:F2}x)");
}
```

#### Add Display Mode Toggle (Optional F11 for testing)

Add to Update method for testing fullscreen toggle:

```csharp
protected override void Update(GameTime gameTime)
{
    float deltaTime = (float)gameTime.ElapsedGameTime.TotalSeconds;

    _input.Update();

    // Handle pause/exit
    if (_input.IsActionPressed(GameAction.Pause))
    {
        Exit();
    }

    // Toggle fullscreen with F11 (for testing)
    if (Microsoft.Xna.Framework.Input.Keyboard.GetState().IsKeyDown(
        Microsoft.Xna.Framework.Input.Keys.F11) &&
        !_previousF11State)
    {
        _displaySettings.CycleDisplayMode();
        _displaySettings.ApplySettings(_graphics, Window);
    }
    _previousF11State = Microsoft.Xna.Framework.Input.Keyboard.GetState().IsKeyDown(
        Microsoft.Xna.Framework.Input.Keys.F11);

    // Process player input
    _entities.Player.ProcessInput(_input);

    // Update all entities
    _entities.Update(deltaTime);

    base.Update(gameTime);
}
```

Add the field for F11 state tracking:

```csharp
private bool _previousF11State;
```

### Complete Updated Game1.cs

Here is the complete updated file:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using BeetWarriors.Input;
using BeetWarriors.Entities;
using BeetWarriors.Rendering;
using BeetWarriors.Viewport;

namespace BeetWarriors;

public class Game1 : Game
{
    private GraphicsDeviceManager _graphics;
    private SpriteBatch _spriteBatch;
    private InputSystem _input;
    private EntityManager _entities;
    private RenderSystem _renderer;
    private ViewportManager _viewport;
    private DisplaySettings _displaySettings;
    private bool _previousF11State;

    public Game1()
    {
        _graphics = new GraphicsDeviceManager(this);
        Content.RootDirectory = "Content";
        IsMouseVisible = true;

        // Initialize display settings with default 3x scale
        _displaySettings = new DisplaySettings(ViewportConstants.DefaultWindowScale);

        // Apply initial window size
        _graphics.PreferredBackBufferWidth = _displaySettings.WindowedWidth;
        _graphics.PreferredBackBufferHeight = _displaySettings.WindowedHeight;

        // Allow window resizing
        Window.AllowUserResizing = true;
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

        // Create viewport manager (needs GraphicsDevice to be ready)
        _viewport = new ViewportManager(Window, GraphicsDevice);

        // Subscribe to viewport resize events for debugging/logging
        _viewport.ViewportResized += OnViewportResized;

        _renderer = new RenderSystem(GraphicsDevice, _spriteBatch);
    }

    private void OnViewportResized()
    {
        // Placeholder for systems that need to respond to viewport changes
        System.Diagnostics.Debug.WriteLine(
            $"Viewport resized: {_viewport.ViewportBounds.Width}x{_viewport.ViewportBounds.Height} " +
            $"(Scale: {_viewport.Scale:F2}x)");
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

        // Toggle fullscreen with F11 (for testing)
        var keyState = Keyboard.GetState();
        if (keyState.IsKeyDown(Keys.F11) && !_previousF11State)
        {
            _displaySettings.CycleDisplayMode();
            _displaySettings.ApplySettings(_graphics, Window);
        }
        _previousF11State = keyState.IsKeyDown(Keys.F11);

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

## Notes

- ViewportManager is created in LoadContent because GraphicsDevice must be initialized first
- The F11 toggle is temporary for testing; later this will be in a settings menu
- ViewportResized event allows other systems to respond to resolution changes
- RenderSystem still handles its own letterboxing for now (Playbook 05 will refactor)

## Acceptance Criteria

- [ ] Game1 creates ViewportManager instance in LoadContent
- [ ] Game1 creates DisplaySettings with default 3x scale
- [ ] Window.AllowUserResizing = true
- [ ] ViewportManager subscribes to window resize events
- [ ] F11 cycles through display modes (Windowed -> Borderless -> Exclusive)
- [ ] Project builds successfully (`dotnet build`)
- [ ] Game runs and displays correctly (`dotnet run --project src/BeetWarriors`)
- [ ] Window can be resized and game scales appropriately
- [ ] Debug output shows viewport resize info when window is resized

## Testing

1. Build the project: `dotnet build`
2. Run the game: `dotnet run --project src/BeetWarriors`
3. Resize the window - verify letterboxing adjusts correctly
4. Press F11 to cycle through display modes
5. Verify game continues to render correctly in all modes
6. Check debug output for viewport resize messages (if running in debug mode)
