# Playbook: Integration and Testing

**Date**: 2026-01-18
**Objective**: Integrate TimeManager into Game1 and update existing systems to use it.
**Estimated Time**: 30-40 minutes

## Overview

This playbook implements Phases 5 and 6 of the time-system todo:
- Phase 5: Integration with Game1 and EntityManager
- Phase 6: Testing and validation

## Files to Modify

| File | Changes |
|------|---------|
| `src/BeetWarriors/Game1.cs` | Call TimeManager.Update(), use TimeManager.DeltaTime |
| `src/BeetWarriors/Entities/EntityManager.cs` | Add FixedUpdate method for physics |

## Prerequisites

Complete all previous playbooks:
- `2026-01-18_core-timemanager.md`
- `2026-01-18_time-scale-control.md`
- `2026-01-18_run-timer.md`

## Step-by-Step Implementation

### Step 1: Update Game1.cs Imports

Add the Time namespace import at the top of `Game1.cs`:

```csharp
using BeetWarriors.Time;
```

### Step 2: Update Game1.Update() Method

Replace the current Update method with:

```csharp
protected override void Update(GameTime gameTime)
{
    // Update time manager first (must be before any gameplay logic)
    TimeManager.Update(gameTime);
    TimeManager.UpdateHitStop();

    // Process input (unaffected by time scale)
    _input.Update();

    // Handle pause/exit
    if (_input.IsActionPressed(GameAction.Pause))
    {
        Exit();
    }

    // Skip gameplay updates if paused
    if (!TimeManager.IsPaused)
    {
        // Process player input
        _entities.Player.ProcessInput(_input);

        // Variable timestep updates (animation, movement)
        _entities.Update(TimeManager.DeltaTime);

        // Fixed timestep updates (physics) - for future use
        for (int i = 0; i < TimeManager.FixedUpdateCount; i++)
        {
            _entities.FixedUpdate(TimeManager.FixedDeltaTime);
        }
    }

    base.Update(gameTime);
}
```

### Step 3: Update EntityManager.cs

Add the FixedUpdate method to `EntityManager.cs`:

```csharp
/// <summary>
/// Fixed timestep update for physics (collision, projectiles).
/// Called 0-5 times per frame at a consistent rate.
/// </summary>
/// <param name="fixedDeltaTime">Fixed delta time (1/60 second)</param>
public void FixedUpdate(float fixedDeltaTime)
{
    // Physics updates will go here in future phases:
    // - Collision detection
    // - Bullet movement
    // - Enemy physics

    // For now, this is a placeholder for the fixed update pattern
}
```

### Step 4: Initialize Run on Game Start

In `Game1.Initialize()`, start the run timer after entity setup:

```csharp
protected override void Initialize()
{
    _input = new InputSystem();
    _entities = new EntityManager();

    // Reset and start the time system for this session
    TimeManager.Reset();
    TimeManager.StartRun();

    base.Initialize();
}
```

## Complete Updated Game1.cs

After changes, Game1.cs should look like:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using BeetWarriors.Input;
using BeetWarriors.Entities;
using BeetWarriors.Rendering;
using BeetWarriors.Time;

namespace BeetWarriors;

public class Game1 : Game
{
    private GraphicsDeviceManager _graphics;
    private SpriteBatch _spriteBatch;
    private InputSystem _input;
    private EntityManager _entities;
    private RenderSystem _renderer;

    public Game1()
    {
        _graphics = new GraphicsDeviceManager(this);
        Content.RootDirectory = "Content";
        IsMouseVisible = true;

        // Set window size (3x scale of native)
        _graphics.PreferredBackBufferWidth = RenderSystem.NativeWidth * 3;
        _graphics.PreferredBackBufferHeight = RenderSystem.NativeHeight * 3;
    }

    protected override void Initialize()
    {
        _input = new InputSystem();
        _entities = new EntityManager();

        // Reset and start the time system for this session
        TimeManager.Reset();
        TimeManager.StartRun();

        base.Initialize();
    }

    protected override void LoadContent()
    {
        _spriteBatch = new SpriteBatch(GraphicsDevice);
        _renderer = new RenderSystem(GraphicsDevice, _spriteBatch);
    }

