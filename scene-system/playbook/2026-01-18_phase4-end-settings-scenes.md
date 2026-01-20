# Phase 4: End and Settings Scenes

## Objective

Implement full-featured GameOverScene and OptionsScene. GameOverScene displays run statistics and provides retry/menu options. OptionsScene provides settings categories with placeholder UI.

## Estimated Time: 30-45 minutes

## Files to Modify

| File | Action |
|------|--------|
| `src/BeetWarriors/Scenes/GameOverScene.cs` | Modify - Full implementation |
| `src/BeetWarriors/Scenes/OptionsScene.cs` | Create - Settings screen |

## Prerequisites

- Phase 2 complete (GameplayScene with TriggerGameOver)
- Phase 3 complete (overlays working)
- Placeholder GameOverScene exists from Phase 2

## Step-by-Step Implementation

### Step 1: Update GameOverScene

Replace the placeholder in `src/BeetWarriors/Scenes/GameOverScene.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes;

/// <summary>
/// Game over scene displaying run statistics with Retry and Menu options.
/// Triggers save system integration when implemented.
/// </summary>
public class GameOverScene : BaseScene
{
    private enum GameOverOption
    {
        Retry,
        MainMenu
    }

    private GameOverOption _selectedOption = GameOverOption.Retry;
    private KeyboardState _previousKeyboardState;
    private Texture2D _pixel;

    // Placeholder run stats - will integrate with stats/meta systems
    private readonly RunStats _stats;

    // Layout constants
    private const int MenuItemWidth = 160;
    private const int MenuItemHeight = 40;
    private const int MenuItemSpacing = 15;

    public GameOverScene(Game game) : base(game)
    {
        // Placeholder stats - will receive actual stats from GameplayScene
        _stats = new RunStats
        {
            SurvivalTime = 342, // seconds
            EnemiesKilled = 156,
            DamageDone = 12450,
            LevelReached = 8,
            CoinsCollected = 234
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
            _selectedOption = GameOverOption.Retry;
        }

        // Navigate right
        if (keyboardState.IsKeyDown(Keys.Right) && _previousKeyboardState.IsKeyUp(Keys.Right))
        {
            _selectedOption = GameOverOption.MainMenu;
        }

        // Up/Down also work
        if ((keyboardState.IsKeyDown(Keys.Up) && _previousKeyboardState.IsKeyUp(Keys.Up)) ||
            (keyboardState.IsKeyDown(Keys.Down) && _previousKeyboardState.IsKeyUp(Keys.Down)))
        {
            _selectedOption = _selectedOption == GameOverOption.Retry
                ? GameOverOption.MainMenu
                : GameOverOption.Retry;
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
            case GameOverOption.Retry:
                // Start new run with same character (placeholder: character 0)
                ScreenManager.LoadScreen(
                    new GameplayScene(Game, 0),
                    new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
                );
                break;

            case GameOverOption.MainMenu:
                ScreenManager.LoadScreen(
                    new MainMenuScene(Game),
                    new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
                );
                break;
        }
    }

    public override void Draw(GameTime gameTime)
    {
        GraphicsDevice.Clear(new Color(25, 15, 20)); // Dark reddish

        SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

        var viewport = GraphicsDevice.Viewport;
        var centerX = viewport.Width / 2;

        // Draw "GAME OVER" header
        var headerRect = new Rectangle(centerX - 100, 60, 200, 50);
        SpriteBatch.Draw(_pixel, headerRect, Color.DarkRed);

        // Draw stats panel
        DrawStatsPanel(centerX, 140);

        // Draw menu options at bottom
        var menuY = viewport.Height - 100;
        DrawMenuOptions(centerX, menuY);

        SpriteBatch.End();
    }

    private void DrawStatsPanel(int centerX, int startY)
    {
        var panelWidth = 300;
        var panelHeight = 200;
        var panelRect = new Rectangle(centerX - panelWidth / 2, startY, panelWidth, panelHeight);

        // Panel background
        SpriteBatch.Draw(_pixel, panelRect, new Color(40, 30, 35));

        // Panel border
        DrawRectBorder(panelRect, Color.Gray, 2);

        // Stat rows (placeholder rectangles for text)
        var statRowHeight = 28;
        var statRowSpacing = 8;
        var leftMargin = panelRect.X + 20;
        var rightMargin = panelRect.Right - 80;
        var y = startY + 15;

        // Survival Time
        DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Time", FormatTime(_stats.SurvivalTime));
        y += statRowHeight + statRowSpacing;

        // Enemies Killed
        DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Kills", _stats.EnemiesKilled.ToString());
        y += statRowHeight + statRowSpacing;

        // Damage Done
        DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Damage", _stats.DamageDone.ToString("N0"));
        y += statRowHeight + statRowSpacing;

        // Level Reached
        DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Level", _stats.LevelReached.ToString());
        y += statRowHeight + statRowSpacing;

        // Coins Collected
        DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Coins", _stats.CoinsCollected.ToString());
    }

    private void DrawStatRow(int leftX, int y, int rightX, int height, string label, string value)
    {
        // Label placeholder (left side)
        var labelRect = new Rectangle(leftX, y, 80, height - 4);
        SpriteBatch.Draw(_pixel, labelRect, Color.Gray);

        // Value placeholder (right side)
        var valueRect = new Rectangle(rightX, y, 60, height - 4);
        SpriteBatch.Draw(_pixel, valueRect, Color.White);
    }

    private void DrawMenuOptions(int centerX, int y)
    {
        var spacing = 20;
        var totalWidth = MenuItemWidth * 2 + spacing;
        var startX = centerX - totalWidth / 2;

        // Retry button
        var retryRect = new Rectangle(startX, y, MenuItemWidth, MenuItemHeight);
        var retrySelected = _selectedOption == GameOverOption.Retry;
        DrawMenuButton(retryRect, "Retry", retrySelected, Color.Green);

        // Menu button
        var menuRect = new Rectangle(startX + MenuItemWidth + spacing, y, MenuItemWidth, MenuItemHeight);
        var menuSelected = _selectedOption == GameOverOption.MainMenu;
        DrawMenuButton(menuRect, "Main Menu", menuSelected, Color.Gray);
    }

    private void DrawMenuButton(Rectangle rect, string label, bool isSelected, Color accentColor)
    {
        // Selection border
        if (isSelected)
        {
            var borderRect = new Rectangle(rect.X - 3, rect.Y - 3, rect.Width + 6, rect.Height + 6);
            SpriteBatch.Draw(_pixel, borderRect, Color.Yellow);
        }

        // Button background
        var bgColor = isSelected ? accentColor : new Color(50, 50, 55);
        SpriteBatch.Draw(_pixel, rect, bgColor);

        // Inner text placeholder
        var innerRect = new Rectangle(rect.X + 15, rect.Y + 10, rect.Width - 30, rect.Height - 20);
        SpriteBatch.Draw(_pixel, innerRect, isSelected ? Color.White : Color.DarkGray);
    }

    private void DrawRectBorder(Rectangle rect, Color color, int thickness)
    {
        SpriteBatch.Draw(_pixel, new Rectangle(rect.X, rect.Y, rect.Width, thickness), color);
        SpriteBatch.Draw(_pixel, new Rectangle(rect.X, rect.Bottom - thickness, rect.Width, thickness), color);
        SpriteBatch.Draw(_pixel, new Rectangle(rect.X, rect.Y, thickness, rect.Height), color);
        SpriteBatch.Draw(_pixel, new Rectangle(rect.Right - thickness, rect.Y, thickness, rect.Height), color);
    }

    private string FormatTime(int totalSeconds)
    {
        var minutes = totalSeconds / 60;
        var seconds = totalSeconds % 60;
        return $"{minutes}:{seconds:D2}";
    }

    public override void UnloadContent()
    {
        _pixel?.Dispose();
        base.UnloadContent();
    }

    /// <summary>
    /// Placeholder run statistics. Will be replaced by actual stats from gameplay systems.
    /// </summary>
    private class RunStats
    {
        public int SurvivalTime { get; set; }
        public int EnemiesKilled { get; set; }
        public int DamageDone { get; set; }
        public int LevelReached { get; set; }
        public int CoinsCollected { get; set; }
    }
}
```

