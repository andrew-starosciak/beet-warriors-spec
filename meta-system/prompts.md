# Meta System - Prompts

## Implementation Prompts

### Initial Setup
```
Create MetaProgressionState class with gold, powerups, unlocks, achievements.
Create lifetime statistics fields (TotalRuns, TotalKills, etc.).
Create save file path using LocalApplicationData.
```

### PowerUp Definitions
```
Create PowerUpType enum with all upgrade types.
Create PowerUpDefinition with costs and values per level.
Define all 11 PowerUps with appropriate scaling.
```

### PowerUp System
```
Implement GetUpgradeCost() returning cost for next level.
Implement GetTotalBonus() returning cumulative bonus.
Implement CanAfford() checking gold vs cost.
Implement Purchase() deducting gold and incrementing level.
```

### Apply PowerUps
```
Implement ApplyToPlayer() adding StatModifiers for all purchased upgrades.
Map PowerUpType to StatType correctly.
Use Additive type for percentage bonuses, Flat for flat bonuses.
Set source string to "PowerUp: {type}" for debugging.
```

### Achievement System
```
Create Achievement class with requirement and reward.
Implement KillCountRequirement with total kills check.
Implement SurvivalTimeRequirement with longest survival check.
Implement AchievementReward with type and target ID.
```

### Run Statistics
```
Create RunStatistics class capturing run data.
Implement OnRunEnd() updating lifetime stats.
Add gold earned to meta state.
Check achievements after stats update.
```

### Save/Load
```
Implement Save() serializing state to JSON file.
Implement Load() deserializing or creating default state.
Use platform-appropriate save directory.
Handle missing/corrupt save file gracefully.
```

### Meta UI Integration
```
Create upgrade shop menu showing all PowerUps.
Display current level, next cost, max indicator.
Create achievement screen with progress bars.
Create run statistics display for death screen.
```
