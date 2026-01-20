# Phase 3: Overlay Scenes

## Objective

Implement full-featured PauseOverlay and LevelUpOverlay scenes with proper menu navigation, visual styling, and game state management.

## Estimated Time: 30-45 minutes

## Files to Modify

| File | Action |
|------|--------|
| `src/BeetWarriors/Scenes/Overlays/PauseOverlay.cs` | Modify - Full implementation |
| `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs` | Modify - Full implementation |
| `src/BeetWarriors/Scenes/GameplayScene.cs` | Verify - Overlay integration |

## Prerequisites

- Phase 2 complete (GameplayScene with pause support)
- Placeholder overlays exist from Phase 2

## Step-by-Step Implementation

### Step 1: Update PauseOverlay

Replace the placeholder in `src/BeetWarriors/Scenes/Overlays/PauseOverlay.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes.Overlays;

/// <summary>
/// Pause overlay with Resume, Options, and Quit to Menu options.
/// Gameplay is paused while this overlay is active.
/// </summary>
public class PauseOverlay : BaseScene
{
    private enum PauseOption
    {
        Resume,
        Options,
        QuitToMenu
    }

    private readonly GameplayScene _gameplayScene;
    private PauseOption _selectedOption = PauseOption.Resume;
    private KeyboardState _previousKeyboardState;
    private Texture2D _pixel;

    // Layout constants
    private const int MenuItemWidth = 180;
    private const int MenuItemHeight = 40;
    private const int MenuItemSpacing = 15;
    private const float OverlayOpacity = 0.7f;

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

        // Quick resume with Escape
        if (keyboardState.IsKeyDown(Keys.Escape) && _previousKeyboardState.IsKeyUp(Keys.Escape))
        {
            ResumeGame();
            _previousKeyboardState = keyboardState;
            return;
        }

        // Navigate up
        if (keyboardState.IsKeyDown(Keys.Up) && _previousKeyboardState.IsKeyUp(Keys.Up))
        {
            _selectedOption = _selectedOption switch
            {
                PauseOption.Options => PauseOption.Resume,
                PauseOption.QuitToMenu => PauseOption.Options,
                _ => _selectedOption
            };
        }

        // Navigate down
        if (keyboardState.IsKeyDown(Keys.Down) && _previousKeyboardState.IsKeyUp(Keys.Down))
        {
            _selectedOption = _selectedOption switch
            {
                PauseOption.Resume => PauseOption.Options,
                PauseOption.Options => PauseOption.QuitToMenu,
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
            case PauseOption.Resume:
                ResumeGame();
                break;

            case PauseOption.Options:
                // OptionsScene integration - for now just stay paused
                // Will be implemented when OptionsScene supports "return to previous scene"
                break;

            case PauseOption.QuitToMenu:
                QuitToMenu();
                break;
        }
    }

    private void ResumeGame()
    {
        _gameplayScene.Resume();
        ScreenManager.LoadScreen(
            _gameplayScene,
            new FadeTransition(GraphicsDevice, Color.Black, 0.2f)
        );
    }

    private void QuitToMenu()
    {
        // Don't resume - just go to menu (gameplay scene will be garbage collected)
        ScreenManager.LoadScreen(
            new MainMenuScene(Game),
            new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
        );
    }

    public override void Draw(GameTime gameTime)
    {
        SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

        var viewport = GraphicsDevice.Viewport;

        // Semi-transparent dark overlay (70% black)
        SpriteBatch.Draw(_pixel, viewport.Bounds, Color.Black * OverlayOpacity);

        // Calculate menu position
        var totalMenuHeight = MenuItemHeight * 3 + MenuItemSpacing * 2;
        var startY = viewport.Height / 2 - totalMenuHeight / 2;
        var centerX = viewport.Width / 2;

        // Draw "PAUSED" header
        var headerRect = new Rectangle(centerX - 60, startY - 60, 120, 30);
        SpriteBatch.Draw(_pixel, headerRect, Color.White);

        // Draw menu items
        DrawMenuItem(centerX, startY, "Resume", PauseOption.Resume);
        DrawMenuItem(centerX, startY + MenuItemHeight + MenuItemSpacing, "Options", PauseOption.Options);
        DrawMenuItem(centerX, startY + (MenuItemHeight + MenuItemSpacing) * 2, "Quit to Menu", PauseOption.QuitToMenu);

        SpriteBatch.End();
    }

    private void DrawMenuItem(int centerX, int y, string label, PauseOption option)
    {
        var isSelected = _selectedOption == option;
        var rect = new Rectangle(centerX - MenuItemWidth / 2, y, MenuItemWidth, MenuItemHeight);

        // Border for selected item
        if (isSelected)
        {
            var borderRect = new Rectangle(rect.X - 3, rect.Y - 3, rect.Width + 6, rect.Height + 6);
            SpriteBatch.Draw(_pixel, borderRect, Color.Yellow);
        }

        // Item background
        var bgColor = isSelected ? new Color(60, 60, 80) : new Color(40, 40, 50);
        SpriteBatch.Draw(_pixel, rect, bgColor);

        // Item inner highlight (simulates text area)
        var innerRect = new Rectangle(rect.X + 10, rect.Y + 10, rect.Width - 20, rect.Height - 20);
        var innerColor = isSelected ? Color.White : Color.Gray;
        SpriteBatch.Draw(_pixel, innerRect, innerColor);
    }

    public override void UnloadContent()
    {
        _pixel?.Dispose();
        base.UnloadContent();
    }
}
```

