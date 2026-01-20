# Phase 1: Scene System Foundation

## Objective

Establish the core scene infrastructure by integrating MonoGame.Extended's ScreenManager, creating a BaseScene class, and implementing the initial scenes (BootScene, MainMenuScene).

## Estimated Time: 45-60 minutes

## Files to Create/Modify

| File | Action |
|------|--------|
| `src/BeetWarriors/Game1.cs` | Modify - Add ScreenManager |
| `src/BeetWarriors/Scenes/BaseScene.cs` | Create - Base class for all scenes |
| `src/BeetWarriors/Scenes/BootScene.cs` | Create - Splash/loading scene |
| `src/BeetWarriors/Scenes/MainMenuScene.cs` | Create - Main menu |

## Prerequisites

- MonoGame.Extended v5.3.1 already installed (verified in project)
- Existing InputSystem, EntityManager, RenderSystem in codebase

## Step-by-Step Implementation

### Step 1: Create Scenes Directory

Create the directory structure:
```
src/BeetWarriors/Scenes/
```

### Step 2: Create BaseScene.cs

Create `src/BeetWarriors/Scenes/BaseScene.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Content;
using Microsoft.Xna.Framework.Graphics;
using MonoGame.Extended.Screens;

namespace BeetWarriors.Scenes;

/// <summary>
/// Base class for all game scenes. Provides per-scene ContentManager
/// and SpriteBatch for derived classes.
/// </summary>
public abstract class BaseScene : Screen
{
    protected new Game Game { get; }
    protected ContentManager Content { get; private set; }
    protected SpriteBatch SpriteBatch { get; private set; }
    protected GraphicsDevice GraphicsDevice => Game.GraphicsDevice;

    protected BaseScene(Game game)
    {
        Game = game;
    }

    public override void Initialize()
    {
        base.Initialize();
        // Create per-scene ContentManager for scene-specific assets
        Content = new ContentManager(Game.Services, "Content");
        SpriteBatch = new SpriteBatch(GraphicsDevice);
    }

    public override void LoadContent()
    {
        base.LoadContent();
    }

    public override void UnloadContent()
    {
        Content?.Unload();
        SpriteBatch?.Dispose();
        base.UnloadContent();
    }

    public override void Update(GameTime gameTime)
    {
        // Override in derived classes
    }

    public override void Draw(GameTime gameTime)
    {
        // Override in derived classes
    }
}
```

### Step 3: Create BootScene.cs

Create `src/BeetWarriors/Scenes/BootScene.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes;

/// <summary>
/// Initial boot/splash scene. Displays logo and transitions to main menu.
/// </summary>
public class BootScene : BaseScene
{
    private float _timer;
    private const float SplashDuration = 2.0f;
    private Texture2D _pixel;

    public BootScene(Game game) : base(game)
    {
    }

    public override void LoadContent()
    {
        base.LoadContent();

        // Create a 1x1 white pixel texture for drawing
        _pixel = new Texture2D(GraphicsDevice, 1, 1);
        _pixel.SetData(new[] { Color.White });
    }

    public override void Update(GameTime gameTime)
    {
        _timer += (float)gameTime.ElapsedGameTime.TotalSeconds;

        if (_timer >= SplashDuration)
        {
            ScreenManager.LoadScreen(
                new MainMenuScene(Game),
                new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
            );
        }
    }

    public override void Draw(GameTime gameTime)
    {
        GraphicsDevice.Clear(Color.Black);

        SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

        // Calculate center position for logo/text placeholder
        var viewport = GraphicsDevice.Viewport;
        var centerX = viewport.Width / 2;
        var centerY = viewport.Height / 2;

        // Draw placeholder logo (white rectangle)
        var logoWidth = 200;
        var logoHeight = 100;
        var logoRect = new Rectangle(
            centerX - logoWidth / 2,
            centerY - logoHeight / 2,
            logoWidth,
            logoHeight
        );
        SpriteBatch.Draw(_pixel, logoRect, Color.White);

        SpriteBatch.End();
    }

    public override void UnloadContent()
    {
        _pixel?.Dispose();
        base.UnloadContent();
    }
}
```

