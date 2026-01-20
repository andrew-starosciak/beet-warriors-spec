# Wave System - Claude Context

## Purpose

This document provides context for Claude when working on the wave system.

## Key Files

- `engine/src/BeetWarriors/` - Main game source
- `specs/wave-system/design.md` - Design specification
- `specs/wave-system/implementation.md` - Playbook-level progress tracking
- `specs/wave-system/playbooks/` - Execution playbooks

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
2. Save playbook to `specs/wave-system/playbooks/`

## Implementation Notes

- Wave system manages continuous enemy spawning, not discrete waves
- Spawn rate and enemy strength scale with elapsed time
- Use EntityManager to spawn enemies - don't create entities directly
- Boss spawns pause normal spawning temporarily
- Death mode (30+ minutes) drastically increases difficulty

## Common Tasks

### Adding a New Enemy Type to Spawn Tables

1. Define the enemy type in entity system first
2. Add spawn entry to appropriate time-based spawn tables
3. Set weight and spawn count ranges
4. Test spawn frequency at target time ranges

### Creating a New Spawn Pattern

1. Add enum value to SpawnPattern
2. Implement position calculation in GetSpawnPosition
3. Test with various enemy counts
4. Ensure positions stay within valid spawn margins

### Adding a New Boss

1. Define BossDefinition with spawn time and settings
2. Add boss entry to DefaultBosses array
3. Implement boss entity in entity system
4. Create boss warning/intro sequence
5. Test boss spawn timing and fight flow

### Adjusting Difficulty Curve

1. Review spawn rate formula in CalculateSpawnRate
2. Adjust time multipliers for desired intensity
3. Modify EnemyScaling multipliers for stat growth
4. Test at key time checkpoints (5, 10, 20, 30 minutes)

## Performance Considerations

- Spawn timers use accumulator pattern to handle variable deltaTime
- Avoid spawning too many enemies at once (batch over frames if needed)
- Spatial partitioning in entity system handles collision optimization
- Profile spawn rates at 30+ minutes to ensure smooth gameplay

## Integration Dependencies

- EntityManager must be initialized before WaveManager
- Rendering system needs to handle boss warning effects
- Audio system should support intensity-based music changes

## Data-Driven Configuration (B.16)

The wave system uses `game_config.json` for tuning parameters with hot-reload support.

### Config Location
- **JSON**: `src/BeetWarriors/Content/Data/game_config.json`
- **Model**: `src/BeetWarriors/Data/Models/GameConfigData.cs`
- **Manager**: `src/BeetWarriors/Data/ContentDataManager.cs`

### Current Wave Config Section
```json
"waves": {
  "eliteSpawnStartTime": 300,    // 5 minutes
  "deathModeStartTime": 1800,    // 30 minutes
  "clusterSpread": 50            // pixels for cluster spawns
}
```

### Accessing Config in WaveManager
```csharp
// In constructor or LoadConfig method
var config = ContentDataManager.GameConfig.Waves;
_eliteSpawnStartTime = config.EliteSpawnStartTime;
_deathModeStartTime = config.DeathModeStartTime;
_clusterSpread = config.ClusterSpread;
```

### Adding New Config Fields
1. Add property to `WaveConfigData` in `GameConfigData.cs`
2. Add JSON field to `game_config.json`
3. Load in `WaveManager.LoadConfig()`
4. Use the field instead of hardcoded value

### Hot-Reload Support (DEBUG only)
```csharp
#if DEBUG
ContentDataManager.OnDataReloaded += OnDataReloaded;

private void OnDataReloaded(string dataType)
{
    if (dataType == "game_config" || dataType == "all")
    {
        LoadConfig();
    }
}
#endif
```

### Debug Commands
- `reload_config` - Reload game_config.json from disk
- `config_status` - Display current config values
