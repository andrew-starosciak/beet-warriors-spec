# Playbook: Create LightingManager Class

## Metadata
- **Date**: 2026-01-21
- **Status**: Complete
- **Priority**: HIGH (Core Feature)
- **Task ID**: Phase1-Task4

## Objective

Create a `LightingManager` class that handles lighting profile application and smooth transitions between profiles. This enables seamless visual changes when moving between areas/biomes.

## Prerequisites

- Task 2 (LightingProfile class) must be complete
- Task 3 (Biome Presets) should be complete for testing

## Files to Create

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/LightingManager.cs`

## Implementation Steps

### Step 1: Create LightingManager.cs

Create a new file at `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/Lighting/LightingManager.cs`:

```csharp
using System;
using Microsoft.Xna.Framework;

namespace BeetWarriors.Rendering.Lighting;

/// <summary>
/// Manages lighting profile application and transitions.
/// Handles smooth interpolation between profiles when changing areas/biomes.
/// </summary>
public class LightingManager
{
    #region Fields

    private LightingProfile _currentProfile;
    private LightingProfile? _targetProfile;
    private float _transitionProgress;
    private float _transitionDuration;
    private bool _isTransitioning;

    // Reference to GISystem for applying profile settings
    private readonly GISystem? _giSystem;

    // Current quality level (used when profile doesn't override)
    private GIQuality _currentQuality = GIQuality.Medium;

    #endregion

    #region Properties

    /// <summary>
    /// The currently active lighting profile.
    /// During transitions, returns the interpolated profile.
    /// </summary>
    public LightingProfile CurrentProfile => _currentProfile;

    /// <summary>
    /// The target profile during a transition, or null if not transitioning.
    /// </summary>
    public LightingProfile? TargetProfile => _targetProfile;

    /// <summary>
    /// Whether a transition is currently in progress.
    /// </summary>
    public bool IsTransitioning => _isTransitioning;

    /// <summary>
    /// Current transition progress (0.0 - 1.0).
    /// </summary>
    public float TransitionProgress => _transitionProgress;

    /// <summary>
    /// Remaining transition time in seconds.
    /// </summary>
    public float TransitionTimeRemaining => _isTransitioning
        ? _transitionDuration * (1f - _transitionProgress)
        : 0f;

    /// <summary>
    /// Current GI quality level.
    /// </summary>
    public GIQuality CurrentQuality
    {
        get => _currentQuality;
        set
        {
            _currentQuality = value;
            // Re-apply current profile with new quality
            if (_currentProfile != null)
            {
                ApplyProfileToGI(_currentProfile);
            }
        }
    }

    #endregion

    #region Events

    /// <summary>
    /// Fired when a profile change completes (including transitions).
    /// </summary>
    public event Action<LightingProfile>? OnProfileChanged;

    /// <summary>
    /// Fired when a transition starts.
    /// </summary>
    public event Action<LightingProfile, LightingProfile, float>? OnTransitionStarted;

    /// <summary>
    /// Fired each frame during a transition with the interpolated profile.
    /// </summary>
    public event Action<LightingProfile, float>? OnTransitionProgress;

    /// <summary>
    /// Fired when a transition completes.
    /// </summary>
    public event Action<LightingProfile>? OnTransitionCompleted;

    #endregion

    #region Constructor

    /// <summary>
    /// Creates a new LightingManager.
    /// </summary>
    /// <param name="giSystem">The GI system to apply profiles to (can be null for standalone use)</param>
    public LightingManager(GISystem? giSystem = null)
    {
        _giSystem = giSystem;
        _currentProfile = LightingPresets.Default;
        _transitionProgress = 1f;
        _isTransitioning = false;
    }

    #endregion

    #region Profile Application

    /// <summary>
    /// Immediately applies a lighting profile without transition.
    /// </summary>
    /// <param name="profile">The profile to apply</param>
    public void SetProfile(LightingProfile profile)
    {
        if (profile == null)
            throw new ArgumentNullException(nameof(profile));

        // Cancel any in-progress transition
        _targetProfile = null;
        _isTransitioning = false;
        _transitionProgress = 1f;

        // Apply immediately
        _currentProfile = profile;
        ApplyProfileToGI(profile);

        OnProfileChanged?.Invoke(profile);
    }

