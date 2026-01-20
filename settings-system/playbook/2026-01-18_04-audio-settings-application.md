# Playbook: Settings System - Audio Settings Application

**Date:** 2026-01-18
**Phase:** 4 of 6
**Estimated Time:** 30 minutes
**Depends On:** Playbook 02 (Settings Manager)

## Objective

Add methods to apply audio settings including volume controls and mute-when-unfocused behavior. Create volume calculation helpers.

## Files to Modify

- `src/BeetWarriors/Settings/SettingsManager.cs` - Add audio application methods

## Implementation Steps

### Step 1: Add Audio Settings Application to SettingsManager

Add these methods to `SettingsManager.cs`:

```csharp
using Microsoft.Xna.Framework.Audio;
using Microsoft.Xna.Framework.Media;

// Add to SettingsManager class:

private static bool _isMutedFromFocus = false;

/// <summary>
/// Apply current audio settings to the audio systems.
/// </summary>
public static void ApplyAudioSettings()
{
    var audio = Audio;

    // Calculate effective volumes (master * category)
    float effectiveSFX = audio.MasterVolume * audio.SFXVolume;
    float effectiveMusic = audio.MasterVolume * audio.MusicVolume;

    // Apply mute if game is unfocused and setting is enabled
    if (_isMutedFromFocus)
    {
        effectiveSFX = 0f;
        effectiveMusic = 0f;
    }

    // Apply to MonoGame audio systems
    SoundEffect.MasterVolume = effectiveSFX;
    MediaPlayer.Volume = effectiveMusic;
}

/// <summary>
/// Calculate effective SFX volume (master * SFX).
/// </summary>
/// <returns>Volume from 0.0 to 1.0.</returns>
public static float GetEffectiveSFXVolume()
{
    if (_isMutedFromFocus && Audio.MuteWhenUnfocused)
        return 0f;

    return Audio.MasterVolume * Audio.SFXVolume;
}

/// <summary>
/// Calculate effective music volume (master * music).
/// </summary>
/// <returns>Volume from 0.0 to 1.0.</returns>
public static float GetEffectiveMusicVolume()
{
    if (_isMutedFromFocus && Audio.MuteWhenUnfocused)
        return 0f;

    return Audio.MasterVolume * Audio.MusicVolume;
}

/// <summary>
/// Handle game focus change for mute-when-unfocused.
/// Call from Game.Activated and Game.Deactivated events.
/// </summary>
/// <param name="hasFocus">True if game has focus, false otherwise.</param>
public static void OnFocusChanged(bool hasFocus)
{
    if (Audio.MuteWhenUnfocused)
    {
        _isMutedFromFocus = !hasFocus;
        ApplyAudioSettings();
    }
}

/// <summary>
/// Check if audio is currently muted due to focus loss.
/// </summary>
public static bool IsMutedFromFocus => _isMutedFromFocus && Audio.MuteWhenUnfocused;
```

### Step 2: Volume Calculation Helper Class (Optional)

For cleaner organization, you may create a separate helper class. However, for simplicity, the methods above integrate directly into SettingsManager.

If a separate class is preferred:

```csharp
// src/BeetWarriors/Settings/VolumeHelper.cs
namespace BeetWarriors.Settings;

/// <summary>
/// Helper methods for volume calculations.
/// </summary>
public static class VolumeHelper
{
    /// <summary>
    /// Calculate effective volume from master and category.
    /// </summary>
    /// <param name="master">Master volume (0-1).</param>
    /// <param name="category">Category volume (0-1).</param>
    /// <returns>Effective volume (0-1).</returns>
    public static float CalculateEffectiveVolume(float master, float category)
    {
        return Math.Clamp(master * category, 0f, 1f);
    }

    /// <summary>
    /// Convert a linear volume (0-100) to normalized (0-1).
    /// </summary>
    public static float NormalizeVolume(int percent)
    {
        return Math.Clamp(percent / 100f, 0f, 1f);
    }

    /// <summary>
    /// Convert a normalized volume (0-1) to linear (0-100).
    /// </summary>
    public static int DenormalizeVolume(float normalized)
    {
        return (int)Math.Clamp(normalized * 100f, 0f, 100f);
    }
}
```

## Required Using Directives

Add these to the top of `SettingsManager.cs`:

```csharp
using Microsoft.Xna.Framework.Audio;
using Microsoft.Xna.Framework.Media;
```

## API Usage

The audio API will be used like this:

```csharp
// Set volumes
SettingsManager.Audio.MasterVolume = 0.8f;
SettingsManager.Audio.MusicVolume = 0.5f;
SettingsManager.ApplyAudioSettings();

// Get effective volumes for custom audio
float sfxVol = SettingsManager.GetEffectiveSFXVolume();
float musicVol = SettingsManager.GetEffectiveMusicVolume();

// Handle focus changes (integrated in Phase 6)
game.Activated += (s, e) => SettingsManager.OnFocusChanged(true);
game.Deactivated += (s, e) => SettingsManager.OnFocusChanged(false);
```

## Acceptance Criteria

- [ ] `ApplyAudioSettings()` compiles and runs
- [ ] `SoundEffect.MasterVolume` is set correctly
- [ ] `MediaPlayer.Volume` is set correctly
- [ ] Volume calculations use master * category formula
- [ ] `GetEffectiveSFXVolume()` and `GetEffectiveMusicVolume()` work
- [ ] `OnFocusChanged()` mutes when unfocused (if setting enabled)
- [ ] Build succeeds: `dotnet build src/BeetWarriors`

## Testing Notes

To test audio settings without actual audio files:

```csharp
// Temporarily in Game1.Initialize():
SettingsManager.Audio.MasterVolume = 0.5f;
SettingsManager.Audio.SFXVolume = 0.8f;
SettingsManager.ApplyAudioSettings();

// Check values (use debugger or Console.WriteLine):
// SoundEffect.MasterVolume should be 0.4 (0.5 * 0.8)
```

## Notes

- Actual game focus integration is in Phase 6
- No audio files are needed for this implementation
- MediaPlayer and SoundEffect are MonoGame built-in audio systems
- If the game doesn't use MediaPlayer for music, the music volume line can be conditional
