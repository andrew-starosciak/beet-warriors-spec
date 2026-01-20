# Playbook: Settings System - Game Integration

**Date:** 2026-01-18
**Phase:** 6 of 6
**Estimated Time:** 30 minutes
**Depends On:** Playbooks 03, 04, 05

## Objective

Integrate the settings system fully with Game1. Load settings on startup, apply video/audio settings, handle focus change events for auto-pause and mute-when-unfocused.

## Files to Modify

- `src/BeetWarriors/Game1.cs` - Full settings integration

## Implementation Steps

### Step 1: Update Game1 with Full Settings Integration

Replace the Game1 constructor and add event handlers:

```csharp
using System;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using BeetWarriors.Input;
using BeetWarriors.Entities;
using BeetWarriors.Rendering;
using BeetWarriors.Settings;

namespace BeetWarriors;

public class Game1 : Game
{
    private GraphicsDeviceManager _graphics;
    private SpriteBatch _spriteBatch;
    private InputSystem _input;
    private EntityManager _entities;
    private RenderSystem _renderer;

    private bool _isPaused = false;

    public Game1()
    {
        _graphics = new GraphicsDeviceManager(this);
        Content.RootDirectory = "Content";
        IsMouseVisible = true;

        // Register graphics for settings system before loading
        SettingsManager.RegisterGraphics(this, _graphics);

        // Load settings from disk (or use defaults)
        SettingsManager.LoadSettings();

        // Apply video settings to graphics device manager
        // This must happen before Initialize() is called
        ApplyVideoSettingsFromConfig();

        // Subscribe to focus events
        Activated += OnGameActivated;
        Deactivated += OnGameDeactivated;
    }

    private void ApplyVideoSettingsFromConfig()
    {
        var video = SettingsManager.Video;

        _graphics.PreferredBackBufferWidth = video.ResolutionWidth;
        _graphics.PreferredBackBufferHeight = video.ResolutionHeight;
        _graphics.SynchronizeWithVerticalRetrace = video.VSync;

        // Apply display mode
        switch (video.DisplayMode)
        {
            case DisplayMode.Windowed:
                _graphics.IsFullScreen = false;
                _graphics.HardwareModeSwitch = true;
                break;

            case DisplayMode.BorderlessFullscreen:
                _graphics.IsFullScreen = true;
                _graphics.HardwareModeSwitch = false;
                break;

            case DisplayMode.ExclusiveFullscreen:
                _graphics.IsFullScreen = true;
                _graphics.HardwareModeSwitch = true;
                break;
        }

        // Target FPS
        if (video.TargetFPS <= 0)
        {
            IsFixedTimeStep = false;
        }
        else
        {
            IsFixedTimeStep = true;
            TargetElapsedTime = TimeSpan.FromSeconds(1.0 / video.TargetFPS);
        }
    }

    protected override void Initialize()
    {
        _input = new InputSystem();
        _entities = new EntityManager();

        // Apply audio settings after initialization
        SettingsManager.ApplyAudioSettings();

        base.Initialize();
    }

    protected override void LoadContent()
    {
        _spriteBatch = new SpriteBatch(GraphicsDevice);
        _renderer = new RenderSystem(GraphicsDevice, _spriteBatch);
    }

    protected override void Update(GameTime gameTime)
    {
        _input.Update();

        // Handle pause/exit
        if (_input.IsActionPressed(GameAction.Pause))
        {
            if (_isPaused)
            {
                _isPaused = false;
            }
            else
            {
                // For now, exit on pause. Later this will open pause menu.
                Exit();
            }
        }

        // Skip game logic updates when paused
        if (_isPaused)
        {
            base.Update(gameTime);
            return;
        }

        float deltaTime = (float)gameTime.ElapsedGameTime.TotalSeconds;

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

    private void OnGameActivated(object? sender, EventArgs e)
    {
        // Game gained focus
        SettingsManager.OnFocusChanged(hasFocus: true);

        // Resume if auto-paused
        if (_isPaused && SettingsManager.Gameplay.AutoPauseOnFocusLoss)
        {
            // Optional: auto-resume on focus gain
            // For now, keep paused until user unpauses
        }
    }

    private void OnGameDeactivated(object? sender, EventArgs e)
    {
        // Game lost focus
        SettingsManager.OnFocusChanged(hasFocus: false);

        // Auto-pause if enabled
        if (SettingsManager.Gameplay.AutoPauseOnFocusLoss)
        {
            _isPaused = true;
        }
    }

    protected override void OnExiting(object sender, ExitingEventArgs args)
    {
        // Save settings on exit
        SettingsManager.SaveSettings();
        base.OnExiting(sender, args);
    }
}
```

### Step 2: Verify Settings Are Applied

After implementation, verify:
1. Settings file is created on first exit
2. Settings load on subsequent launches
3. Window appears at configured resolution
4. Focus loss triggers auto-pause (if enabled)
5. Focus loss mutes audio (if enabled)

## Focus Event Flow

```
Game loses focus (user clicks away):
  1. Deactivated event fires
  2. OnFocusChanged(false) called
  3. If MuteWhenUnfocused: audio muted
  4. If AutoPauseOnFocusLoss: game paused

Game gains focus (user clicks back):
  1. Activated event fires
  2. OnFocusChanged(true) called
  3. Audio restored (if was muted)
  4. Game remains paused until user input
```

## Settings Save Strategy

Settings are saved:
- On game exit (`OnExiting`)
- Could also save immediately when settings change (in options menu)

The current implementation saves on exit only, which is sufficient for the base system.

## Acceptance Criteria

- [ ] Settings load from disk on game start
- [ ] Default settings used if file doesn't exist
- [ ] Video settings apply before window creation
- [ ] Audio settings apply after initialization
- [ ] Game pauses on focus loss (if AutoPauseOnFocusLoss enabled)
- [ ] Audio mutes on focus loss (if MuteWhenUnfocused enabled)
- [ ] Settings save on game exit
- [ ] Build succeeds: `dotnet build src/BeetWarriors`
- [ ] Game runs without errors: `dotnet run --project src/BeetWarriors`

## Testing Sequence

1. **First run test:**
   - Delete any existing settings file
   - Run game
   - Exit game
   - Verify settings.json was created

2. **Settings load test:**
   - Edit settings.json manually (e.g., change resolution to 1280x720)
   - Run game
   - Verify window is 1280x720

3. **Focus loss test:**
   - Run game
   - Click outside game window
   - Verify game pauses (if setting enabled)
   - Verify audio mutes (if setting enabled)

4. **Reset test:**
   - Delete settings.json
   - Run game (uses defaults)
   - Verify default behavior

## Notes

- The pause functionality is basic for now (exit on pause)
- Full pause menu will be implemented with ui-system
- Settings menu UI will be a separate feature
- Consider adding a "settings changed" event for UI updates
