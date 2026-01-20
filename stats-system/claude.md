# Stats System - Claude Context

## Purpose

This document provides context for Claude when working on the stats system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/stats-system/design.md` - Design specification
- `specs/stats-system/implementation.md` - Playbook-level progress tracking
- `specs/stats-system/playbooks/` - Execution playbooks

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
2. Save playbook to `specs/stats-system/playbooks/`

## Implementation Notes

- Stats system is the foundation - implement this before passive/character systems
- Use dirty flag pattern to avoid recalculating stats every frame
- Stat calculation order: Base + Flat bonuses × Percentage multipliers
- All percentage modifiers stack additively, then apply as single multiplier
- Enforce stat caps to prevent gameplay-breaking values

## Common Tasks

### Adding a New Stat

1. Add enum value to StatType
2. Define default base value in GetDefaultBase()
3. Add any special cap logic in ApplyCaps()
4. Document in design.md stat table
5. Update systems that should use the new stat

### Implementing Stat Modifier

1. Create StatModifier with Stat, Type (Flat/Additive/Multiplicative), Value
2. Add Source string for debugging
3. Call PlayerStats.AddModifier()
4. Ensure isDirty flag is set
5. Final value available via GetStat()

### Debugging Stat Values

1. Check base value from character
2. List all modifiers for that stat (filter by Stat type)
3. Verify calculation: (base + flats) × (1 + sum of additives)
4. Check if caps are being applied

## Performance Considerations

- Cache final stat values - don't recalculate every query
- Use dirty flag to recalculate only when modifiers change
- Avoid LINQ in hot paths - use simple loops
- Stat queries happen frequently (every weapon fire) - must be O(1)

## Integration Dependencies

- Character System: Provides base stats (MaxHP, MoveSpeed, Might, etc.)
- Passive System: Adds modifiers when passives acquired
- Weapon System: Queries stats for damage, cooldown, area, projectile count
- Meta System: Adds permanent modifiers from between-run upgrades
