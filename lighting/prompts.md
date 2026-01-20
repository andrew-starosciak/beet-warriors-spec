# Global Illumination System - Prompts

## Implementation Prompts

### GI System Core

```
Create the GISystem class with render target management, shader loading,
and per-frame lifecycle methods. Include support for registering lights,
shadow casters, and fog volumes. Implement quality presets and settings.
```

### Occluder Pass

```
Implement the occluder extraction pass that generates an alpha mask from
scene sprites. Use alpha threshold to determine which pixels block light.
Output to an R8 format render target at full resolution.
```

### Shadow Map Generation

```
Create the 1D polar shadow map system using a texture atlas.
For each shadow-casting light, ray-march through the occluder mask
to find distance to nearest blocker at each angle (256 samples per light).
Store distances in R16F format shadow atlas.
```

### Light Accumulation

```
Implement multi-light accumulation shader that samples the shadow atlas
for each light, computes attenuation based on distance and falloff,
and combines all light contributions. Use smoothstep for soft shadow edges.
Support up to 16 lights per frame.
```

### Bounce Lighting

```
Create half-resolution light propagation using iterative flood-fill.
Sample lit pixels from light accumulation pass, then blur/spread
outward with 60% attenuation per iteration. Preserve color information
for color bleeding effects. Run 4 iterations by default.
```

### Ambient Occlusion

```
Implement screen-space ambient occlusion using the occluder mask.
Sample 8 points in a circular pattern around each pixel.
Higher occluder density = more darkening, up to 40% maximum.
Add entity proximity factor for additional depth.
```

### Volumetric Lighting

```
Create half-resolution volumetric fog with light shafts.
Ray-march from camera through scene (16 steps default).
Accumulate fog density and light contribution along ray.
Add noise-based variation for organic appearance.
Support local fog volumes with custom density and color.
```

### Composite Pass

```
Combine all GI buffers with the scene render target.
Apply light buffer multiplicatively, add bounce contribution,
darken by AO factor, and blend volumetrics additively.
Ensure proper order of operations for correct visual result.
```

### Quality Scaling

```
Implement quality preset system with 5 levels (Off, Low, Medium, High, Ultra).
Each preset configures shadow resolution, max lights, bounce iterations,
AO samples, and volumetric ray steps. Support runtime switching
without hitches or memory leaks.
```

### Entity Integration

```
Add IGIEntity interface for entities that participate in GI.
Implement CastsShadow property and GetShadowCaster() method.
Add optional AttachedLight property for entities that emit light.
Register entities with GISystem each frame during Draw phase.
```

### Projectile Lights

```
Extend projectile system to emit light while in flight.
Use weapon data to determine light color, radius, and intensity.
Disable shadow casting for projectiles (performance).
Enable bounce contribution for color bleeding effects.
```

### Muzzle Flash

```
Create temporary point light on weapon fire.
High intensity, small radius, very short duration (50-100ms).
Optional shadow casting for dramatic effect.
Color matches weapon type.
```

### Debug Visualization

```
Add debug overlay mode that renders all intermediate GI buffers.
Display shadow atlas, occluder mask, AO buffer, bounce buffer,
and volumetric buffer in screen corners. Toggle with debug key.
Show per-pass timing information.
```
