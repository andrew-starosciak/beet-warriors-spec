# Playbook: GI System Refinements

**Date**: 2026-01-21
**Status**: Complete
**Agent**: lighting

## Summary

Refined the GI system based on visual testing to fix artifacts and improve default quality.

## Issues Identified

### 1. Washed Out Default Lighting
**Problem**: Default profile had high ambient (128,128,140 @ 1.0 intensity) plus additive glow and bounce passes, causing washed out visuals.

**Solution**:
- Reduced default ambient to (90,90,100) @ 0.6 intensity
- Reduced glow pass intensity from 30 to 15
- Made bounce/AO/volumetric passes respect profile settings (skip when intensity = 0)

### 2. Rectangular Ring Artifact Around Player
**Problem**: AO shader was sampling occluder mask at screen edges where data was empty/inconsistent, creating visible rectangular boundary.

**Solution**: Added edge falloff to AO shader
- New shader parameters: `EdgeFalloffStart` (0.6) and `EdgeFalloffEnd` (0.9)
- `CalculateEdgeFalloff()` function computes smooth rectangular falloff from center
- AO effect fades to 0 (no darkening) at screen edges
- Applied to both BasicAO and HighQualityAO techniques

## Files Modified

| File | Changes |
|------|---------|
| `Content/Effects/AO.fx` | Added edge falloff parameters and calculation |
| `Rendering/GISystem.cs` | Set edge falloff shader parameters |
| `Rendering/RenderSystem.cs` | Made composite passes respect profile settings |
| `Rendering/Lighting/LightingPresets.cs` | Updated Default preset, added Dramatic preset |

## AO Shader Changes

```hlsl
// New parameters
float EdgeFalloffStart;     // 0.6 = start fade at 60% from center
float EdgeFalloffEnd;       // 0.9 = fully faded at 90% from center

// Falloff calculation
float CalculateEdgeFalloff(float2 uv)
{
    float2 centered = uv - 0.5;
    float edgeDist = max(abs(centered.x), abs(centered.y)) * 2.0;
    return 1.0 - smoothstep(EdgeFalloffStart, EdgeFalloffEnd, edgeDist);
}

// Applied in pixel shaders
float edgeFalloff = CalculateEdgeFalloff(uv);
aoFactor = lerp(1.0, aoFactor, edgeFalloff);
```

## Lighting Presets

| Preset | AO | Bounce | Fog | Volumetrics | Use Case |
|--------|-----|--------|-----|-------------|----------|
| **Default** | Off | Off | Off | Off | Crisp gameplay, max visibility |
| **Forest** | 0.35 | 0.35 | 0.02 | Light shafts | Outdoor natural areas |
| **Cave** | 0.6 | 0.2 | 0.08 | Fog | Underground, dark areas |
| **Combat** | 0.45 | 0.25 | Off | Off | Combat encounters |
| **BossArena** | 0.55 | 0.4 | 0.05 | Full | Boss fights, dramatic |
| **Sunset** | 0.4 | 0.35 | 0.03 | Light shafts | Golden hour scenes |
| **Dramatic** | 0.45 | 0.35 | 0.015 | Subtle | Cinematics, max quality |

## GI Feature Summary

### What Each Pass Does

| Pass | Purpose | Performance | When to Use |
|------|---------|-------------|-------------|
| **Light Accumulation** | Core lighting, shadows | Required | Always |
| **Glow** | Bloom-like effect on lit areas | Cheap | Always (subtle) |
| **AO** | Darkens corners/crevices, grounds objects | Medium | Dramatic scenes |
| **Bounce** | Color bleeding, indirect light | Medium | Rich visuals |
| **Volumetric** | Fog, light shafts | Expensive | Atmosphere |

### Localization Options (Future)

1. **Area triggers**: Enable effects in specific zones only
2. **Player-centric**: Only apply within radius of player
3. **Light-centric bounce**: Only propagate near active lights
4. **Quality scaling**: Auto-reduce based on performance

## Verification

1. `lighting profile default` - Crisp, no artifacts
2. `lighting profile dramatic` - Full GI, smooth edge falloff on AO
3. `lighting transition dramatic 2` - Smooth transition works
4. Move player to screen edges - No rectangular artifacts

## Technical Notes

- Edge falloff uses `smoothstep` for natural fade (not linear)
- Rectangular falloff shape matches screen aspect ratio
- Falloff is computed per-pixel in shader (no CPU overhead)
- Profile system allows per-scene/biome lighting without code changes
