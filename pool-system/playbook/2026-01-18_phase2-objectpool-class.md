# Playbook: Phase 2 - Generic ObjectPool Class

**Date**: 2026-01-18
**Estimated Time**: 45-60 minutes
**Dependencies**: Phase 1 (IPoolable, IUpdatable interfaces)

## Objective

Implement the generic `ObjectPool<T>` class with all core functionality:
- Spawn/Despawn lifecycle management
- PreWarm for load-time allocation
- Clear to return all active items
- UpdateActive for batch updates
- Statistics tracking

## Files to Create

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Pooling/ObjectPool.cs`

## Step-by-Step Implementation

### Step 1: Create ObjectPool Class Structure

**File**: `src/BeetWarriors/Pooling/ObjectPool.cs`

Start with the class declaration and fields:

```csharp
using System;
using System.Collections.Generic;
using BeetWarriors.Core;

namespace BeetWarriors.Pooling;

/// <summary>
/// A generic object pool that manages reusable instances of type T.
/// Prevents memory allocation during gameplay by reusing objects.
/// </summary>
/// <typeparam name="T">Type of objects to pool. Must implement IPoolable and have parameterless constructor.</typeparam>
public class ObjectPool<T> where T : class, IPoolable, new()
{
    private readonly Stack<T> _pool;
    private readonly List<T> _active;
    private readonly int _maxCapacity;
    private readonly bool _allowExpansion;

    /// <summary>
    /// Number of items currently in use.
    /// </summary>
    public int ActiveCount => _active.Count;

    /// <summary>
    /// Number of items available in the pool.
    /// </summary>
    public int PooledCount => _pool.Count;

    /// <summary>
    /// Total number of items (active + pooled).
    /// </summary>
    public int TotalCount => ActiveCount + PooledCount;

    /// <summary>
    /// Maximum number of items ever active simultaneously.
    /// </summary>
    public int PeakCount { get; private set; }

    /// <summary>
    /// Read-only access to all currently active items.
    /// </summary>
    public IReadOnlyList<T> ActiveItems => _active;
}
```

### Step 2: Implement Constructor

Add the constructor:

```csharp
    /// <summary>
    /// Creates a new object pool.
    /// </summary>
    /// <param name="initialCapacity">Initial capacity for internal collections.</param>
    /// <param name="maxCapacity">Maximum number of items allowed (-1 for unlimited).</param>
    /// <param name="allowExpansion">Whether to create new items when pool is empty.</param>
    public ObjectPool(int initialCapacity = 100, int maxCapacity = -1, bool allowExpansion = true)
    {
        _pool = new Stack<T>(initialCapacity);
        _active = new List<T>(initialCapacity);
        _maxCapacity = maxCapacity;
        _allowExpansion = allowExpansion;
    }
```

### Step 3: Implement Spawn Method

Add the Spawn method:

```csharp
    /// <summary>
    /// Retrieves an item from the pool or creates a new one.
    /// </summary>
    /// <returns>A pooled item ready for use, or null if pool is exhausted and expansion is disabled.</returns>
    public T? Spawn()
    {
        T item;

        if (_pool.Count > 0)
        {
            item = _pool.Pop();
        }
        else if (_allowExpansion && (_maxCapacity < 0 || TotalCount < _maxCapacity))
        {
            item = new T();
#if DEBUG
            System.Diagnostics.Debug.WriteLine($"Pool<{typeof(T).Name}> expanded to {TotalCount + 1}");
#endif
        }
        else
        {
            // Pool exhausted and expansion not allowed or max capacity reached
#if DEBUG
            System.Diagnostics.Debug.WriteLine($"Pool<{typeof(T).Name}> exhausted! Active: {ActiveCount}, Max: {_maxCapacity}");
#endif
            return null;
        }

        item.IsActive = true;
        item.OnSpawn();
        _active.Add(item);

        // Track peak usage
        if (ActiveCount > PeakCount)
        {
            PeakCount = ActiveCount;
        }

        return item;
    }