### Step 2: Update LevelUpOverlay

Replace the placeholder in `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes.Overlays;

/// <summary>
/// Level-up overlay showing upgrade card selection.
/// Gameplay is paused while player chooses an upgrade.
/// </summary>
public class LevelUpOverlay : BaseScene
{
    private readonly GameplayScene _gameplayScene;
    private int _selectedCardIndex = 1; // Start in middle
    private KeyboardState _previousKeyboardState;
    private Texture2D _pixel;

    // Placeholder upgrade data - will integrate with progression-system later
    private readonly UpgradeCard[] _cards;

    // Layout constants
    private const int CardCount = 3;
    private const int CardWidth = 140;
    private const int CardHeight = 200;
    private const int CardSpacing = 30;
    private const float OverlayOpacity = 0.85f;

    public LevelUpOverlay(Game game, GameplayScene gameplayScene) : base(game)
    {
        _gameplayScene = gameplayScene;

        // Placeholder upgrade cards
        _cards = new UpgradeCard[]
        {
            new UpgradeCard("Damage Up", "+10% Attack", Color.Red),
            new UpgradeCard("Speed Up", "+5% Move Speed", Color.Green),
            new UpgradeCard("Health Up", "+20 Max HP", Color.Blue)
        };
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
            _selectedCardIndex = (_selectedCardIndex - 1 + CardCount) % CardCount;
        }

        // Navigate right
        if (keyboardState.IsKeyDown(Keys.Right) && _previousKeyboardState.IsKeyUp(Keys.Right))
        {
            _selectedCardIndex = (_selectedCardIndex + 1) % CardCount;
        }

        // Confirm selection
        if (keyboardState.IsKeyDown(Keys.Enter) && _previousKeyboardState.IsKeyUp(Keys.Enter))
        {
            ConfirmSelection();
        }

        _previousKeyboardState = keyboardState;
    }

    private void ConfirmSelection()
    {
        // Apply the selected upgrade (placeholder - will integrate with stats/progression)
        var selectedCard = _cards[_selectedCardIndex];
        ApplyUpgrade(selectedCard);

        // Resume gameplay with white fade (indicates selection confirmed)
        _gameplayScene.Resume();
        ScreenManager.LoadScreen(
            _gameplayScene,
            new FadeTransition(GraphicsDevice, Color.White, 0.15f)
        );
    }

    private void ApplyUpgrade(UpgradeCard card)
    {
        // Placeholder - will integrate with progression-system
        // For now, just log conceptually what would happen
    }

    public override void Draw(GameTime gameTime)
    {
        SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

        var viewport = GraphicsDevice.Viewport;

        // Dark overlay
        SpriteBatch.Draw(_pixel, viewport.Bounds, Color.Black * OverlayOpacity);

        // Draw "LEVEL UP!" header
        var headerRect = new Rectangle(viewport.Width / 2 - 80, viewport.Height / 4, 160, 40);
        SpriteBatch.Draw(_pixel, headerRect, Color.Gold);

        // Calculate card positions
        var totalWidth = CardCount * CardWidth + (CardCount - 1) * CardSpacing;
        var startX = (viewport.Width - totalWidth) / 2;
        var y = viewport.Height / 2 - CardHeight / 2;

        // Draw upgrade cards
        for (int i = 0; i < CardCount; i++)
        {
            var x = startX + i * (CardWidth + CardSpacing);
            var isSelected = i == _selectedCardIndex;
            DrawUpgradeCard(x, y, _cards[i], isSelected);
        }

        // Draw selection hint at bottom
        var hintRect = new Rectangle(viewport.Width / 2 - 100, viewport.Height - 60, 200, 30);
        SpriteBatch.Draw(_pixel, hintRect, Color.DarkGray);

        SpriteBatch.End();
    }

    private void DrawUpgradeCard(int x, int y, UpgradeCard card, bool isSelected)
    {
        // Card scaling for selection
        var scale = isSelected ? 1.1f : 1.0f;
        var scaledWidth = (int)(CardWidth * scale);
        var scaledHeight = (int)(CardHeight * scale);
        var offsetX = (scaledWidth - CardWidth) / 2;
        var offsetY = (scaledHeight - CardHeight) / 2;

        var rect = new Rectangle(x - offsetX, y - offsetY, scaledWidth, scaledHeight);

        // Selection glow/border
        if (isSelected)
        {
            var glowRect = new Rectangle(rect.X - 4, rect.Y - 4, rect.Width + 8, rect.Height + 8);
            SpriteBatch.Draw(_pixel, glowRect, Color.Yellow);
        }

        // Card background
        SpriteBatch.Draw(_pixel, rect, new Color(30, 30, 40));

        // Card border
        var borderThickness = isSelected ? 3 : 2;
        DrawRectBorder(rect, card.AccentColor, borderThickness);

        // Card icon area (top portion)
        var iconRect = new Rectangle(rect.X + 20, rect.Y + 20, rect.Width - 40, (int)(rect.Height * 0.5f));
        SpriteBatch.Draw(_pixel, iconRect, card.AccentColor * 0.5f);

        // Card title area (middle)
        var titleRect = new Rectangle(rect.X + 10, rect.Y + (int)(rect.Height * 0.55f), rect.Width - 20, 30);
        SpriteBatch.Draw(_pixel, titleRect, Color.White);

        // Card description area (bottom)
        var descRect = new Rectangle(rect.X + 10, rect.Y + (int)(rect.Height * 0.75f), rect.Width - 20, 25);
        SpriteBatch.Draw(_pixel, descRect, Color.LightGray);
    }

    private void DrawRectBorder(Rectangle rect, Color color, int thickness)
    {
        // Top
        SpriteBatch.Draw(_pixel, new Rectangle(rect.X, rect.Y, rect.Width, thickness), color);
        // Bottom
        SpriteBatch.Draw(_pixel, new Rectangle(rect.X, rect.Y + rect.Height - thickness, rect.Width, thickness), color);
        // Left
        SpriteBatch.Draw(_pixel, new Rectangle(rect.X, rect.Y, thickness, rect.Height), color);
        // Right
        SpriteBatch.Draw(_pixel, new Rectangle(rect.X + rect.Width - thickness, rect.Y, thickness, rect.Height), color);
    }

    public override void UnloadContent()
    {
        _pixel?.Dispose();
        base.UnloadContent();
    }

    /// <summary>
    /// Placeholder upgrade card data structure.
    /// Will be replaced by proper upgrade definitions from progression-system.
    /// </summary>
    private class UpgradeCard
    {
        public string Name { get; }
        public string Description { get; }
        public Color AccentColor { get; }

        public UpgradeCard(string name, string description, Color accentColor)
        {
            Name = name;
            Description = description;
            AccentColor = accentColor;
        }
    }
}
```

