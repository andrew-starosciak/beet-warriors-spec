# Playbook: AO Patterns

**Priority**: 8
**Phase**: 3 - Advanced Effects
**Estimated Effort**: 3-4 hours
**Unlocks**: Op fruit Room grid, String fruit web patterns

---

## Overview

Add procedural pattern overlays to the AO system. Op fruit's "Room" ability creates a visible grid pattern, String fruit creates web-like patterns, and awakened effects can show crack patterns.

---

## Prerequisites

- [x] Phase 1 complete (AO tinting working)
- [x] AO.fx shader with AOTintColor/AOTintStrength
- [x] GISettings with AO parameters

---

## Implementation Steps

### Step 1: Add AOPatternMode Enum

**File**: `src/BeetWarriors/Rendering/Lighting/GISettings.cs`

```csharp
/// <summary>
/// Procedural AO pattern types for ability effects.
/// </summary>
public enum AOPatternMode
{
    /// <summary>No pattern overlay.</summary>
    None = 0,

    /// <summary>Grid pattern for Op fruit Room ability.</summary>
    Grid = 1,

    /// <summary>Web/radial pattern for String fruit.</summary>
    Web = 2,

    /// <summary>Crack pattern for awakened/impact effects.</summary>
    Cracks = 3
}
```

Add to GISettings struct:
```csharp
/// <summary>
/// AO pattern mode for ability effects.
/// </summary>
public AOPatternMode AOPattern;

/// <summary>
/// Pattern intensity (0 = invisible, 1 = full).
/// </summary>
public float AOPatternIntensity;

/// <summary>
/// Pattern scale - larger values = smaller pattern cells.
/// </summary>
public float AOPatternScale;

/// <summary>
/// Pattern center position in world coordinates (for radial patterns).
/// </summary>
public Vector2 AOPatternCenter;

/// <summary>
/// Pattern radius for falloff (0 = infinite, no falloff).
/// </summary>
public float AOPatternRadius;
```

---

### Step 2: Add Pattern Shader Parameters

**File**: `src/BeetWarriors/Content/Effects/AO.fx`

Add uniforms:

```hlsl
// Pattern parameters
int AOPatternMode;           // 0=None, 1=Grid, 2=Web, 3=Cracks
float AOPatternIntensity;    // 0-1 pattern visibility
float AOPatternScale;        // Pattern cell size
float2 AOPatternCenter;      // World-space center for radial patterns
float AOPatternRadius;       // Falloff radius (0 = no falloff)
```

---

### Step 3: Implement Procedural Pattern Functions

**File**: `src/BeetWarriors/Content/Effects/AO.fx`

```hlsl
// Grid pattern for Op fruit Room
float GridPattern(float2 worldPos)
{
    float2 grid = abs(frac(worldPos * AOPatternScale) - 0.5);
    float lineWidth = 0.05;
    float lines = step(grid.x, lineWidth) + step(grid.y, lineWidth);
    return saturate(lines);
}

// Web/radial pattern for String fruit
float WebPattern(float2 worldPos)
{
    float2 dir = worldPos - AOPatternCenter;
    float dist = length(dir);
    float angle = atan2(dir.y, dir.x);

    // Radial lines
    float radialCount = 12.0;
    float radial = abs(frac(angle * radialCount / 6.28318) - 0.5);
    float radialLines = step(radial, 0.05);

    // Concentric rings
    float ringScale = AOPatternScale * 50.0;
    float rings = abs(frac(dist / ringScale) - 0.5);
    float ringLines = step(rings, 0.05);

    return saturate(radialLines + ringLines);
}

// Crack pattern for impact/awakened effects
float CrackPattern(float2 worldPos)
{
    // Voronoi-based cracks
    float2 cell = floor(worldPos * AOPatternScale);
    float2 frac_pos = frac(worldPos * AOPatternScale);

    float minDist = 1.0;
    for (int y = -1; y <= 1; y++)
    {
        for (int x = -1; x <= 1; x++)
        {
            float2 neighbor = float2(x, y);
            // Pseudo-random point in neighboring cell
            float2 point = 0.5 + 0.5 * sin(dot(cell + neighbor, float2(127.1, 311.7)) + float2(0, 1.57));
            float2 diff = neighbor + point - frac_pos;
            float dist = length(diff);
            minDist = min(minDist, dist);
        }
    }

    // Edge detection for cracks
    float crackWidth = 0.08;
    return 1.0 - smoothstep(0.0, crackWidth, minDist);
}

// Get pattern value based on mode
float GetAOPattern(float2 worldPos)
{
    if (AOPatternMode == 1) return GridPattern(worldPos);
    if (AOPatternMode == 2) return WebPattern(worldPos);
    if (AOPatternMode == 3) return CrackPattern(worldPos);
    return 0.0;
}
```

---

### Step 4: Integrate Pattern into AO Output

**File**: `src/BeetWarriors/Content/Effects/AO.fx`

Modify pixel shaders to apply pattern:

