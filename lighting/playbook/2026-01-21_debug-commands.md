# Playbook: Add Debug Console Commands for Lighting Profiles

## Metadata
- **Date**: 2026-01-21
- **Status**: Complete
- **Priority**: MEDIUM (Developer Workflow)
- **Task ID**: Phase1-Task6

## Objective

Extend the debug console with commands for testing and iterating on lighting profiles. Enable runtime profile switching, parameter adjustment, and status display.

## Prerequisites

- Task 4 (LightingManager) must be complete
- Task 5 (GI Integration) must be complete

## Files to Modify

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Debug/LightingCommands.cs`

## Implementation Steps

### Step 1: Add Using Statement

At the top of `LightingCommands.cs`, ensure these using statements are present:

```csharp
using BeetWarriors.Rendering.Lighting;
```

### Step 2: Register New Commands

In the `Register()` method, add new command registrations after the existing ones:

```csharp
// Lighting profile commands
DebugConsole.RegisterCommand("lighting", "Lighting profiles: lighting <profile|transition|ambient|info|list>", HandleLightingCommand);
```

### Step 3: Unregister New Commands

In the `Unregister()` method, add:

```csharp
DebugConsole.UnregisterCommand("lighting");
```

### Step 4: Implement HandleLightingCommand

Add a new method to handle the lighting command:

```csharp
/// <summary>
/// Handles the lighting command for profile management.
/// Usage: lighting <subcommand> [args]
/// </summary>
private static void HandleLightingCommand(string[] args)
{
    var renderer = GetRenderer();
    var lightingManager = renderer?.LightingManager;

    if (args.Length < 1)
    {
        ShowLightingUsage();
        return;
    }

    string subCommand = args[0].ToLowerInvariant();

    switch (subCommand)
    {
        case "profile":
            HandleProfileCommand(args.Skip(1).ToArray(), lightingManager);
            break;

        case "transition":
            HandleTransitionCommand(args.Skip(1).ToArray(), lightingManager);
            break;

        case "ambient":
            HandleAmbientCommand(args.Skip(1).ToArray(), lightingManager);
            break;

        case "fog":
            HandleFogProfileCommand(args.Skip(1).ToArray(), lightingManager);
            break;

        case "info":
            ShowLightingInfo(lightingManager);
            break;

        case "list":
            ShowPresetList();
            break;

        default:
            // Try as profile name shortcut: "lighting forest" = "lighting profile forest"
            HandleProfileCommand(args, lightingManager);
            break;
    }
}
```

**Note**: Add `using System.Linq;` at the top if not present for `Skip()`.

### Step 5: Implement ShowLightingUsage

```csharp
/// <summary>
/// Shows lighting command usage.
/// </summary>
private static void ShowLightingUsage()
{
    DebugConsole.Log("Usage: lighting <subcommand> [args]");
    DebugConsole.Log("  profile <name>              - Switch to preset instantly");
    DebugConsole.Log("  transition <name> [seconds] - Smooth transition (default: 1s)");
    DebugConsole.Log("  ambient <r> <g> <b>         - Set ambient color (0-255)");
    DebugConsole.Log("  fog <density>               - Set fog density (0.0-1.0)");
    DebugConsole.Log("  info                        - Show current profile details");
    DebugConsole.Log("  list                        - List available presets");
    DebugConsole.Log("");
    DebugConsole.Log("Shortcut: 'lighting <name>' = 'lighting profile <name>'");
}
```

### Step 6: Implement HandleProfileCommand

```csharp
/// <summary>
/// Handles: lighting profile <name>
/// Switches to a preset immediately.
/// </summary>
private static void HandleProfileCommand(string[] args, LightingManager? manager)
{
    if (manager == null)
    {
        DebugConsole.LogError("Lighting manager not available");
        return;
    }

    if (args.Length < 1)
    {
        DebugConsole.LogError("Usage: lighting profile <name>");
        DebugConsole.Log($"Current: {manager.CurrentProfile.ProfileId}");
        DebugConsole.Log($"Available: {string.Join(", ", LightingPresets.GetAllPresetNames())}");
        return;
    }

    string name = args[0].ToLowerInvariant();
    var profile = LightingPresets.GetByName(name);

    if (profile.ProfileId == "default" && name != "default")
    {
        DebugConsole.LogError($"Unknown preset: '{name}'");
        DebugConsole.Log($"Available: {string.Join(", ", LightingPresets.GetAllPresetNames())}");
        return;
    }

    manager.SetProfile(profile);
    DebugConsole.LogSuccess($"Switched to profile: {profile.DisplayName}");
}
```

### Step 7: Implement HandleTransitionCommand

```csharp
/// <summary>
/// Handles: lighting transition <name> [duration]
/// Smoothly transitions to a preset.
/// </summary>
private static void HandleTransitionCommand(string[] args, LightingManager? manager)
{
    if (manager == null)
    {
        DebugConsole.LogError("Lighting manager not available");
        return;
    }

    if (args.Length < 1)
    {
        if (manager.IsTransitioning)
        {
            DebugConsole.Log($"Transition in progress: {manager.CurrentProfile.ProfileId} -> {manager.TargetProfile?.ProfileId} ({manager.TransitionProgress:P0})");
        }
        else
        {
            DebugConsole.Log("No transition in progress");
        }
        DebugConsole.Log("Usage: lighting transition <name> [seconds]");
        return;
    }

    string name = args[0].ToLowerInvariant();
    float duration = 1.0f;

    if (args.Length >= 2)
    {
        if (!TryParseFloat(args[1], out duration))
        {
            DebugConsole.LogError("Invalid duration. Usage: lighting transition <name> [seconds]");
            return;
        }
        duration = Math.Max(0.1f, Math.Min(duration, 10f)); // Clamp 0.1-10 seconds
    }

    var profile = LightingPresets.GetByName(name);
    if (profile.ProfileId == "default" && name != "default")
    {
        DebugConsole.LogError($"Unknown preset: '{name}'");
        return;
    }

    manager.TransitionTo(profile, duration);
    DebugConsole.LogSuccess($"Transitioning to {profile.DisplayName} over {duration:F1}s");
}
```

### Step 8: Implement HandleAmbientCommand

```csharp
/// <summary>
/// Handles: lighting ambient <r> <g> <b>
/// Adjusts ambient color on the current profile.
/// </summary>
private static void HandleAmbientCommand(string[] args, LightingManager? manager)
{
    if (manager == null)
    {
        DebugConsole.LogError("Lighting manager not available");
        return;
    }

    if (args.Length < 3)
    {
        var current = manager.CurrentProfile.AmbientColor;
        DebugConsole.Log($"Current ambient: ({current.R}, {current.G}, {current.B}) x {manager.CurrentProfile.AmbientIntensity:F2}");
        DebugConsole.Log("Usage: lighting ambient <r> <g> <b> [intensity]");
        return;
    }

    if (!TryParseInt(args[0], out int r) ||
        !TryParseInt(args[1], out int g) ||
        !TryParseInt(args[2], out int b))
    {
        DebugConsole.LogError("Invalid color values. Use integers 0-255");
        return;
    }

    r = Math.Clamp(r, 0, 255);
    g = Math.Clamp(g, 0, 255);
    b = Math.Clamp(b, 0, 255);

    float intensity = manager.CurrentProfile.AmbientIntensity;
    if (args.Length >= 4 && TryParseFloat(args[3], out float newIntensity))
    {
        intensity = Math.Clamp(newIntensity, 0f, 2f);
    }

    // Create modified profile
    var modified = new LightingProfile
    {
        ProfileId = "custom",
        DisplayName = "Custom (modified)",
        AmbientColor = new Color(r, g, b),
        AmbientIntensity = intensity,
        // Copy other settings from current
        AmbientGroundColor = manager.CurrentProfile.AmbientGroundColor,
        GlobalLightIntensityMultiplier = manager.CurrentProfile.GlobalLightIntensityMultiplier,
        GlobalShadowStrength = manager.CurrentProfile.GlobalShadowStrength,
        GlobalColorTint = manager.CurrentProfile.GlobalColorTint,
        Saturation = manager.CurrentProfile.Saturation,
        Contrast = manager.CurrentProfile.Contrast,
        EnableFog = manager.CurrentProfile.EnableFog,
        FogColor = manager.CurrentProfile.FogColor,
        FogDensity = manager.CurrentProfile.FogDensity,
        FogStartDistance = manager.CurrentProfile.FogStartDistance,
        FogEndDistance = manager.CurrentProfile.FogEndDistance,
        ShadowSoftness = manager.CurrentProfile.ShadowSoftness,
        ShadowBias = manager.CurrentProfile.ShadowBias,
        ShadowColor = manager.CurrentProfile.ShadowColor,
        AOIntensity = manager.CurrentProfile.AOIntensity,
        AORadius = manager.CurrentProfile.AORadius,
        BounceIntensity = manager.CurrentProfile.BounceIntensity,
        BounceIterations = manager.CurrentProfile.BounceIterations,
        EnableVolumetrics = manager.CurrentProfile.EnableVolumetrics,
        EnableLightShafts = manager.CurrentProfile.EnableLightShafts,
        LightShaftIntensity = manager.CurrentProfile.LightShaftIntensity,
        QualityOverride = manager.CurrentProfile.QualityOverride
    };

    manager.SetProfile(modified);
    DebugConsole.LogSuccess($"Ambient set to ({r}, {g}, {b}) x {intensity:F2}");
}
```

### Step 9: Implement HandleFogProfileCommand

```csharp
/// <summary>
/// Handles: lighting fog <density>
/// Adjusts fog density on the current profile.
/// </summary>
private static void HandleFogProfileCommand(string[] args, LightingManager? manager)
{
    if (manager == null)
    {
        DebugConsole.LogError("Lighting manager not available");
        return;
    }

    if (args.Length < 1)
    {
        DebugConsole.Log($"Current fog: {(manager.CurrentProfile.EnableFog ? "On" : "Off")}, density={manager.CurrentProfile.FogDensity:F2}");
        DebugConsole.Log("Usage: lighting fog <density> (0.0-1.0, 0=off)");
        return;
    }

    if (!TryParseFloat(args[0], out float density))
    {
        DebugConsole.LogError("Invalid density value");
        return;
    }

    density = Math.Clamp(density, 0f, 1f);

    // Create modified profile with new fog setting
    var modified = new LightingProfile
    {
        ProfileId = "custom",
        DisplayName = "Custom (modified)",
        AmbientColor = manager.CurrentProfile.AmbientColor,
        AmbientIntensity = manager.CurrentProfile.AmbientIntensity,
        AmbientGroundColor = manager.CurrentProfile.AmbientGroundColor,
        GlobalLightIntensityMultiplier = manager.CurrentProfile.GlobalLightIntensityMultiplier,
        GlobalShadowStrength = manager.CurrentProfile.GlobalShadowStrength,
        GlobalColorTint = manager.CurrentProfile.GlobalColorTint,
        Saturation = manager.CurrentProfile.Saturation,
        Contrast = manager.CurrentProfile.Contrast,
        EnableFog = density > 0.001f,
        FogColor = manager.CurrentProfile.FogColor,
        FogDensity = density,
        FogStartDistance = manager.CurrentProfile.FogStartDistance,
        FogEndDistance = manager.CurrentProfile.FogEndDistance,
        ShadowSoftness = manager.CurrentProfile.ShadowSoftness,
        ShadowBias = manager.CurrentProfile.ShadowBias,
        ShadowColor = manager.CurrentProfile.ShadowColor,
        AOIntensity = manager.CurrentProfile.AOIntensity,
        AORadius = manager.CurrentProfile.AORadius,
        BounceIntensity = manager.CurrentProfile.BounceIntensity,
        BounceIterations = manager.CurrentProfile.BounceIterations,
        EnableVolumetrics = density > 0.001f || manager.CurrentProfile.EnableVolumetrics,
        EnableLightShafts = manager.CurrentProfile.EnableLightShafts,
        LightShaftIntensity = manager.CurrentProfile.LightShaftIntensity,
        QualityOverride = manager.CurrentProfile.QualityOverride
    };

    manager.SetProfile(modified);
    DebugConsole.LogSuccess($"Fog density set to {density:F2} (fog {(density > 0.001f ? "enabled" : "disabled")})");
}
```

### Step 10: Implement ShowLightingInfo

```csharp
/// <summary>
/// Shows detailed information about current lighting state.
/// </summary>
private static void ShowLightingInfo(LightingManager? manager)
{
    if (manager == null)
    {
        DebugConsole.LogError("Lighting manager not available");
        return;
    }

    var profile = manager.CurrentProfile;

    DebugConsole.Log("=== Lighting Profile Info ===");
    DebugConsole.Log($"Profile: {profile.ProfileId} ({profile.DisplayName})");
    DebugConsole.Log($"Ambient: ({profile.AmbientColor.R}, {profile.AmbientColor.G}, {profile.AmbientColor.B}) x {profile.AmbientIntensity:F2}");
    DebugConsole.Log($"Global Tint: ({profile.GlobalColorTint.R}, {profile.GlobalColorTint.G}, {profile.GlobalColorTint.B})");
    DebugConsole.Log($"Light Multiplier: {profile.GlobalLightIntensityMultiplier:F2}");
    DebugConsole.Log($"Shadow Strength: {profile.GlobalShadowStrength:F2}");
    DebugConsole.Log($"Fog: {(profile.EnableFog ? $"On (density={profile.FogDensity:F2})" : "Off")}");
    DebugConsole.Log($"Volumetrics: {(profile.EnableVolumetrics ? "On" : "Off")}");
    DebugConsole.Log($"Light Shafts: {(profile.EnableLightShafts ? $"On (intensity={profile.LightShaftIntensity:F2})" : "Off")}");
    DebugConsole.Log($"AO: intensity={profile.AOIntensity:F2}, radius={profile.AORadius:F0}");
    DebugConsole.Log($"Saturation: {profile.Saturation:F2}, Contrast: {profile.Contrast:F2}");

    if (manager.IsTransitioning)
    {
        DebugConsole.Log($">>> TRANSITIONING to {manager.TargetProfile?.ProfileId} ({manager.TransitionProgress:P0}) <<<");
    }
}
```

### Step 11: Implement ShowPresetList

```csharp
/// <summary>
/// Lists all available lighting presets.
/// </summary>
private static void ShowPresetList()
{
    DebugConsole.Log("=== Available Lighting Presets ===");

    foreach (var name in LightingPresets.GetAllPresetNames())
    {
        var profile = LightingPresets.GetByName(name);
        DebugConsole.Log($"  {name,-12} - {profile.DisplayName}");
    }

    DebugConsole.Log("");
    DebugConsole.Log("Usage: lighting profile <name>");
    DebugConsole.Log("       lighting transition <name> [seconds]");
}
```

### Step 12: Add Using Statement for LINQ

Ensure this is at the top of the file:
```csharp
using System.Linq;
```

## Verification

### Test 1: Compilation
1. Build the project: `dotnet build`
2. Verify no compilation errors

### Test 2: Help Display
1. Run game, open console (tilde)
2. Type: `lighting`
3. Verify usage help is displayed

### Test 3: Profile Switching
1. Type: `lighting profile forest`
2. Verify lighting changes to green-tinted forest preset
3. Type: `lighting cave`
4. Verify lighting changes to dark cave preset

### Test 4: Smooth Transition
1. Type: `lighting transition boss_arena 2`
2. Verify lighting gradually changes over 2 seconds
3. Type: `lighting transition default 0.5`
4. Verify quick transition back to default

### Test 5: Ambient Adjustment
1. Type: `lighting ambient 255 0 0`
2. Verify ambient becomes red-tinted
3. Type: `lighting ambient 128 128 140`
4. Verify ambient returns to default

### Test 6: Fog Adjustment
1. Type: `lighting fog 0.1`
2. Verify fog appears
3. Type: `lighting fog 0`
4. Verify fog disappears

### Test 7: Info Display
1. Type: `lighting info`
2. Verify comprehensive profile information is displayed

### Test 8: Preset List
1. Type: `lighting list`
2. Verify all presets are listed with descriptions

## Completion Criteria

- [x] `lighting` command registered
- [x] `lighting profile <name>` switches instantly
- [x] `lighting transition <name> <seconds>` transitions smoothly
- [x] `lighting ambient <r> <g> <b>` adjusts ambient color
- [x] `lighting fog <density>` adjusts fog
- [x] `lighting info` shows current profile details
- [x] `lighting list` shows all available presets
- [x] Transition progress shown in `info` command
- [x] Shortcut syntax works (`lighting forest` = `lighting profile forest`)
- [x] Commands provide helpful feedback
- [x] Unknown preset names show error with available options
- [x] Commands unregister on scene unload
- [x] Project compiles without errors

## Command Reference

| Command | Description | Example |
|---------|-------------|---------|
| `lighting` | Show usage help | |
| `lighting profile <name>` | Switch instantly | `lighting profile cave` |
| `lighting transition <name> [sec]` | Smooth transition | `lighting transition forest 2` |
| `lighting ambient <r> <g> <b> [int]` | Set ambient | `lighting ambient 100 140 80 0.6` |
| `lighting fog <density>` | Set fog density | `lighting fog 0.05` |
| `lighting info` | Show current state | |
| `lighting list` | List all presets | |
| `lighting <name>` | Shortcut for profile | `lighting forest` |
