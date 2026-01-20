# Pickup System - Claude Context

## Purpose

This document provides context for Claude when working on the pickup system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/pickup-system/design.md` - Design specification
- `specs/pickup-system/implementation.md` - Playbook-level progress tracking
- `specs/pickup-system/playbooks/` - Execution playbooks

## Implementation Notes

- Use object pooling - preallocate ~1000 pickup slots
- Magnetization based on Magnet stat from Stats System
- Collection is separate from magnetization (need to touch pickup)
- Treasure chests are the evolution trigger mechanism
- XP values scale with enemy type and game time

## Common Tasks

### Spawning Pickups

1. Call PickupPool.Spawn() with type, position, value
2. Apply random velocity spread for natural feel
3. Set lifetime (60 seconds default)
4. Pool handles finding inactive slot

### Implementing Magnetism

1. Each frame, check distance to player vs Magnet stat
2. Within radius: set IsMagnetized = true
3. Magnetized pickups accelerate toward player
4. Non-magnetized pickups have friction slowdown

### Implementing Collection

1. Check distance to player (16 pixel radius)
2. Switch on PickupType for appropriate action
3. XP → AddXP to progression system
4. Health → Heal player
5. Magnet → Magnetize all XP pickups
6. Chest → Try evolution, else bonus reward

## Performance Considerations

- Struct-based pickups for cache efficiency
- Distance checks use squared magnitude (avoid sqrt)
- Single-pass update loop for all pickups
- Pool avoids allocations during gameplay

## Integration Dependencies

- Entity System: Triggers drops on enemy death
- Stats System: Magnet radius query
- Progression System: XP addition
- Weapon System: Evolution trigger
- Passive System: Evolution catalyst check
