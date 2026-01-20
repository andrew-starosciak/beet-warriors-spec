# Phase 2: Gameplay Scenes

## Objective

Create the CharacterSelectScene and GameplayScene, then migrate all existing Game1 logic (EntityManager, InputSystem, RenderSystem) into GameplayScene so the actual game runs within the scene system.

## Estimated Time: 45-60 minutes

## Files to Create/Modify

| File | Action |
|------|--------|
| `src/BeetWarriors/Scenes/CharacterSelectScene.cs` | Modify - Full implementation |
| `src/BeetWarriors/Scenes/GameplayScene.cs` | Create - Main game logic |
| `src/BeetWarriors/Game1.cs` | Verify - No direct game logic |

## Prerequisites

- Phase 1 complete (BaseScene, BootScene, MainMenuScene)
- Existing InputSystem at `src/BeetWarriors/Input/InputSystem.cs`
- Existing EntityManager at `src/BeetWarriors/Entities/EntityManager.cs`
- Existing RenderSystem at `src/BeetWarriors/Rendering/RenderSystem.cs`

## Step-by-Step Implementation

### Step 1: Update CharacterSelectScene

Replace the placeholder in `src/BeetWarriors/Scenes/CharacterSelectScene.cs` with full implementation:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes;

/// <summary>
/// Character selection scene. Players choose their character before starting a run.
/// </summary>
public class CharacterSelectScene : BaseScene
{
    // Placeholder character data - will integrate with character-system later
    private readonly string[] _characterNames = { "Beet Alpha", "Beet Beta", "Beet Gamma" };
    private int _selectedIndex = 0;

    private KeyboardState _previousKeyboardState;
    private Texture2D _pixel;

    // Layout constants
    private const int CharacterBoxWidth = 120;
    private const int CharacterBoxHeight = 150;
    private const int CharacterSpacing = 20;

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

        // Navigate left
        if (keyboardState.IsKeyDown(Keys.Left) && _previousKeyboardState.IsKeyUp(Keys.Left))
        {
            _selectedIndex = (_selectedIndex - 1 + _characterNames.Length) % _characterNames.Length;
        }

        // Navigate right
        if (keyboardState.IsKeyDown(Keys.Right) && _previousKeyboardState.IsKeyUp(Keys.Right))
        {
            _selectedIndex = (_selectedIndex + 1) % _characterNames.Length;
        }

        // Confirm selection - start game
        if (keyboardState.IsKeyDown(Keys.Enter) && _previousKeyboardState.IsKeyUp(Keys.Enter))
        {
            StartGame();
        }

        // Back to menu
        if (keyboardState.IsKeyDown(Keys.Escape) && _previousKeyboardState.IsKeyUp(Keys.Escape))
        {
            ScreenManager.LoadScreen(
                new MainMenuScene(Game),
                new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
            );
        }

