# Lighting System - GI Fruit Effects Todo

## Context

This todo tracks GI shader extensions needed to support fruit-based lighting effects. Assessment: `/home/a/.claude/plans/precious-conjuring-goblet.md`

**Current GI Capability**: ~60% of basic tier effects achievable today.

**Key Gaps Identified**:
- Shadow tinting (enables 10+ effects)
- Screen-space distortion (enables 8+ effects)
- AO tinting and patterns (enables 6+ effects)
- Light absorption (enables 4+ effects)
- GPU flickering (enables consistent Fire effects)

---

## Current Sprint: Phase 1 - Foundation

### Priority 1: Shadow Tinting [COMPLETED]

Shadow tinting allows colored shadows instead of pure darkening. Critical for Fire (orange-tinted), Ice (blue-tinted), and Conqueror's Haki effects.

- [x] Add `float3 ShadowTint` per-light parameter to `LightAccum.fx` (inside `LightParams` or new `LightShadowParams` array)
- [x] Modify `SampleShadow()` function to output shadow tint color instead of just float
- [x] Update `CalculateLight()` to blend shadow tint into final light contribution
- [x] Add `ShadowTintColor` field to `Light` struct in `Light.cs`
- [x] Update `RenderLightAccumulationGPU()` to pass shadow tint to shader
- [x] Add console command `gi shadowtint` for testing
- [x] Create test case: orange-tinted shadows from fire light source (CreateTorchLight uses orange tint)
- [x] Create test case: blue-tinted shadows from ice light source (configurable via Light.ShadowTintColor)

**Files**:
- `src/BeetWarriors/Content/Effects/LightAccum.fx`
- `src/BeetWarriors/Rendering/Lighting/Light.cs`
- `src/BeetWarriors/Rendering/GISystem.cs`
- `src/BeetWarriors/Debug/LightingCommands.cs`

**Acceptance Criteria**:
- [x] Shadows can be tinted any color per-light
- [x] Default shadow tint is black (current behavior preserved)
- [x] GPU path supports shadow tinting via ShadowTints[] array

---

### Priority 2: GPU Flickering [COMPLETED]

Currently flickering only works in CPU path. Moving to GPU ensures consistent Fire fruit effects at all quality levels.

- [x] Add `float4 LightFlickerParams[MAX_LIGHTS]` uniform to `LightAccum.fx` (x=amount, y=speed, z=seed, w=unused)
- [x] Add `Time` uniform to `LightAccum.fx` for animation
- [x] Create `FlickerLight()` function using sin/noise modulation based on time and seed
- [x] Call `FlickerLight()` in `CalculateLight()` to modulate intensity
- [x] Add `FlickerAmount`, `FlickerSpeed`, `FlickerSeed` fields to `Light` struct
- [x] Update `RenderLightAccumulationGPU()` to pass flicker params and time
- [x] Ensure random seed per-light for non-synchronized flickering (CreateTorchLight uses Random.Shared)
- [x] Add time wrap-around to prevent float precision issues
- [x] Add console command `gi flicker` for testing

**Files**:
- `src/BeetWarriors/Content/Effects/LightAccum.fx`
- `src/BeetWarriors/Rendering/Lighting/Light.cs`
- `src/BeetWarriors/Rendering/GISystem.cs`
- `src/BeetWarriors/Debug/LightingCommands.cs`

**Acceptance Criteria**:
- [x] Flickering works in GPU path
- [x] Each light can have independent flicker seed
- [x] Flicker amount 0 = no flicker (current behavior)

---

### Priority 3: Basic AO Tinting [COMPLETED]

Allow AO to output color instead of grayscale. Enables Ice (blue AO) and Gas (purple AO) effects.