```hlsl
float4 AOPixelShader(VertexShaderOutput input) : COLOR
{
    // ... existing AO calculation ...

    // Apply pattern if enabled
    if (AOPatternMode > 0 && AOPatternIntensity > 0)
    {
        float2 worldPos = input.TexCoord * float2(1920, 1080); // Convert to world
        float pattern = GetAOPattern(worldPos);

        // Apply radius falloff if set
        if (AOPatternRadius > 0)
        {
            float dist = length(worldPos - AOPatternCenter);
            float falloff = 1.0 - saturate(dist / AOPatternRadius);
            pattern *= falloff;
        }

        // Darken AO where pattern exists
        ao = min(ao, 1.0 - pattern * AOPatternIntensity);
    }

    // ... rest of tinting logic ...
}
```

---

### Step 5: Update GISystem to Pass Pattern Parameters

**File**: `src/BeetWarriors/Rendering/GISystem.cs`

In `RenderAOPassGPU()`:

```csharp
_aoEffect.Parameters["AOPatternMode"]?.SetValue((int)_settings.AOPattern);
_aoEffect.Parameters["AOPatternIntensity"]?.SetValue(_settings.AOPatternIntensity);
_aoEffect.Parameters["AOPatternScale"]?.SetValue(_settings.AOPatternScale);
_aoEffect.Parameters["AOPatternCenter"]?.SetValue(_settings.AOPatternCenter);
_aoEffect.Parameters["AOPatternRadius"]?.SetValue(_settings.AOPatternRadius);
```

---

### Step 6: Add LightingProfile Pattern Support

**File**: `src/BeetWarriors/Rendering/Lighting/LightingProfile.cs`

Add pattern fields and Lerp support:

```csharp
public AOPatternMode AOPattern { get; set; } = AOPatternMode.None;
public float AOPatternIntensity { get; set; } = 0f;
public float AOPatternScale { get; set; } = 0.01f;
public Vector2 AOPatternCenter { get; set; } = Vector2.Zero;
public float AOPatternRadius { get; set; } = 0f;
```

---

### Step 7: Create Pattern Presets

**File**: `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs`

Add helper methods for ability patterns:

```csharp
/// <summary>
/// Configures GI settings for Op fruit Room ability.
/// Creates blue-tinted grid pattern.
/// </summary>
public static void ConfigureOpRoom(ref GISettings settings, Vector2 center, float radius)
{
    settings.AOPattern = AOPatternMode.Grid;
    settings.AOPatternIntensity = 0.6f;
    settings.AOPatternScale = 0.02f;  // ~50px grid cells
    settings.AOPatternCenter = center;
    settings.AOPatternRadius = radius;
    settings.AOTintColor = new Vector3(0.3f, 0.5f, 0.8f);  // Blue tint
    settings.AOTintStrength = 0.5f;
}

/// <summary>
/// Configures GI settings for String fruit cage effect.
/// Creates web-like radial pattern.
/// </summary>
public static void ConfigureStringCage(ref GISettings settings, Vector2 center, float radius)
{
    settings.AOPattern = AOPatternMode.Web;
    settings.AOPatternIntensity = 0.5f;
    settings.AOPatternScale = 0.01f;
    settings.AOPatternCenter = center;
    settings.AOPatternRadius = radius;
    settings.AOTintColor = new Vector3(0.8f, 0.8f, 0.8f);  // White/silver
    settings.AOTintStrength = 0.3f;
}

/// <summary>
/// Clears any active AO pattern.
/// </summary>
public static void ClearAOPattern(ref GISettings settings)
{
    settings.AOPattern = AOPatternMode.None;
    settings.AOPatternIntensity = 0f;
}
```

---

### Step 8: Add Console Commands

**File**: `src/BeetWarriors/Debug/LightingCommands.cs`

```csharp
// gi pattern <none|grid|web|cracks> - Set AO pattern mode
// gi pattern intensity <0-1> - Set pattern intensity
// gi pattern scale <value> - Set pattern scale
// gi oproom - Activate Op fruit Room pattern at screen center
// gi stringcage - Activate String fruit cage pattern
```

---

## Testing Checklist

- [ ] Grid pattern visible with `gi pattern grid`
- [ ] Web pattern radiates from center correctly
- [ ] Crack pattern creates voronoi-like edges
- [ ] Pattern intensity slider works
- [ ] Pattern radius falloff works
- [ ] Pattern combines correctly with AO tint
- [ ] `gi oproom` creates blue grid effect
- [ ] `gi stringcage` creates web effect

---

## Acceptance Criteria

1. Grid pattern visible in Op fruit Room ability area
2. Web pattern visible for String fruit cage effects
3. Pattern intensity configurable per-scene
4. Patterns combine correctly with existing AO tinting

---

## Files Modified

- `src/BeetWarriors/Rendering/Lighting/GISettings.cs` - AOPatternMode enum, pattern fields
- `src/BeetWarriors/Content/Effects/AO.fx` - Pattern functions and integration
- `src/BeetWarriors/Rendering/GISystem.cs` - Pass pattern parameters
- `src/BeetWarriors/Rendering/Lighting/LightingProfile.cs` - Pattern profile fields
- `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs` - ConfigureOpRoom, ConfigureStringCage
- `src/BeetWarriors/Debug/LightingCommands.cs` - Test commands
