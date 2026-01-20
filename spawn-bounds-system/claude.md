# Spawn Bounds System - Claude Context

## Purpose

This document provides context for Claude when working on the spawn bounds system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/spawn-bounds-system/design.md` - Design specification
- `specs/spawn-bounds-system/implementation.md` - Playbook-level progress tracking
- `specs/spawn-bounds-system/playbook/` - Execution playbooks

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
2. Save playbook to `specs/spawn-bounds-system/playbook/`

## Implementation Notes

- Spawn bounds depends on camera system being implemented first
- Zone calculations update every frame (cache in Update())
- Despawn distance should be larger than spawn distance (hysteresis)
- Boss spawn validation prevents unfair instant damage scenarios

## Common Tasks

### Getting Enemy Spawn Positions

1. Call spawnBounds.GetSpawnPosition(random) for single enemy
2. Call spawnBounds.GetSpawnPositions(count, random) for wave
3. Positions are just outside visible area, clamped to world

### Checking If Entity Should Despawn

1. Call spawnBounds.ShouldDespawn(position)
2. Returns true if outside despawn zone
3. Remove entity from entity list

### Optimizing Rendering with Culling

1. Before drawing: check spawnBounds.IsOnScreen(position)
2. Skip draw call if false
3. Significant performance gain with 200+ entities

### Validating Boss Spawn

1. Call spawnBounds.GetBossSpawnPosition(playerPos, random)
2. Or check manually with IsValidBossSpawnPosition()
3. Ensures boss spawns away from player

## Performance Considerations

- Update zones once per frame, cache results
- Use Rectangle.Contains() for fast point tests
- Despawn check is O(1) per entity
- Don't recalculate zones mid-frame

## Integration Dependencies

- Camera System: Provides visible bounds
- Wave System: Requests spawn positions
- Entity System: Uses despawn and culling queries
- Bullet System: Uses projectile bounds checking