- [x] Add `float3 AOTintColor` uniform to `AO.fx`
- [x] Add `float AOTintStrength` uniform to `AO.fx` (0=grayscale, 1=full tint)
- [x] Modify `AOPixelShader()` to output tinted color when strength > 0
- [x] Modify `AOPixelShaderHQ()` similarly
- [x] Add `AOTintColor` and `AOTintStrength` fields to `GISettings` struct
- [x] Update `RenderAOPassGPU()` to set tint parameters
- [x] Update all quality presets (Off, Low, Medium, High, Ultra) with defaults
- [x] Add console command `gi aotint` for testing
- [x] Verify: CompositeGI multiplicative blend works with colored AO

**Files**:
- `src/BeetWarriors/Content/Effects/AO.fx`
- `src/BeetWarriors/Rendering/GISystem.cs`
- `src/BeetWarriors/Rendering/Lighting/GISettings.cs`
- `src/BeetWarriors/Debug/LightingCommands.cs`

**Acceptance Criteria**:
- [x] AO can be tinted any color via settings
- [x] Default is no tint (grayscale, current behavior preserved)
- [x] Colored AO composes correctly with scene via multiplicative blend

---

## Phase 2: Distortion System [COMPLETED]

### Priority 4: Screen-Space Distortion Shader [COMPLETED]

New shader for heat shimmer, gravity lensing, and time freeze effects.

- [x] Create new file `src/BeetWarriors/Content/Effects/Distortion.fx`
- [x] Add technique `HeatShimmer` - sin wave UV distortion based on position and time
- [x] Add technique `GravityLens` - radial UV distortion toward a point (for Dark fruit)
- [x] Add technique `TimeFreeze` - snapshot + desaturation effect (for Slow fruit)
- [x] Add shader parameters: `Time`, `DistortionStrength`, `DistortionCenter`, `DistortionRadius`
- [x] Add sampler for scene texture input

**Files**:
- `src/BeetWarriors/Content/Effects/Distortion.fx` (new)

**Acceptance Criteria**:
- [x] Heat shimmer creates wavy distortion effect
- [x] Gravity lens pulls pixels toward center point
- [x] All techniques can be applied as post-process

---

### Priority 5: Distortion Render Target and Pass [COMPLETED]

Integrate distortion shader into GI rendering pipeline.

- [x] Add `_distortionBuffer` render target to `GISystem.cs`
- [x] Add `EnableDistortion` field to `GISettings`
- [x] Load distortion shader in `LoadShaders()`
- [x] Create `RenderDistortionPass()` method
- [x] Add distortion sources list similar to `_activeLights`
- [x] Create `DistortionSource` struct (position, type, strength, radius)
- [x] Implement `RegisterDistortionSource()` for per-frame registration
- [x] Apply distortion via `RenderDistortionPass()` and `ApplyDistortion()` methods

**Files**:
- `src/BeetWarriors/Rendering/GISystem.cs`
- `src/BeetWarriors/Rendering/Lighting/GISettings.cs`
- `src/BeetWarriors/Rendering/Lighting/DistortionSource.cs` (new)

**Acceptance Criteria**:
- [x] Distortion sources can be registered per-frame
- [x] Heat shimmer follows fire entities (via RegisterDistortionSource)
- [x] Gravity lens centers on dark fruit vortex position (via RegisterDistortionSource)

---

### Priority 6: Distortion Source Integration [COMPLETED]

Connect distortion effects to fruit ability system.

- [x] Create `IDistortionEmitter` interface with `GetDistortionSource()` method
- [x] Create console command `gi distortion <type> <strength>` for testing
- [ ] Update ability/projectile system to implement `IDistortionEmitter` where needed (deferred to ability system implementation)
- [ ] Add distortion registration to entity update loop (deferred to ability system implementation)
- [ ] Add distortion intensity slider to debug overlay (deferred to debug overlay enhancement)

**Files**:
- `src/BeetWarriors/Rendering/GISystem.cs`
- `src/BeetWarriors/Rendering/Lighting/DistortionSource.cs`
- `src/BeetWarriors/Debug/LightingCommands.cs`

