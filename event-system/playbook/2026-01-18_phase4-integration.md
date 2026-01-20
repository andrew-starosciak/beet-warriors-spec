# Playbook: Game1 Integration

**Date**: 2026-01-18
**Phase**: 4
**Estimated Time**: 15-20 minutes

## Objective

Integrate the EventBus into the main game class by adding cleanup calls during scene transitions and documenting future integration points.

## Files to Modify

| File | Purpose |
|------|---------|
| `src/BeetWarriors/Game1.cs` | Add EventBus cleanup and integration comments |

## Prerequisites

- Phases 1-3 complete (EventBus, events, tests all working)
- All tests passing

## Implementation Steps

### Step 1: Add Using Statement

Add the Events namespace import to Game1.cs:

```csharp
using BeetWarriors.Events;
```

### Step 2: Add EventBus Cleanup

Add `EventBus.Clear()` call in appropriate cleanup locations. Since the game doesn't have a full scene system yet, we'll add it to:

1. The `UnloadContent` method (if it exists, or create it)
2. Document where future cleanup points should be added

### Step 3: Update Game1.cs

**File**: `src/BeetWarriors/Game1.cs`

Add the using statement at the top:
```csharp
using BeetWarriors.Events;
```

Add the UnloadContent method after LoadContent:
```csharp
protected override void UnloadContent()
{
    // Clear all event subscriptions when unloading content
    // This prevents stale handlers from being invoked after scene transitions
    EventBus.Clear();

    base.UnloadContent();
}
```

Add comments in Initialize() to document future integration points:
```csharp
protected override void Initialize()
{
    _input = new InputSystem();
    _entities = new EntityManager();

    // TODO: Event system integration points (add as systems are implemented):
    // - Subscribe to PlayerDamagedEvent for UI feedback
    // - Subscribe to PlayerLevelUpEvent for upgrade overlay
    // - Subscribe to EnemyKilledEvent for kill tracking
    // - Publish RunStartedEvent when gameplay begins
    // - Publish RunEndedEvent when run completes

    base.Initialize();
}
```

### Complete Updated Game1.cs

For reference, here's what the modified file should look like:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using BeetWarriors.Input;
using BeetWarriors.Entities;
using BeetWarriors.Rendering;
using BeetWarriors.Events;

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

        // TODO: Event system integration points (add as systems are implemented):
        // - Subscribe to PlayerDamagedEvent for UI feedback
        // - Subscribe to PlayerLevelUpEvent for upgrade overlay
        // - Subscribe to EnemyKilledEvent for kill tracking
        // - Publish RunStartedEvent when gameplay begins
        // - Publish RunEndedEvent when run completes

        base.Initialize();
    }

    protected override void LoadContent()
    {
        _spriteBatch = new SpriteBatch(GraphicsDevice);
        _renderer = new RenderSystem(GraphicsDevice, _spriteBatch);
    }

    protected override void UnloadContent()
    {
        // Clear all event subscriptions when unloading content
        // This prevents stale handlers from being invoked after scene transitions
        EventBus.Clear();

        base.UnloadContent();
    }

    protected override void Update(GameTime gameTime)
    {
        float deltaTime = (float)gameTime.ElapsedGameTime.TotalSeconds;

        _input.Update();

        // Handle pause/exit
        if (_input.IsActionPressed(GameAction.Pause))
        {
            Exit();
        }

        // Process player input
        _entities.Player.ProcessInput(_input);

        // Update all entities
        _entities.Update(deltaTime);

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

## Integration Points Documentation

The following table documents where events will be published/subscribed as other systems are implemented:

| System | Events Published | Events Subscribed |
|--------|------------------|-------------------|
| Entity System | `EnemyKilledEvent`, `PlayerDamagedEvent`, `PlayerHealedEvent` | - |
| Progression System | `PlayerLevelUpEvent`, `UpgradeSelectedEvent` | - |
| Weapon System | `WeaponEvolvedEvent` | - |
| Wave System | `BossSpawnedEvent` | - |
| Scene System | `RunStartedEvent`, `RunEndedEvent`, `BossKilledEvent` | - |
| UI System | - | All events (for overlays, HUD updates) |
| Audio System | - | All events (for sound effects) |
| Achievement System | - | `EnemyKilledEvent`, `BossKilledEvent`, `WeaponEvolvedEvent`, etc. |
| Save System | - | `RunEndedEvent`, `AchievementUnlockedEvent` |
| Statistics | - | `EnemyKilledEvent`, `RunEndedEvent` |

## Acceptance Criteria

- [ ] `using BeetWarriors.Events;` added to Game1.cs
- [ ] `UnloadContent()` method added with `EventBus.Clear()` call
- [ ] TODO comments added documenting future integration points
- [ ] Project compiles without errors
- [ ] Game runs without crashes
- [ ] All existing tests still pass

## Verification Commands

```bash
# Build project
dotnet build

# Run tests to ensure nothing broke
dotnet test

# Run the game briefly to verify no crashes
dotnet run --project src/BeetWarriors
# (Press Escape/Pause to exit)
```

## Completion

After completing this playbook, the Event System implementation is complete. Update the following files:

1. **Update `specs/event-system/todo.md`**: Move all items to "Completed Work Items"
2. **Update `specs/event-system/implementation.md`**: Mark all phases complete with dates

The event system is now ready for other systems to publish and subscribe to events.
