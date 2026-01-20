# Phase 2.9 - Death Screen Run Statistics

## Overview

Replace placeholder statistics on the Game Over screen with actual run data. This requires creating a `RunEndStats` class to hold run data, tracking damage dealt during gameplay, and passing the stats when transitioning to the Game Over scene on player death.

## Tasks

1. Create `RunEndStats` class to hold actual run data (time, kills, level, damage dealt)
2. Add `RunStats` constructor parameter to `GameOverScene`
3. Modify `GameplayScene` to track damage dealt during run
4. Pass actual run stats when transitioning to `GameOverScene` on player death
5. Display real statistics instead of placeholder values

## Implementation Details

### File: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Stats/RunEndStats.cs` (NEW FILE)

Create a new public class to hold run statistics:

```csharp
namespace BeetWarriors.Stats;

/// <summary>
/// Statistics collected during a gameplay run, passed to GameOverScene.
/// </summary>
public class RunEndStats
{
    /// <summary>Total survival time in seconds.</summary>
    public float SurvivalTime { get; init; }

    /// <summary>Total enemies killed during the run.</summary>
    public int EnemiesKilled { get; init; }

    /// <summary>Total damage dealt to enemies.</summary>
    public long DamageDealt { get; init; }

    /// <summary>Player level reached at end of run.</summary>
    public int LevelReached { get; init; }

    /// <summary>Total coins/gold collected.</summary>
    public int CoinsCollected { get; init; }

    /// <summary>Whether the run ended in victory (survived full duration).</summary>
    public bool Victory { get; init; }
}
```

### File: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/GameOverScene.cs`

#### 1. Replace private `RunStats` class with imported `RunEndStats`

Remove the private nested class and add using directive:

```csharp
using BeetWarriors.Stats;
```

Remove this private class:
```csharp
// DELETE THIS:
private class RunStats
{
    public int SurvivalTime { get; set; }
    public int EnemiesKilled { get; set; }
    public int DamageDone { get; set; }
    public int LevelReached { get; set; }
    public int CoinsCollected { get; set; }
}
```

#### 2. Update field declaration

```csharp
// Change from:
private readonly RunStats _stats;

// To:
private readonly RunEndStats _stats;
```

#### 3. Add constructor that accepts RunEndStats

```csharp
public GameOverScene(Game game, RunEndStats stats) : base(game)
{
    _stats = stats ?? new RunEndStats
    {
        SurvivalTime = 0,
        EnemiesKilled = 0,
        DamageDealt = 0,
        LevelReached = 1,
        CoinsCollected = 0,
        Victory = false
    };
}
```

#### 4. Keep parameterless constructor for backwards compatibility

```csharp
public GameOverScene(Game game) : this(game, null)
{
}
```

#### 5. Update `DrawStatsPanel` to use new property names

Update the stat row calls to use the new `RunEndStats` properties:

```csharp
private void DrawStatsPanel(int centerX, int startY)
{
    // ... existing panel setup code ...

    // Survival Time (convert float to int for display)
    DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Time", FormatTime((int)_stats.SurvivalTime));
    y += statRowHeight + statRowSpacing;

    // Enemies Killed
    DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Kills", _stats.EnemiesKilled.ToString());
    y += statRowHeight + statRowSpacing;

    // Damage Dealt (changed from DamageDone to DamageDealt)
    DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Damage", _stats.DamageDealt.ToString("N0"));
    y += statRowHeight + statRowSpacing;

    // Level Reached
    DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Level", _stats.LevelReached.ToString());
    y += statRowHeight + statRowSpacing;

    // Coins Collected
    DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Coins", _stats.CoinsCollected.ToString());
}
```

### File: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/GameplayScene.cs`

#### 1. Add damage tracking field

Add to the game state tracking section:

```csharp
// Game state tracking
private float _elapsedTime;
private int _killCount;
private long _damageDealt;  // ADD THIS
```

#### 2. Subscribe to damage events for tracking

In `LoadContent()`, add subscription to enemy damage events:

```csharp
// Subscribe to damage events for statistics tracking
EventBus.Subscribe<EnemyDamagedEvent>(OnEnemyDamagedForStats);
```

#### 3. Add damage tracking handler

```csharp
/// <summary>
/// Track damage dealt for run statistics.
/// </summary>
private void OnEnemyDamagedForStats(EnemyDamagedEvent evt)
{
    _damageDealt += evt.Damage;
}
```

#### 4. Reset damage tracking in Initialize()

```csharp
public override void Initialize()
{
    // ... existing code ...

    // Reset game state
    _elapsedTime = 0f;
    _killCount = 0;
    _damageDealt = 0;  // ADD THIS
}
```

#### 5. Unsubscribe from damage events in UnloadContent()

```csharp
public override void UnloadContent()
{
    // Unsubscribe from events
    EventBus.Unsubscribe<GamePauseRequestEvent>(OnPauseRequest);
    EventBus.Unsubscribe<GameResumeRequestEvent>(OnResumeRequest);
    EventBus.Unsubscribe<EnemyDamagedEvent>(OnEnemyDamagedForStats);  // ADD THIS
    _progression?.UnsubscribeFromEvents();

    // ... rest of existing code ...
}
```

#### 6. Update TriggerGameOver to pass actual stats

Add using directive at top of file:
```csharp
using BeetWarriors.Stats;
```

Update the `TriggerGameOver` method:

```csharp
/// <summary>
/// Triggers game over (death, timeout, etc). Called by game systems.
/// </summary>
public void TriggerGameOver()
{
    var stats = new RunEndStats
    {
        SurvivalTime = _elapsedTime,
        EnemiesKilled = _killCount,
        DamageDealt = _damageDealt,
        LevelReached = _progression?.CurrentLevel ?? 1,
        CoinsCollected = 0,  // Will be tracked when coin system is implemented
        Victory = false      // Death = not victory
    };

    ScreenManager.LoadScreen(
        new GameOverScene(Game, stats),
        new FadeTransition(GraphicsDevice, Color.Black, 0.5f)
    );
}
```

#### 7. Add public property for damage dealt (for debug)

```csharp
/// <summary>
/// Get the total damage dealt during this run.
/// </summary>
public long DamageDealt => _damageDealt;
```

## Dependencies

- `EnemyDamagedEvent` already exists and is published when enemies take damage
- `ProgressionManager.CurrentLevel` provides the player's current level
- Kill tracking already exists via `_killCount` and `AddKill()` method

## Testing / Verification

1. Run the game and play until death (or use debug command to trigger game over)
2. Verify survival time matches actual play time
3. Verify kill count matches actual enemies killed
4. Verify damage dealt reflects actual damage done to enemies
5. Verify level matches the player's level at time of death
6. Test with different run lengths to ensure stats accumulate correctly
7. Verify Game Over scene still works with no stats (parameterless constructor)

## Notes

- `DamageDealt` uses `long` type to handle very large damage values in extended runs
- `CoinsCollected` is set to 0 for now - will be tracked when the coin/gold system is implemented
- The parameterless constructor provides backwards compatibility and creates default stats
- Victory detection (surviving full run duration) will be implemented when the wave system adds run timers