### Step 3: Verify GameplayScene Integration

Ensure `src/BeetWarriors/Scenes/GameplayScene.cs` properly triggers overlays. The placeholder from Phase 2 should already have:

- `OpenPauseMenu()` method that loads PauseOverlay
- `TriggerLevelUp()` method that loads LevelUpOverlay
- `Resume()` method called by overlays to unpause

If the using statement is missing, add at the top:
```csharp
using BeetWarriors.Scenes.Overlays;
```

## Acceptance Criteria

- [ ] PauseOverlay shows semi-transparent dark background (70% opacity)
- [ ] PauseOverlay has Resume, Options, Quit to Menu options
- [ ] Up/Down arrows navigate pause menu
- [ ] Enter selects pause menu option
- [ ] ESC immediately resumes (shortcut)
- [ ] Resume returns to gameplay with fade
- [ ] Quit to Menu goes to MainMenuScene
- [ ] LevelUpOverlay shows dark background (85% opacity)
- [ ] LevelUpOverlay shows 3 upgrade cards
- [ ] Left/Right arrows navigate card selection
- [ ] Selected card is highlighted and slightly larger
- [ ] Enter confirms selection with white fade transition
- [ ] Gameplay properly pauses during overlays

## Testing

```bash
cd /home/a/Work/beet-warriors/engine
dotnet build
dotnet run --project src/BeetWarriors
```

Test pause overlay:
1. Start game, enter gameplay
2. Press ESC to pause
3. Navigate with Up/Down, see selection highlight
4. Press Enter on Resume - game continues
5. Press ESC again - instant resume
6. Pause again, Quit to Menu - returns to main menu

Note: LevelUpOverlay cannot be easily tested without triggering a level up. For manual testing, temporarily add a key binding in GameplayScene.Update():
```csharp
// Temporary test trigger
if (keyboardState.IsKeyDown(Keys.L) && _previousKeyboardState.IsKeyUp(Keys.L))
{
    TriggerLevelUp();
}
```

## Notes

- Overlays don't have their own Update/Draw loop for the underlying scene - the gameplay is paused
- White fade on level-up confirm gives positive feedback feeling
- Card scaling on selection provides visual feedback without SpriteFont
- UpgradeCard class is placeholder - will be replaced by progression-system types
- Options from pause menu will integrate with OptionsScene when available
