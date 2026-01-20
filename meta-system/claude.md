# Meta System - Claude Context

## Purpose

This document provides context for Claude when working on the meta system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/meta-system/design.md` - Design specification
- `specs/meta-system/implementation.md` - Playbook-level progress tracking
- `specs/meta-system/playbooks/` - Execution playbooks

## Implementation Notes

- Meta state saved to JSON file in user's local app data
- PowerUps apply through Stats System as permanent modifiers
- Gold earned during runs, affected by Greed stat
- Achievements checked on run end

## Common Tasks

### Adding a PowerUp

1. Add enum value to PowerUpType
2. Create PowerUpDefinition with costs and value
3. Map to StatType in PowerUpTypeToStatType()
4. Add to MetaUpgradeManager.ApplyToPlayer()

### Adding an Achievement

1. Create Achievement with requirement and reward
2. Implement AchievementRequirement subclass
3. Define progress text for UI
4. Add to achievement list
5. Handle reward granting on completion

## Integration Dependencies

- Stats System: PowerUps add permanent modifiers
- Character System: Tracks character unlocks
- UI System: Upgrade menu and achievement display