### Step 4: Create MainMenuScene.cs

Create `src/BeetWarriors/Scenes/MainMenuScene.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes;

/// <summary>
/// Main menu scene with Play, Options, Quit navigation.
/// </summary>
public class MainMenuScene : BaseScene
{
    private enum MenuOption
    {
        Play,
        Options,
        Quit
    }

    private MenuOption _selectedOption = MenuOption.Play;
    private KeyboardState _previousKeyboardState;
    private Texture2D _pixel;

    // Menu layout
    private const int MenuItemHeight = 40;
    private const int MenuItemSpacing = 10;

    public MainMenuScene(Game game) : base(game)
    {
    }

    public override void LoadContent()
    {
        base.LoadContent();

        _pixel = new Texture2D(GraphicsDevice, 1, 1);
        _pixel.SetData(new[] { Color.White });
    }

    public override void Update(GameTime gameTime)
    {
        var keyboardState = Keyboard.GetState();

        // Navigate up
        if (keyboardState.IsKeyDown(Keys.Up) && _previousKeyboardState.IsKeyUp(Keys.Up))
        {
            _selectedOption = _selectedOption switch
            {
                MenuOption.Options => MenuOption.Play,
                MenuOption.Quit => MenuOption.Options,
                _ => _selectedOption
            };
        }

        // Navigate down
        if (keyboardState.IsKeyDown(Keys.Down) && _previousKeyboardState.IsKeyUp(Keys.Down))
        {
            _selectedOption = _selectedOption switch
            {
                MenuOption.Play => MenuOption.Options,
                MenuOption.Options => MenuOption.Quit,
                _ => _selectedOption
            };
        }

        // Select option
        if (keyboardState.IsKeyDown(Keys.Enter) && _previousKeyboardState.IsKeyUp(Keys.Enter))
        {
            ExecuteSelectedOption();
        }

        _previousKeyboardState = keyboardState;
    }

    private void ExecuteSelectedOption()
    {
        switch (_selectedOption)
        {
            case MenuOption.Play:
                ScreenManager.LoadScreen(
                    new CharacterSelectScene(Game),
                    new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
                );
                break;

            case MenuOption.Options:
                // OptionsScene will be implemented in Phase 4
                // For now, stay on menu
                break;

            case MenuOption.Quit:
                Game.Exit();
                break;
        }
    }

    public override void Draw(GameTime gameTime)
    {
        GraphicsDevice.Clear(new Color(20, 20, 30)); // Dark background

        SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

        var viewport = GraphicsDevice.Viewport;
        var centerX = viewport.Width / 2;
        var startY = viewport.Height / 2 - ((MenuItemHeight + MenuItemSpacing) * 3) / 2;

        // Draw menu items as rectangles (placeholder for text)
        DrawMenuItem(centerX, startY, "Play", MenuOption.Play);
        DrawMenuItem(centerX, startY + MenuItemHeight + MenuItemSpacing, "Options", MenuOption.Options);
        DrawMenuItem(centerX, startY + (MenuItemHeight + MenuItemSpacing) * 2, "Quit", MenuOption.Quit);

        SpriteBatch.End();
    }

    private void DrawMenuItem(int centerX, int y, string label, MenuOption option)
    {
        var isSelected = _selectedOption == option;
        var width = 150;
        var rect = new Rectangle(centerX - width / 2, y, width, MenuItemHeight);

        // Selected items are white, unselected are gray
        var color = isSelected ? Color.White : Color.Gray;

        SpriteBatch.Draw(_pixel, rect, color);
    }

    public override void UnloadContent()
    {
        _pixel?.Dispose();
        base.UnloadContent();
    }
}
```

### Step 5: Create Placeholder CharacterSelectScene

Create `src/BeetWarriors/Scenes/CharacterSelectScene.cs` (minimal placeholder for MainMenu to compile):

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes;

