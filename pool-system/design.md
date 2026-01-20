# Pool System - Design Specification

## Overview

The pool system provides reusable object pools for frequently spawned/despawned entities (bullets, enemies, particles, pickups). This prevents memory fragmentation and GC pressure from constant allocation/deallocation, which is critical for maintaining 60fps with 200+ entities.

## Requirements

### Functional Requirements

1. **Generic Object Pool**
   - Type-safe pooling for any class
   - Pre-warm capability (allocate at load time)
   - Auto-expand when pool exhausted
   - Optional max capacity limit

2. **Pool Types Needed**
   - BulletPool: 2000+ projectiles
   - EnemyPools: 100-500 per enemy type
   - ParticlePool: 5000+ particles
   - PickupPool: XP orbs (500), health (50), chests (20)
   - DamageNumberPool: 200 floating texts
   - SoundInstancePool: 32 audio channels

3. **Pool API**
   - Spawn<T>(): Get item from pool or create new
   - Despawn(T item): Return item to pool
   - PreWarm(int count): Pre-allocate items
   - Clear(): Return all active items to pool

4. **Pool Statistics**
   - ActiveCount: Currently in use
   - PooledCount: Available in pool
   - TotalCount: Active + Pooled
   - PeakCount: Maximum ever active

5. **Poolable Interface**
   - OnSpawn(): Called when retrieved from pool
   - OnDespawn(): Called when returned to pool
   - Reset state for reuse

### Non-Functional Requirements

- Zero allocations during gameplay (after pre-warm)
- O(1) spawn and despawn operations
- Thread-safe option for async loading
- Debug logging for pool expansion

## Technical Design

### IPoolable Interface

```csharp
interface IPoolable
{
    // Called when item is retrieved from pool
    void OnSpawn();

    // Called when item is returned to pool
    void OnDespawn();

    // Whether this item is currently active
    bool IsActive { get; set; }
}
```

### Generic ObjectPool

```csharp
class ObjectPool<T> where T : class, IPoolable, new()
{
    private readonly Stack<T> pool;
    private readonly List<T> active;
    private readonly int maxCapacity;
    private readonly bool allowExpansion;

    // Statistics
    public int ActiveCount => active.Count;
    public int PooledCount => pool.Count;
    public int TotalCount => ActiveCount + PooledCount;
    public int PeakCount { get; private set; }

    public ObjectPool(int initialCapacity = 100, int maxCapacity = -1, bool allowExpansion = true)
    {
        pool = new Stack<T>(initialCapacity);
        active = new List<T>(initialCapacity);
        this.maxCapacity = maxCapacity;
        this.allowExpansion = allowExpansion;
    }

    // Pre-allocate items at load time
    public void PreWarm(int count)
    {
        for (int i = 0; i < count; i++)
        {
            var item = new T();
            item.IsActive = false;
            pool.Push(item);
        }
    }

    // Get item from pool
    public T Spawn()
    {
        T item;

        if (pool.Count > 0)
        {
            item = pool.Pop();
        }
        else if (allowExpansion && (maxCapacity < 0 || TotalCount < maxCapacity))
        {
            item = new T();
            // Log expansion in debug builds
            #if DEBUG
            Console.WriteLine($"Pool<{typeof(T).Name}> expanded to {TotalCount + 1}");
            #endif
        }
        else
        {
            // Pool exhausted, return null or throw
            return null;
        }

        item.IsActive = true;
        item.OnSpawn();
        active.Add(item);

        // Track peak
        if (ActiveCount > PeakCount)
            PeakCount = ActiveCount;

        return item;
    }

    // Return item to pool
    public void Despawn(T item)
    {
        if (!item.IsActive) return;

        item.IsActive = false;
        item.OnDespawn();
        active.Remove(item);
        pool.Push(item);
    }

    // Despawn all active items
    public void Clear()
    {
        for (int i = active.Count - 1; i >= 0; i--)
        {
            var item = active[i];
            item.IsActive = false;
            item.OnDespawn();
            pool.Push(item);
        }
        active.Clear();
    }

    // Get all active items (for iteration)
    public IReadOnlyList<T> ActiveItems => active;

    // Update all active items
    public void UpdateActive(float deltaTime)
    {
        for (int i = active.Count - 1; i >= 0; i--)
        {
            var item = active[i];
            if (item is IUpdatable updatable)
            {
                updatable.Update(deltaTime);
            }
        }
    }
}
```

### Poolable Entity Example

```csharp
class Bullet : IPoolable, IUpdatable
{
    public bool IsActive { get; set; }

    // Bullet state
    public Vector2 Position;
    public Vector2 Velocity;
    public float Damage;
    public float Lifetime;
    public Texture2D Sprite;

    public void OnSpawn()
    {
        // Reset to default state
        Lifetime = 0f;
    }

    public void OnDespawn()
    {
        // Clean up references
        Position = Vector2.Zero;
        Velocity = Vector2.Zero;
    }

    public void Update(float deltaTime)
    {
        Position += Velocity * deltaTime;
        Lifetime += deltaTime;
    }
}
```

### Pool Manager

