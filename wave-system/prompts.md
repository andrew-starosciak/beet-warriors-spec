# Wave System - Prompts

## Implementation Prompts

### Initial Setup
```
Implement the core WaveManager class with elapsed time tracking and spawn timer.
Create the basic spawn loop that spawns enemies at regular intervals.
Integrate with EntityManager for enemy spawning.
```

### Spawn Rate Scaling
```
Implement CalculateSpawnRate that scales spawn frequency with elapsed time.
Add time-based multipliers for different game phases (early, mid, late, death mode).
Test spawn rate curve at 0, 5, 10, 20, 30 minute marks.
```

### Spawn Tables
```
Create SpawnTable and SpawnEntry data structures for weighted enemy selection.
Implement spawn table switching based on elapsed time thresholds.
Build default spawn tables for early, mid, late, and death mode phases.
Add weighted random selection for choosing enemy types.
```

### Spawn Patterns
```
Implement GetSpawnPosition with support for RandomEdge pattern.
Add DirectionalSwarm pattern that spawns from one screen edge.
Add Encirclement pattern that distributes enemies around the player.
Add Cluster pattern for grouped spawns in one area.
```

### Enemy Scaling
```
Implement EnemyScaling struct with HP, damage, speed, and XP multipliers.
Create GetScaling function that calculates modifiers based on elapsed time.
Apply scaling to spawned enemies through EntityManager.
```

### Boss System
```
Create BossDefinition struct with spawn time and configuration.
Implement CheckBossSpawn that triggers at milestone times.
Add boss warning sequence with visual/audio effects.
Implement pause of normal spawning during boss fights.
Handle boss defeat and resumption of normal spawning.
```

### Special Events
```
Create SpecialEvent system for scripted occurrences at specific times.
Implement swarm event (2:00) with large enemy group.
Implement elite rush event (5:00) introducing elite enemies.
Implement treasure event (15:00) spawning bonus chest.
```

### Difficulty Settings
```
Create Difficulty enum with Easy, Normal, Hard, Nightmare levels.
Implement DifficultyModifiers struct affecting spawn rate, HP, damage, XP.
Apply difficulty modifiers to all wave system calculations.
```
