# Camera System - Claude Context

## Purpose

This document provides context for Claude when working on the camera system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/camera-system/design.md` - Design specification
- `specs/camera-system/implementation.md` - Playbook-level progress tracking
- `specs/camera-system/playbook/` - Execution playbooks

## Before Creating a Playbook

1. Read `implementation.md` to check current progress
2. Skip playbooks already marked `[x] Complete`
3. Start with the next `[ ] Pending` playbook in sequence
4. Check "Remaining Work" section for scope

## After Playbook Execution

1. Update `implementation.md`:
   - Mark playbook `[x] Complete` with date
   - Increment progress counter
   - Move completed items from "Remaining Work" to "Completed Work"
2. Save playbook to `specs/camera-system/playbook/`

## Implementation Notes

- Camera system depends on viewport-system being implemented first
- Use MonoGame's Matrix for transform (not manual calculations)
- SpriteBatch.Begin() accepts transformMatrix parameter
- Player follow should be instant (no lerp) for bullet heaven genre
- Shake uses squared trauma for exponential falloff feel

## Common Tasks

### Setting Up Camera Transform

1. Create transform matrix: translate to origin, scale, rotate, translate to center
2. Pass matrix to SpriteBatch.Begin(transformMatrix: camera.GetTransformMatrix())
3. All world-space sprites automatically transformed

### Adding Screen Shake

1. Call camera.AddTrauma(amount) where amount is 0.0 to 1.0
2. Small values (0.1-0.2) for minor events
3. Large values (0.5-0.8) for major events
4. System handles decay automatically

### Converting Coordinates

1. World to screen: camera.WorldToScreen(worldPos)
2. Screen to world: camera.ScreenToWorld(screenPos)
3. For mouse input: convert screen mouse position to world coordinates
4. For damage numbers: convert entity world position to screen for UI

### Debugging Camera Issues

1. Check if transform matrix is being applied to SpriteBatch
2. Verify world bounds are set correctly
3. Log camera position and visible bounds
4. Test with zoom = 1.0 first before testing zoom features

## Performance Considerations

- Transform matrix calculated once per frame (dirty flag)
- Shake noise calculation is lightweight
- GetVisibleWorldBounds() can be cached if called multiple times per frame

## Integration Dependencies

- Viewport System: Provides virtual resolution for calculations
- Entity System: Player position for follow target
- Spawn Bounds System: Uses visible bounds for spawn calculations
- Rendering System: Uses transform matrix for world drawing