### Step 2: Create OptionsScene

Create `src/BeetWarriors/Scenes/OptionsScene.cs`:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using Microsoft.Xna.Framework.Input;
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

namespace BeetWarriors.Scenes;

/// <summary>
/// Options/settings scene with Video, Audio, and Controls categories.
/// Will integrate with Settings System when implemented.
/// </summary>
public class OptionsScene : BaseScene
{
    private enum SettingsCategory
    {
        Video,
        Audio,
        Controls
    }

    private enum VideoSetting
    {
        Fullscreen,
        VSync,
        Resolution
    }

    private enum AudioSetting
    {
        MasterVolume,
        MusicVolume,
        SfxVolume
    }

    private SettingsCategory _selectedCategory = SettingsCategory.Video;
    private int _selectedSettingIndex = 0;
    private bool _isEditingValue = false;
    private KeyboardState _previousKeyboardState;
    private Texture2D _pixel;

    // Placeholder setting values
    private bool _fullscreen = false;
    private bool _vsync = true;
    private int _resolutionIndex = 1; // 0=1x, 1=2x, 2=3x, 3=4x
    private float _masterVolume = 0.8f;
    private float _musicVolume = 0.7f;
    private float _sfxVolume = 0.9f;

    // Layout constants
    private const int CategoryWidth = 120;
    private const int CategoryHeight = 35;
    private const int SettingRowHeight = 35;
    private const int SettingRowSpacing = 5;

