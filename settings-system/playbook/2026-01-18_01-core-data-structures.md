# Playbook: Settings System - Core Data Structures

**Date:** 2026-01-18
**Phase:** 1 of 6
**Estimated Time:** 30 minutes

## Objective

Create all data classes and enums that define the settings structure. These are serializable POCOs (Plain Old C# Objects) with sensible default values.

## Files to Create

All files go in `src/BeetWarriors/Settings/`:

1. `DisplayMode.cs` - Enum for display modes
2. `VideoSettings.cs` - Video configuration data class
3. `AudioSettings.cs` - Audio configuration data class
4. `GameplaySettings.cs` - Gameplay toggles data class
5. `ControlSettings.cs` - Control scheme data class
6. `SettingsData.cs` - Container holding all settings groups

## Implementation Steps

### Step 1: Create DisplayMode.cs

```csharp
namespace BeetWarriors.Settings;

/// <summary>
/// Window display modes for video settings.
/// </summary>
public enum DisplayMode
{
    /// <summary>Standard windowed mode with title bar.</summary>
    Windowed,
    /// <summary>Borderless window covering the screen.</summary>
    BorderlessFullscreen,
    /// <summary>Exclusive fullscreen mode.</summary>
    ExclusiveFullscreen
}
```

### Step 2: Create VideoSettings.cs

```csharp
using System.Text.Json.Serialization;

namespace BeetWarriors.Settings;

/// <summary>
/// Video/display settings configuration.
/// </summary>
public class VideoSettings
{
    /// <summary>Horizontal resolution in pixels.</summary>
    public int ResolutionWidth { get; set; } = 1920;

    /// <summary>Vertical resolution in pixels.</summary>
    public int ResolutionHeight { get; set; } = 1080;

    /// <summary>Window display mode.</summary>
    public DisplayMode DisplayMode { get; set; } = DisplayMode.BorderlessFullscreen;

    /// <summary>Enable vertical sync to prevent screen tearing.</summary>
    public bool VSync { get; set; } = true;

    /// <summary>Target frames per second (30, 60, 120, or 0 for unlimited).</summary>
    public int TargetFPS { get; set; } = 60;

    /// <summary>Screen shake intensity multiplier (0.0 to 1.0).</summary>
    public float ScreenShakeIntensity { get; set; } = 1.0f;
}
```

### Step 3: Create AudioSettings.cs

```csharp
namespace BeetWarriors.Settings;

/// <summary>
/// Audio/sound settings configuration.
/// </summary>
public class AudioSettings
{
    /// <summary>Master volume multiplier (0.0 to 1.0).</summary>
    public float MasterVolume { get; set; } = 1.0f;

    /// <summary>Music volume multiplier (0.0 to 1.0).</summary>
    public float MusicVolume { get; set; } = 0.8f;

    /// <summary>Sound effects volume multiplier (0.0 to 1.0).</summary>
    public float SFXVolume { get; set; } = 1.0f;

    /// <summary>Mute all audio when game window loses focus.</summary>
    public bool MuteWhenUnfocused { get; set; } = false;
}
```

### Step 4: Create GameplaySettings.cs

```csharp
namespace BeetWarriors.Settings;

/// <summary>
/// Gameplay preferences and toggles.
/// </summary>
public class GameplaySettings
{
    /// <summary>Show floating damage numbers on hit.</summary>
    public bool DamageNumbers { get; set; } = true;

    /// <summary>Automatically pause when game window loses focus.</summary>
    public bool AutoPauseOnFocusLoss { get; set; } = true;

    /// <summary>Display the run timer during gameplay.</summary>
    public bool ShowTimer { get; set; } = true;
}
```

### Step 5: Create ControlSettings.cs

```csharp
namespace BeetWarriors.Settings;

/// <summary>
/// Movement scheme options.
/// </summary>
public enum MovementScheme
{
    /// <summary>WASD keys for movement.</summary>
    WASD,
    /// <summary>Arrow keys for movement.</summary>
    ArrowKeys
}

/// <summary>
/// Control/input settings configuration.
/// </summary>
public class ControlSettings
{
    /// <summary>Primary movement key scheme.</summary>
    public MovementScheme MovementScheme { get; set; } = MovementScheme.WASD;

    // Note: Full key rebinding can be added in a future iteration.
    // For now, InputBindings.cs supports both WASD and Arrow keys simultaneously.
}
```

### Step 6: Create SettingsData.cs

```csharp
namespace BeetWarriors.Settings;

/// <summary>
/// Container for all settings categories.
/// This is the root object for serialization.
/// </summary>
public class SettingsData
{
    /// <summary>Video/display settings.</summary>
    public VideoSettings Video { get; set; } = new();

    /// <summary>Audio/sound settings.</summary>
    public AudioSettings Audio { get; set; } = new();

    /// <summary>Gameplay preferences.</summary>
    public GameplaySettings Gameplay { get; set; } = new();

    /// <summary>Control/input settings.</summary>
    public ControlSettings Controls { get; set; } = new();
}
```

## Acceptance Criteria

- [ ] All 6 files compile without errors
- [ ] All classes use proper C# naming conventions (PascalCase properties)
- [ ] All properties have XML documentation comments
- [ ] Default values match design.md specification:
  - Resolution: 1920x1080
  - Display Mode: BorderlessFullscreen
  - VSync: true
  - Target FPS: 60
  - Screen Shake: 1.0
  - Master Volume: 1.0
  - Music Volume: 0.8
  - SFX Volume: 1.0
  - Damage Numbers: true
  - Auto-Pause: true
- [ ] Build succeeds: `dotnet build src/BeetWarriors`

## Notes

- Classes are designed to be JSON-serializable with System.Text.Json (default serializer in .NET)
- No `[Serializable]` attribute needed for System.Text.Json
- Properties use `{ get; set; }` for serialization compatibility
- Default values are set via property initializers for clean object construction
