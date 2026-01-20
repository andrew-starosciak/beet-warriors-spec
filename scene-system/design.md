# Scene System - Design Specification

## Overview

The scene system manages game state transitions (menus, gameplay, pause, game over) using MonoGame.Extended's ScreenManager. Each scene has its own update/draw logic, and scenes can stack (pause overlay on top of gameplay).

## MonoGame.Extended Integration

This system leverages **MonoGame.Extended.Screens**:
- `ScreenManager` - Manages screen stack and transitions
- `Screen` / `GameScreen` - Base class for scenes
- Built-in transition effects (fade, slide)

```csharp
// NuGet package
<PackageReference Include="MonoGame.Extended" Version="4.0.0" />
```

## Requirements

### Functional Requirements

1. **Scene Types**
   - BootScene: Splash logos, initial loading
   - MainMenuScene: Play, options, credits, quit
   - CharacterSelectScene: Pick character before run
   - GameplayScene: The actual run (main game)
   - PauseOverlay: Pause menu drawn over gameplay
   - LevelUpOverlay: Upgrade selection during run
   - GameOverScene: Stats, retry, return to menu
   - OptionsScene: Settings configuration

2. **Scene Stack**
   - Stack-based management for overlays
   - Pause overlay pushes on top of gameplay
   - Level-up overlay pushes on top of gameplay
   - Pop overlay to return to gameplay

3. **Scene Transitions**
   - Fade in/out between scenes
   - Configurable transition duration
   - Optional: slide, wipe effects

4. **Scene Lifecycle**
   - Initialize: One-time setup
   - LoadContent: Load scene-specific assets
   - Update: Process input and logic
   - Draw: Render scene
   - UnloadContent: Release assets when leaving

5. **Per-Scene Content**
   - Each scene can have its own ContentManager
   - Unload assets when scene is removed from stack
   - Shared assets in main ContentManager

### Non-Functional Requirements

- Scene transitions must be smooth (no frame hitches)
- Overlay scenes must not block underlying scene rendering
- Clear separation of scene logic

## Technical Design

### Scene Base Class

Using MonoGame.Extended's Screen as base:

```csharp
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

abstract class BaseScene : Screen
{
    protected ContentManager Content { get; private set; }
    protected SpriteBatch SpriteBatch { get; private set; }

    public override void Initialize()
    {
        base.Initialize();
        Content = new ContentManager(Game.Services, "Content");
        SpriteBatch = new SpriteBatch(GraphicsDevice);
    }

    public override void LoadContent()
    {
        base.LoadContent();
        // Override in derived classes
    }

    public override void UnloadContent()
    {
        Content?.Unload();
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

### Screen Manager Setup

```csharp
class Game1 : Game
{
    private ScreenManager screenManager;

    protected override void Initialize()
    {
        screenManager = new ScreenManager();
        Components.Add(screenManager);

        base.Initialize();
    }

    protected override void LoadContent()
    {
        // Start with boot scene
        screenManager.LoadScreen(new BootScene(this), new FadeTransition(GraphicsDevice, Color.Black));
    }
}
```

### Scene Definitions

```csharp
// Boot Scene - splash and initial loading
class BootScene : BaseScene
{
    private float timer;
    private const float SplashDuration = 2f;

    public override void Update(GameTime gameTime)
    {
        timer += (float)gameTime.ElapsedGameTime.TotalSeconds;
        if (timer >= SplashDuration)
        {
            ScreenManager.LoadScreen(new MainMenuScene(Game), new FadeTransition(GraphicsDevice, Color.Black));
        }
    }
}

// Main Menu Scene
class MainMenuScene : BaseScene
{
    private enum MenuOption { Play, Options, Credits, Quit }
    private MenuOption selectedOption;

    public override void Update(GameTime gameTime)
    {
        // Handle input for menu navigation
        if (InputPressed(Keys.Enter))
        {
            switch (selectedOption)
            {
                case MenuOption.Play:
                    ScreenManager.LoadScreen(new CharacterSelectScene(Game), new FadeTransition(GraphicsDevice, Color.Black));
                    break;
                case MenuOption.Options:
                    ScreenManager.LoadScreen(new OptionsScene(Game), new FadeTransition(GraphicsDevice, Color.Black));
                    break;
                case MenuOption.Quit:
                    Game.Exit();
                    break;
            }
        }
    }
}

