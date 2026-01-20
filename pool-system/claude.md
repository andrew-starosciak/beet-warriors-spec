# Pool System - Claude Context

## Purpose

This document provides context for Claude when working on the pool system.

## Key Files

- `engine/src/BeetWarriors/Systems/Pooling/` - Pool implementations
- `specs/pool-system/design.md` - Design specification

## Implementation Notes

- Use generics with `where T : class, IPoolable, new()` constraint
- Stack for pooled items (LIFO for cache efficiency)
- List for active items (need to iterate)
- Pre-warm during loading screens

## Common Tasks

### Creating a Poolable Class

```csharp
class MyEntity : IPoolable
{
    public bool IsActive { get; set; }

    public void OnSpawn()
    {
        // Reset state for reuse
    }

    public void OnDespawn()
    {
        // Clean up references
    }
}
```

### Using the Pool

```csharp
var item = PoolManager.MyPool.Spawn();
// ... use item ...
PoolManager.MyPool.Despawn(item);
```

### Pre-warming at Load

```csharp
void LoadContent()
{
    PoolManager.Initialize();
    PoolManager.PreWarmAll();
}
```

## Performance Considerations

- Pre-warm to avoid runtime allocations
- Size pools based on expected max usage
- Use graceful degradation for particles
- Never allocate in hot path after pre-warm

## Integration Dependencies

- Entity System: Enemy spawning
- Bullet System: Projectile management
- Pickup System: XP orbs, drops
- Particle System: VFX particles
- UI System: Damage numbers
