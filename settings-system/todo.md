# Settings System - Current Work Items

## Status: Complete

## Completed Work Items

### Phase 1: Core Data Structures
- [x] Create `Settings/DisplayMode.cs` enum (Windowed, Borderless, Fullscreen)
- [x] Create `Settings/VideoSettings.cs` data class with resolution, display mode, VSync, target FPS, screen shake intensity
- [x] Create `Settings/AudioSettings.cs` data class with master/music/SFX volumes and mute-when-unfocused
- [x] Create `Settings/GameplaySettings.cs` data class with damage numbers, auto-pause, timer display toggles
- [x] Create `Settings/ControlSettings.cs` data class with movement scheme and key bindings
- [x] Create `Settings/SettingsData.cs` container class holding all settings groups

### Phase 2: Settings Manager
- [x] Create `Settings/SettingsManager.cs` static class for settings access
- [x] Add default settings initialization in SettingsManager
- [x] Add `ResetToDefaults()` method in SettingsManager
- [x] Add JSON serialization support for settings persistence

### Phase 3: Video Settings Application
- [x] Add `ApplyVideoSettings(GraphicsDeviceManager)` method to apply resolution and display mode
- [x] Add VSync and target FPS application logic
- [x] Integrate video settings with Game1 initialization
- [x] Add screen shake intensity getter for camera system integration

### Phase 4: Audio Settings Application
- [x] Add `ApplyAudioSettings()` method for volume control
- [x] Add mute-when-unfocused handling (integration with Game.Activated/Deactivated events)
- [x] Create volume calculation helpers (effective volume = master * category)

### Phase 5: Settings Persistence
- [x] Add `LoadSettings()` method with JSON deserialization
- [x] Add `SaveSettings()` method with JSON serialization
- [x] Define settings file path (user data directory)
- [x] Handle missing/corrupt settings file gracefully (fallback to defaults)

### Phase 6: Integration
- [x] Update Game1 to load settings on startup
- [x] Update Game1 to apply video settings after load
- [x] Add settings save on change (or explicit save call)
- [x] Add focus change event handling for auto-pause and mute-when-unfocused