// Gameplay Scene - the actual run
class GameplayScene : BaseScene
{
    private EntityManager entityManager;
    private WeaponSystem weaponSystem;
    private WaveSystem waveSystem;
    // ... other game systems

    public override void Initialize()
    {
        base.Initialize();
        // Initialize all gameplay systems
    }

    public override void Update(GameTime gameTime)
    {
        if (InputPressed(Keys.Escape))
        {
            // Push pause overlay
            ScreenManager.LoadScreen(new PauseOverlay(Game, this), new FadeTransition(GraphicsDevice, Color.Black, 0.2f));
            return;
        }

        // Update all gameplay systems
        entityManager.Update(gameTime);
        weaponSystem.Update(gameTime);
        waveSystem.Update(gameTime);
    }
}
```

### Overlay Scenes

```csharp
// Pause Overlay - drawn over gameplay
class PauseOverlay : BaseScene
{
    private GameplayScene gameplayScene;

    public PauseOverlay(Game game, GameplayScene gameplay)
    {
        this.gameplayScene = gameplay;
    }

    public override void Update(GameTime gameTime)
    {
        if (InputPressed(Keys.Escape))
        {
            // Return to gameplay
            ScreenManager.LoadScreen(gameplayScene, new FadeTransition(GraphicsDevice, Color.Black, 0.2f));
        }
    }

    public override void Draw(GameTime gameTime)
    {
        // Draw semi-transparent overlay
        SpriteBatch.Begin();
        SpriteBatch.Draw(pixel, GraphicsDevice.Viewport.Bounds, Color.Black * 0.7f);
        // Draw pause menu
        SpriteBatch.End();
    }
}

// Level-Up Overlay
class LevelUpOverlay : BaseScene
{
    private GameplayScene gameplayScene;
    private List<UpgradeOption> options;
    private int selectedIndex;

    public override void Update(GameTime gameTime)
    {
        // Handle upgrade selection
        if (InputPressed(Keys.Enter))
        {
            ApplyUpgrade(options[selectedIndex]);
            ScreenManager.LoadScreen(gameplayScene, new FadeTransition(GraphicsDevice, Color.White, 0.1f));
        }
    }
}
```

### Scene Flow Diagram

```
┌─────────────┐
│  BootScene  │
└──────┬──────┘
       │ fade
       ▼
┌─────────────┐     ┌──────────────┐
│ MainMenu    │────▶│ OptionsScene │
└──────┬──────┘     └──────────────┘
       │ fade
       ▼
┌─────────────────┐
│ CharacterSelect │
└────────┬────────┘
         │ fade
         ▼
┌─────────────────┐     ┌──────────────┐
│  GameplayScene  │◀───▶│ PauseOverlay │
└────────┬────────┘     └──────────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌────────┐  ┌──────────────┐
│GameOver│  │LevelUpOverlay│
└────────┘  └──────────────┘
```

### Transitions

```csharp
// Built-in MonoGame.Extended transitions
var fade = new FadeTransition(GraphicsDevice, Color.Black, 0.5f);
var expand = new ExpandTransition(GraphicsDevice, Color.Black);

// Custom transition example
class WipeTransition : Transition
{
    public override void Draw(GameTime gameTime)
    {
        // Custom wipe effect
    }
}
```

## Integration Points

- **Time System**: GameplayScene uses TimeManager for pause/slow-mo
- **Input System**: All scenes query input for navigation
- **Save System**: GameOverScene triggers save, MainMenu loads progress
- **Settings System**: OptionsScene modifies settings
- **Audio System**: Scene transitions trigger music changes

## Acceptance Criteria

- [ ] MonoGame.Extended.Screens integrated
- [ ] BootScene shows splash and transitions to menu
- [ ] MainMenuScene navigates to all options
- [ ] CharacterSelectScene chooses character for run
- [ ] GameplayScene runs game systems
- [ ] PauseOverlay pauses and resumes gameplay
- [ ] LevelUpOverlay handles upgrade selection
- [ ] GameOverScene shows stats and returns to menu
- [ ] OptionsScene modifies settings
- [ ] Fade transitions work between scenes
- [ ] Scene content loads/unloads correctly
