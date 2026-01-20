# Time System - Claude Context

## Purpose

This document provides context for Claude when working on the time system.

## Key Files

- `engine/src/BeetWarriors/Systems/TimeManager.cs` - Main implementation
- `specs/time-system/design.md` - Design specification

## MonoGame Foundation

MonoGame provides GameTime with:
- `ElapsedGameTime` - Raw frame time
- `TotalGameTime` - Total elapsed time

We wrap this to add scaling and fixed timestep.

## Implementation Notes

- TimeManager is static for easy global access
- Update TimeManager first in Game1.Update()
- Always use TimeManager.DeltaTime, not raw GameTime
- Use UnscaledDeltaTime for UI/menus that shouldn't pause

## Common Tasks

### Adding Time-Scaled Movement

```csharp
// Use DeltaTime for gameplay
position += velocity * TimeManager.DeltaTime;
```

### Adding Time-Independent UI

```csharp
// Use UnscaledDeltaTime for UI
menuFade += fadeSpeed * TimeManager.UnscaledDeltaTime;
```

### Implementing Fixed Update

```csharp
for (int i = 0; i < TimeManager.FixedUpdateCount; i++)
{
    PhysicsStep(TimeManager.FixedDeltaTime);
}
```

### Triggering Hit Stop

```csharp
// On boss hit
TimeManager.TriggerHitStop(0.05f);
```

## Performance Considerations

- No allocations in Update()
- Time queries are O(1) property access
- Fixed step count is capped to prevent overload

## Integration Dependencies

- Scene System: Triggers pause/resume
- All gameplay systems: Use DeltaTime
- UI System: Uses UnscaledDeltaTime
- Wave System: Uses RunTime
