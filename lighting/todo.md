# Global Illumination System - TODO

## Current Phase: Entity Integration & Quality Validation

### Completed
- [x] GISystem core class with render targets and settings
- [x] GISettings struct with quality presets (Off, Low, Medium, High, Ultra)
- [x] ShadowMap.fx shader (1D polar shadow maps, 128-step ray march)
- [x] LightAccum.fx shader (GPU multi-light accumulation with shadows)
- [x] Bounce.fx shader (light propagation - Downsample, Propagate, PropagateHQ, PropagateGaussian techniques)
- [x] AO.fx shader (ambient occlusion - BasicAO, HighQualityAO techniques)
- [x] Volumetric.fx shader (fog and light shafts - Fog, LightShafts, VolumetricCombined techniques)
- [x] Composite.fx shader (final composition with all buffers)
- [x] SpriteBatch-compatible shader design
- [x] Debug techniques in LightAccum.fx
- [x] GI test scene for shader iteration
- [x] All 6 shaders compile and load successfully
- [x] LightAccum GPU path verified working in GITest scene
- [x] GPU Bounce pass integration (RenderBouncePassGPU with ping-pong buffers)
- [x] GPU AO pass integration (RenderAOPassGPU with screen-space occlusion)
- [x] GPU Volumetric pass integration (RenderVolumetricPassGPU with fog + light shafts)
- [x] GPU Shadow pass integration (RenderShadowPassGPU with 1D polar maps)
- [x] Fix Bounce.fx, ShadowMap.fx, Composite.fx for SpriteBatch compatibility (remove custom vertex shaders)
- [x] Verify all GI buffers working in test scene (Shadow Atlas, Bounce, AO, Volumetric)

### Remaining Work

#### Entity Integration
- [ ] IGIEntity interface for shadow-casting entities
- [ ] Entity shadow caster registration hooks in Player, Enemy classes
- [ ] Add player light that follows the player
- [ ] Projectile light emission (muzzle flash, trails)
- [ ] Weapon system light hooks

#### Full Composite Pass
- [ ] Enable full GPU composite with all buffers
- [ ] Implement feature toggles in composite shader
- [ ] Add blend strength parameters
- [ ] Performance profiling

#### Debug & Polish
- [ ] Debug visualization overlay (show individual buffers)
- [ ] Runtime quality switching validation
- [ ] Frame timing and performance monitoring
- [ ] Document API for game code integration

## Next Actions

1. **Immediate**: Add player light to main game
2. **Short-term**: Implement shadow casters for entities
3. **Medium-term**: Quality presets validation
4. **Polish**: Performance profiling and optimization

## Technical Notes

### Shader Parameter Reference

**Bounce.fx**:
- `SourceTexture`: Input texture (light buffer or previous bounce)
- `TexelSize`: float2 - 1.0 / buffer dimensions
- `Attenuation`: float - 0.6 per iteration
- `SpreadPixels`: int - increases 1-4 per iteration

**AO.fx**:
- `OccluderMask`: register(s0) - alpha channel indicates solids
- `TexelSize`: float2
- `MaxDarkening`: float - default 0.4
- `SampleCount`: int - 8 for basic, 16 for HQ
- `SampleRadius`: float - pixels

**Volumetric.fx**:
- `LightBuffer`: register(s0)
- `OccluderMask`: register(s1)
- `NoiseTexture`: register(s2) - optional
- `TexelSize`, `GlobalFogDensity`, `FogColor`, `Time`, `RaySteps`
- `LightPosition`, `LightShaftDensity`, `LightShaftDecay`
- `FogVolume0-3`: float4 (xy=pos, z=radius, w=density)

**ShadowMap.fx**:
- `LightPosition`: float2 - screen space
- `LightRadius`: float
- `ShadowMapResolution`: int
- `OccluderTextureSize`: float2
- `OccluderTexture`: sampler

### Test Scene
```bash
./examples/GITest/run.sh
```

Controls:
- **Space**: Toggle GPU/CPU shader
- **Tab**: Toggle raw buffer view
- **S**: Toggle shadows
- **B**: Toggle bounce lighting
- **A**: Toggle ambient occlusion
- **V**: Toggle volumetric effects
- **1-4**: Change light color
- **Up/Down**: Adjust radius
- **Mouse**: Position light
