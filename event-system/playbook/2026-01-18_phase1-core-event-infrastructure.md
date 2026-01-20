# Playbook: Core Event Infrastructure

**Date**: 2026-01-18
**Phase**: 1
**Estimated Time**: 30-45 minutes

## Objective

Create the foundational event system infrastructure: the `IGameEvent` marker interface and the `EventBus` static class that enables decoupled publish/subscribe communication between game systems.

## Files to Create

| File | Purpose |
|------|---------|
| `src/BeetWarriors/Events/IGameEvent.cs` | Marker interface for all game events |
| `src/BeetWarriors/Events/EventBus.cs` | Static event bus with pub/sub methods |

## Prerequisites

- Familiarity with the design spec at `specs/event-system/design.md`
- Understanding of C# generics and delegates

## Implementation Steps

### Step 1: Create Events Directory

Create the directory structure:
```
src/BeetWarriors/Events/
```

### Step 2: Create IGameEvent Interface

**File**: `src/BeetWarriors/Events/IGameEvent.cs`

```csharp
namespace BeetWarriors.Events;

/// <summary>
/// Marker interface for all game events.
/// Events must be structs to avoid heap allocations during gameplay.
/// </summary>
/// <remarks>
/// All event types should:
/// - Be structs (enforced via generic constraint on EventBus)
/// - Be immutable (set properties in constructor/initializer only)
/// - Contain only the data needed by subscribers
///
/// Example:
/// <code>
/// public struct EnemyKilledEvent : IGameEvent
/// {
///     public Vector2 Position { get; init; }
///     public int XPValue { get; init; }
/// }
/// </code>
/// </remarks>
public interface IGameEvent
{
}
```

### Step 3: Create EventBus Static Class

**File**: `src/BeetWarriors/Events/EventBus.cs`

```csharp
namespace BeetWarriors.Events;

/// <summary>
/// Central event bus for decoupled communication between game systems.
/// Uses a publish/subscribe pattern with type-safe generic methods.
/// </summary>
/// <remarks>
/// Usage:
/// <code>
/// // Subscribe to events
/// EventBus.Subscribe&lt;EnemyKilledEvent&gt;(OnEnemyKilled);
///
/// // Publish events
/// EventBus.Publish(new EnemyKilledEvent { Position = pos, XPValue = 10 });
///
/// // Unsubscribe when done
/// EventBus.Unsubscribe&lt;EnemyKilledEvent&gt;(OnEnemyKilled);
///
/// // Clear all on scene transition
/// EventBus.Clear();
/// </code>
/// </remarks>
public static class EventBus
{
    private static readonly Dictionary<Type, List<Delegate>> _subscribers = new();

    /// <summary>
    /// Subscribe a handler to receive events of type T.
    /// </summary>
    /// <typeparam name="T">The event type to subscribe to.</typeparam>
    /// <param name="handler">The callback to invoke when events are published.</param>
    public static void Subscribe<T>(Action<T> handler) where T : struct, IGameEvent
    {
        var type = typeof(T);
        if (!_subscribers.TryGetValue(type, out var list))
        {
            list = new List<Delegate>();
            _subscribers[type] = list;
        }
        list.Add(handler);
    }

    /// <summary>
    /// Unsubscribe a handler from events of type T.
    /// </summary>
    /// <typeparam name="T">The event type to unsubscribe from.</typeparam>
    /// <param name="handler">The callback to remove.</param>
    public static void Unsubscribe<T>(Action<T> handler) where T : struct, IGameEvent
    {
        var type = typeof(T);
        if (_subscribers.TryGetValue(type, out var list))
        {
            list.Remove(handler);
        }
    }

    /// <summary>
    /// Publish an event to all subscribers of type T.
    /// </summary>
    /// <typeparam name="T">The event type being published.</typeparam>
    /// <param name="gameEvent">The event data to send to subscribers.</param>
    public static void Publish<T>(T gameEvent) where T : struct, IGameEvent
    {
        var type = typeof(T);
        if (_subscribers.TryGetValue(type, out var list))
        {
            // Iterate by index to avoid allocation from foreach on List
            for (int i = 0; i < list.Count; i++)
            {
                ((Action<T>)list[i])(gameEvent);
            }
        }
    }

    /// <summary>
    /// Remove all subscribers. Call this during scene transitions or cleanup.
    /// </summary>
    public static void Clear()
    {
        _subscribers.Clear();
    }

    /// <summary>
    /// Get the number of subscribers for a specific event type.
    /// Useful for debugging and testing.
    /// </summary>
    /// <typeparam name="T">The event type to check.</typeparam>
    /// <returns>The number of registered handlers for this event type.</returns>
    public static int GetSubscriberCount<T>() where T : struct, IGameEvent
    {
        var type = typeof(T);
        return _subscribers.TryGetValue(type, out var list) ? list.Count : 0;
    }
}
```

## Code Patterns to Follow

1. **Namespace**: Use `BeetWarriors.Events` for all event-related code
2. **XML Documentation**: All public members must have XML docs (matches existing Stats code)
3. **Naming**: Use PascalCase for public members, _camelCase with underscore prefix for private fields
4. **Generic Constraints**: Use `where T : struct, IGameEvent` to enforce struct events

## Acceptance Criteria

- [ ] `src/BeetWarriors/Events/IGameEvent.cs` exists with marker interface
- [ ] `src/BeetWarriors/Events/EventBus.cs` exists with all methods
- [ ] `Subscribe<T>()` method accepts `Action<T>` handlers
- [ ] `Unsubscribe<T>()` method removes handlers
- [ ] `Publish<T>()` method invokes all registered handlers
- [ ] `Clear()` method removes all subscribers
- [ ] All public members have XML documentation
- [ ] Generic constraint `where T : struct, IGameEvent` on all methods
- [ ] Project compiles without errors: `dotnet build`

## Verification Commands

```bash
# Verify files exist
ls -la src/BeetWarriors/Events/

# Build project
dotnet build src/BeetWarriors/BeetWarriors.csproj

# Check for any warnings
dotnet build src/BeetWarriors/BeetWarriors.csproj -warnaserror
```

## Next Playbook

After completing this playbook, proceed to `2026-01-18_phase2-event-types.md` to create the game event struct definitions.
