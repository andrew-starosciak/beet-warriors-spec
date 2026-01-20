# Viewport System - Claude Context

## Purpose

This document provides context for Claude when working on the viewport system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/viewport-system/design.md` - Design specification
- `specs/viewport-system/implementation.md` - Playbook-level progress tracking
- `specs/viewport-system/playbook/` - Execution playbooks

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
2. Save playbook to `specs/viewport-system/playbook/`

## Implementation Notes

- Viewport system is foundational - implement before camera system
- Use MonoGame's RenderTarget2D for virtual resolution rendering
- SamplerState.PointClamp is critical for pixel-perfect upscaling
- Viewport calculations run on window resize, not every frame

## Common Tasks

### Setting Up Virtual Resolution

1. Create RenderTarget2D at 384x216
2. All game rendering goes to this target
3. Final step: draw target to screen scaled

### Handling Window Resize

1. Capture new screen dimensions
2. Calculate scale factor (min of width/height scale)
3. Compute letterbox/pillarbox offset
4. Store new viewport rectangle

### Converting Mouse Coordinates

1. Get raw screen position from input
2. Subtract viewport offset (letterbox area)
3. Divide by scale factor
4. Result is virtual game coordinate

### Debugging Viewport Issues

1. Check if render target is set correctly
2. Verify SamplerState.PointClamp is used
3. Log viewport rectangle and scale factor
4. Test at various window sizes

## Performance Considerations

- Viewport calculation is cheap - only on resize
- Render target draw is single quad - very fast
- No per-frame overhead from viewport system

## Integration Dependencies

- Camera System: Uses virtual bounds for world-to-screen
- Input System: Needs coordinate conversion for mouse
- UI System: Renders at virtual resolution
- Rendering System: Uses viewport for final output
