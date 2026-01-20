# Playbook: Settings System - Video Settings Application

**Date:** 2026-01-18
**Phase:** 3 of 6
**Estimated Time:** 45 minutes
**Depends On:** Playbook 02 (Settings Manager)

## Objective

Add methods to apply video settings to the GraphicsDeviceManager and integrate with Game1 initialization. This enables resolution, display mode, VSync, and target FPS to take effect.

## Files to Modify

- `src/BeetWarriors/Settings/SettingsManager.cs` - Add ApplyVideoSettings method
- `src/BeetWarriors/Game1.cs` - Integrate settings application

## Implementation Steps

### Step 1: Add Video Settings Application to SettingsManager

Add these methods and fields to `SettingsManager.cs`:

```csharp
using System;
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

namespace BeetWarriors.Settings;

public static class SettingsManager
{
    // ... existing code ...

    private static GraphicsDeviceManager? _graphics;
    private static Game? _game;

    /// <summary>
    /// Register the graphics device manager for video settings application.
    /// Must be called during game initialization.
    /// </summary>
    /// <param name="game">The game instance.</param>
    /// <param name="graphics">The graphics device manager.</param>
    public static void RegisterGraphics(Game game, GraphicsDeviceManager graphics)
    {
        _game = game;
        _graphics = graphics;
    }

    /// <summary>
    /// Apply current video settings to the graphics device.
    /// </summary>
    public static void ApplyVideoSettings()
    {
        if (_graphics == null)
        {
            throw new InvalidOperationException(
                "Graphics not registered. Call RegisterGraphics() first.");
        }

        ApplyVideoSettings(_graphics);
    }

    /// <summary>
    /// Apply video settings to the specified graphics device manager.
    /// </summary>
    /// <param name="graphics">The graphics device manager to configure.</param>
    public static void ApplyVideoSettings(GraphicsDeviceManager graphics)
    {
        var video = Video;

        // Apply resolution
        graphics.PreferredBackBufferWidth = video.ResolutionWidth;
        graphics.PreferredBackBufferHeight = video.ResolutionHeight;

        // Apply VSync
        graphics.SynchronizeWithVerticalRetrace = video.VSync;

        // Apply display mode
        switch (video.DisplayMode)
        {
            case DisplayMode.Windowed:
                graphics.IsFullScreen = false;
                graphics.HardwareModeSwitch = true;
                break;

            case DisplayMode.BorderlessFullscreen:
                graphics.IsFullScreen = true;
                graphics.HardwareModeSwitch = false;
                break;

            case DisplayMode.ExclusiveFullscreen:
                graphics.IsFullScreen = true;
                graphics.HardwareModeSwitch = true;
                break;
        }

        // Apply changes
        graphics.ApplyChanges();

        // Apply target FPS
        ApplyTargetFPS();
    }

    /// <summary>
    /// Apply target FPS setting.
    /// </summary>
    private static void ApplyTargetFPS()
    {
        if (_game == null) return;

        var targetFPS = Video.TargetFPS;

        if (targetFPS <= 0)
        {
            // Unlimited FPS
            _game.IsFixedTimeStep = false;
        }
        else
        {
            _game.IsFixedTimeStep = true;
            _game.TargetElapsedTime = TimeSpan.FromSeconds(1.0 / targetFPS);
        }
    }

    /// <summary>
    /// Get the current screen shake intensity multiplier.
    /// Used by camera system for shake effects.
    /// </summary>
    /// <returns>Shake intensity from 0.0 (disabled) to 1.0 (full).</returns>
    public static float GetScreenShakeIntensity()
    {
        return Video.ScreenShakeIntensity;
    }
}
```

### Step 2: Update Game1 to Use Settings

Modify `src/BeetWarriors/Game1.cs`:

```csharp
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

    public Game1()
    {
        _graphics = new GraphicsDeviceManager(this);
        Content.RootDirectory = "Content";
        IsMouseVisible = true;

        // Register graphics for settings system
        SettingsManager.RegisterGraphics(this, _graphics);

        // Apply initial video settings (uses defaults on first run)
        // Note: Settings file loading happens in Initialize() in Phase 6
        ApplyInitialVideoSettings();
    }

    private void ApplyInitialVideoSettings()
    {
        // For now, apply defaults which will be overridden when
        // settings loading is implemented in Phase 5/6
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

        base.Initialize();
    }

    // ... rest of Game1 unchanged ...
}
```

### Step 3: Add System using directive

Ensure Game1.cs has the System namespace for TimeSpan:

```csharp
using System;
using Microsoft.Xna.Framework;
// ... etc
```

## Display Mode Notes

MonoGame uses two properties for display modes:
- `IsFullScreen`: true for any fullscreen mode
- `HardwareModeSwitch`: true for exclusive fullscreen, false for borderless

| DisplayMode | IsFullScreen | HardwareModeSwitch |
|-------------|--------------|-------------------|
| Windowed | false | true (ignored) |
| BorderlessFullscreen | true | false |
| ExclusiveFullscreen | true | true |

## Acceptance Criteria

- [ ] `SettingsManager.ApplyVideoSettings()` compiles and runs
- [ ] Resolution changes apply correctly
- [ ] VSync setting applies
- [ ] Display mode switches work (windowed/borderless/exclusive)
- [ ] Target FPS affects game timing
- [ ] `GetScreenShakeIntensity()` returns correct value
- [ ] Game starts with default settings (1920x1080 borderless)
- [ ] Build succeeds: `dotnet build src/BeetWarriors`
- [ ] Game runs without errors: `dotnet run --project src/BeetWarriors`

## Testing Notes

To test video settings, temporarily modify defaults:

```csharp
// In SettingsManager or VideoSettings, change defaults temporarily:
public int ResolutionWidth { get; set; } = 1280;  // Instead of 1920
public int ResolutionHeight { get; set; } = 720;  // Instead of 1080
public DisplayMode DisplayMode { get; set; } = DisplayMode.Windowed;
```

Then run the game and verify the window size matches.

## Notes

- Full settings persistence (loading from file) is Phase 5
- The camera system will query `GetScreenShakeIntensity()` when implemented
- Audio settings are separate (Phase 4)
