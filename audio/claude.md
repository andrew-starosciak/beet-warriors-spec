# Audio System - Claude Context

## Purpose

This spec defines the audio system for Beet Warriors, handling music playback, sound effects, and beat synchronization for rhythm-based bullet patterns.

## Key Files

- `engine/src/BeetWarriors/Audio/` - Audio system implementation (to be created)
- `engine/src/BeetWarriors/Content/` - Audio assets via MGCB pipeline

## Dependencies

- MonoGame audio APIs (Song, SoundEffect, SoundEffectInstance)
- NVorbis for OGG decoding (already included)

## Implementation Notes

- Use MonoGame's MediaPlayer for music streaming
- Use SoundEffect/SoundEffectInstance for low-latency SFX
- Consider OpenAL directly if MediaPlayer latency is too high
- Beat tracking requires accurate position reporting from audio backend

## Related Specs

- `bullet-system/` - Consumes beat events for pattern timing
- `rendering/` - May need visual beat indicators

## Data-Driven Configuration (B.16)

The audio system should use `game_config.json` for volume and timing parameters with hot-reload support.

### Config Location
- **JSON**: `src/BeetWarriors/Content/Data/game_config.json`
- **Model**: `src/BeetWarriors/Data/Models/GameConfigData.cs`
- **Manager**: `src/BeetWarriors/Data/ContentDataManager.cs`

### Recommended Audio Config Section
Add to `GameConfigData.cs`:
```csharp
public class AudioConfigData
{
    [JsonPropertyName("masterVolume")]
    public float MasterVolume { get; set; } = 1.0f;

    [JsonPropertyName("musicVolume")]
    public float MusicVolume { get; set; } = 0.8f;

    [JsonPropertyName("sfxVolume")]
    public float SfxVolume { get; set; } = 1.0f;

    [JsonPropertyName("musicFadeDuration")]
    public float MusicFadeDuration { get; set; } = 2.0f;

    [JsonPropertyName("intensityTransitionSpeed")]
    public float IntensityTransitionSpeed { get; set; } = 0.5f;
}
```

Add property to `GameConfigData`:
```csharp
[JsonPropertyName("audio")]
public AudioConfigData Audio { get; set; } = new();
```

Add to `game_config.json`:
```json
"audio": {
  "masterVolume": 1.0,
  "musicVolume": 0.8,
  "sfxVolume": 1.0,
  "musicFadeDuration": 2.0,
  "intensityTransitionSpeed": 0.5
}
```

### Accessing Config in AudioManager
```csharp
using BeetWarriors.Data;

private void LoadConfig()
{
    var config = ContentDataManager.GameConfig.Audio;
    _masterVolume = config.MasterVolume;
    _musicVolume = config.MusicVolume;
    _sfxVolume = config.SfxVolume;
    _musicFadeDuration = config.MusicFadeDuration;
}
```

### Hot-Reload Support (DEBUG only)
Volume changes can be applied immediately without restart:
```csharp
#if DEBUG
ContentDataManager.OnDataReloaded += (dataType) =>
{
    if (dataType == "game_config" || dataType == "all")
    {
        LoadConfig();
        ApplyVolumeSettings(); // Update MediaPlayer/SoundEffect volumes
    }
};
#endif
```

### Debug Commands
- `reload_config` - Reload game_config.json from disk
- `config_status` - Display current config values