```

### Step 4: Implement Despawn Method

Add the Despawn method:

```csharp
    /// <summary>
    /// Returns an item to the pool for reuse.
    /// </summary>
    /// <param name="item">The item to return to the pool.</param>
    public void Despawn(T item)
    {
        if (item == null || !item.IsActive)
        {
            return;
        }

        item.IsActive = false;
        item.OnDespawn();
        _active.Remove(item);
        _pool.Push(item);
    }
```

### Step 5: Implement PreWarm Method

Add the PreWarm method:

```csharp
    /// <summary>
    /// Pre-allocates items at load time to avoid runtime allocations.
    /// </summary>
    /// <param name="count">Number of items to pre-allocate.</param>
    public void PreWarm(int count)
    {
        for (int i = 0; i < count; i++)
        {
            // Respect max capacity if set
            if (_maxCapacity >= 0 && TotalCount >= _maxCapacity)
            {
                break;
            }

            var item = new T();
            item.IsActive = false;
            _pool.Push(item);
        }
    }
```

### Step 6: Implement Clear Method

Add the Clear method:

```csharp
    /// <summary>
    /// Returns all active items to the pool.
    /// </summary>
    public void Clear()
    {
        // Iterate in reverse to allow safe removal
        for (int i = _active.Count - 1; i >= 0; i--)
        {
            var item = _active[i];
            item.IsActive = false;
            item.OnDespawn();
            _pool.Push(item);
        }
        _active.Clear();
    }
```

### Step 7: Implement UpdateActive Method

Add the UpdateActive method:

```csharp
    /// <summary>
    /// Updates all active items that implement IUpdatable.
    /// Iterates in reverse order to allow safe despawning during iteration.
    /// </summary>
    /// <param name="deltaTime">Time elapsed since last frame in seconds.</param>
    public void UpdateActive(float deltaTime)
    {
        // Iterate in reverse for safe removal during iteration
        for (int i = _active.Count - 1; i >= 0; i--)
        {
            var item = _active[i];
            if (item is IUpdatable updatable)
            {
                updatable.Update(deltaTime);
            }
        }
    }
```

## Complete File

The complete `ObjectPool.cs` should look like:

```csharp
using System;
using System.Collections.Generic;
using BeetWarriors.Core;

namespace BeetWarriors.Pooling;

/// <summary>
/// A generic object pool that manages reusable instances of type T.
/// Prevents memory allocation during gameplay by reusing objects.
/// </summary>
/// <typeparam name="T">Type of objects to pool. Must implement IPoolable and have parameterless constructor.</typeparam>
public class ObjectPool<T> where T : class, IPoolable, new()
{
    private readonly Stack<T> _pool;
    private readonly List<T> _active;
    private readonly int _maxCapacity;
    private readonly bool _allowExpansion;

    /// <summary>
    /// Number of items currently in use.
    /// </summary>
    public int ActiveCount => _active.Count;

    /// <summary>
    /// Number of items available in the pool.
    /// </summary>
    public int PooledCount => _pool.Count;

    /// <summary>
    /// Total number of items (active + pooled).
    /// </summary>
    public int TotalCount => ActiveCount + PooledCount;

    /// <summary>
    /// Maximum number of items ever active simultaneously.
    /// </summary>
    public int PeakCount { get; private set; }

    /// <summary>
    /// Read-only access to all currently active items.
    /// </summary>
    public IReadOnlyList<T> ActiveItems => _active;

    /// <summary>
    /// Creates a new object pool.
    /// </summary>
    /// <param name="initialCapacity">Initial capacity for internal collections.</param>
    /// <param name="maxCapacity">Maximum number of items allowed (-1 for unlimited).</param>
    /// <param name="allowExpansion">Whether to create new items when pool is empty.</param>
    public ObjectPool(int initialCapacity = 100, int maxCapacity = -1, bool allowExpansion = true)
    {
        _pool = new Stack<T>(initialCapacity);
        _active = new List<T>(initialCapacity);
        _maxCapacity = maxCapacity;
        _allowExpansion = allowExpansion;
    }