        _previousKeyboardState = keyboardState;
    }

    private void StartGame()
    {
        // Pass selected character index to GameplayScene
        ScreenManager.LoadScreen(
            new GameplayScene(Game, _selectedIndex),
            new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
        );
    }

    public override void Draw(GameTime gameTime)
    {
        GraphicsDevice.Clear(new Color(25, 25, 35));

        SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

        var viewport = GraphicsDevice.Viewport;
        var totalWidth = _characterNames.Length * CharacterBoxWidth + (_characterNames.Length - 1) * CharacterSpacing;
        var startX = (viewport.Width - totalWidth) / 2;
        var y = viewport.Height / 2 - CharacterBoxHeight / 2;

        // Draw character boxes
        for (int i = 0; i < _characterNames.Length; i++)
        {
            var x = startX + i * (CharacterBoxWidth + CharacterSpacing);
            var isSelected = i == _selectedIndex;

            DrawCharacterBox(x, y, isSelected);
        }

        // Draw selection indicator (arrow or highlight)
        var selectedX = startX + _selectedIndex * (CharacterBoxWidth + CharacterSpacing);
        DrawSelectionIndicator(selectedX + CharacterBoxWidth / 2, y - 20);

        SpriteBatch.End();
    }

    private void DrawCharacterBox(int x, int y, bool isSelected)
    {
        var rect = new Rectangle(x, y, CharacterBoxWidth, CharacterBoxHeight);
        var color = isSelected ? Color.White : Color.Gray;
        var borderColor = isSelected ? Color.Yellow : Color.DarkGray;

        // Draw border
        var borderThickness = isSelected ? 4 : 2;
        SpriteBatch.Draw(_pixel, new Rectangle(x - borderThickness, y - borderThickness,
            CharacterBoxWidth + borderThickness * 2, CharacterBoxHeight + borderThickness * 2), borderColor);

        // Draw box fill
        SpriteBatch.Draw(_pixel, rect, new Color(40, 40, 50));

        // Draw placeholder character silhouette
        var silhouetteRect = new Rectangle(x + 20, y + 20, CharacterBoxWidth - 40, CharacterBoxHeight - 60);
        SpriteBatch.Draw(_pixel, silhouetteRect, color);
    }

    private void DrawSelectionIndicator(int centerX, int y)
    {
        // Simple triangle indicator (drawn as small rectangle for now)
        var indicatorRect = new Rectangle(centerX - 10, y, 20, 10);
        SpriteBatch.Draw(_pixel, indicatorRect, Color.Yellow);
    }

    public override void UnloadContent()
    {
        _pixel?.Dispose();
        base.UnloadContent();
    }
}
```

### Step 2: Create GameplayScene

Create `src/BeetWarriors/Scenes/GameplayScene.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;
using BeetWarriors.Input;
using BeetWarriors.Entities;
using BeetWarriors.Rendering;

namespace BeetWarriors.Scenes;

/// <summary>
/// Main gameplay scene. Contains all game systems (entities, input, rendering)
/// that were previously in Game1. This is where the actual run takes place.
/// </summary>
public class GameplayScene : BaseScene
{
    // Character selection (will integrate with character-system later)
    private readonly int _selectedCharacterIndex;

    // Game systems (migrated from Game1)
    private InputSystem _input;
    private EntityManager _entities;
    private RenderSystem _renderer;

    // Pause state tracking
    private KeyboardState _previousKeyboardState;
    private bool _isPaused;

    public GameplayScene(Game game, int selectedCharacterIndex) : base(game)
    {
        _selectedCharacterIndex = selectedCharacterIndex;
    }

    public override void Initialize()
    {
        base.Initialize();

        // Initialize game systems
        _input = new InputSystem();
        _entities = new EntityManager();
    }

    public override void LoadContent()
    {
        base.LoadContent();

        // Initialize renderer (requires GraphicsDevice)
        _renderer = new RenderSystem(GraphicsDevice, SpriteBatch);
    }

    public override void Update(GameTime gameTime)
    {
        if (_isPaused)
            return;

        float deltaTime = (float)gameTime.ElapsedGameTime.TotalSeconds;
        var keyboardState = Keyboard.GetState();

        _input.Update();

        // Check for pause
        if (_input.IsActionPressed(GameAction.Pause) ||
            (keyboardState.IsKeyDown(Keys.Escape) && _previousKeyboardState.IsKeyUp(Keys.Escape)))
        {
            OpenPauseMenu();
            _previousKeyboardState = keyboardState;
            return;
        }

        // Process player input
        _entities.Player.ProcessInput(_input);

        // Update all entities
        _entities.Update(deltaTime);

        _previousKeyboardState = keyboardState;
    }

    private void OpenPauseMenu()
    {
        _isPaused = true;

        // Push PauseOverlay on top of this scene
        ScreenManager.LoadScreen(
            new PauseOverlay(Game, this),
            new FadeTransition(GraphicsDevice, Color.Black, 0.2f)
        );
    }

