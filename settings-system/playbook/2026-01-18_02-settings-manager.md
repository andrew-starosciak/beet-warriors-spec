# Playbook: Settings System - Settings Manager

**Date:** 2026-01-18
**Phase:** 2 of 6
**Estimated Time:** 30 minutes
**Depends On:** Playbook 01 (Core Data Structures)

## Objective

Create the SettingsManager static class that provides global access to settings, initialization, and reset functionality.

## Files to Create

- `src/BeetWarriors/Settings/SettingsManager.cs`

## Implementation Steps

### Step 1: Create SettingsManager.cs

```csharp
using System;

namespace BeetWarriors.Settings;

/// <summary>
/// Static manager providing global access to game settings.
/// Handles loading, saving, and applying settings.
/// </summary>
public static class SettingsManager
{
    private static SettingsData _settings = new();
    private static bool _initialized = false;

    /// <summary>
    /// Current settings data. Creates defaults if not initialized.
    /// </summary>
    public static SettingsData Settings
    {
        get
        {
            if (!_initialized)
            {
                Initialize();
            }
            return _settings;
        }
    }

    /// <summary>
    /// Quick access to video settings.
    /// </summary>
    public static VideoSettings Video => Settings.Video;

    /// <summary>
    /// Quick access to audio settings.
    /// </summary>
    public static AudioSettings Audio => Settings.Audio;

    /// <summary>
    /// Quick access to gameplay settings.
    /// </summary>
    public static GameplaySettings Gameplay => Settings.Gameplay;

    /// <summary>
    /// Quick access to control settings.
    /// </summary>
    public static ControlSettings Controls => Settings.Controls;

    /// <summary>
    /// Initialize settings with defaults.
    /// Called automatically on first access.
    /// </summary>
    public static void Initialize()
    {
        if (_initialized) return;

        _settings = new SettingsData();
        _initialized = true;
    }

    /// <summary>
    /// Reset all settings to their default values.
    /// </summary>
    public static void ResetToDefaults()
    {
        _settings = new SettingsData();
    }

    /// <summary>
    /// Check if settings have been initialized.
    /// </summary>
    public static bool IsInitialized => _initialized;

    /// <summary>
    /// Replace current settings with loaded data.
    /// Used by persistence layer.
    /// </summary>
    /// <param name="data">Settings data to use.</param>
    internal static void SetSettings(SettingsData data)
    {
        _settings = data ?? new SettingsData();
        _initialized = true;
    }
}
```

## Design Decisions

### Static Manager Pattern

The settings system uses a static manager pattern because:
- Settings are truly global (one instance for the entire game)
- Provides simple access from anywhere: `SettingsManager.Video.VSync`
- Avoids dependency injection complexity for a simple data container

### Lazy Initialization

Settings are initialized on first access via the `Settings` property getter. This ensures:
- Safe access even if `Initialize()` wasn't explicitly called
- Default values are always available

### Internal SetSettings Method

The `SetSettings` method is marked `internal` because:
- It's used by the persistence layer (LoadSettings in Phase 5)
- External code should not replace the entire settings object
- Regular usage should modify individual properties

## Acceptance Criteria

- [ ] File compiles without errors
- [ ] `SettingsManager.Settings` returns valid SettingsData
- [ ] `SettingsManager.Video`, `.Audio`, `.Gameplay`, `.Controls` provide direct access
- [ ] `SettingsManager.ResetToDefaults()` creates fresh settings
- [ ] `SettingsManager.IsInitialized` returns correct state
- [ ] Build succeeds: `dotnet build src/BeetWarriors`

## Test Usage (Manual)

After implementation, verify with quick test in Game1:

```csharp
// In Initialize() temporarily:
var vsync = SettingsManager.Video.VSync; // Should be true
SettingsManager.Video.VSync = false;
SettingsManager.ResetToDefaults();
var vsyncAfterReset = SettingsManager.Video.VSync; // Should be true again
```

## Notes

- No JSON serialization in this playbook - that's handled in Phase 5
- GraphicsDeviceManager integration is Phase 3
- Audio integration is Phase 4
