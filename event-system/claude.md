# Event System - Claude Context

## Purpose

Provides decoupled communication between systems using pub/sub pattern.

## Key Files

- `engine/src/BeetWarriors/Systems/Events/` - Implementation
- `specs/event-system/design.md` - Specification

## Implementation Notes

- Use structs for events (no heap allocation)
- Static EventBus for global access
- Subscribe in Initialize, Unsubscribe in Dispose
- Clear subscribers on scene change

## Common Tasks

### Subscribing to Events

```csharp
EventBus.Subscribe<EnemyKilledEvent>(OnEnemyKilled);
```

### Publishing Events

```csharp
EventBus.Publish(new EnemyKilledEvent { ... });
```

### Cleanup

```csharp
EventBus.Unsubscribe<EnemyKilledEvent>(OnEnemyKilled);
```

## Integration Dependencies

- All systems can publish/subscribe
- Scene System clears on transition
- No circular dependencies (events are one-way)
