# Event System - Prompts

## Implementation Prompts

### Event Types
```
Create IGameEvent marker interface.
Create EnemyKilledEvent struct with Enemy, Position, XPValue.
Create PlayerDamagedEvent struct with Damage, Source, NewHP.
Create PlayerLevelUpEvent struct with NewLevel, TotalXP.
Create WeaponEvolvedEvent struct with OldWeapon, NewWeapon.
Create RunEndedEvent struct with Victory, Time, Kills, Gold.
```

### EventBus Core
```
Create static EventBus class.
Add Dictionary<Type, List<Delegate>> for subscribers.
Implement Subscribe<T>(Action<T>) adding handler.
Implement Unsubscribe<T>(Action<T>) removing handler.
Implement Publish<T>(T) calling all handlers.
```

### Type Safety
```
Add where T : struct, IGameEvent constraint.
Cast delegate to Action<T> when invoking.
Handle missing subscriber list gracefully.
```

### Clear Method
```
Implement Clear() for scene transitions.
Clear entire subscribers dictionary.
Call in scene unload.
```

### Integration
```
Subscribe in system Initialize methods.
Unsubscribe in system Dispose methods.
Publish events at appropriate moments.
Test end-to-end event flow.
```