    protected override void Update(GameTime gameTime)
    {
        // Update time manager first (must be before any gameplay logic)
        TimeManager.Update(gameTime);
        TimeManager.UpdateHitStop();

        // Process input (unaffected by time scale)
        _input.Update();

        // Handle pause/exit
        if (_input.IsActionPressed(GameAction.Pause))
        {
            Exit();
        }

        // Skip gameplay updates if paused
        if (!TimeManager.IsPaused)
        {
            // Process player input
            _entities.Player.ProcessInput(_input);

            // Variable timestep updates (animation, movement)
            _entities.Update(TimeManager.DeltaTime);

            // Fixed timestep updates (physics) - for future use
            for (int i = 0; i < TimeManager.FixedUpdateCount; i++)
            {
                _entities.FixedUpdate(TimeManager.FixedDeltaTime);
            }
        }

        base.Update(gameTime);
    }

    protected override void Draw(GameTime gameTime)
    {
        // Render to native resolution
        _renderer.BeginFrame();
        _renderer.DrawEntities(_entities);
        _renderer.EndFrame();

        base.Draw(gameTime);
    }
}
```

## Testing and Validation

### Manual Testing Checklist

Run the game and verify the following:

1. **Basic Functionality**
   - [ ] Game starts without errors
   - [ ] Player can move as before
   - [ ] Frame rate is stable

2. **Time Scale (add debug keys temporarily if needed)**
   - [ ] `TimeManager.Pause()` freezes gameplay
   - [ ] `TimeManager.Resume()` resumes gameplay
   - [ ] Player does not move when paused
   - [ ] Input still works when paused (for menu navigation)

3. **DeltaTime Behavior**
   - [ ] `TimeManager.DeltaTime` is 0 when paused
   - [ ] `TimeManager.UnscaledDeltaTime` still has value when paused
   - [ ] Movement speed is consistent regardless of frame rate

4. **Fixed Timestep**
   - [ ] `TimeManager.FixedUpdateCount` is typically 1-2 at 60fps
   - [ ] `TimeManager.ShouldRunFixedUpdate` is usually true

5. **Run Timer**
   - [ ] `TimeManager.RunTime` increases during gameplay
   - [ ] `TimeManager.RunTime` stops when paused
   - [ ] `TimeManager.GetRunTimeFormatted()` returns valid MM:SS string

### Optional: Add Debug Output

For testing, you can temporarily add debug output to Draw():

```csharp
// In Draw(), after EndFrame() - TEMPORARY DEBUG
System.Diagnostics.Debug.WriteLine(
    $"DT:{TimeManager.DeltaTime:F4} " +
    $"UnDT:{TimeManager.UnscaledDeltaTime:F4} " +
    $"Scale:{TimeManager.TimeScale:F1} " +
    $"Fixed:{TimeManager.FixedUpdateCount} " +
    $"Run:{TimeManager.GetRunTimeFormatted()}");
```

Remove this before committing.

## Acceptance Criteria

- [ ] Game compiles and runs without errors
- [ ] `TimeManager.Update()` is called first in Game1.Update()
- [ ] `TimeManager.UpdateHitStop()` is called after Update()
- [ ] Raw `deltaTime` variable is replaced with `TimeManager.DeltaTime`
- [ ] `EntityManager.Update()` receives `TimeManager.DeltaTime`
- [ ] Fixed update loop calls `EntityManager.FixedUpdate()`
- [ ] `TimeManager.Reset()` and `StartRun()` called in Initialize()
- [ ] Gameplay logic skipped when `TimeManager.IsPaused`
- [ ] Input processing works regardless of pause state

## Verification Commands

```bash
# Build the project
dotnet build src/BeetWarriors

# Run and manually test
dotnet run --project src/BeetWarriors
```

## Completion

After verifying all acceptance criteria:

1. Update `specs/time-system/todo.md` - mark all items as complete
2. Update `specs/time-system/implementation.md` - document completion status
3. Remove any temporary debug code
4. Commit changes with descriptive message

## Future Enhancements (not in scope)

- Debug overlay showing time values
- Keybinds for slow-mo and pause (when debug system is implemented)
- Frame advance debugging
- Time rewind (if ever needed)
