# Settings System - Prompts

### Data Structures
```
Create VideoSettings class with resolution, display mode, VSync.
Create AudioSettings class with volume levels.
Create GameplaySettings class with toggles.
Create ControlSettings class with key bindings.
```

### Settings Manager
```
Create SettingsManager static class.
Reference settings from SaveManager.Data.Settings.
Implement ApplyVideoSettings(graphics).
Implement ApplyAudioSettings().
Implement ResetToDefaults().
```

### Apply Functions
```
Set graphics.PreferredBackBufferWidth/Height.
Set graphics.IsFullScreen for display mode.
Set SoundEffect.MasterVolume for SFX.
Set MediaPlayer.Volume for music.
Call graphics.ApplyChanges() after video changes.
```
