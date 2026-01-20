# Character System - Claude Context

## Purpose

This document provides context for Claude when working on the character system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/character-system/design.md` - Design specification
- `specs/character-system/implementation.md` - Playbook-level progress tracking
- `specs/character-system/playbooks/` - Execution playbooks

## Implementation Notes

- Characters are data-driven definitions
- Stat mods apply through Stats System on player creation
- Unique abilities hook into game events (kills, damage, etc.)
- Unlocks checked against Meta System on run end

## Common Tasks

### Adding a New Character

1. Create CharacterDefinition with id, name, description
2. Assign starting weapon and sprite
3. Define 2-3 base stat modifications
4. Implement unique PassiveAbility class
5. Define unlock condition
6. Add to CharacterManager's AllCharacters list

### Implementing Passive Ability

1. Extend PassiveAbility base class
2. Override relevant event handlers (OnWeaponAdded, OnEnemyKilled, etc.)
3. For stat-modifying abilities, implement ApplyStats()
4. Mark stats dirty when conditions change

## Integration Dependencies

- Stats System: Characters modify base stats
- Weapon System: Starting weapon assignment
- Meta System: Unlock condition checks
- UI System: Character selection screen
