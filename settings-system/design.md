# Settings System - Design Specification

## Overview

The settings system manages video, audio, and gameplay options with runtime application and persistence via the save system.

## Requirements

### Functional Requirements

1. **Video Settings**
   - Resolution (dropdown of common resolutions)
   - Display Mode (Windowed, Borderless, Fullscreen)
   - VSync (on/off)
   - Target FPS (30, 60, 120, Unlimited)
   - Screen Shake Intensity (0-100%)

2. **Audio Settings**
   - Master Volume (0-100%)
   - Music Volume (0-100%)
   - SFX Volume (0-100%)
   - Mute When Unfocused (on/off)

3. **Gameplay Settings**
   - Damage Numbers (on/off)
   - Auto-Pause on Focus Loss (on/off)
   - Timer Display (on/off)

4. **Controls**
   - Movement (WASD or Arrow keys)
   - Pause (Escape)
   - Confirm/Cancel bindings

### Non-Functional Requirements

- Settings apply immediately
- Persist via save system
- Reset to defaults option

## Technical Design

```csharp
[Serializable]
class SettingsData
{
    public VideoSettings Video = new();
    public AudioSettings Audio = new();
    public GameplaySettings Gameplay = new();
    public ControlSettings Controls = new();
}

[Serializable]
class VideoSettings
{
    public int ResolutionWidth = 1920;
    public int ResolutionHeight = 1080;
    public DisplayMode DisplayMode = DisplayMode.BorderlessFullscreen;
    public bool VSync = true;
    public int TargetFPS = 60;
    public float ScreenShakeIntensity = 1.0f;
}

[Serializable]
class AudioSettings
{
    public float MasterVolume = 1.0f;
    public float MusicVolume = 0.8f;
    public float SFXVolume = 1.0f;
    public bool MuteWhenUnfocused = false;
}

static class SettingsManager
{
    public static SettingsData Settings => SaveManager.Data.Settings;

    public static void ApplyVideoSettings(GraphicsDeviceManager graphics)
    {
        var video = Settings.Video;
        graphics.PreferredBackBufferWidth = video.ResolutionWidth;
        graphics.PreferredBackBufferHeight = video.ResolutionHeight;
        graphics.SynchronizeWithVerticalRetrace = video.VSync;
        graphics.IsFullScreen = video.DisplayMode == DisplayMode.ExclusiveFullscreen;
        graphics.ApplyChanges();
    }

    public static void ApplyAudioSettings()
    {
        var audio = Settings.Audio;
        SoundEffect.MasterVolume = audio.MasterVolume * audio.SFXVolume;
        MediaPlayer.Volume = audio.MasterVolume * audio.MusicVolume;
    }

    public static void ResetToDefaults()
    {
        SaveManager.Data.Settings = new SettingsData();
        ApplyVideoSettings(graphicsManager);
        ApplyAudioSettings();
    }
}
```

## Integration Points

- **Save System**: Persists settings
- **Viewport System**: Resolution changes
- **Audio System**: Volume levels
- **Scene System**: Options scene UI

## Acceptance Criteria

- [ ] Video settings with resolution, display mode
- [ ] Audio settings with volume controls
- [ ] Gameplay settings toggles
- [ ] Settings apply immediately
- [ ] Settings persist via save
- [ ] Reset to defaults works