    /// <summary>
    /// Called by PauseOverlay when resuming gameplay.
    /// </summary>
    public void Resume()
    {
        _isPaused = false;
    }

    public override void Draw(GameTime gameTime)
    {
        // Render to native resolution using RenderSystem
        _renderer.BeginFrame();
        _renderer.DrawEntities(_entities);
        _renderer.EndFrame();
    }

    public override void UnloadContent()
    {
        // Cleanup game systems
        _renderer = null;
        _entities = null;
        _input = null;

        base.UnloadContent();
    }

    /// <summary>
    /// Triggers game over (death, timeout, etc). Called by game systems.
    /// </summary>
    public void TriggerGameOver()
    {
        ScreenManager.LoadScreen(
            new GameOverScene(Game),
            new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
        );
    }

    /// <summary>
    /// Triggers level up overlay. Called when player gains a level.
    /// </summary>
    public void TriggerLevelUp()
    {
        _isPaused = true;

        ScreenManager.LoadScreen(
            new LevelUpOverlay(Game, this),
            new FadeTransition(GraphicsDevice, Color.White, 0.2f)
        );
    }
}
```

### Step 3: Create Placeholder Scenes

Create placeholder stubs for scenes referenced by GameplayScene (will be fully implemented in later phases).

Create `src/BeetWarriors/Scenes/GameOverScene.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes;

/// <summary>
/// Placeholder game over scene. Full implementation in Phase 4.
/// </summary>
public class GameOverScene : BaseScene
{
    private KeyboardState _previousKeyboardState;
    private Texture2D _pixel;

    public GameOverScene(Game game) : base(game)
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

        // Any key returns to menu
        if (keyboardState.IsKeyDown(Keys.Enter) && _previousKeyboardState.IsKeyUp(Keys.Enter))
        {
            ScreenManager.LoadScreen(
                new MainMenuScene(Game),
                new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
            );
        }

        _previousKeyboardState = keyboardState;
    }

    public override void Draw(GameTime gameTime)
    {
        GraphicsDevice.Clear(new Color(40, 20, 20)); // Dark red

        SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

        // Placeholder "GAME OVER" rectangle
        var viewport = GraphicsDevice.Viewport;
        var rect = new Rectangle(viewport.Width / 2 - 100, viewport.Height / 2 - 25, 200, 50);
        SpriteBatch.Draw(_pixel, rect, Color.DarkRed);

        SpriteBatch.End();
    }

    public override void UnloadContent()
    {
        _pixel?.Dispose();
        base.UnloadContent();
    }
}
```

Create `src/BeetWarriors/Scenes/Overlays/` directory and `src/BeetWarriors/Scenes/Overlays/PauseOverlay.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes.Overlays;

/// <summary>
/// Placeholder pause overlay. Full implementation in Phase 3.
/// </summary>
public class PauseOverlay : BaseScene
{
    private readonly GameplayScene _gameplayScene;
    private KeyboardState _previousKeyboardState;
    private Texture2D _pixel;

    public PauseOverlay(Game game, GameplayScene gameplayScene) : base(game)
    {
        _gameplayScene = gameplayScene;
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

        // ESC or Enter resumes
        if ((keyboardState.IsKeyDown(Keys.Escape) && _previousKeyboardState.IsKeyUp(Keys.Escape)) ||
            (keyboardState.IsKeyDown(Keys.Enter) && _previousKeyboardState.IsKeyUp(Keys.Enter)))
        {
            ResumeGame();
        }

        _previousKeyboardState = keyboardState;
    }

    private void ResumeGame()
    {
        _gameplayScene.Resume();
        ScreenManager.LoadScreen(
            _gameplayScene,
            new FadeTransition(GraphicsDevice, Color.Black, 0.2f)
        );
    }