**Acceptance Criteria**:
- [x] Console commands work for testing distortion effects
- [ ] Fire abilities emit heat shimmer (requires ability system integration)
- [ ] Dark abilities emit gravity lensing (requires ability system integration)
- [ ] Distortion follows ability/projectile movement (requires ability system integration)

---

## Integration Tasks [COMPLETED]

These tasks connect completed GI features (Phase 1 and Phase 2) to actual gameplay entities.

### Integration: Phase 1 Effects [COMPLETED]

Connect shadow tinting, GPU flickering, and AO tinting to gameplay systems.

- [x] Add optional Light field to Bullet class for projectile lighting
  - Added `Light? AttachedLight` property to `Bullet` class
  - Auto-register attached lights in GameplayScene's light registration loop
  - Auto-unregister when bullet is destroyed/pooled (via OnDespawn reset)
  - Files: `src/BeetWarriors/Bullets/Bullet.cs`, `src/BeetWarriors/Scenes/GameplayScene.cs`

- [x] Create fire projectile lighting profile
  - Orange base color (#FF6B00), radius 40, intensity 0.6
  - Enable flickering: amount 0.3, speed 8.0
  - Orange shadow tint (#FF4500, 40% strength)
  - Created `LightingProfiles.FireProjectile()` and `FireProjectileScaled()` factory methods
  - Files: `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs`

- [x] Create ice projectile lighting profile
  - Blue base color (#4DCCFF), radius 35, intensity 0.4
  - Minimal flicker: amount 0.05, speed 2.0
  - Blue shadow tint (#1E90FF, 30% strength)
  - Created `LightingProfiles.IceProjectile()` and `IceProjectileScaled()` factory methods
  - Files: `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs`

- [x] Connect biome LightingProfile AO tint to GISettings
  - Added `AOTintColor` and `AOTintStrength` fields to LightingProfile
  - Added conversion in `ToGISettings()` method
  - Added Lerp support for smooth transitions
  - Created ice_biome (blue AO) and poison_biome (purple AO) presets
  - Files: `src/BeetWarriors/Rendering/Lighting/LightingProfile.cs`, `src/BeetWarriors/Rendering/Lighting/LightingPresets.cs`

- [x] Enhance player AttachedLight with Phase 1 features
  - Player now uses `LightingProfiles.PlayerLight()` for customizable glow
  - Added `SetActiveAbilityType()` method for ability-based light customization
  - Supports fire, ice, electric, poison, dark ability types
  - Files: `src/BeetWarriors/Entities/Player.cs`, `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs`

- [x] Added elemental bullet spawning methods to BulletManager
  - `SpawnFireBullet()` - fire light + heat shimmer distortion
  - `SpawnIceBullet()` - ice light
  - `SpawnDarkBullet()` - dark light + gravity lens distortion
  - `SpawnElectricBullet()` - crackling electric light
  - `SpawnNuclearBullet()` - green poison glow
  - Files: `src/BeetWarriors/Bullets/BulletManager.cs`

**Acceptance Criteria**:
- [x] Fire projectiles emit orange flickering light with orange-tinted shadows
- [x] Ice projectiles emit steady blue light with blue-tinted shadows
- [x] Biome changes update AO tint color smoothly (via LightingProfile.Lerp)
- [x] Player light reflects equipped ability type

---

### Integration: Phase 2 Effects [COMPLETED]

Connect distortion effects to gameplay projectiles and abilities.

- [x] Make Bullet class implement IDistortionEmitter interface
  - Added `IDistortionEmitter` implementation to `Bullet` class
  - Added `DistortionType? EmittedDistortionType` property (null = no distortion)
  - Added distortion parameters: strength, radius, frequency, speed
  - Return `DistortionSource` from `GetDistortionSource()` based on bullet type
  - Files: `src/BeetWarriors/Bullets/Bullet.cs`

- [x] Add heat shimmer distortion to fire projectiles
  - Fire bullets emit `DistortionType.HeatShimmer` via `LightingProfiles.ConfigureFireDistortion()`
  - Distortion follows projectile position each frame (synced via GetDistortionSource)
  - Intensity and radius scale with projectile damage
  - Files: `src/BeetWarriors/Bullets/Bullet.cs`, `src/BeetWarriors/Rendering/Lighting/LightingProfiles.cs`

- [x] Add distortion registration loop to GameplayScene
  - Iterates all active player and enemy bullets that emit distortion
  - Calls `GISystem.RegisterDistortionSource()` for each emitting bullet
  - Placed alongside existing light registration in Draw loop
  - Files: `src/BeetWarriors/Scenes/GameplayScene.cs`

- [x] Add distortion test case to GITestGame
  - Moving projectile with heat shimmer or gravity lens distortion
  - Keyboard controls: D toggle distortion, G cycle mode, X view buffer
  - Projectile distortion active when mode > 0 and P pressed
  - Mouse position also shows distortion for testing
  - Files: `examples/GITest/GITestGame.cs`

**Acceptance Criteria**:
- [x] Fire projectiles create visible heat shimmer effect as they travel
- [x] Distortion smoothly follows projectile movement
- [x] Multiple projectiles create independent distortion sources
- [x] GITestGame demonstrates distortion with moving entity

---

## Phase 3: Advanced Effects

### Priority 7: Light Absorption (Anti-Light)

Subtractive light blending for Dark fruit vortex and Shadow fruit effects.

- [ ] Add `LightBlendMode` enum (Additive, Subtractive) to `GISystem.cs`
- [ ] Add `BlendMode` field to `Light` struct
- [ ] Modify `CalculateLight()` in `LightAccum.fx` to handle subtractive lights
- [ ] Subtractive lights reduce ambient/other light instead of adding
- [ ] Add second light accumulation pass for subtractive lights if needed
- [ ] Test: Dark fruit vortex that absorbs surrounding light
- [ ] Test: Shadow fruit creating darkness zones

**Files**:
- `src/BeetWarriors/Content/Effects/LightAccum.fx`
- `src/BeetWarriors/Rendering/GISystem.cs`

**Acceptance Criteria**:
- Subtractive lights create dark regions
- Darkness can reduce ambient light below base level
- No visual artifacts at light boundary transitions

---

### Priority 8: AO Patterns

Grid, web, and crack patterns for Op, String, and awakened effects.

- [ ] Add `AOPatternMode` enum (None, Grid, Web, Cracks, Custom)
- [ ] Add `AOPatternTexture` sampler to `AO.fx`
- [ ] Add `AOPatternIntensity` and `AOPatternScale` uniforms
- [ ] Create technique `PatternedAO` that multiplies pattern with AO
- [ ] Generate procedural grid pattern in shader (for Op fruit)
- [ ] Generate procedural web pattern (for String fruit)
- [ ] Add pattern parameters to `GISettings`
- [ ] Test: Op fruit Room creates visible grid pattern

**Files**:
- `src/BeetWarriors/Content/Effects/AO.fx`
- `src/BeetWarriors/Rendering/Lighting/GISettings.cs`

**Acceptance Criteria**:
- Grid pattern visible in Op fruit Room ability area
- Web pattern visible for String fruit cage effects
- Pattern intensity configurable per-scene

---

### Priority 9: Shadow Bending

Curve shadows toward a point for Conqueror's Haki and Dark awakened effects.

- [ ] Add `ShadowBendPoint` uniform to `LightAccum.fx` (world position)
- [ ] Add `ShadowBendStrength` uniform (0 = no bend, 1 = full bend)
- [ ] Modify `SampleShadow()` to offset sample angle toward bend point
- [ ] Calculate bend amount based on distance from bend point
- [ ] Add `ShadowBendPoint` and `ShadowBendStrength` to `GISettings` or per-frame params
- [ ] Expose via console command `gi shadowbend <x> <y> <strength>`
- [ ] Test: Conqueror's Haki causes shadows to bend toward user

**Files**:
- `src/BeetWarriors/Content/Effects/LightAccum.fx`
- `src/BeetWarriors/Rendering/GISystem.cs`

**Acceptance Criteria**:
- Shadows visibly curve toward bend point
- Effect falloff with distance from bend center
- Can be activated/deactivated per-frame

---

## Phase 4: Polish

### Priority 10: Shadow Freezing

Snapshot and freeze shadow state for Slow fruit effects.

- [ ] Add `_shadowSnapshotBuffer` render target to store frozen shadows
- [ ] Add `FreezeState` enum (Normal, Frozen, Transitioning)
- [ ] Implement `FreezeShadows()` method - copies current shadow atlas to snapshot
- [ ] Implement `UnfreezeShadows()` method - resumes live shadow updates
- [ ] When frozen, sample from snapshot instead of live shadow atlas
- [ ] Add freeze/unfreeze blend transition
- [ ] Test: Slow fruit ability freezes all shadows in place

**Files**:
- `src/BeetWarriors/Rendering/GISystem.cs`
- `src/BeetWarriors/Content/Effects/LightAccum.fx`

**Acceptance Criteria**:
- Shadows freeze in place when activated
- Smooth transition when unfreezing
- Moving lights still update but shadows stay frozen

---

### Priority 11: Particle Integration Hooks

Allow particle system to interact with GI for full visual polish.

- [ ] Create `ILightEmitter` interface for particles that emit light
- [ ] Create `IShadowCaster` interface for particles that cast shadows
- [ ] Add particle registration points in GI update
- [ ] Implement light emission from fire/explosion particles
- [ ] Implement shadow casting from smoke/debris particles
- [ ] Add particle-to-volumetric fog interaction

**Files**:
- `src/BeetWarriors/Rendering/GISystem.cs`
- Integration with particle system TBD

**Acceptance Criteria**:
- Fire particles emit dynamic point lights
- Smoke particles cast soft shadows
- Particles contribute to volumetric fog density

---

### Priority 12: Event Horizon Rendering (Dark Awakened)

Full black hole visual for Dark fruit awakened form.

- [ ] Create dedicated technique in `Distortion.fx` for event horizon
- [ ] Implement circular cutout with hard edge (event horizon boundary)
- [ ] Add extreme radial distortion at boundary (gravitational lensing)
- [ ] Render black center (no light escapes)
- [ ] Add accretion disk glow effect at boundary
- [ ] Combine with light absorption for complete effect

**Files**:
- `src/BeetWarriors/Content/Effects/Distortion.fx`
- `src/BeetWarriors/Rendering/GISystem.cs`

**Acceptance Criteria**:
- Black circular void at center
- Visible light bending at boundary
- Glow effect at accretion disk

---

## Completed

- [x] GISystem core class with render targets and settings
- [x] GISettings struct with quality presets (Off, Low, Medium, High, Ultra)
- [x] All 6 shaders compile and load (ShadowMap, LightAccum, Bounce, AO, Volumetric, Composite)
- [x] LightAccum GPU path verified working
- [x] GPU passes for Bounce, AO, Volumetric, Shadow
- [x] Fix CompositeGI multiplicative blend state (black screen bug)
- [x] Enable GI by default in GameplayScene with Medium quality
- [x] Fix GI black screen on game start (frame timing bug)
- [x] Configurable ambient color in LightAccum.fx
- [x] AmbientColor and AmbientIntensity in GISettings

---

## Dependencies

**Prerequisite Work** (from Lighting Profile phase):
- [x] LightingProfile data structure
- [x] LightingPresets static class
- [x] LightingManager integration

**Blocked By**:
- Distortion effects (Phase 2) can start after Phase 1 foundation complete
- Advanced effects (Phase 3) require distortion system
- Particle integration (Phase 4) requires particle system hooks

---

## Effort Estimates

| Phase | Priority | Effort | Unlocks |
|-------|----------|--------|---------|
| 1 | Shadow Tinting | 4-6 hours | 10+ fruit effects |
| 1 | GPU Flickering | 2-3 hours | Fire consistency |
| 1 | AO Tinting | 2-3 hours | 6+ biome/fruit effects |
| 2 | Distortion Shader | 6-8 hours | Heat shimmer, gravity lens |
| 2 | Distortion Integration | 4-6 hours | Full distortion pipeline |
| 3 | Light Absorption | 4-6 hours | Dark/Shadow fruits |
| 3 | AO Patterns | 3-4 hours | Op/String fruits |
| 3 | Shadow Bending | 4-6 hours | Conqueror's Haki |
| 4 | Shadow Freezing | 3-4 hours | Slow fruit |
| 4 | Particle Integration | 6-8 hours | Full visual polish |

**Total Estimated**: 38-54 hours across all phases

---

## Technical Reference

### Data-Driven GI Profile Example

Fruit GI effects should be configurable via JSON. Example structure:

```json
{
  "devilFruits": {
    "fire": {
      "gi": {
        "basic": {
          "shadows": { "radius": 60, "softness": 0.4, "flicker": true },
          "lightAccum": { "color": "#FF6B00", "radius": 50, "intensity": 0.5 },
          "bounce": { "color": "#FF4500", "intensity": 0.3, "iterations": 2 },
          "ao": { "multiplier": 0.5 },
          "volumetric": { "distortion": 0.02, "fogDensity": 0.05 }
        },
        "awakened": {
          "shadows": { "globalTint": "#FF4500", "pulse": 0.8 },
          "lightAccum": { "playerRadius": 200, "intensity": 1.2 },
          "bounce": { "override": "#FF4500", "intensity": 0.8 },
          "ao": { "invert": true, "tint": "#FF450040" },
          "volumetric": { "globalDistortion": 0.03, "abilityShaft": true }
        }
      }
    }
  }
}
```

This maps directly to `GISettings` and `LightingProfile` extensions.

### Shader Parameter Quick Reference

**LightAccum.fx (new parameters needed)**:
```hlsl
float3 ShadowTint[MAX_LIGHTS];     // Per-light shadow color
float4 FlickerParams[MAX_LIGHTS]; // x=amount, y=speed, z=seed, w=unused
float Time;                        // Animation time
float2 ShadowBendPoint;           // World position for shadow bending
float ShadowBendStrength;         // 0-1 bend intensity
```

**AO.fx (new parameters needed)**:
```hlsl
float3 AOTintColor;               // Colored AO output
bool UseAOTint;                   // Enable color mode
int AOPatternMode;                // Pattern type enum
sampler2D AOPatternTexture;       // Custom pattern
float AOPatternIntensity;         // Pattern strength
float AOPatternScale;             // Pattern UV scale
```

**Distortion.fx (new file)**:
```hlsl
sampler2D SceneTexture;           // Scene to distort
float Time;                       // Animation time
float DistortionStrength;         // Effect intensity
float2 DistortionCenter;          // Screen-space center point
float DistortionRadius;           // Effect radius
```

### Effect Coverage by Fruit

| Fruit | Phase 1 | Phase 2 | Phase 3 | Phase 4 |
|-------|---------|---------|---------|---------|
| Fire | Flicker, Tint | Shimmer | - | Particles |
| Ice | Tint, AO Tint | - | - | Particles |
| Dark | - | Gravity Lens | Absorption, Bend | Event Horizon |
| Slow | - | Time Freeze | - | Shadow Freeze |
| Op | - | - | AO Grid | - |
| String | - | - | AO Web | - |
| Nuclear | Flicker | Shimmer | - | Particles |
| Conqueror's | Tint | - | Bend | - |
