# Achievement System - Prompts

### Definitions
```
Create Achievement class with Id, Name, Description, Type, Target.
Create AchievementType enum (Instant, Progress, Stat).
Load achievement definitions from JSON or code.
```

### Tracking
```
Create progress dictionary for incremental achievements.
Implement IncrementProgress(id, amount).
Check if target reached, auto-unlock.
```

### Events
```
Subscribe to EnemyKilledEvent, RunEndedEvent, etc.
Call TryUnlock for instant achievements.
Increment progress for progress-based.
```

### Unlock
```
Implement TryUnlock(id) checking if already unlocked.
Add to SaveManager.Data.Achievements.
Apply reward (gold, unlock character/weapon).
Publish AchievementUnlockedEvent.
Save immediately.
```