    /// <summary>
    /// Smoothly transitions to a new lighting profile over the specified duration.
    /// </summary>
    /// <param name="target">Target profile to transition to</param>
    /// <param name="duration">Transition duration in seconds (default: 1.0)</param>
    public void TransitionTo(LightingProfile target, float duration = 1.0f)
    {
        if (target == null)
            throw new ArgumentNullException(nameof(target));

        if (duration <= 0)
        {
            // Instant transition
            SetProfile(target);
            return;
        }

        // If no current profile, just set immediately
        if (_currentProfile == null)
        {
            SetProfile(target);
            return;
        }

        // Start transition
        _targetProfile = target;
        _transitionDuration = duration;
        _transitionProgress = 0f;
        _isTransitioning = true;

        OnTransitionStarted?.Invoke(_currentProfile, target, duration);
    }

    /// <summary>
    /// Transitions to a preset profile by name.
    /// </summary>
    /// <param name="presetName">Preset name (e.g., "forest", "cave")</param>
    /// <param name="duration">Transition duration in seconds</param>
    public void TransitionToPreset(string presetName, float duration = 1.0f)
    {
        var profile = LightingPresets.GetByName(presetName);
        TransitionTo(profile, duration);
    }

    /// <summary>
    /// Cancels any in-progress transition, keeping the current interpolated state.
    /// </summary>
    public void CancelTransition()
    {
        if (!_isTransitioning)
            return;

        // Capture current interpolated state as new base profile
        if (_targetProfile != null)
        {
            _currentProfile = LightingProfile.Lerp(_currentProfile, _targetProfile, _transitionProgress);
        }

        _targetProfile = null;
        _isTransitioning = false;
        _transitionProgress = 1f;
    }

    #endregion

    #region Update

    /// <summary>
    /// Updates the lighting manager. Call once per frame.
    /// Advances transitions and applies interpolated profiles.
    /// </summary>
    /// <param name="deltaTime">Time elapsed since last frame in seconds</param>
    public void Update(float deltaTime)
    {
        if (!_isTransitioning || _targetProfile == null)
            return;

        // Advance transition
        _transitionProgress += deltaTime / _transitionDuration;

        if (_transitionProgress >= 1f)
        {
            // Transition complete
            _transitionProgress = 1f;
            _currentProfile = _targetProfile;
            _targetProfile = null;
            _isTransitioning = false;

            ApplyProfileToGI(_currentProfile);

            OnTransitionCompleted?.Invoke(_currentProfile);
            OnProfileChanged?.Invoke(_currentProfile);
        }
        else
        {
            // Apply interpolated profile
            var interpolated = LightingProfile.Lerp(_currentProfile, _targetProfile, _transitionProgress);
            ApplyProfileToGI(interpolated);

            OnTransitionProgress?.Invoke(interpolated, _transitionProgress);
        }
    }

    #endregion

    #region GI System Integration

    /// <summary>
    /// Applies a lighting profile to the GI system.
    /// </summary>
    private void ApplyProfileToGI(LightingProfile profile)
    {
        if (_giSystem == null)
            return;

        // Convert profile to GISettings
        var settings = profile.ToGISettings(_currentQuality);

        // Apply to GI system
        _giSystem.ApplySettings(settings);
    }

    /// <summary>
    /// Gets the GISettings that would result from the current profile state.
    /// Useful for debugging or when GISystem is not available.
    /// </summary>
    public GISettings GetCurrentGISettings()
    {
        var profile = _isTransitioning && _targetProfile != null
            ? LightingProfile.Lerp(_currentProfile, _targetProfile, _transitionProgress)
            : _currentProfile;

        return profile.ToGISettings(_currentQuality);
    }

    #endregion

    #region Debug

    /// <summary>
    /// Gets a debug string describing the current state.
    /// </summary>
    public string GetDebugInfo()
    {
        if (_isTransitioning && _targetProfile != null)
        {
            return $"Lighting: {_currentProfile.ProfileId} -> {_targetProfile.ProfileId} ({_transitionProgress:P0})";
        }
        return $"Lighting: {_currentProfile.ProfileId}";
    }

    /// <summary>
    /// Gets detailed information about the current profile.
    /// </summary>
    public string GetDetailedInfo()
    {
        var profile = _isTransitioning && _targetProfile != null
            ? LightingProfile.Lerp(_currentProfile, _targetProfile, _transitionProgress)
            : _currentProfile;

        return $"Profile: {profile.DisplayName}\n" +
               $"  Ambient: ({profile.AmbientColor.R},{profile.AmbientColor.G},{profile.AmbientColor.B}) x {profile.AmbientIntensity:F2}\n" +
               $"  Fog: {(profile.EnableFog ? $"On ({profile.FogDensity:F2})" : "Off")}\n" +
               $"  Volumetrics: {(profile.EnableVolumetrics ? "On" : "Off")}\n" +
               $"  Light Shafts: {(profile.EnableLightShafts ? "On" : "Off")}\n" +
               $"  Transition: {(_isTransitioning ? $"{_transitionProgress:P0}" : "None")}";
    }