    public OptionsScene(Game game) : base(game)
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

        // Back to menu
        if (keyboardState.IsKeyDown(Keys.Escape) && _previousKeyboardState.IsKeyUp(Keys.Escape))
        {
            if (_isEditingValue)
            {
                _isEditingValue = false;
            }
            else
            {
                ScreenManager.LoadScreen(
                    new MainMenuScene(Game),
                    new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
                );
            }
            _previousKeyboardState = keyboardState;
            return;
        }

        if (_isEditingValue)
        {
            HandleValueEditing(keyboardState);
        }
        else
        {
            HandleNavigation(keyboardState);
        }

        _previousKeyboardState = keyboardState;
    }

    private void HandleNavigation(KeyboardState keyboardState)
    {
        // Tab between categories
        if (keyboardState.IsKeyDown(Keys.Tab) && _previousKeyboardState.IsKeyUp(Keys.Tab))
        {
            _selectedCategory = (SettingsCategory)(((int)_selectedCategory + 1) % 3);
            _selectedSettingIndex = 0;
        }

        // Left/Right for category (alternative to Tab)
        if (keyboardState.IsKeyDown(Keys.Left) && _previousKeyboardState.IsKeyUp(Keys.Left))
        {
            _selectedCategory = (SettingsCategory)(((int)_selectedCategory - 1 + 3) % 3);
            _selectedSettingIndex = 0;
        }
        if (keyboardState.IsKeyDown(Keys.Right) && _previousKeyboardState.IsKeyUp(Keys.Right))
        {
            _selectedCategory = (SettingsCategory)(((int)_selectedCategory + 1) % 3);
            _selectedSettingIndex = 0;
        }

        // Up/Down for settings within category
        var maxSettings = GetMaxSettingsForCategory(_selectedCategory);
        if (keyboardState.IsKeyDown(Keys.Up) && _previousKeyboardState.IsKeyUp(Keys.Up))
        {
            _selectedSettingIndex = (_selectedSettingIndex - 1 + maxSettings) % maxSettings;
        }
        if (keyboardState.IsKeyDown(Keys.Down) && _previousKeyboardState.IsKeyUp(Keys.Down))
        {
            _selectedSettingIndex = (_selectedSettingIndex + 1) % maxSettings;
        }

        // Enter to edit value
        if (keyboardState.IsKeyDown(Keys.Enter) && _previousKeyboardState.IsKeyUp(Keys.Enter))
        {
            _isEditingValue = true;
        }
    }

    private void HandleValueEditing(KeyboardState keyboardState)
    {
        // Left/Right to change value
        var leftPressed = keyboardState.IsKeyDown(Keys.Left) && _previousKeyboardState.IsKeyUp(Keys.Left);
        var rightPressed = keyboardState.IsKeyDown(Keys.Right) && _previousKeyboardState.IsKeyUp(Keys.Right);

        if (leftPressed || rightPressed)
        {
            int direction = rightPressed ? 1 : -1;
            AdjustCurrentSetting(direction);
        }

        // Enter to confirm
        if (keyboardState.IsKeyDown(Keys.Enter) && _previousKeyboardState.IsKeyUp(Keys.Enter))
        {
            _isEditingValue = false;
        }
    }

    private void AdjustCurrentSetting(int direction)
    {
        switch (_selectedCategory)
        {
            case SettingsCategory.Video:
                AdjustVideoSetting((VideoSetting)_selectedSettingIndex, direction);
                break;
            case SettingsCategory.Audio:
                AdjustAudioSetting((AudioSetting)_selectedSettingIndex, direction);
                break;
            case SettingsCategory.Controls:
                // Controls adjustment would open rebind dialog - placeholder
                break;
        }
    }

    private void AdjustVideoSetting(VideoSetting setting, int direction)
    {
        switch (setting)
        {
            case VideoSetting.Fullscreen:
                _fullscreen = !_fullscreen;
                break;
            case VideoSetting.VSync:
                _vsync = !_vsync;
                break;
            case VideoSetting.Resolution:
                _resolutionIndex = Math.Clamp(_resolutionIndex + direction, 0, 3);
                break;
        }
    }

    private void AdjustAudioSetting(AudioSetting setting, int direction)
    {
        float step = 0.1f;
        switch (setting)
        {
            case AudioSetting.MasterVolume:
                _masterVolume = Math.Clamp(_masterVolume + direction * step, 0f, 1f);
                break;
            case AudioSetting.MusicVolume:
                _musicVolume = Math.Clamp(_musicVolume + direction * step, 0f, 1f);
                break;
            case AudioSetting.SfxVolume:
                _sfxVolume = Math.Clamp(_sfxVolume + direction * step, 0f, 1f);
                break;
        }
    }

    private int GetMaxSettingsForCategory(SettingsCategory category) => category switch
    {
        SettingsCategory.Video => 3,
        SettingsCategory.Audio => 3,
        SettingsCategory.Controls => 1, // Placeholder
        _ => 1
    };

    public override void Draw(GameTime gameTime)
    {
        GraphicsDevice.Clear(new Color(25, 25, 35));

        SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

        var viewport = GraphicsDevice.Viewport;
        var centerX = viewport.Width / 2;

        // Draw header
        var headerRect = new Rectangle(centerX - 80, 40, 160, 40);
        SpriteBatch.Draw(_pixel, headerRect, Color.White);

        // Draw category tabs
        DrawCategoryTabs(centerX, 100);

        // Draw settings for selected category
        DrawCategorySettings(centerX, 160);

        // Draw hint at bottom
        DrawHint(centerX, viewport.Height - 50);

        SpriteBatch.End();
    }

    private void DrawCategoryTabs(int centerX, int y)
    {
        var spacing = 10;
        var totalWidth = CategoryWidth * 3 + spacing * 2;
        var startX = centerX - totalWidth / 2;

        DrawCategoryTab(startX, y, "Video", SettingsCategory.Video);
        DrawCategoryTab(startX + CategoryWidth + spacing, y, "Audio", SettingsCategory.Audio);
        DrawCategoryTab(startX + (CategoryWidth + spacing) * 2, y, "Controls", SettingsCategory.Controls);
    }

    private void DrawCategoryTab(int x, int y, string label, SettingsCategory category)
    {
        var isSelected = _selectedCategory == category;
        var rect = new Rectangle(x, y, CategoryWidth, CategoryHeight);

        // Tab background
        var bgColor = isSelected ? new Color(60, 60, 80) : new Color(40, 40, 50);
        SpriteBatch.Draw(_pixel, rect, bgColor);

        // Selection indicator
        if (isSelected)
        {
            var underline = new Rectangle(x, y + CategoryHeight - 3, CategoryWidth, 3);
            SpriteBatch.Draw(_pixel, underline, Color.Yellow);
        }

        // Label placeholder
        var labelRect = new Rectangle(x + 10, y + 8, CategoryWidth - 20, CategoryHeight - 16);
        SpriteBatch.Draw(_pixel, labelRect, isSelected ? Color.White : Color.Gray);
    }

    private void DrawCategorySettings(int centerX, int startY)
    {
        switch (_selectedCategory)
        {
            case SettingsCategory.Video:
                DrawVideoSettings(centerX, startY);
                break;
            case SettingsCategory.Audio:
                DrawAudioSettings(centerX, startY);
                break;
            case SettingsCategory.Controls:
                DrawControlsSettings(centerX, startY);
                break;
        }
    }

    private void DrawVideoSettings(int centerX, int startY)
    {
        DrawSettingRow(centerX, startY, "Fullscreen", _fullscreen ? "ON" : "OFF", 0);
        DrawSettingRow(centerX, startY + SettingRowHeight + SettingRowSpacing, "VSync", _vsync ? "ON" : "OFF", 1);

        var resolutions = new[] { "1x (320x180)", "2x (640x360)", "3x (960x540)", "4x (1280x720)" };
        DrawSettingRow(centerX, startY + (SettingRowHeight + SettingRowSpacing) * 2, "Resolution", resolutions[_resolutionIndex], 2);
    }

    private void DrawAudioSettings(int centerX, int startY)
    {
        DrawSettingRow(centerX, startY, "Master", $"{(int)(_masterVolume * 100)}%", 0, _masterVolume);
        DrawSettingRow(centerX, startY + SettingRowHeight + SettingRowSpacing, "Music", $"{(int)(_musicVolume * 100)}%", 1, _musicVolume);
        DrawSettingRow(centerX, startY + (SettingRowHeight + SettingRowSpacing) * 2, "SFX", $"{(int)(_sfxVolume * 100)}%", 2, _sfxVolume);
    }

    private void DrawControlsSettings(int centerX, int startY)
    {
        // Placeholder - controls rebinding will be complex
        DrawSettingRow(centerX, startY, "Rebind Keys", "Enter to configure...", 0);
    }

    private void DrawSettingRow(int centerX, int y, string label, string value, int index, float? sliderValue = null)
    {
        var rowWidth = 350;
        var rowX = centerX - rowWidth / 2;
        var isSelected = _selectedSettingIndex == index;
        var isEditing = isSelected && _isEditingValue;

        // Row background
        var rowRect = new Rectangle(rowX, y, rowWidth, SettingRowHeight);
        var bgColor = isSelected ? new Color(50, 50, 70) : new Color(35, 35, 45);
        SpriteBatch.Draw(_pixel, rowRect, bgColor);

        // Selection indicator
        if (isSelected)
        {
            var indicator = new Rectangle(rowX - 5, y, 3, SettingRowHeight);
            SpriteBatch.Draw(_pixel, indicator, isEditing ? Color.Green : Color.Yellow);
        }

        // Label
        var labelRect = new Rectangle(rowX + 15, y + 8, 100, SettingRowHeight - 16);
        SpriteBatch.Draw(_pixel, labelRect, Color.Gray);

        // Value
        if (sliderValue.HasValue)
        {
            // Draw slider
            var sliderX = rowX + 150;
            var sliderWidth = 150;
            var sliderHeight = 12;
            var sliderY = y + (SettingRowHeight - sliderHeight) / 2;

            // Slider background
            SpriteBatch.Draw(_pixel, new Rectangle(sliderX, sliderY, sliderWidth, sliderHeight), new Color(30, 30, 35));

            // Slider fill
            var fillWidth = (int)(sliderWidth * sliderValue.Value);
            SpriteBatch.Draw(_pixel, new Rectangle(sliderX, sliderY, fillWidth, sliderHeight), isEditing ? Color.Green : Color.White);
        }
        else
        {
            // Text value
            var valueRect = new Rectangle(rowX + 200, y + 8, 130, SettingRowHeight - 16);
            SpriteBatch.Draw(_pixel, valueRect, isEditing ? Color.Green : Color.White);
        }
    }

    private void DrawHint(int centerX, int y)
    {
        var hintRect = new Rectangle(centerX - 150, y, 300, 25);
        SpriteBatch.Draw(_pixel, hintRect, Color.DarkGray);
    }

    public override void UnloadContent()
    {
        _pixel?.Dispose();
        base.UnloadContent();
    }
}
```

### Step 3: Update MainMenuScene to Navigate to Options

Ensure `src/BeetWarriors/Scenes/MainMenuScene.cs` properly loads OptionsScene:

In the `ExecuteSelectedOption()` method, update the Options case:

```csharp
case MenuOption.Options:
    ScreenManager.LoadScreen(
        new OptionsScene(Game),
        new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
    );
    break;
