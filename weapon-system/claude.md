# Weapon System - Claude Context

## Purpose

This document provides context for Claude when working on the weapon system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/weapon-system/design.md` - Design specification
- `specs/weapon-system/implementation.md` - Playbook-level progress tracking
- `specs/weapon-system/playbooks/` - Execution playbooks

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
2. Save playbook to `specs/weapon-system/playbooks/`

## Implementation Notes

- Weapons auto-fire on cooldown - no manual input required
- Use struct-based projectiles from the projectile system for efficiency
- Max 6 weapon slots and 6 passive slots per player
- Evolution requires max level weapon + max level matching passive
- Treasure chests can trigger evolution if conditions are met

## Common Tasks

### Adding a New Weapon

1. Create weapon class inheriting from Weapon base
2. Define base stats (damage, cooldown, area, projectiles)
3. Implement Fire method with weapon-specific behavior
4. Add level scaling logic
5. Define evolution pairing (weapon + passive)
6. Add weapon icon and audio

### Adding a New Passive Item

1. Create passive item with stat modifiers
2. Define per-level stat increases
3. Add to passive pool for upgrade selection
4. Link to weapon for evolution system if applicable

### Implementing Weapon Behavior

1. Melee weapons: Create hitbox, check overlapping enemies, apply damage
2. Projectile weapons: Spawn projectiles via projectile system
3. Orbital weapons: Maintain position relative to player, rotate over time
4. Area weapons: Create persistent damage zones with duration

### Implementing Evolution

1. Check CanEvolve conditions (weapon level 8, passive level 5)
2. Create evolved weapon with enhanced stats and effects
3. Replace base weapon with evolved version
4. Play evolution effect and audio

## Performance Considerations

- Weapons update every frame - keep Fire logic efficient
- Batch projectile spawns for spread/burst weapons
- Use object pooling for projectiles (handled by projectile system)
- Minimize allocations in hot paths (cooldown checks, firing)

## Integration Dependencies

- Projectile System: Weapons spawn projectiles for most attacks
- Entity System: Player entity holds weapon/passive slots
- Rendering: Weapon effects need visual feedback
- Audio: Each weapon needs distinct fire sounds
