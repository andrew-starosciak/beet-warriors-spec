# Phase 5: Transitions and Content Management Polish

## Objective

Finalize the scene system by implementing proper transition configurations, ensuring per-scene content management works correctly, and cleaning up any remaining issues.

## Estimated Time: 20-30 minutes

## Files to Modify

| File | Action |
|------|--------|
| `src/BeetWarriors/Scenes/SceneTransitions.cs` | Create - Centralized transition config |
| `src/BeetWarriors/Scenes/BaseScene.cs` | Modify - Improve content management |
| Various scene files | Modify - Use consistent transitions |

## Prerequisites

- Phases 1-4 complete (all scenes implemented)
- All scenes using FadeTransition with varying durations

## Step-by-Step Implementation

### Step 1: Create SceneTransitions Helper Class

Create `src/BeetWarriors/Scenes/SceneTransitions.cs` to centralize transition configuration:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes;

/// <summary>
/// Centralized transition factory for consistent scene transitions.
/// </summary>
public static class SceneTransitions
{
    // Transition durations (in seconds)
    private const float StandardDuration = 0.5f;
    private const float QuickDuration = 0.2f;
    private const float LevelUpDuration = 0.15f;

    /// <summary>
    /// Standard fade transition for scene changes (black, 0.5s).
    /// Used for: Menu to Menu, Menu to Gameplay, Gameplay to GameOver.
    /// </summary>
    public static Transition Standard(GraphicsDevice graphicsDevice)
    {
        return new FadeTransition(graphicsDevice, Color.Black, StandardDuration);
    }

    /// <summary>
    /// Quick fade for overlay transitions (black, 0.2s).
    /// Used for: Pause overlay push/pop.
    /// </summary>
    public static Transition Quick(GraphicsDevice graphicsDevice)
    {
        return new FadeTransition(graphicsDevice, Color.Black, QuickDuration);
    }

    /// <summary>
    /// Level-up confirmation transition (white, 0.15s).
    /// Used for: LevelUpOverlay confirmation.
    /// </summary>
    public static Transition LevelUpConfirm(GraphicsDevice graphicsDevice)
    {
        return new FadeTransition(graphicsDevice, Color.White, LevelUpDuration);
    }

    /// <summary>
    /// Instant transition (no fade effect).
    /// Used for: Debugging or instant scene switches.
    /// </summary>
    public static Transition Instant(GraphicsDevice graphicsDevice)
    {
        return new FadeTransition(graphicsDevice, Color.Black, 0f);
    }

    /// <summary>
    /// Boot splash transition (black, longer for dramatic effect).
    /// Used for: BootScene to MainMenu.
    /// </summary>
    public static Transition BootSplash(GraphicsDevice graphicsDevice)
    {
        return new FadeTransition(graphicsDevice, Color.Black, 0.7f);
    }

    /// <summary>
    /// Death transition (red tint, standard duration).
    /// Used for: GameplayScene to GameOverScene (optional).
    /// </summary>
    public static Transition Death(GraphicsDevice graphicsDevice)
    {
        return new FadeTransition(graphicsDevice, new Color(80, 20, 20), StandardDuration);
    }
}
```

### Step 2: Update BaseScene Content Management

Update `src/BeetWarriors/Scenes/BaseScene.cs` to improve content management:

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

    /// <summary>
    /// Per-scene ContentManager. Assets loaded here are unloaded when the scene exits.
    /// Use for scene-specific assets (backgrounds, UI elements specific to this scene).
    /// </summary>
    protected ContentManager Content { get; private set; }

    /// <summary>
    /// Shared ContentManager from Game. Assets loaded here persist across scenes.
    /// Use for shared assets (fonts, common UI elements, player sprites).
    /// </summary>
    protected ContentManager SharedContent => Game.Content;

    /// <summary>
    /// SpriteBatch for rendering. Created per-scene.
    /// </summary>
    protected SpriteBatch SpriteBatch { get; private set; }

    protected GraphicsDevice GraphicsDevice => Game.GraphicsDevice;

    private bool _contentLoaded = false;
    private bool _disposed = false;

    protected BaseScene(Game game)
    {
        Game = game;
    }

    public override void Initialize()
    {
        base.Initialize();

        // Create per-scene ContentManager for scene-specific assets
        Content = new ContentManager(Game.Services, "Content");

        // Create per-scene SpriteBatch
        SpriteBatch = new SpriteBatch(GraphicsDevice);
    }

    public override void LoadContent()
    {
        base.LoadContent();
        _contentLoaded = true;
    }

    public override void UnloadContent()
    {
        if (_disposed)
            return;

        _disposed = true;

        // Unload scene-specific content
        if (_contentLoaded)
        {
            Content?.Unload();
        }

        // Dispose per-scene SpriteBatch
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

    /// <summary>
    /// Helper method to load scene-specific content safely.
    /// </summary>
    protected T LoadSceneContent<T>(string assetName)
    {
        return Content.Load<T>(assetName);
    }

    /// <summary>
    /// Helper method to load shared content safely.
    /// </summary>
    protected T LoadSharedContent<T>(string assetName)
    {
        return SharedContent.Load<T>(assetName);
    }
}
```

