# Passive System - Claude Context

## Purpose

This document provides context for Claude when working on the passive system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/passive-system/design.md` - Design specification
- `specs/passive-system/implementation.md` - Playbook-level progress tracking
- `specs/passive-system/playbooks/` - Execution playbooks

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
2. Save playbook to `specs/passive-system/playbooks/`

## Implementation Notes

- Passives work through the Stats System - they add StatModifiers
- Max 6 passive slots, each passive max level 5
- Passives are the key to weapon evolution (catalyst requirement)
- When leveling up a passive, remove old modifiers before applying new ones
- Regeneration is special - it heals over time, doesn't use stat system

## Common Tasks

### Adding a New Passive

1. Add passive definition to PassiveDatabase
2. Define stat type and value per level
3. Add icon asset
4. If evolution catalyst, add to EvolutionCatalysts mapping
5. Update PassivePool to include new passive

### Implementing Passive Effect

1. Create PassiveEffect with StatType, ModifierType, ValuePerLevel
2. On acquisition, calculate total value = ValuePerLevel × Level
3. Create StatModifier and add to PlayerStats
4. Store source string for later removal

### Implementing Level-Up

1. Check passive.Level < passive.MaxLevel
2. Remove old modifiers (using source string)
3. Increment level
4. Apply new modifiers with updated values
5. Trigger visual/audio feedback

## Performance Considerations

- Passive effects apply via Stats System - no per-frame cost
- Only recalculate stats when passives change
- Regeneration passive needs Update() call each frame
- Keep passive lookup efficient (Dictionary by ID)

## Integration Dependencies

- Stats System: Passives add modifiers, must be implemented first
- Weapon System: Evolution requires checking weapon levels
- Progression System: Passives appear in level-up choices
- Pickup System: Treasure chests trigger evolution
