# Progression System - Claude Context

## Purpose

This document provides context for Claude when working on the progression system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/progression-system/design.md` - Design specification
- `specs/progression-system/implementation.md` - Playbook-level progress tracking
- `specs/progression-system/playbooks/` - Execution playbooks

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
2. Save playbook to `specs/progression-system/playbooks/`

## Implementation Notes

- XP curve has piecewise linear formula with milestone spikes
- Growth stat multiplies XP gain - query from Stats System
- Luck affects 4th option slot chance (10% per Luck point)
- Level-ups for owned items have higher weight than new items
- Banished items stored in HashSet for O(1) lookup
- Reroll/Banish counts are per-run, persist across level-ups

## Common Tasks

### Implementing XP Addition

1. Get raw XP amount from pickup
2. Multiply by Growth stat from player
3. Add to CurrentXP
4. While CurrentXP >= XPToNextLevel: level up
5. On level up, recalculate XPToNextLevel

### Implementing Option Generation

1. Build pool from available weapons and passives
2. Filter out banished items
3. Apply weights (level-ups = 2.0, new items = 1.0)
4. Determine option count (3, or 4 if Luck check passes)
5. Select weighted random without replacement

### Implementing Reroll

1. Check RerollsRemaining > 0
2. Decrement count
3. Regenerate options with same rules
4. Play reroll feedback

### Implementing Banish

1. Check BanishesRemaining > 0
2. Add selected option's ID to BanishedItems set
3. Decrement count
4. Remove option from current display
5. Play banish feedback

## Performance Considerations

- Pool building happens once per level-up, not performance critical
- Banished items in HashSet for fast lookup
- XP curve is simple math, very fast
- Weighted random is O(n) with small n, acceptable

## Integration Dependencies

- Stats System: Query Growth and Luck stats
- Weapon System: Get weapon list, check slots, apply weapon upgrades
- Passive System: Get passive list, check slots, apply passive upgrades
- Pickup System: Calls AddXP when XP orbs collected
- UI System: Displays level-up overlay and options