    public override void Draw(GameTime gameTime)
    {
        // Draw semi-transparent overlay
        SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

        var viewport = GraphicsDevice.Viewport;

        // Dark overlay (70% black)
        SpriteBatch.Draw(_pixel, viewport.Bounds, Color.Black * 0.7f);

        // "PAUSED" placeholder
        var pauseRect = new Rectangle(viewport.Width / 2 - 75, viewport.Height / 2 - 25, 150, 50);
        SpriteBatch.Draw(_pixel, pauseRect, Color.White);

        SpriteBatch.End();
    }

    public override void UnloadContent()
    {
        _pixel?.Dispose();
        base.UnloadContent();
    }
}
```

Create `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes.Overlays;

/// <summary>
/// Placeholder level-up overlay. Full implementation in Phase 3.
/// </summary>
public class LevelUpOverlay : BaseScene
{
    private readonly GameplayScene _gameplayScene;
    private KeyboardState _previousKeyboardState;
    private Texture2D _pixel;

    public LevelUpOverlay(Game game, GameplayScene gameplayScene) : base(game)
    {
        _gameplayScene = gameplayScene;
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

        // Enter confirms selection (placeholder - just resumes)
        if (keyboardState.IsKeyDown(Keys.Enter) && _previousKeyboardState.IsKeyUp(Keys.Enter))
        {
            ConfirmSelection();
        }

        _previousKeyboardState = keyboardState;
    }

    private void ConfirmSelection()
    {
        _gameplayScene.Resume();
        ScreenManager.LoadScreen(
            _gameplayScene,
            new FadeTransition(GraphicsDevice, Color.White, 0.2f)
        );
    }

    public override void Draw(GameTime gameTime)
    {
        SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

        var viewport = GraphicsDevice.Viewport;

        // Dark overlay
        SpriteBatch.Draw(_pixel, viewport.Bounds, Color.Black * 0.8f);

        // Placeholder upgrade cards (3 rectangles)
        var cardWidth = 100;
        var cardHeight = 150;
        var spacing = 20;
        var totalWidth = cardWidth * 3 + spacing * 2;
        var startX = (viewport.Width - totalWidth) / 2;
        var y = viewport.Height / 2 - cardHeight / 2;

        for (int i = 0; i < 3; i++)
        {
            var x = startX + i * (cardWidth + spacing);
            var rect = new Rectangle(x, y, cardWidth, cardHeight);
            SpriteBatch.Draw(_pixel, rect, Color.Gold);
        }

        SpriteBatch.End();
    }

    public override void UnloadContent()
    {
        _pixel?.Dispose();
        base.UnloadContent();
    }
}
```

### Step 4: Update Using Statements

Ensure `GameplayScene.cs` uses the correct namespace for overlays:

```csharp
// At the top of GameplayScene.cs
using BeetWarriors.Scenes.Overlays;
```

## Acceptance Criteria

- [ ] CharacterSelectScene shows 3 character boxes
- [ ] Left/Right arrows navigate character selection
- [ ] Enter confirms selection and starts GameplayScene
- [ ] Escape returns to MainMenuScene
- [ ] GameplayScene runs with player movement working
- [ ] ESC in GameplayScene shows PauseOverlay
- [ ] ESC or Enter in PauseOverlay returns to gameplay
- [ ] Player movement resumes after unpausing
- [ ] Game compiles and runs without errors

## Testing

```bash
cd /home/a/Work/beet-warriors/engine
dotnet build
dotnet run --project src/BeetWarriors
```

Expected flow:
1. Boot -> Menu -> Play -> Character Select
2. Left/Right to select character, Enter to start
3. Game runs with player movement
4. ESC pauses (dark overlay with white rectangle)
5. ESC or Enter unpauses
6. Game continues

## Notes

- GameplayScene now owns all game systems (InputSystem, EntityManager, RenderSystem)
- Game1 only manages ScreenManager - no direct game logic
- Pause state is tracked in GameplayScene to prevent updates while overlay is shown
- TriggerGameOver() and TriggerLevelUp() are stubs for future integration
- Overlays in `Scenes/Overlays/` subdirectory for organization