### Step 3: Update All Scenes to Use SceneTransitions

Update each scene file to use the centralized `SceneTransitions` class. Here are the changes for each file:

#### BootScene.cs

Replace:
```csharp
new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
```

With:
```csharp
SceneTransitions.BootSplash(GraphicsDevice)
```

#### MainMenuScene.cs

Replace all `new FadeTransition(...)` with:
- Play -> CharacterSelect: `SceneTransitions.Standard(GraphicsDevice)`
- Options: `SceneTransitions.Standard(GraphicsDevice)`

#### CharacterSelectScene.cs

Replace all `new FadeTransition(...)` with:
- Back to menu: `SceneTransitions.Standard(GraphicsDevice)`
- Start game: `SceneTransitions.Standard(GraphicsDevice)`

#### GameplayScene.cs

Replace:
- Pause overlay: `SceneTransitions.Quick(GraphicsDevice)`
- Level up overlay: Use `SceneTransitions.Quick(GraphicsDevice)` for opening

Add using at top:
```csharp
using BeetWarriors.Scenes;
```

#### PauseOverlay.cs

Replace:
- Resume: `SceneTransitions.Quick(GraphicsDevice)`
- Quit to menu: `SceneTransitions.Standard(GraphicsDevice)`

#### LevelUpOverlay.cs

Replace:
- Confirm selection: `SceneTransitions.LevelUpConfirm(GraphicsDevice)`

#### GameOverScene.cs

Replace:
- Retry: `SceneTransitions.Standard(GraphicsDevice)`
- Main menu: `SceneTransitions.Standard(GraphicsDevice)`

#### OptionsScene.cs

Replace:
- Back to menu: `SceneTransitions.Standard(GraphicsDevice)`

### Step 4: Update Game1.cs Initial Scene Load

Update `src/BeetWarriors/Game1.cs`:

```csharp
protected override void LoadContent()
{
    // Start with BootScene using boot splash transition
    _screenManager.LoadScreen(
        new BootScene(this),
        SceneTransitions.Standard(GraphicsDevice)
    );
}
```

Add using at top:
```csharp
using BeetWarriors.Scenes;
```

### Step 5: Verify Content Loading Pattern

Review the pattern for loading content in each scene. For scenes that need textures:

**Pattern for Scene-Specific Content:**
```csharp
public override void LoadContent()
{
    base.LoadContent();

    // Load scene-specific assets (unloaded when scene exits)
    _backgroundTexture = LoadSceneContent<Texture2D>("Backgrounds/MenuBg");
}
```

**Pattern for Shared Content:**
```csharp
public override void LoadContent()
{
    base.LoadContent();

    // Load shared assets (persists across scenes)
    _font = LoadSharedContent<SpriteFont>("Fonts/Default");
}
```

Currently, all scenes create their own `_pixel` texture. This is fine for now, but when adding proper assets, consider:
- Scene backgrounds: Scene-specific (LoadSceneContent)
- UI fonts: Shared (LoadSharedContent)
- Player sprites: Shared (LoadSharedContent)
- Menu-specific art: Scene-specific (LoadSceneContent)

## Acceptance Criteria

- [ ] SceneTransitions.cs exists with all transition factories
- [ ] All scenes use SceneTransitions instead of inline FadeTransition
- [ ] Boot -> Menu uses BootSplash transition (0.7s)
- [ ] Menu navigation uses Standard transition (0.5s)
- [ ] Pause overlay uses Quick transition (0.2s)
- [ ] Level up confirm uses white LevelUpConfirm transition (0.15s)
- [ ] BaseScene has SharedContent property for shared assets
- [ ] BaseScene has LoadSceneContent/LoadSharedContent helpers
- [ ] No memory leaks from content (scenes properly unload)
- [ ] All transitions feel smooth and consistent

## Testing

```bash
cd /home/a/Work/beet-warriors/engine
dotnet build
dotnet run --project src/BeetWarriors
```

Test transition timings:
1. Boot -> Menu should feel slightly longer/dramatic (0.7s)
2. Menu -> Character Select -> Menu should feel standard (0.5s each)
3. Pause -> Resume should feel snappy (0.2s)
4. Level Up confirm should flash white quickly (0.15s)

Test content management:
1. Navigate between scenes multiple times
2. Monitor memory usage (should stay stable)
3. Verify no crashes on rapid scene transitions

## Notes

- The SceneTransitions class makes it easy to adjust all timings in one place
- Death transition is provided but not currently used (future enhancement)
- Content management improvements prepare for when actual assets are added
- The SharedContent vs SceneContent distinction prevents redundant loading
- MonoGame.Extended FadeTransition handles the actual fade rendering

## Future Enhancements

When more visual polish is needed:
1. Add custom transitions (wipe, slide, expand)
2. Add transition callbacks (for sound effects on transition)
3. Add loading screen for heavy scene loads
4. Add async content loading for GameplayScene
