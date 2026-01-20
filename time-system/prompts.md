# Time System - Prompts

## Implementation Prompts

### TimeManager Core
```
Create static TimeManager class.
Add DeltaTime, UnscaledDeltaTime, FixedDeltaTime properties.
Add TimeScale property with 0-10 clamping.
Add TotalTime and RunTime accumulators.
Add IsPaused computed property (TimeScale == 0).
```

### Update Method
```
Implement Update(GameTime) method.
Get raw delta from gameTime.ElapsedGameTime.TotalSeconds.
Cap raw delta at MaxDeltaTime (0.25f).
Store as UnscaledDeltaTime.
Multiply by TimeScale for DeltaTime.
Accumulate TotalTime and RunTime.
```

### Fixed Timestep
```
Add FixedTimestep constant (1/60f).
Add accumulator field.
Add FixedUpdateCount property.
In Update, accumulate DeltaTime.
Calculate steps needed (accumulator / FixedTimestep).
Cap at MaxFixedSteps (5).
Discard excess accumulator if capped.
```

### Time Scale Control
```
Implement Pause() setting TimeScale to 0.
Implement Resume() setting TimeScale to 1.
Implement SetSlowMo(scale) for slow motion.
Ensure TimeScale is clamped between 0 and 10.
```

### Hit Stop Effect
```
Add hitStopTimer and hitStopDuration fields.
Add preHitStopScale to restore after hit stop.
Implement TriggerHitStop(duration) method.
Implement UpdateHitStop() using UnscaledDeltaTime.
Restore TimeScale when timer expires.
```

### Run Timer
```
Add isInRun boolean field.
Implement StartRun() resetting RunTime to 0.
Implement EndRun() stopping accumulation.
Only accumulate RunTime when isInRun and not paused.
Add RunTimeMinutes property (RunTime / 60f).
Add GetRunTimeFormatted() returning "MM:SS".
```

### Integration
```
Call TimeManager.Update(gameTime) in Game1.Update().
Call before scene/system updates.
Call UpdateHitStop() after main Update.
Replace all raw GameTime usage with TimeManager.
```
