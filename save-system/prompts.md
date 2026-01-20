# Save System - Prompts

### Data Structures
```
Create SaveData class with Version, LastPlayed, TotalPlayTime.
Create UnlockData class for characters, weapons, passives, stages.
Create ProgressionData class for Gold and PowerUps dictionary.
Create StatisticsData class for run statistics.
Add [Serializable] attributes.
```

### Save/Load
```
Create SaveManager static class.
Implement Save() using JsonSerializer.Serialize.
Implement Load() using JsonSerializer.Deserialize.
Use LocalApplicationData for save path.
Handle exceptions with fallback to defaults.
```

### Event Integration
```
Subscribe to RunEndedEvent for auto-save.
Update statistics on run end.
Add gold earned to progression.
Call SaveManager.Save() after updates.
```

### Migration
```
Implement MigrateIfNeeded() for version updates.
Check Data.Version against current version.
Apply migrations in order.
Update Version after migration.
```