    /// <summary>
    /// Retrieves an item from the pool or creates a new one.
    /// </summary>
    /// <returns>A pooled item ready for use, or null if pool is exhausted and expansion is disabled.</returns>
    public T? Spawn()
    {
        T item;

        if (_pool.Count > 0)
        {
            item = _pool.Pop();
        }
        else if (_allowExpansion && (_maxCapacity < 0 || TotalCount < _maxCapacity))
        {
            item = new T();
#if DEBUG
            System.Diagnostics.Debug.WriteLine($"Pool<{typeof(T).Name}> expanded to {TotalCount + 1}");
#endif
        }
        else
        {
#if DEBUG
            System.Diagnostics.Debug.WriteLine($"Pool<{typeof(T).Name}> exhausted! Active: {ActiveCount}, Max: {_maxCapacity}");
#endif
            return null;
        }

        item.IsActive = true;
        item.OnSpawn();
        _active.Add(item);

        if (ActiveCount > PeakCount)
        {
            PeakCount = ActiveCount;
        }

        return item;
    }

    /// <summary>
    /// Returns an item to the pool for reuse.
    /// </summary>
    /// <param name="item">The item to return to the pool.</param>
    public void Despawn(T item)
    {
        if (item == null || !item.IsActive)
        {
            return;
        }

        item.IsActive = false;
        item.OnDespawn();
        _active.Remove(item);
        _pool.Push(item);
    }

    /// <summary>
    /// Pre-allocates items at load time to avoid runtime allocations.
    /// </summary>
    /// <param name="count">Number of items to pre-allocate.</param>
    public void PreWarm(int count)
    {
        for (int i = 0; i < count; i++)
        {
            if (_maxCapacity >= 0 && TotalCount >= _maxCapacity)
            {
                break;
            }

            var item = new T();
            item.IsActive = false;
            _pool.Push(item);
        }
    }

    /// <summary>
    /// Returns all active items to the pool.
    /// </summary>
    public void Clear()
    {
        for (int i = _active.Count - 1; i >= 0; i--)
        {
            var item = _active[i];
            item.IsActive = false;
            item.OnDespawn();
            _pool.Push(item);
        }
        _active.Clear();
    }

    /// <summary>
    /// Updates all active items that implement IUpdatable.
    /// Iterates in reverse order to allow safe despawning during iteration.
    /// </summary>
    /// <param name="deltaTime">Time elapsed since last frame in seconds.</param>
    public void UpdateActive(float deltaTime)
    {
        for (int i = _active.Count - 1; i >= 0; i--)
        {
            var item = _active[i];
            if (item is IUpdatable updatable)
            {
                updatable.Update(deltaTime);
            }
        }
    }
}
```

## Acceptance Criteria

- [ ] `ObjectPool.cs` compiles without errors
- [ ] Generic constraint `where T : class, IPoolable, new()` is enforced
- [ ] Constructor accepts `initialCapacity`, `maxCapacity`, and `allowExpansion`
- [ ] `Spawn()` returns pooled item when available
- [ ] `Spawn()` creates new item when pool is empty (if allowed)
- [ ] `Spawn()` returns null when pool exhausted and expansion disabled
- [ ] `Spawn()` respects maxCapacity limit
- [ ] `Despawn()` returns item to pool and calls lifecycle methods
- [ ] `Despawn()` ignores already-inactive items
- [ ] `PreWarm()` pre-allocates specified number of items
- [ ] `Clear()` returns all active items to pool
- [ ] `UpdateActive()` calls Update on IUpdatable items
- [ ] Statistics (`ActiveCount`, `PooledCount`, `TotalCount`, `PeakCount`) are accurate
- [ ] `ActiveItems` provides read-only access to active list
- [ ] Debug logging for pool expansion (DEBUG builds only)
- [ ] Project builds successfully: `dotnet build`

## Verification Command

```bash
cd /home/a/Work/beet-warriors/engine
dotnet build src/BeetWarriors
```

## Notes

- Use `Stack<T>` for pooled items (LIFO is cache-friendly)
- Use `List<T>` for active items (need indexed access and iteration)
- Reverse iteration in `Clear()` and `UpdateActive()` allows safe modification during iteration
- Debug logging uses `System.Diagnostics.Debug.WriteLine` (only in DEBUG builds)
- Null-safety: `Spawn()` returns `T?` to indicate possible null
