# Playbook: Integrate LightingManager with GISystem

## Metadata
- **Date**: 2026-01-21
- **Status**: Complete
- **Priority**: HIGH (Integration)
- **Task ID**: Phase1-Task5
- **Completed**: 2026-01-21

## Objective

Integrate the `LightingManager` with `GISystem` and `RenderSystem` so that lighting profiles are actually applied to the rendering pipeline. This connects the profile system to the visual output.

## Prerequisites

- Task 1 (Shader Ambient Uniforms) must be complete
- Task 2 (LightingProfile class) must be complete
- Task 3 (Biome Presets) should be complete
- Task 4 (LightingManager) must be complete

## Files to Modify

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`
2. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/RenderSystem.cs`
3. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/GameplayScene.cs`

## Implementation Steps

### Step 1: Add LightingManager to RenderSystem

First, check if RenderSystem exists. Open `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/RenderSystem.cs` and add:

**Add using statement at top:**
```csharp
using BeetWarriors.Rendering.Lighting;
```

**Add field (after other private fields):**
```csharp
// Lighting profile manager
private LightingManager? _lightingManager;
```

**Add property:**
```csharp
/// <summary>
/// Lighting profile manager for scene-based lighting configurations.
/// </summary>
public LightingManager? LightingManager => _lightingManager;
```

**In the Initialize or constructor method, after GISystem initialization:**
```csharp
// Create lighting manager with GI system reference
if (_giSystem != null)
{
    _lightingManager = new LightingManager(_giSystem);
    _lightingManager.SetProfile(LightingPresets.Default);
}
```

**Add public methods for profile control:**
```csharp
/// <summary>
/// Sets the lighting profile immediately.
/// </summary>
public void SetLightingProfile(LightingProfile profile)
{
    _lightingManager?.SetProfile(profile);
}

/// <summary>
/// Transitions to a lighting profile over time.
/// </summary>
public void TransitionToLightingProfile(LightingProfile profile, float duration = 1.0f)
{
    _lightingManager?.TransitionTo(profile, duration);
}

/// <summary>
/// Transitions to a preset lighting profile by name.
/// </summary>
public void TransitionToLightingPreset(string presetName, float duration = 1.0f)
{
    _lightingManager?.TransitionToPreset(presetName, duration);
}
```

### Step 2: Update RenderSystem.Update() to call LightingManager

In `RenderSystem.cs`, find the `Update` method (or create one if it doesn't exist) and add:

```csharp
/// <summary>
/// Updates render system state. Call once per frame.
/// </summary>
public void Update(float deltaTime)
{
    // Update lighting transitions
    _lightingManager?.Update(deltaTime);
}
```

**Important**: If RenderSystem doesn't have an Update method, it needs to be called from somewhere. Add this call to GameplayScene.Update().

### Step 3: Update GameplayScene to Call RenderSystem.Update()

Open `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/GameplayScene.cs` and ensure the render system update is called:

**In the Update method, before or after other update calls:**
```csharp
// Update render system (lighting transitions, etc.)
_renderer?.Update((float)gameTime.ElapsedGameTime.TotalSeconds);
```

### Step 4: Update GISystem.RenderLightAccumulationGPU to Use Profile Settings

The GISystem should already be updated from Task 1 to read ambient from `_settings`. Verify this is in place in `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Rendering/GISystem.cs`:

After line 802 in `RenderLightAccumulationGPU()`:
```csharp
// Set ambient parameters from settings (added in Task 1)
_lightAccumEffect.Parameters["AmbientColor"]?.SetValue(_settings.AmbientColor);
_lightAccumEffect.Parameters["AmbientIntensity"]?.SetValue(_settings.AmbientIntensity);
```

### Step 5: Expose Profile Info for Debug Display

In `RenderSystem.cs`, add a method to get current lighting status:

```csharp
/// <summary>
/// Gets debug information about current lighting state.
/// </summary>
public string GetLightingDebugInfo()
{
    return _lightingManager?.GetDebugInfo() ?? "Lighting: N/A";
}

/// <summary>
/// Gets detailed lighting profile information.
/// </summary>
public string GetLightingDetailedInfo()
{
    return _lightingManager?.GetDetailedInfo() ?? "Lighting: Not initialized";
}
```

### Step 6: Initialize Default Profile on Scene Load

In `GameplayScene.cs`, in the initialization method (likely `Initialize()` or constructor), after the renderer is set up:

```csharp
// Set initial lighting profile
_renderer?.SetLightingProfile(LightingPresets.Default);
```

### Step 7: Add Profile Switching for Testing (Optional)

For testing, you can add keyboard shortcuts in GameplayScene.Update():

```csharp
#if DEBUG
// Debug: Test lighting profiles with number keys
var keyboard = Keyboard.GetState();
if (keyboard.IsKeyDown(Keys.D1) && _previousKeyboard.IsKeyUp(Keys.D1))
    _renderer?.TransitionToLightingPreset("default", 0.5f);
