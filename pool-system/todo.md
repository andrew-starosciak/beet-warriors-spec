# Pool System - Current Work Items

## Status: Complete

## Priority Order

Implementation should proceed in this order to build dependencies correctly:
1. Core interfaces first (IPoolable, IUpdatable)
2. Generic ObjectPool class
3. PoolManager singleton
4. Integration with existing Entity system

---

## Pending Work Items

### Phase 1: Core Interfaces

- [x] **1.1 Create IPoolable interface**
  - File: `src/BeetWarriors/Pooling/IPoolable.cs`
  - Define `void OnSpawn()` method
  - Define `void OnDespawn()` method
  - Define `bool IsActive { get; set; }` property
  - Keep simple - no dependencies

- [x] **1.2 Create IUpdatable interface**
  - File: `src/BeetWarriors/Core/IUpdatable.cs`
  - Define `void Update(float deltaTime)` method
  - This enables UpdateActive() in ObjectPool

### Phase 2: Generic ObjectPool

- [x] **2.1 Implement ObjectPool<T> class**
  - File: `src/BeetWarriors/Pooling/ObjectPool.cs`
  - Generic constraint: `where T : class, IPoolable, new()`
  - Private `Stack<T>` for pooled items
  - Private `List<T>` for active items
  - Constructor with `initialCapacity`, `maxCapacity`, `allowExpansion`
  - Statistics properties: `ActiveCount`, `PooledCount`, `TotalCount`, `PeakCount`

- [x] **2.2 Implement Spawn() method**
  - Pop from pool if available, else create new (if allowed)
  - Set `IsActive = true`, call `OnSpawn()`
  - Add to active list, track peak count
  - Return null if pool exhausted and expansion disabled
  - Add debug logging for pool expansion

- [x] **2.3 Implement Despawn() method**
  - Guard: early return if `!item.IsActive`
  - Set `IsActive = false`, call `OnDespawn()`
  - Remove from active list, push to pool stack

- [x] **2.4 Implement PreWarm() method**
  - Pre-allocate `count` items at load time
  - Set `IsActive = false` on each
  - Push all to pool stack (not active list)

- [x] **2.5 Implement Clear() method**
  - Iterate active list in reverse order
  - Call `OnDespawn()` on each item
  - Push all to pool stack
  - Clear active list

- [x] **2.6 Implement UpdateActive() method**
  - Iterate active list (reverse for safe removal)
  - If item is `IUpdatable`, call `Update(deltaTime)`
  - Expose `ActiveItems` as `IReadOnlyList<T>`

### Phase 3: Pool Manager

- [x] **3.1 Create PoolManager static class**
  - File: `src/BeetWarriors/Pooling/PoolManager.cs`
  - Static property stubs for future pools (Bullets, XPOrbs, etc.)
  - `Initialize()` method to create all pools
  - `PreWarmAll()` method to pre-warm all pools
  - `ClearAll()` method to clear all pools
  - `GetStats()` method for debug output

### Phase 4: Entity Integration

- [x] **4.1 Update Entity base class to implement IPoolable**
  - File: `src/BeetWarriors/Entities/Entity.cs`
  - Add `IPoolable` interface implementation
  - Implement `OnSpawn()` - reset to default state
  - Implement `OnDespawn()` - clear references
  - Note: Entity already has `IsActive` property

### Phase 5: Unit Tests

- [x] **5.1 Create ObjectPool unit tests**
  - File: `tests/BeetWarriors.Tests/Pooling/ObjectPoolTests.cs`
  - Test Spawn returns new item from empty pool
  - Test Spawn returns pooled item when available
  - Test Despawn returns item to pool
  - Test PreWarm allocates correct count
  - Test Clear returns all active items
  - Test statistics are accurate
  - Test max capacity enforcement
  - Test null return when exhausted

---

## Completed Work Items

All work items completed on 2026-01-18:
- 1.1 Create IPoolable interface
- 1.2 Create IUpdatable interface
- 2.1 Implement ObjectPool<T> class
- 2.2 Implement Spawn() method
- 2.3 Implement Despawn() method
- 2.4 Implement PreWarm() method
- 2.5 Implement Clear() method
- 2.6 Implement UpdateActive() method
- 3.1 Create PoolManager static class
- 4.1 Update Entity base class to implement IPoolable
- 5.1 Create ObjectPool unit tests

---

## Notes

- Existing `Entity` class already has `IsActive` property - integration should be smooth
- No `IUpdatable` interface exists yet - needs to be created
- Pool folder structure: `src/BeetWarriors/Pooling/`
- Core interfaces: `src/BeetWarriors/Core/`