/// <summary>
/// Placeholder character selection scene. Full implementation in Phase 2.
/// </summary>
public class CharacterSelectScene : BaseScene
{
    private KeyboardState _previousKeyboardState;
    private Texture2D _pixel;

    public CharacterSelectScene(Game game) : base(game)
    {
    }

    public override void LoadContent()
    {
        base.LoadContent();

        _pixel = new Texture2D(GraphicsDevice, 1, 1);
        _pixel.SetData(new[] { Color.White });
    }

    public override void Update(GameTime gameTime)
    {
        var keyboardState = Keyboard.GetState();

        // Escape returns to menu
        if (keyboardState.IsKeyDown(Keys.Escape) && _previousKeyboardState.IsKeyUp(Keys.Escape))
        {
            ScreenManager.LoadScreen(
                new MainMenuScene(Game),
                new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
            );
        }

        // Enter proceeds to gameplay (placeholder - will be expanded in Phase 2)
        if (keyboardState.IsKeyDown(Keys.Enter) && _previousKeyboardState.IsKeyUp(Keys.Enter))
        {
            // GameplayScene will be implemented in Phase 2
            // For now, return to menu
            ScreenManager.LoadScreen(
                new MainMenuScene(Game),
                new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
            );
        }

        _previousKeyboardState = keyboardState;
    }

    public override void Draw(GameTime gameTime)
    {
        GraphicsDevice.Clear(new Color(30, 30, 40));

        SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

        // Placeholder - draw a centered rectangle
        var viewport = GraphicsDevice.Viewport;
        var rect = new Rectangle(
            viewport.Width / 2 - 100,
            viewport.Height / 2 - 50,
            200,
            100
        );
        SpriteBatch.Draw(_pixel, rect, Color.DarkGray);

        SpriteBatch.End();
    }

    public override void UnloadContent()
    {
        _pixel?.Dispose();
        base.UnloadContent();
    }
}
```

### Step 6: Modify Game1.cs for ScreenManager Integration

Update `src/BeetWarriors/Game1.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;
using BeetWarriors.Scenes;
using BeetWarriors.Rendering;

namespace BeetWarriors;

public class Game1 : Game
{
    private GraphicsDeviceManager _graphics;
    private ScreenManager _screenManager;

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
        // Initialize ScreenManager as a GameComponent
        _screenManager = new ScreenManager();
        Components.Add(_screenManager);

        base.Initialize();
    }

    protected override void LoadContent()
    {
        // Start with BootScene
        _screenManager.LoadScreen(
            new BootScene(this),
            new FadeTransition(GraphicsDevice, Color.Black)
        );
    }

    protected override void Update(GameTime gameTime)
    {
        // ScreenManager handles all updates via Components
        base.Update(gameTime);
    }

    protected override void Draw(GameTime gameTime)
    {
        // ScreenManager handles all drawing via Components
        base.Draw(gameTime);
    }
}
```

## Acceptance Criteria

- [ ] Game starts and shows BootScene with white rectangle placeholder
- [ ] After 2 seconds, fades to MainMenuScene
- [ ] MainMenuScene shows 3 menu items (Play, Options, Quit)
- [ ] Up/Down arrows navigate menu (selected item is white)
- [ ] Enter on Play transitions to CharacterSelectScene
- [ ] Enter on Quit exits the game
- [ ] Escape from CharacterSelectScene returns to menu
- [ ] All transitions use fade effect
- [ ] No compilation errors

## Testing

```bash
cd /home/a/Work/beet-warriors/engine
dotnet build
dotnet run --project src/BeetWarriors
```

Expected behavior:
1. Black screen fades in to show white rectangle (splash)
2. After 2 seconds, fades to dark menu screen
3. Menu navigation works with arrow keys
4. Play goes to character select
5. Quit exits game

## Notes

- This is a breaking change to Game1.cs - the existing InputSystem/EntityManager/RenderSystem direct usage is removed
- The actual gameplay logic will be migrated to GameplayScene in Phase 2
- Menu text will need a SpriteFont later; for now using rectangle placeholders
- MonoGame.Extended.Screens namespace provides Screen, ScreenManager, and transition classes