if (keyboard.IsKeyDown(Keys.D2) && _previousKeyboard.IsKeyUp(Keys.D2))
    _renderer?.TransitionToLightingPreset("forest", 0.5f);
if (keyboard.IsKeyDown(Keys.D3) && _previousKeyboard.IsKeyUp(Keys.D3))
    _renderer?.TransitionToLightingPreset("cave", 0.5f);
if (keyboard.IsKeyDown(Keys.D4) && _previousKeyboard.IsKeyUp(Keys.D4))
    _renderer?.TransitionToLightingPreset("combat", 0.5f);
if (keyboard.IsKeyDown(Keys.D5) && _previousKeyboard.IsKeyUp(Keys.D5))
    _renderer?.TransitionToLightingPreset("boss_arena", 0.5f);
#endif
```

Note: This requires storing previous keyboard state:
```csharp
private KeyboardState _previousKeyboard;
// In Update: _previousKeyboard = keyboard; at end
```

## Verification

### Test 1: Compilation
1. Build the project: `dotnet build`
2. Verify no compilation errors

### Test 2: Default Profile Applied
1. Run the game: `dotnet run --project src/BeetWarriors`
2. Start a gameplay session
3. Verify lighting looks correct (default profile should match previous behavior)

### Test 3: Profile Transition via Console
1. Open debug console
2. Run: `lighting profile forest` (after Task 6 is complete)
3. Verify lighting smoothly transitions to forest preset
4. Screen should have green tint, misty fog, light shafts

### Test 4: Profile Transition via Code
1. If keyboard shortcuts added, press 1-5 to switch profiles
2. Verify each produces distinct visual output
3. Transitions should be smooth (0.5 second duration)

### Test 5: RenderSystem.Update Called
1. Add temporary logging to LightingManager.Update():
   ```csharp
   Console.WriteLine($"LightingManager.Update({deltaTime})");
   ```
2. Verify it logs each frame during transitions
3. Remove logging after verification

### Test 6: Quality Level Integration
1. Open debug console
2. Run: `gi high` then `lighting profile cave`
3. Verify cave profile uses high quality settings
4. Run: `gi low` then `lighting profile cave`
5. Verify cave profile respects low quality (no volumetrics even though profile enables them)

## Completion Criteria

- [x] LightingManager instance added to RenderSystem
- [x] LightingManager property exposed on RenderSystem
- [x] `SetLightingProfile()` method added to RenderSystem
- [x] `TransitionToLightingProfile()` method added to RenderSystem
- [x] `TransitionToLightingPreset()` method added to RenderSystem
- [x] RenderSystem.Update() calls LightingManager.Update()
- [x] GameplayScene calls RenderSystem.Update() with deltaTime
- [x] Default profile applied on scene initialization
- [x] GISystem reads ambient from settings (verified from Task 1)
- [ ] Profile changes are reflected in rendered output (requires runtime testing)
- [ ] Transitions are smooth without visual glitches (requires runtime testing)
- [x] GetLightingDebugInfo() returns useful status
- [x] Project compiles without errors
- [ ] Visual output changes when profiles are switched (requires runtime testing)

## Integration Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    GameplayScene                            │
├─────────────────────────────────────────────────────────────┤
│  Update(gameTime)                                           │
│    └─ _renderer.Update(deltaTime)                           │
│           └─ _lightingManager.Update(deltaTime)             │
│                  └─ InterpolateProfiles()                   │
│                  └─ ApplyProfileToGI(profile)               │
│                         └─ _giSystem.ApplySettings()        │
├─────────────────────────────────────────────────────────────┤
│  Draw(gameTime)                                             │
│    └─ _giSystem.BeginFrame()                                │
│    └─ _renderer.RenderGIBuffers()                           │
│           └─ _giSystem.RenderLightAccumulationGPU()         │
│                  └─ Uses _settings.AmbientColor             │
│                  └─ Uses _settings.AmbientIntensity         │
└─────────────────────────────────────────────────────────────┘
```

## Notes

### Order of Operations
1. LightingManager.Update() called each frame
2. If transitioning, interpolates profiles and calls ApplyProfileToGI()
3. ApplyProfileToGI() converts profile to GISettings and calls GISystem.ApplySettings()
4. GISystem.ApplySettings() updates internal _settings
5. During render, GISystem.RenderLightAccumulationGPU() reads from _settings

### Fallback Behavior
If LightingManager is null or GISystem is disabled:
- Rendering continues with default/last settings
- No crashes should occur
- Profile changes are silently ignored

### Memory Considerations
- Interpolated profiles are created each frame during transitions
- Transitions are expected to be infrequent (area changes)
- No memory pooling needed for typical use
