# Playbook: Time Scale Control

**Date**: 2026-01-18
**Objective**: Add pause, resume, slow-mo, and hit stop functionality to TimeManager.
**Estimated Time**: 20-30 minutes

## Overview

This playbook implements Phase 3 of the time-system todo:
- Pause() and Resume() methods
- SetSlowMo() method
- Hit stop effect with timer

## Files to Modify

| File | Changes |
|------|---------|
| `src/BeetWarriors/Time/TimeManager.cs` | Add time scale control methods and hit stop |

## Prerequisites

Complete `2026-01-18_core-timemanager.md` first.

## Step-by-Step Implementation

### Step 1: Add Time Scale Control Methods

Add the following region to `TimeManager.cs` after the Reset region:

```csharp
#region Time Scale Control

/// <summary>
/// Pause gameplay by setting TimeScale to 0.
/// </summary>
public static void Pause()
{
    TimeScale = 0f;
}

/// <summary>
/// Resume gameplay by setting TimeScale to 1.
/// </summary>
public static void Resume()
{
    TimeScale = 1f;
}

/// <summary>
/// Set slow-motion effect.
/// </summary>
/// <param name="scale">Time scale (0.3 recommended for dramatic slow-mo)</param>
public static void SetSlowMo(float scale = 0.3f)
{
    TimeScale = scale;
}

#endregion
```

### Step 2: Add Hit Stop Fields

Add the following fields in a new region after the Run State region:

```csharp
#region Hit Stop

private static float _hitStopTimer;
private static float _preHitStopScale;

#endregion
```

### Step 3: Add Hit Stop Methods

Add these methods to the Time Scale Control region:

```csharp
/// <summary>
/// Trigger a brief freeze (hit stop) on impact.
/// The game will pause for the specified duration, then restore the previous TimeScale.
/// </summary>
/// <param name="duration">Duration of freeze in seconds (default 0.05s = 50ms)</param>
public static void TriggerHitStop(float duration = 0.05f)
{
    // Don't override an existing hit stop
    if (_hitStopTimer <= 0)
    {
        _preHitStopScale = TimeScale;
        TimeScale = 0f;
        _hitStopTimer = duration;
    }
}

/// <summary>
/// Update hit stop timer. Call this in Game1.Update() after TimeManager.Update().
/// Uses UnscaledDeltaTime so hit stop progresses even when paused.
/// </summary>
public static void UpdateHitStop()
{
    if (_hitStopTimer > 0)
    {
        _hitStopTimer -= UnscaledDeltaTime;
        if (_hitStopTimer <= 0)
        {
            _hitStopTimer = 0f;
            TimeScale = _preHitStopScale;
        }
    }
}
```

### Step 4: Update Reset Method

Update the Reset method to also reset hit stop state:

```csharp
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
    _hitStopTimer = 0f;
    _preHitStopScale = 1f;
}
```

## Complete Updated TimeManager.cs Structure

After this playbook, the file should have these regions in order:

1. Configuration Constants
2. Core Time Properties
3. Time Scale
4. Accumulated Times
5. Fixed Timestep
6. Run State
7. Hit Stop
8. Update Method
9. Reset
10. Time Scale Control

## Acceptance Criteria

- [ ] `Pause()` sets `TimeScale` to 0
- [ ] `Resume()` sets `TimeScale` to 1
- [ ] `SetSlowMo()` sets `TimeScale` to specified value (default 0.3)
- [ ] `TriggerHitStop()` saves current TimeScale, sets TimeScale to 0, starts timer
- [ ] `TriggerHitStop()` does not override an active hit stop
- [ ] `UpdateHitStop()` decrements timer using `UnscaledDeltaTime`
- [ ] `UpdateHitStop()` restores `_preHitStopScale` when timer expires
- [ ] `Reset()` clears hit stop state

## Verification

Run the build to verify compilation:
```bash
dotnet build src/BeetWarriors
```

## Next Playbook

After completing this playbook, proceed to `2026-01-18_run-timer.md` for run time tracking functionality.
