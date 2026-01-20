# Wave System - Design Specification

## Overview

The wave system handles continuous enemy spawning throughout a run. Unlike traditional wave-based games, enemies spawn continuously with intensity scaling over time. Boss waves occur at fixed milestone times.

## Requirements

### Functional Requirements

1. **Continuous Spawning**
   - Enemies spawn constantly at screen edges
   - No discrete "wave clear" - continuous pressure
   - Spawn rate increases over time
   - Enemy strength scales with elapsed time

2. **Spawn Patterns**
   - Random spread around screen edges
   - Directional swarms from one side
   - Encirclement (spawn from all directions)
   - Group spawns (5-10 enemies at once)

3. **Enemy Composition**
   - Time-based spawn tables
   - New enemy types unlock at time thresholds
   - Elite enemies appear after ~5 minutes
   - Mix of enemy types based on current time

4. **Boss Waves**
   - Bosses spawn at fixed intervals (10, 20, 30 minutes)
   - Boss spawns pause normal spawning briefly
   - Bosses can summon minions during fight
   - Defeating boss drops significant rewards

5. **Death Mode**
   - Activates after 30 minutes
   - Overwhelming spawn rates
   - Victory condition: survive until timer ends or kill final boss

### Non-Functional Requirements

- Spawning should feel organic, not robotic
- Difficulty curve should be smooth but challenging
- Support different difficulty settings

## Technical Design

### Wave Manager

```csharp
class WaveManager
{
    float ElapsedTime;          // Total run time in seconds
    float SpawnTimer;           // Time until next spawn
    float CurrentSpawnRate;     // Enemies per second
    bool IsBossActive;
    Boss CurrentBoss;

    // Configuration
    SpawnTable[] SpawnTables;   // Time-based spawn definitions
    BossDefinition[] Bosses;    // Boss spawn definitions

    void Update(float deltaTime, EntityManager entities)
    {
        ElapsedTime += deltaTime;

        if (!IsBossActive)
        {
            UpdateSpawning(deltaTime, entities);
            CheckBossSpawn();
        }
    }

    void UpdateSpawning(float deltaTime, EntityManager entities)
    {
        SpawnTimer -= deltaTime;

        while (SpawnTimer <= 0)
        {
            SpawnEnemyGroup(entities);
            SpawnTimer += 1f / CurrentSpawnRate;
        }

        CurrentSpawnRate = CalculateSpawnRate(ElapsedTime);
    }
}
```

### Spawn Rate Curve

```csharp
float CalculateSpawnRate(float time)
{
    // Base rate increases logarithmically
    float baseRate = 0.5f + MathF.Log(1 + time / 30f) * 2f;

    // Time multipliers
    if (time > 1800) // 30+ minutes (Death mode)
        return baseRate * 3f;
    if (time > 1200) // 20+ minutes
        return baseRate * 2f;
    if (time > 600)  // 10+ minutes
        return baseRate * 1.5f;

    return baseRate;
}
```

### Spawn Rate by Time

| Time | Base Rate | Enemies/sec | Notes |
|------|-----------|-------------|-------|
| 0:00 | 0.5 | 0.5 | Warmup |
| 1:00 | 1.0 | 1.0 | Normal |
| 3:00 | 1.5 | 1.5 | Picking up |
| 5:00 | 2.0 | 2.0 | Elites appear |
| 10:00 | 2.5 | 3.75 | First boss |
| 15:00 | 3.0 | 4.5 | Intense |
| 20:00 | 3.5 | 7.0 | Second boss |
| 25:00 | 4.0 | 8.0 | Very intense |
| 30:00 | 4.5 | 13.5 | Death mode |

### Spawn Tables

```csharp
class SpawnTable
{
    float MinTime;              // When this table activates
    float MaxTime;              // When this table deactivates (optional)
    SpawnEntry[] Entries;

    EnemyType Roll()
    {
        // Weighted random selection from entries
    }
}

struct SpawnEntry
{
    EnemyType Type;
    float Weight;
    int MinCount;     // Min enemies in group
    int MaxCount;     // Max enemies in group
}
```

### Default Spawn Tables

#### Early Game (0:00 - 5:00)
| Enemy | Weight | Count |
|-------|--------|-------|
| Swarmer | 60% | 3-8 |
| Normal | 40% | 1-3 |

#### Mid Game (5:00 - 15:00)
| Enemy | Weight | Count |
|-------|--------|-------|
| Swarmer | 40% | 5-12 |
| Normal | 35% | 2-5 |
| Ranged | 15% | 1-2 |
| Elite | 10% | 1 |

#### Late Game (15:00 - 30:00)
| Enemy | Weight | Count |
|-------|--------|-------|
| Swarmer | 30% | 8-15 |
| Normal | 25% | 3-6 |
| Tank | 20% | 1-3 |
| Ranged | 10% | 2-4 |
| Elite | 15% | 1-2 |

#### Death Mode (30:00+)
| Enemy | Weight | Count |
|-------|--------|-------|
| Swarmer | 25% | 10-20 |
| Normal | 20% | 5-10 |
| Tank | 20% | 2-5 |
| Ranged | 15% | 3-6 |
| Elite | 20% | 1-3 |

### Spawn Positions

