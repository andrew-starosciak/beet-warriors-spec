# Playbook: GI Multiplicative Blend Fix

**Date**: 2026-01-21
**Status**: In Progress
**Agent**: lighting

## Problem

The GI system causes a black screen when enabled.

## Root Cause Found ✅

**The black screen was NOT caused by the multiplicative blend formula.**

The actual issue: `CompositeGI()` was trying to composite buffers that were **never rendered**:
- Bounce buffer - not rendered
- AO buffer - not rendered
- Volumetric buffer - not rendered

When multiplying the scene by an empty/black AO buffer → black screen.

## Validation Summary

| Component | Status | Notes |
|-----------|--------|-------|
| Shader loading | ✅ Working | All 6 shaders load |
| Light registration | ✅ Working | Lights registered correctly |
| Light buffer rendering | ✅ Working | Shows ambient + light glow |
| Scene rendering | ✅ Working | Renders without GI |
| Multiplicative blend (Zero/SourceColor) | ✅ Working | Both formulas work |
| Multiplicative blend (DestinationColor/Zero) | ✅ Working | Both formulas work |
| Additive glow pass | ✅ Working | |
| Bounce composite | ❌ Black | Buffer never rendered |
| AO composite | ❌ Black | Buffer never rendered - THIS CAUSED THE BUG |
| Volumetric composite | ❌ Not tested | Buffer never rendered |

## Current State

### RenderGIBuffers() - What's Rendered
```csharp
_giSystem.RenderOccluderPass(_spriteBatch, worldTransform);  // ✅
_giSystem.RenderShadowPass(_spriteBatch);                    // ✅
_giSystem.RenderLightAccumulation(_spriteBatch, worldTransform); // ✅
// Missing: RenderBouncePassGPU, RenderAOPass, RenderVolumetricPass
```

### CompositeGI() - What's Composited
```csharp
// 1. Multiplicative light pass - ✅ WORKS
// 2. Additive glow pass - ✅ WORKS
// 3. Bounce pass - DISABLED (buffer not rendered)
// 4. AO pass - DISABLED (buffer not rendered) - WAS CAUSING BLACK
// 5. Volumetric pass - DISABLED (buffer not rendered)
```

## Next Steps

1. [ ] Add missing render passes to RenderGIBuffers():
   - `_giSystem.RenderBouncePassGPU(_spriteBatch)`
   - `_giSystem.RenderAOPass(_spriteBatch)`
   - `_giSystem.RenderVolumetricPass(_spriteBatch)`

2. [ ] Re-enable composite passes one at a time and test

3. [ ] Remove debug test light from GameplayScene

4. [ ] Clean up any remaining debug code

## Files Modified

| File | Changes |
|------|---------|
| `src/BeetWarriors/Rendering/RenderSystem.cs` | Disabled AO/Bounce/Volumetric composite (temporary) |
| `src/BeetWarriors/Scenes/GameplayScene.cs` | Added debug test light (to be removed) |

## Key Insight

The GI system has two parts:
1. **Render passes** - Fill the buffers (in RenderGIBuffers)
2. **Composite passes** - Apply buffers to scene (in CompositeGI)

Both must be in sync. If you composite a buffer that wasn't rendered, you get black.
