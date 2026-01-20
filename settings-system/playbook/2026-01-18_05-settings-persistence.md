# Playbook: Settings System - Settings Persistence

**Date:** 2026-01-18
**Phase:** 5 of 6
**Estimated Time:** 45 minutes
**Depends On:** Playbook 02 (Settings Manager)

## Objective

Add JSON serialization/deserialization for settings persistence. Settings are saved to a user data directory and loaded on game startup. Handle missing or corrupt settings files gracefully.

## Files to Modify

- `src/BeetWarriors/Settings/SettingsManager.cs` - Add Load/Save methods

## Implementation Steps

### Step 1: Add Persistence Methods to SettingsManager

Add these methods and fields to `SettingsManager.cs`:

```csharp
using System;
using System.IO;
using System.Text.Json;
using System.Text.Json.Serialization;

// Add to SettingsManager class:

private static readonly string SettingsDirectory = Path.Combine(
    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
    "BeetWarriors"
);

private static readonly string SettingsFilePath = Path.Combine(
    SettingsDirectory,
    "settings.json"
);

private static readonly JsonSerializerOptions JsonOptions = new()
{
    WriteIndented = true,
    PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
    Converters = { new JsonStringEnumConverter(JsonNamingPolicy.CamelCase) }
};

/// <summary>
/// Get the path where settings are stored.
/// </summary>
public static string GetSettingsPath() => SettingsFilePath;

/// <summary>
/// Load settings from disk. Falls back to defaults if file doesn't exist or is corrupt.
/// </summary>
/// <returns>True if settings were loaded from file, false if defaults were used.</returns>
public static bool LoadSettings()
{
    try
    {
        if (!File.Exists(SettingsFilePath))
        {
            // No settings file - use defaults
            Initialize();
            return false;
        }

        string json = File.ReadAllText(SettingsFilePath);
        var loaded = JsonSerializer.Deserialize<SettingsData>(json, JsonOptions);

        if (loaded != null)
        {
            SetSettings(loaded);
            return true;
        }
        else
        {
            // Deserialization returned null - use defaults
            Initialize();
            return false;
        }
    }
    catch (Exception ex)
    {
        // Log error and fall back to defaults
        System.Diagnostics.Debug.WriteLine($"Failed to load settings: {ex.Message}");
        Initialize();
        return false;
    }
}

/// <summary>
/// Save current settings to disk.
/// </summary>
/// <returns>True if save succeeded, false otherwise.</returns>
public static bool SaveSettings()
{
    try
    {
        // Ensure directory exists
        if (!Directory.Exists(SettingsDirectory))
        {
            Directory.CreateDirectory(SettingsDirectory);
        }

        string json = JsonSerializer.Serialize(Settings, JsonOptions);
        File.WriteAllText(SettingsFilePath, json);
        return true;
    }
    catch (Exception ex)
    {
        // Log error
        System.Diagnostics.Debug.WriteLine($"Failed to save settings: {ex.Message}");
        return false;
    }
}

/// <summary>
/// Reset settings to defaults and save.
/// </summary>
public static void ResetAndSave()
{
    ResetToDefaults();
    SaveSettings();
}

/// <summary>
/// Check if a settings file exists on disk.
/// </summary>
public static bool SettingsFileExists() => File.Exists(SettingsFilePath);
```

### Step 2: Verify SettingsData is JSON-Compatible

Ensure all settings classes use properties (not fields) with `{ get; set; }`:

```csharp
// All settings classes should look like this (already done in Phase 1):
public class VideoSettings
{
    public int ResolutionWidth { get; set; } = 1920;
    public int ResolutionHeight { get; set; } = 1080;
    // ... etc
}
```

### Step 3: Add DisplayMode JSON Converter

The `JsonStringEnumConverter` in `JsonOptions` handles enum serialization as strings (e.g., `"borderlessFullscreen"` instead of `1`).

## Settings File Format

The saved `settings.json` will look like:

```json
{
  "video": {
    "resolutionWidth": 1920,
    "resolutionHeight": 1080,
    "displayMode": "borderlessFullscreen",
    "vSync": true,
    "targetFPS": 60,
    "screenShakeIntensity": 1
  },
  "audio": {
    "masterVolume": 1,
    "musicVolume": 0.8,
    "sFXVolume": 1,
    "muteWhenUnfocused": false
  },
  "gameplay": {
    "damageNumbers": true,
    "autoPauseOnFocusLoss": true,
    "showTimer": true
  },
  "controls": {
    "movementScheme": "wasd"
  }
}
```

## File Location

Settings are stored at:
- **Windows:** `%LOCALAPPDATA%\BeetWarriors\settings.json`
- **Linux:** `~/.local/share/BeetWarriors/settings.json`
- **macOS:** `~/Library/Application Support/BeetWarriors/settings.json`

Note: `Environment.SpecialFolder.LocalApplicationData` resolves to the appropriate platform-specific location.

## Error Handling

The implementation handles these error cases:
1. **File doesn't exist:** Uses defaults, returns `false`
2. **File is empty:** Uses defaults, returns `false`
3. **File is corrupt JSON:** Uses defaults, returns `false`
4. **Disk write error:** Returns `false`, settings remain in memory
5. **Directory doesn't exist:** Creates it automatically on save

## Acceptance Criteria

- [ ] `LoadSettings()` loads from correct path
- [ ] `LoadSettings()` returns `true` when file exists and is valid
- [ ] `LoadSettings()` returns `false` and uses defaults when file missing
- [ ] `LoadSettings()` handles corrupt JSON gracefully
- [ ] `SaveSettings()` creates directory if needed
- [ ] `SaveSettings()` writes valid JSON
- [ ] `SaveSettings()` returns `true` on success
- [ ] Settings file is human-readable (indented JSON)
- [ ] Enums serialize as strings (not integers)
- [ ] Build succeeds: `dotnet build src/BeetWarriors`

## Testing

Manual test sequence:

```csharp
// In Game1.Initialize() temporarily:

// 1. First run - no file exists
bool loaded = SettingsManager.LoadSettings();
// loaded should be false

// 2. Modify and save
SettingsManager.Video.ResolutionWidth = 1280;
SettingsManager.SaveSettings();

// 3. Verify file exists at expected path
string path = SettingsManager.GetSettingsPath();
// Check the file manually

// 4. Reset and reload
SettingsManager.ResetToDefaults();
SettingsManager.LoadSettings();
// ResolutionWidth should be 1280 (loaded from file)
```

## Notes

- System.Text.Json is built into .NET 9 - no NuGet packages needed
- JSON is preferred over binary for user-editable settings
- camelCase property names in JSON are conventional
- Settings are not auto-saved - explicit `SaveSettings()` calls required