    #endregion
}
```

## Verification

### Test 1: Compilation
1. Build the project: `dotnet build`
2. Verify no compilation errors

### Test 2: Immediate Profile Application
Add temporary test code:
```csharp
var manager = new LightingManager();
manager.SetProfile(LightingPresets.Cave);
Console.WriteLine(manager.GetDebugInfo());
// Expected: "Lighting: cave"
```

### Test 3: Transition Behavior
```csharp
var manager = new LightingManager();
manager.SetProfile(LightingPresets.Default);
manager.TransitionTo(LightingPresets.Forest, 2.0f);

// Simulate 1 second
manager.Update(1.0f);
Console.WriteLine(manager.GetDebugInfo());
// Expected: "Lighting: default -> forest (50%)"
Console.WriteLine($"IsTransitioning: {manager.IsTransitioning}");
// Expected: true

// Simulate another 1.5 seconds (completes transition)
manager.Update(1.5f);
Console.WriteLine(manager.GetDebugInfo());
// Expected: "Lighting: forest"
Console.WriteLine($"IsTransitioning: {manager.IsTransitioning}");
// Expected: false
```

### Test 4: Event Handling
```csharp
var manager = new LightingManager();
manager.OnProfileChanged += (p) => Console.WriteLine($"Profile changed to: {p.ProfileId}");
manager.OnTransitionStarted += (from, to, dur) => Console.WriteLine($"Starting transition: {from.ProfileId} -> {to.ProfileId} ({dur}s)");
manager.OnTransitionCompleted += (p) => Console.WriteLine($"Transition complete: {p.ProfileId}");

manager.SetProfile(LightingPresets.Default);
manager.TransitionTo(LightingPresets.Cave, 0.5f);
manager.Update(0.6f);
// Expected output:
// "Profile changed to: default"
// "Starting transition: default -> cave (0.5s)"
// "Transition complete: cave"
// "Profile changed to: cave"
```

### Test 5: Cancel Transition
```csharp
var manager = new LightingManager();
manager.SetProfile(LightingPresets.Default);
manager.TransitionTo(LightingPresets.BossArena, 2.0f);
manager.Update(1.0f); // 50% through
manager.CancelTransition();
Console.WriteLine($"IsTransitioning: {manager.IsTransitioning}");
// Expected: false
// Current profile should be an interpolated snapshot
```

## Completion Criteria

- [x] `LightingManager.cs` file created in Rendering/Lighting/
- [x] Private fields: `_currentProfile`, `_targetProfile`, `_transitionProgress`, `_transitionDuration`
- [x] `SetProfile()` immediately applies a profile
- [x] `TransitionTo()` smoothly transitions over specified duration
- [x] `TransitionToPreset()` convenience method works
- [x] `Update(deltaTime)` advances transitions and interpolates
- [x] `CancelTransition()` stops transition and keeps current state
- [x] `IsTransitioning` property returns correct state
- [x] `TransitionProgress` property returns 0-1 value
- [x] `OnProfileChanged` event fires on profile changes
- [x] `OnTransitionStarted` event fires when transition begins
- [x] `OnTransitionCompleted` event fires when transition ends
- [x] `GetDebugInfo()` returns readable status string
- [x] `GetDetailedInfo()` returns comprehensive profile information
- [x] Profile interpolation uses `LightingProfile.Lerp()` correctly
- [x] GI system integration via `ApplyProfileToGI()` works
- [x] Quality level can be changed via `CurrentQuality` property
- [x] Project compiles without errors

## Notes

### Transition Easing
The current implementation uses linear interpolation. Future enhancement could add easing functions:
```csharp
// Future: Add easing support
public void TransitionTo(LightingProfile target, float duration, EasingFunction easing)
```

### Thread Safety
This class is not thread-safe. All calls should be made from the main game thread.

### Memory
During transitions, we create new interpolated `LightingProfile` objects each frame. This is acceptable for the expected transition frequency (occasional area changes). For very frequent transitions, consider object pooling.
