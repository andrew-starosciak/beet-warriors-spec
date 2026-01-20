# Time System - Design Specification

## Overview

The time system extends MonoGame's built-in GameTime to provide scaled time (for pause/slow-mo), fixed timestep for physics, and run timing. This prevents the "spiral of death" where physics falls behind when simulation takes too long.

## MonoGame Foundation

MonoGame provides via `GameTime`:
- `ElapsedGameTime` - Time since last frame (TimeSpan)
- `TotalGameTime` - Total time since game start (TimeSpan)
- `IsRunningSlowly` - True if falling behind target framerate

We extend this with:
- Time scaling (pause, slow-mo)
- Fixed timestep accumulator
- Run timer (for wave spawning)
- Max delta time cap

## Requirements

### Functional Requirements

1. **Time Properties**
   - DeltaTime: Scaled time for gameplay (affected by TimeScale)
   - UnscaledDeltaTime: Real time for UI/menus (ignores TimeScale)
   - FixedDeltaTime: Constant step for physics (1/60 second)
   - TimeScale: 0.0 = paused, 0.5 = slow-mo, 1.0 = normal
   - TotalGameTime: Accumulated gameplay time
   - RunTimer: Current run elapsed time (for wave spawning)

2. **Fixed Timestep**
   - Accumulator pattern for deterministic physics
   - Subdivide large deltas into fixed steps
   - Cap iterations to prevent spiral of death

3. **Time Scale Effects**
   - Pause: TimeScale = 0 freezes gameplay
   - Slow-mo: TimeScale = 0.5 for dramatic moments
   - Fast-forward: TimeScale > 1 (debug only)

4. **Max Delta Cap**
   - Cap delta time at ~0.25 seconds
   - Prevents huge jumps after lag spikes
   - Prevents spiral of death

5. **Run Timer**
   - Tracks elapsed time during gameplay run
   - Used for wave spawning schedules
   - Pauses when game is paused
   - Resets on new run

### Non-Functional Requirements

- Time queries must be O(1)
- No allocations during Update
- Thread-safe time access

## Technical Design

### TimeManager Class

```csharp
static class TimeManager
{
    // Configuration
    public const float FixedTimestep = 1f / 60f;  // 60 Hz physics
    public const float MaxDeltaTime = 0.25f;       // Cap at 250ms
    public const int MaxFixedSteps = 5;            // Prevent spiral of death

    // Core time values (updated each frame)
    public static float DeltaTime { get; private set; }
    public static float UnscaledDeltaTime { get; private set; }
    public static float FixedDeltaTime => FixedTimestep;

    // Time scale (0 = paused, 1 = normal)
    private static float _timeScale = 1f;
    public static float TimeScale
    {
        get => _timeScale;
        set => _timeScale = MathHelper.Clamp(value, 0f, 10f);
    }

    // Accumulated times
    public static float TotalTime { get; private set; }
    public static float RunTime { get; private set; }

    // Fixed timestep accumulator
    private static float accumulator;
    public static bool ShouldRunFixedUpdate { get; private set; }
    public static int FixedUpdateCount { get; private set; }

    // Pause state
    public static bool IsPaused => TimeScale == 0f;

    // Run state
    private static bool isInRun;

    public static void Update(GameTime gameTime)
    {
        // Get raw delta time from MonoGame
        float rawDelta = (float)gameTime.ElapsedGameTime.TotalSeconds;

        // Cap to prevent huge jumps
        UnscaledDeltaTime = Math.Min(rawDelta, MaxDeltaTime);

        // Apply time scale
        DeltaTime = UnscaledDeltaTime * TimeScale;

        // Accumulate total time
        TotalTime += DeltaTime;

        // Accumulate run time if in a run and not paused
        if (isInRun && !IsPaused)
        {
            RunTime += DeltaTime;
        }

        // Fixed timestep accumulator
        accumulator += DeltaTime;
        FixedUpdateCount = 0;

        // Calculate how many fixed steps to run (capped)
        while (accumulator >= FixedTimestep && FixedUpdateCount < MaxFixedSteps)
        {
            accumulator -= FixedTimestep;
            FixedUpdateCount++;
        }

        // If we hit max steps, discard remaining time (prevents spiral)
        if (FixedUpdateCount >= MaxFixedSteps)
        {
            accumulator = 0f;
        }

        ShouldRunFixedUpdate = FixedUpdateCount > 0;
    }
}
```

### Fixed Update Pattern

