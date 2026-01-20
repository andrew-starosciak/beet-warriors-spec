# Pool System - Prompts

## Implementation Prompts

### IPoolable Interface
```
Create IPoolable interface.
Add OnSpawn() method called when retrieved.
Add OnDespawn() method called when returned.
Add IsActive property for tracking state.
```

### Generic ObjectPool
```
Create ObjectPool<T> class with generic constraint.
Add Stack<T> for pooled items.
Add List<T> for active items.
Add initialCapacity and maxCapacity parameters.
Add allowExpansion flag.
```

### Spawn Method
```
Implement Spawn() returning T or null.
Pop from pool stack if available.
Create new T() if pool empty and expansion allowed.
Check maxCapacity before expanding.
Call OnSpawn() and set IsActive = true.
Add to active list and track peak count.
```

### Despawn Method
```
Implement Despawn(T item) method.
Check IsActive to prevent double-despawn.
Set IsActive = false and call OnDespawn().
Remove from active list.
Push onto pool stack.
```

### PreWarm Method
```
Implement PreWarm(int count) method.
Create specified number of items.
Set IsActive = false for each.
Push all onto pool stack.
Call during loading screen.
```

### Clear Method
```
Implement Clear() method.
Iterate active list in reverse.
Despawn each item.
Clear active list when done.
```

### Statistics
```
Add ActiveCount property (active.Count).
Add PooledCount property (pool.Count).
Add TotalCount property (Active + Pooled).
Add PeakCount tracking maximum active.
Update peak in Spawn() method.
```

### PoolManager
```
Create static PoolManager class.
Add typed pool properties for each entity type.
Implement Initialize() creating all pools.
Implement PreWarmAll() pre-warming all pools.
Implement ClearAll() clearing all pools.
Add GetStats() for debug display.
```

### Poolable Entities
```
Make Bullet implement IPoolable.
Reset position, velocity, lifetime in OnSpawn().
Clear references in OnDespawn().
Repeat for Enemy, XPOrb, Particle, DamageNumber.
```

### Per-Type Pools
```
Create EnemyPoolManager with Dictionary<EnemyType, Pool>.
Initialize pool for each enemy type.
Size pools based on expected spawn counts.
Implement Spawn(type) and Despawn(enemy).
```
