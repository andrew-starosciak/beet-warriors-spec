# Entity System - Claude Context

## Purpose

This document provides context for Claude when working on the entity system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/entity-system/design.md` - Design specification
- `specs/entity-system/implementation.md` - Playbook-level progress tracking
- `specs/entity-system/playbooks/` - Execution playbooks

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
2. Save playbook to `specs/entity-system/playbooks/`

## Implementation Notes

- Designed for bullet heaven with many simple enemies (200+)
- Use object pooling for enemies and pickups to avoid GC pressure
- Player has larger hitbox than bullet hell games (~12-16 pixels)
- Invincibility frames prevent rapid damage stacking
- Pickups magnetize within collection radius before being collected

## Common Tasks

### Adding a New Enemy Type

1. Add enum value to EnemyType
2. Define stats in enemy stats table (HP, speed, damage, XP)
3. Implement enemy-specific behavior in Update if needed
4. Add to spawn tables in wave system
5. Create sprite and visual effects

### Adding a New Pickup Type

1. Add enum value to PickupType
2. Implement Collect behavior for player interaction
3. Add drop entry to relevant drop tables
4. Create pickup sprite and collection effect

### Implementing Enemy Behavior

1. Basic enemies: Move toward player position
2. Ranged enemies: Add attack cooldown and projectile firing
3. Elites: Add visual glow effect and special abilities
4. Tanks: Slower movement but higher knockback resistance

### Implementing Boss Behavior

1. Create boss class with phase system
2. Define attacks list with cooldowns
3. Implement phase transitions based on HP thresholds
4. Add minion spawning capability
5. Handle death with significant loot drops

## Performance Considerations

- Profile with 200+ enemies before optimizing
- Use struct-based entity data where possible for cache efficiency
- Spatial partitioning handles collision optimization
- Pool enemies and pickups - never allocate during gameplay
- Batch sprite draws by texture for rendering efficiency

## Integration Dependencies

- Wave System: Spawns enemies via EntityManager
- Weapon System: Player holds weapon and passive slots
- Projectile System: Handles collision between projectiles and entities
- Rendering: Entities provide sprite, position, and effects for drawing