```csharp
// In GameplayScene.Update()
void Update(GameTime gameTime)
{
    TimeManager.Update(gameTime);

    // Variable timestep updates (animation, input, UI)
    ProcessInput();
    UpdateAnimations(TimeManager.DeltaTime);
    UpdateParticles(TimeManager.DeltaTime);

    // Fixed timestep updates (physics, collision)
    for (int i = 0; i < TimeManager.FixedUpdateCount; i++)
    {
        FixedUpdate(TimeManager.FixedDeltaTime);
    }
}

void FixedUpdate(float dt)
{
    // Physics and collision at fixed rate
    entityManager.UpdatePhysics(dt);
    collisionSystem.CheckCollisions();
    bulletSystem.UpdateMovement(dt);
}
```

### Time Scale Control

```csharp
static class TimeManager
{
    // Pause gameplay
    public static void Pause()
    {
        TimeScale = 0f;
    }

    // Resume gameplay
    public static void Resume()
    {
        TimeScale = 1f;
    }

    // Slow-motion effect
    public static void SetSlowMo(float scale = 0.3f)
    {
        TimeScale = scale;
    }

    // Hit stop effect (brief pause on impact)
    private static float hitStopTimer;
    private static float hitStopDuration;
    private static float preHitStopScale;

    public static void TriggerHitStop(float duration = 0.05f)
    {
        if (hitStopTimer <= 0)
        {
            preHitStopScale = TimeScale;
            TimeScale = 0f;
            hitStopDuration = duration;
            hitStopTimer = duration;
        }
    }

    public static void UpdateHitStop()
    {
        if (hitStopTimer > 0)
        {
            hitStopTimer -= UnscaledDeltaTime;
            if (hitStopTimer <= 0)
            {
                TimeScale = preHitStopScale;
            }
        }
    }
}
```

### Run Timer Management

```csharp
static class TimeManager
{
    public static void StartRun()
    {
        isInRun = true;
        RunTime = 0f;
    }

    public static void EndRun()
    {
        isInRun = false;
    }

    // Get run time in minutes (for wave spawning)
    public static float RunTimeMinutes => RunTime / 60f;

    // Get formatted run time string
    public static string GetRunTimeFormatted()
    {
        int totalSeconds = (int)RunTime;
        int minutes = totalSeconds / 60;
        int seconds = totalSeconds % 60;
        return $"{minutes:D2}:{seconds:D2}";
    }
}
```

### Integration with MonoGame

```csharp
// In Game1.cs
protected override void Update(GameTime gameTime)
{
    // Update time manager first
    TimeManager.Update(gameTime);
    TimeManager.UpdateHitStop();

    // Then update current scene
    screenManager.Update(gameTime);

    base.Update(gameTime);
}

// In scenes, use TimeManager instead of raw GameTime
void UpdateGameplay()
{
    // Use scaled time for gameplay
    player.Move(velocity * TimeManager.DeltaTime);

    // Use unscaled time for UI animations
    menuAnimation.Update(TimeManager.UnscaledDeltaTime);
}
```

### Spiral of Death Prevention

The "spiral of death" occurs when:
1. Frame takes too long (lag spike)
2. Large delta time causes more work
3. More work causes larger delta
4. System falls further behind

Prevention strategies:
1. **Max delta cap**: Never process more than 250ms per frame
2. **Max fixed steps**: Limit fixed updates to 5 per frame
3. **Discard excess**: If too far behind, skip ahead

```csharp
// If we're 500ms behind and fixed step is 16.67ms
// That's 30 steps needed, but we cap at 5
// We run 5 steps, discard the rest, and accept the skip
```

## Integration Points

- **Scene System**: Pause sets TimeScale to 0
- **Entity System**: Uses DeltaTime for movement
- **Bullet System**: Uses FixedDeltaTime for physics
- **Wave System**: Uses RunTime for spawn schedules
- **UI System**: Uses UnscaledDeltaTime for animations
- **Camera System**: Screen shake uses DeltaTime

## Acceptance Criteria

- [ ] DeltaTime respects TimeScale
- [ ] UnscaledDeltaTime ignores TimeScale
- [ ] Fixed timestep runs at consistent rate
- [ ] Max delta cap prevents huge jumps
- [ ] Max fixed steps prevents spiral of death
- [ ] Pause sets TimeScale to 0
- [ ] Slow-mo reduces TimeScale
- [ ] Hit stop creates brief freeze
- [ ] RunTime tracks gameplay duration
- [ ] RunTime pauses when game paused
- [ ] Time formatted string works (MM:SS)
