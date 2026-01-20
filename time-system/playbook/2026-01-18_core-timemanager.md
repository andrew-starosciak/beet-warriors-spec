# Playbook: Core TimeManager Class

**Date**: 2026-01-18
**Objective**: Create the core TimeManager static class with configuration, time properties, and fixed timestep accumulator pattern.
**Estimated Time**: 30-45 minutes

## Overview

This playbook implements Phases 1 and 2 of the time-system todo:
- Phase 1: Core TimeManager class with properties
- Phase 2: Update method and fixed timestep accumulator

## Files to Create

| File | Purpose |
|------|---------|
| `src/BeetWarriors/Time/TimeManager.cs` | Static time management class |

## Step-by-Step Implementation

### Step 1: Create Directory Structure

Create the Time directory if it doesn't exist:
```
src/BeetWarriors/Time/
```

### Step 2: Create TimeManager.cs

Create `src/BeetWarriors/Time/TimeManager.cs` with the following structure:

```csharp
using System;
using Microsoft.Xna.Framework;

namespace BeetWarriors.Time;

/// <summary>
/// Centralized time management for the game.
/// Provides scaled time (pause/slow-mo), fixed timestep for physics,
/// and run timing for wave spawning.
/// </summary>
public static class TimeManager
{
    #region Configuration Constants

    /// <summary>
    /// Fixed timestep for physics updates (60 Hz).
    /// </summary>
    public const float FixedTimestep = 1f / 60f;

    /// <summary>
    /// Maximum delta time to prevent huge jumps after lag spikes (250ms).
    /// </summary>
    public const float MaxDeltaTime = 0.25f;

    /// <summary>
    /// Maximum fixed update steps per frame to prevent spiral of death.
    /// </summary>
    public const int MaxFixedSteps = 5;

    #endregion

    #region Core Time Properties

    /// <summary>
    /// Scaled delta time for gameplay (affected by TimeScale).
    /// Use this for movement, animations, and gameplay logic.
    /// </summary>
    public static float DeltaTime { get; private set; }

    /// <summary>
    /// Unscaled delta time (ignores TimeScale).
    /// Use this for UI animations and menus.
    /// </summary>
    public static float UnscaledDeltaTime { get; private set; }

    /// <summary>
    /// Fixed timestep for physics (constant 1/60 second).
    /// </summary>
    public static float FixedDeltaTime => FixedTimestep;

    #endregion

    #region Time Scale

    private static float _timeScale = 1f;

    /// <summary>
    /// Time scale multiplier. 0 = paused, 0.5 = slow-mo, 1 = normal.
    /// Clamped between 0 and 10.
    /// </summary>
    public static float TimeScale
    {
        get => _timeScale;
        set => _timeScale = MathHelper.Clamp(value, 0f, 10f);
    }

    /// <summary>
    /// Convenience property for checking if game is paused.
    /// </summary>
    public static bool IsPaused => TimeScale == 0f;

    #endregion

    #region Accumulated Times

    /// <summary>
    /// Total scaled gameplay time since game start.
    /// </summary>
    public static float TotalTime { get; private set; }

    /// <summary>
    /// Elapsed time during current run (for wave spawning).
    /// Only increments when in a run and not paused.
    /// </summary>
    public static float RunTime { get; private set; }

    #endregion

    #region Fixed Timestep

    private static float _accumulator;

    /// <summary>
    /// Number of fixed updates to run this frame.
    /// </summary>
    public static int FixedUpdateCount { get; private set; }

    /// <summary>
    /// True if at least one fixed update should run this frame.
    /// </summary>
    public static bool ShouldRunFixedUpdate => FixedUpdateCount > 0;

    #endregion

    #region Run State

    private static bool _isInRun;

    #endregion

    #region Update Method

    /// <summary>
    /// Update time values. Call this at the start of Game1.Update().
    /// </summary>
    /// <param name="gameTime">MonoGame GameTime from Update</param>
    public static void Update(GameTime gameTime)
    {
        // Get raw delta time from MonoGame
        float rawDelta = (float)gameTime.ElapsedGameTime.TotalSeconds;

        // Cap to prevent huge jumps after lag spikes
        UnscaledDeltaTime = Math.Min(rawDelta, MaxDeltaTime);

        // Apply time scale for gameplay
        DeltaTime = UnscaledDeltaTime * TimeScale;

        // Accumulate total scaled time
        TotalTime += DeltaTime;

        // Accumulate run time if in a run and not paused
        if (_isInRun && !IsPaused)
        {
            RunTime += DeltaTime;
        }

        // Fixed timestep accumulator
        _accumulator += DeltaTime;
        FixedUpdateCount = 0;

        // Calculate how many fixed steps to run (capped to prevent spiral of death)
        while (_accumulator >= FixedTimestep && FixedUpdateCount < MaxFixedSteps)
        {
            _accumulator -= FixedTimestep;
            FixedUpdateCount++;
        }

        // If we hit max steps, discard remaining time to prevent falling further behind
        if (FixedUpdateCount >= MaxFixedSteps)
        {
            _accumulator = 0f;
        }
    }

    #endregion

    #region Reset (for testing/new game)

    /// <summary>
    /// Reset all time values. Called when starting a new game.
    /// </summary>
    public static void Reset()
    {
        DeltaTime = 0f;
        UnscaledDeltaTime = 0f;
        _timeScale = 1f;
        TotalTime = 0f;
        RunTime = 0f;
        _accumulator = 0f;
        FixedUpdateCount = 0;
        _isInRun = false;
    }

    #endregion
}
```

## Acceptance Criteria

- [ ] `TimeManager.cs` compiles without errors
- [ ] `FixedTimestep` is 1/60 second (0.01667)
- [ ] `MaxDeltaTime` is 0.25 seconds
- [ ] `MaxFixedSteps` is 5
- [ ] `DeltaTime` is calculated as `UnscaledDeltaTime * TimeScale`
- [ ] `UnscaledDeltaTime` is capped at `MaxDeltaTime`
- [ ] `TimeScale` is clamped between 0 and 10
- [ ] `IsPaused` returns true when `TimeScale == 0`
- [ ] `FixedUpdateCount` counts fixed updates needed (max 5)
- [ ] `ShouldRunFixedUpdate` is true when `FixedUpdateCount > 0`
- [ ] Accumulator discards excess time when hitting max steps

## Verification

Run the build to verify compilation:
```bash
dotnet build src/BeetWarriors
```

## Next Playbook

After completing this playbook, proceed to `2026-01-18_time-scale-control.md` for pause, resume, slow-mo, and hit stop functionality.