```csharp
static class PoolManager
{
    // Typed pools for each entity type
    public static ObjectPool<Bullet> Bullets { get; private set; }
    public static ObjectPool<XPOrb> XPOrbs { get; private set; }
    public static ObjectPool<Enemy> Enemies { get; private set; }
    public static ObjectPool<Particle> Particles { get; private set; }
    public static ObjectPool<DamageNumber> DamageNumbers { get; private set; }

    public static void Initialize()
    {
        Bullets = new ObjectPool<Bullet>(500, 2000);
        XPOrbs = new ObjectPool<XPOrb>(200, 500);
        Enemies = new ObjectPool<Enemy>(100, 500);
        Particles = new ObjectPool<Particle>(1000, 5000);
        DamageNumbers = new ObjectPool<DamageNumber>(50, 200);
    }

    public static void PreWarmAll()
    {
        Bullets.PreWarm(500);
        XPOrbs.PreWarm(200);
        Enemies.PreWarm(100);
        Particles.PreWarm(500);
        DamageNumbers.PreWarm(50);
    }

    public static void ClearAll()
    {
        Bullets.Clear();
        XPOrbs.Clear();
        Enemies.Clear();
        Particles.Clear();
        DamageNumbers.Clear();
    }

    // Debug stats
    public static string GetStats()
    {
        return $"Bullets: {Bullets.ActiveCount}/{Bullets.TotalCount} " +
               $"XP: {XPOrbs.ActiveCount}/{XPOrbs.TotalCount} " +
               $"Enemies: {Enemies.ActiveCount}/{Enemies.TotalCount} " +
               $"Particles: {Particles.ActiveCount}/{Particles.TotalCount}";
    }
}
```

### Usage Example

```csharp
// Spawning a bullet
void FireBullet(Vector2 position, Vector2 direction, float speed, float damage)
{
    var bullet = PoolManager.Bullets.Spawn();
    if (bullet != null)
    {
        bullet.Position = position;
        bullet.Velocity = direction * speed;
        bullet.Damage = damage;
    }
}

// Despawning when bullet hits or expires
void OnBulletHit(Bullet bullet)
{
    // Apply damage...
    PoolManager.Bullets.Despawn(bullet);
}

// Updating all active bullets
void UpdateBullets(float deltaTime)
{
    foreach (var bullet in PoolManager.Bullets.ActiveItems)
    {
        bullet.Update(deltaTime);

        if (bullet.Lifetime > MaxLifetime || IsOutOfBounds(bullet.Position))
        {
            PoolManager.Bullets.Despawn(bullet);
        }
    }
}
```

### Per-Type Enemy Pools

```csharp
class EnemyPoolManager
{
    private Dictionary<EnemyType, ObjectPool<Enemy>> pools;

    public void Initialize()
    {
        pools = new Dictionary<EnemyType, ObjectPool<Enemy>>
        {
            { EnemyType.Swarmer, new ObjectPool<Enemy>(200, 500) },
            { EnemyType.Walker, new ObjectPool<Enemy>(100, 300) },
            { EnemyType.Charger, new ObjectPool<Enemy>(50, 150) },
            { EnemyType.Ranged, new ObjectPool<Enemy>(50, 150) },
            { EnemyType.Tank, new ObjectPool<Enemy>(30, 100) },
            { EnemyType.Elite, new ObjectPool<Enemy>(20, 50) },
            { EnemyType.Boss, new ObjectPool<Enemy>(5, 10) },
        };
    }

    public Enemy Spawn(EnemyType type)
    {
        if (pools.TryGetValue(type, out var pool))
        {
            var enemy = pool.Spawn();
            enemy?.SetType(type);
            return enemy;
        }
        return null;
    }

    public void Despawn(Enemy enemy)
    {
        if (pools.TryGetValue(enemy.Type, out var pool))
        {
            pool.Despawn(enemy);
        }
    }
}
```

### Graceful Degradation

```csharp
// When pool is exhausted, degrade gracefully
public T Spawn()
{
    // ... existing spawn logic ...

    if (pool.Count == 0 && !allowExpansion)
    {
        // Pool exhausted - user won't notice missing particles
        // For bullets, this shouldn't happen with proper sizing
        #if DEBUG
        Console.WriteLine($"Pool<{typeof(T).Name}> exhausted!");
        #endif
        return null;
    }
}

// In particle spawner:
void SpawnExplosion(Vector2 position)
{
    for (int i = 0; i < 20; i++)
    {
        var particle = PoolManager.Particles.Spawn();
        if (particle == null)
            break; // Graceful degradation - fewer particles is fine
        // ... configure particle ...
    }
}
```

## Integration Points

- **Entity System**: Enemies use pool for spawn/despawn
- **Bullet System**: Projectiles from pool
- **Pickup System**: XP orbs, health drops from pool
- **Particle System**: VFX particles from pool
- **UI System**: Damage numbers from pool
- **Audio System**: Sound instances from pool

## Acceptance Criteria

- [ ] Generic ObjectPool<T> implemented
- [ ] IPoolable interface with OnSpawn/OnDespawn
- [ ] PreWarm allocates items at load time
- [ ] Spawn returns pooled item or creates new
- [ ] Despawn returns item to pool
- [ ] Clear returns all active items
- [ ] Statistics track active/pooled/peak counts
- [ ] PoolManager initializes all pools
- [ ] Bullet pool handles 2000+ projectiles
- [ ] Enemy pools per type
- [ ] Graceful degradation when exhausted
- [ ] Zero allocations during gameplay (after pre-warm)