```

## Acceptance Criteria

### GameOverScene
- [ ] Shows "GAME OVER" header (dark red background)
- [ ] Displays stats panel with Time, Kills, Damage, Level, Coins
- [ ] Shows Retry and Main Menu buttons at bottom
- [ ] Left/Right/Up/Down arrows navigate between buttons
- [ ] Retry starts new GameplayScene
- [ ] Main Menu returns to MainMenuScene
- [ ] Fade transitions work correctly

### OptionsScene
- [ ] Shows Options header
- [ ] Has 3 category tabs: Video, Audio, Controls
- [ ] Tab/Left/Right navigates between categories
- [ ] Up/Down navigates settings within category
- [ ] Enter starts editing a value
- [ ] Left/Right adjusts value while editing
- [ ] Enter confirms value edit
- [ ] ESC backs out of editing or returns to menu
- [ ] Video settings: Fullscreen (toggle), VSync (toggle), Resolution (list)
- [ ] Audio settings: Master, Music, SFX (sliders)
- [ ] Controls placeholder shown

## Testing

```bash
cd /home/a/Work/beet-warriors/engine
dotnet build
dotnet run --project src/BeetWarriors
```

Test GameOverScene (requires triggering game over - may need temporary key binding):
1. In GameplayScene, temporarily add: `if (Keys.G pressed) TriggerGameOver();`
2. Navigate Game Over with arrow keys
3. Retry starts new game
4. Main Menu returns to menu

Test OptionsScene:
1. Main Menu -> Options (now works!)
2. Tab between categories
3. Up/Down to select setting
4. Enter to edit, Left/Right to change
5. ESC to exit editing, ESC again to return to menu

## Notes

- RunStats class is placeholder - will receive actual stats from gameplay systems
- Settings values are not persisted yet - will integrate with Settings System
- Controls rebinding is placeholder - complex feature for later
- GameOverScene.Retry creates new GameplayScene with character index 0 (placeholder)
- Consider passing RunStats and character index to GameOverScene constructor when integrating