```csharp
enum SpawnPattern
{
    RandomEdge,       // Random position on any edge
    DirectionalSwarm, // All from one side
    Encirclement,     // Even spread from all sides
    Cluster,          // Group in one area
}

Vector2 GetSpawnPosition(SpawnPattern pattern, int index, int count)
{
    switch (pattern)
    {
        case RandomEdge:
            return GetRandomEdgePosition();

        case DirectionalSwarm:
            var edge = currentSwarmDirection;
            return GetPositionOnEdge(edge, index, count);

        case Encirclement:
            float angle = (index / (float)count) * MathF.Tau;
            return GetPositionAtAngle(angle);

        case Cluster:
            return clusterCenter + RandomOffset(30f);
    }
}

Vector2 GetRandomEdgePosition()
{
    int edge = Random.Next(4); // 0=top, 1=right, 2=bottom, 3=left
    float t = Random.NextFloat();

    return edge switch
    {
        0 => new Vector2(t * ScreenWidth, -SpawnMargin),
        1 => new Vector2(ScreenWidth + SpawnMargin, t * ScreenHeight),
        2 => new Vector2(t * ScreenWidth, ScreenHeight + SpawnMargin),
        3 => new Vector2(-SpawnMargin, t * ScreenHeight),
    };
}
```

### Enemy Scaling

```csharp
struct EnemyScaling
{
    float HPMultiplier;
    float DamageMultiplier;
    float SpeedMultiplier;
    float XPMultiplier;
}

EnemyScaling GetScaling(float elapsedTime)
{
    float t = elapsedTime / 60f; // Time in minutes

    return new EnemyScaling
    {
        HPMultiplier = 1f + t * 0.1f,        // +10% per minute
        DamageMultiplier = 1f + t * 0.05f,   // +5% per minute
        SpeedMultiplier = 1f + t * 0.02f,    // +2% per minute
        XPMultiplier = 1f + t * 0.03f,       // +3% per minute
    };
}
```

### Boss Spawning

```csharp
struct BossDefinition
{
    string BossId;
    float SpawnTime;        // When to spawn (seconds)
    float SpawnDelay;       // Pause before spawning
    bool PauseSpawning;     // Stop normal spawns during fight
}

BossDefinition[] DefaultBosses = new[]
{
    new BossDefinition { BossId = "carrot_king", SpawnTime = 600, SpawnDelay = 3f, PauseSpawning = true },
    new BossDefinition { BossId = "onion_overlord", SpawnTime = 1200, SpawnDelay = 3f, PauseSpawning = true },
    new BossDefinition { BossId = "final_harvest", SpawnTime = 1800, SpawnDelay = 5f, PauseSpawning = true },
};

void CheckBossSpawn()
{
    foreach (var boss in Bosses)
    {
        if (ElapsedTime >= boss.SpawnTime && !HasSpawned(boss.BossId))
        {
            StartBossSequence(boss);
            break;
        }
    }
}

void StartBossSequence(BossDefinition boss)
{
    IsBossActive = true;

    // Warning effect
    TriggerBossWarning();

    // Spawn after delay
    ScheduleAction(boss.SpawnDelay, () =>
    {
        CurrentBoss = SpawnBoss(boss.BossId);
        CurrentBoss.OnDeath += OnBossDefeated;
    });
}
```

### Special Events

```csharp
class SpecialEvent
{
    float TriggerTime;
    string EventType;
    bool HasTriggered;
}

// Example events
SpecialEvent[] Events = new[]
{
    new SpecialEvent { TriggerTime = 120, EventType = "swarm" },      // 2:00 - big swarm
    new SpecialEvent { TriggerTime = 300, EventType = "elite_rush" }, // 5:00 - first elites
    new SpecialEvent { TriggerTime = 900, EventType = "treasure" },   // 15:00 - treasure spawn
};
```

### Difficulty Settings

```csharp
enum Difficulty
{
    Easy,
    Normal,
    Hard,
    Nightmare,
}

struct DifficultyModifiers
{
    float SpawnRateMultiplier;
    float EnemyHPMultiplier;
    float EnemyDamageMultiplier;
    float XPMultiplier;
}

DifficultyModifiers GetModifiers(Difficulty difficulty)
{
    return difficulty switch
    {
        Easy => new DifficultyModifiers { SpawnRateMultiplier = 0.7f, EnemyHPMultiplier = 0.8f, EnemyDamageMultiplier = 0.7f, XPMultiplier = 1.2f },
        Normal => new DifficultyModifiers { SpawnRateMultiplier = 1.0f, EnemyHPMultiplier = 1.0f, EnemyDamageMultiplier = 1.0f, XPMultiplier = 1.0f },
        Hard => new DifficultyModifiers { SpawnRateMultiplier = 1.3f, EnemyHPMultiplier = 1.5f, EnemyDamageMultiplier = 1.3f, XPMultiplier = 0.9f },
        Nightmare => new DifficultyModifiers { SpawnRateMultiplier = 1.6f, EnemyHPMultiplier = 2.0f, EnemyDamageMultiplier = 1.5f, XPMultiplier = 0.8f },
    };
}
```

## Integration Points

- **Entity System**: WaveManager spawns via EntityManager
- **Rendering**: Boss warnings and spawn effects
- **Audio**: Music intensity changes, boss themes

## Acceptance Criteria

- [ ] Enemies spawn continuously from screen edges
- [ ] Spawn rate increases over time
- [ ] Enemy HP and damage scale with time
- [ ] Different spawn patterns work (random, swarm, encirclement)
- [ ] Spawn tables change based on elapsed time
- [ ] Elites appear after 5 minutes
- [ ] Boss spawns at 10, 20, 30 minute marks
- [ ] Boss spawn pauses normal spawning
- [ ] Death mode activates after 30 minutes
- [ ] Difficulty settings affect all modifiers
- [ ] Run timer tracks elapsed time accurately
