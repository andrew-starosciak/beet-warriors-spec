# Playbook: CollisionSystem and Events

**Date**: 2026-01-18
**Estimated Time**: 45 minutes
**Todo Items**: #8, #9
**Depends On**: `2026-01-18_spatial-grid-queries.md`

## Objective

Create the `CollisionSystem` class that performs frame-by-frame collision detection using the `SpatialGrid`, and define collision event types for game systems to subscribe to.

## Files to Create

| File | Purpose |
|------|---------|
| `src/BeetWarriors/Spatial/CollisionEvents.cs` | Collision event argument classes |
| `src/BeetWarriors/Spatial/CollisionSystem.cs` | Frame-by-frame collision detection system |

## Implementation Steps

### Step 1: Create Collision Event Types

Create `src/BeetWarriors/Spatial/CollisionEvents.cs`:

```csharp
using System;
using Microsoft.Xna.Framework;

namespace BeetWarriors.Spatial;

/// <summary>
/// Base class for collision event data.
/// </summary>
public class CollisionEventArgs : EventArgs
{
    /// <summary>
    /// The first entity involved in the collision.
    /// </summary>
    public ICollidable EntityA { get; }

    /// <summary>
    /// The second entity involved in the collision.
    /// </summary>
    public ICollidable EntityB { get; }

    /// <summary>
    /// The approximate point of collision (midpoint between entities).
    /// </summary>
    public Vector2 CollisionPoint { get; }

    /// <summary>
    /// The penetration depth of the collision.
    /// </summary>
    public float PenetrationDepth { get; }

    public CollisionEventArgs(ICollidable entityA, ICollidable entityB)
    {
        EntityA = entityA;
        EntityB = entityB;
        CollisionPoint = (entityA.Position + entityB.Position) / 2f;

        float distance = Vector2.Distance(entityA.Position, entityB.Position);
        float combinedRadius = entityA.HitboxRadius + entityB.HitboxRadius;
        PenetrationDepth = Math.Max(0, combinedRadius - distance);
    }
}

/// <summary>
/// Event data for player hit by enemy collision.
/// </summary>
public class PlayerHitByEnemyEventArgs : CollisionEventArgs
{
    /// <summary>
    /// Reference to the player entity (convenience accessor).
    /// </summary>
    public ICollidable Player => EntityA;

    /// <summary>
    /// Reference to the enemy entity (convenience accessor).
    /// </summary>
    public ICollidable Enemy => EntityB;

    public PlayerHitByEnemyEventArgs(ICollidable player, ICollidable enemy)
        : base(player, enemy)
    {
    }
}

/// <summary>
/// Event data for player collecting a pickup.
/// </summary>
public class PlayerCollectPickupEventArgs : CollisionEventArgs
{
    /// <summary>
    /// Reference to the player entity.
    /// </summary>
    public ICollidable Player => EntityA;

    /// <summary>
    /// Reference to the pickup entity.
    /// </summary>
    public ICollidable Pickup => EntityB;

    public PlayerCollectPickupEventArgs(ICollidable player, ICollidable pickup)
        : base(player, pickup)
    {
    }
}

/// <summary>
/// Event data for bullet hitting an enemy.
/// </summary>
public class BulletHitEnemyEventArgs : CollisionEventArgs
{
    /// <summary>
    /// Reference to the bullet entity.
    /// </summary>
    public ICollidable Bullet => EntityA;

    /// <summary>
    /// Reference to the enemy entity.
    /// </summary>
    public ICollidable Enemy => EntityB;

    public BulletHitEnemyEventArgs(ICollidable bullet, ICollidable enemy)
        : base(bullet, enemy)
    {
    }
}

/// <summary>
/// Event data for player hit by enemy bullet.
/// </summary>
public class PlayerHitByBulletEventArgs : CollisionEventArgs
{
    /// <summary>
    /// Reference to the player entity.
    /// </summary>
    public ICollidable Player => EntityA;

    /// <summary>
    /// Reference to the enemy bullet entity.
    /// </summary>
    public ICollidable Bullet => EntityB;

    public PlayerHitByBulletEventArgs(ICollidable player, ICollidable bullet)
        : base(player, bullet)
    {
    }
}
```

### Step 2: Create CollisionSystem Class

Create `src/BeetWarriors/Spatial/CollisionSystem.cs`:

```csharp
using System;
using System.Collections.Generic;
using Microsoft.Xna.Framework;

namespace BeetWarriors.Spatial;

/// <summary>
/// Performs frame-by-frame collision detection using a spatial grid.
/// Raises events when collisions occur for game systems to handle.
/// </summary>
public class CollisionSystem
{
    private readonly SpatialGrid _grid;

    // Maximum entity radius for broadphase search expansion
    private float _maxEnemyRadius = 16f;
    private float _maxPickupRadius = 8f;
    private float _maxBulletRadius = 4f;

    /// <summary>
    /// Raised when the player is hit by an enemy.
    /// </summary>
    public event EventHandler<PlayerHitByEnemyEventArgs>? OnPlayerHitByEnemy;

    /// <summary>
    /// Raised when the player collects a pickup.
    /// </summary>
    public event EventHandler<PlayerCollectPickupEventArgs>? OnPlayerCollectPickup;

    /// <summary>
    /// Raised when a player bullet hits an enemy.
    /// </summary>
    public event EventHandler<BulletHitEnemyEventArgs>? OnBulletHitEnemy;

    /// <summary>
    /// Raised when the player is hit by an enemy bullet.
    /// </summary>
    public event EventHandler<PlayerHitByBulletEventArgs>? OnPlayerHitByBullet;

    /// <summary>
    /// The spatial grid used for collision queries.
    /// </summary>
    public SpatialGrid Grid => _grid;

    /// <summary>
    /// Maximum enemy radius for broadphase queries.
    /// </summary>
    public float MaxEnemyRadius
    {
        get => _maxEnemyRadius;
        set => _maxEnemyRadius = Math.Max(1f, value);
    }

    /// <summary>
    /// Maximum pickup radius for broadphase queries.
    /// </summary>
    public float MaxPickupRadius
    {
        get => _maxPickupRadius;
        set => _maxPickupRadius = Math.Max(1f, value);
    }

    /// <summary>
    /// Maximum bullet radius for broadphase queries.
    /// </summary>
    public float MaxBulletRadius
    {
        get => _maxBulletRadius;
        set => _maxBulletRadius = Math.Max(1f, value);
    }

    /// <summary>
    /// Creates a new collision system with the specified spatial grid.
    /// </summary>
    public CollisionSystem(SpatialGrid grid)
    {
        _grid = grid ?? throw new ArgumentNullException(nameof(grid));
    }

    /// <summary>
    /// Creates a new collision system with a new spatial grid.
    /// </summary>
    public CollisionSystem(int cellSize = SpatialGrid.DefaultCellSize)
    {
        _grid = new SpatialGrid(cellSize);
    }

    /// <summary>
    /// Checks all collisions for the current frame.
    /// Call this once per frame from the game update loop.
    /// </summary>
    /// <param name="player">The player entity (or null if no player)</param>
    /// <param name="playerBullets">Active player bullets</param>
    public void CheckCollisions(ICollidable? player, IEnumerable<ICollidable>? playerBullets = null)
    {
        if (player != null)
        {
            CheckPlayerCollisions(player);
        }

        if (playerBullets != null)
        {
            CheckBulletCollisions(playerBullets);
        }
    }

    /// <summary>
    /// Checks player collisions against enemies, enemy bullets, and pickups.
    /// </summary>
    private void CheckPlayerCollisions(ICollidable player)
    {
        // Calculate search radius for player's nearby entities
        float searchRadius = player.HitboxRadius + Math.Max(_maxEnemyRadius, Math.Max(_maxPickupRadius, _maxBulletRadius));

        // Query nearby entities
        var nearby = _grid.QueryRadius(
            player.Position,
            searchRadius,
            CollisionLayer.Enemy | CollisionLayer.EnemyBullet | CollisionLayer.Pickup);

        foreach (var entity in nearby)
        {
            // Skip if not actually colliding (broadphase vs narrowphase)
            if (!CircleOverlap(player, entity))
                continue;

            // Dispatch based on layer
            if (entity.Layer == CollisionLayer.Enemy)
            {
                OnPlayerHitByEnemy?.Invoke(this, new PlayerHitByEnemyEventArgs(player, entity));
            }
            else if (entity.Layer == CollisionLayer.Pickup)
            {
                OnPlayerCollectPickup?.Invoke(this, new PlayerCollectPickupEventArgs(player, entity));
            }
            else if (entity.Layer == CollisionLayer.EnemyBullet)
            {
                OnPlayerHitByBullet?.Invoke(this, new PlayerHitByBulletEventArgs(player, entity));
            }
        }
    }

    /// <summary>
    /// Checks player bullet collisions against enemies.
    /// </summary>
    private void CheckBulletCollisions(IEnumerable<ICollidable> bullets)
    {
        foreach (var bullet in bullets)
        {
            // Skip inactive bullets (check Layer as proxy for active state)
            if (bullet.Layer != CollisionLayer.PlayerBullet)
                continue;

            float searchRadius = bullet.HitboxRadius + _maxEnemyRadius;

            var nearbyEnemies = _grid.QueryRadius(
                bullet.Position,
                searchRadius,
                CollisionLayer.Enemy);

            foreach (var enemy in nearbyEnemies)
            {
                if (CircleOverlap(bullet, enemy))
                {
                    OnBulletHitEnemy?.Invoke(this, new BulletHitEnemyEventArgs(bullet, enemy));
                    break; // Bullet typically only hits one enemy
                }
            }
        }
    }

    /// <summary>
    /// Checks if two circles overlap.
    /// </summary>
    public static bool CircleOverlap(ICollidable a, ICollidable b)
    {
        float distSquared = Vector2.DistanceSquared(a.Position, b.Position);
        float combinedRadius = a.HitboxRadius + b.HitboxRadius;
        return distSquared < combinedRadius * combinedRadius;
    }

    /// <summary>
    /// Checks if two AABBs overlap.
    /// </summary>
    public static bool AABBOverlap(ICollidable a, ICollidable b)
    {
        return a.Bounds.Intersects(b.Bounds);
    }

    /// <summary>
    /// Precise collision check - AABB first, then circle if needed.
    /// </summary>
    public static bool PreciseOverlap(ICollidable a, ICollidable b)
    {
        // Fast AABB rejection
        if (!AABBOverlap(a, b))
            return false;

        // Circle check for precision
        return CircleOverlap(a, b);
    }

    /// <summary>
    /// Manual collision check between two specific entities.
    /// Does not use the spatial grid.
    /// </summary>
    public CollisionEventArgs? CheckCollision(ICollidable a, ICollidable b)
    {
        if (!CollisionMatrix.ShouldCollide(a.Layer, b.Layer))
            return null;

        if (!PreciseOverlap(a, b))
            return null;

        return new CollisionEventArgs(a, b);
    }
}
```

## Design Decisions

### Event-Based Architecture
Collisions raise events rather than directly modifying entities. This:
- Decouples collision detection from collision response
- Allows multiple systems to respond to the same collision
- Makes it easy to add/remove collision handlers

### Broadphase + Narrowphase
1. **Broadphase**: `QueryRadius` finds candidates using the spatial grid
2. **Narrowphase**: `CircleOverlap` does precise collision detection

### Max Radius Configuration
Configurable maximum radii allow tuning the broadphase search radius without hardcoding values. The search radius is `player.HitboxRadius + maxEntityRadius`.

### Bullet Collision Breaking
When a bullet hits an enemy, the loop breaks after the first hit. This assumes bullets are consumed on impact. If pierce behavior is needed, remove the break.

## Acceptance Criteria

- [ ] `CollisionEventArgs` contains EntityA, EntityB, CollisionPoint, PenetrationDepth
- [ ] Event types exist: `PlayerHitByEnemyEventArgs`, `PlayerCollectPickupEventArgs`, `BulletHitEnemyEventArgs`, `PlayerHitByBulletEventArgs`
- [ ] `CollisionSystem` has events: `OnPlayerHitByEnemy`, `OnPlayerCollectPickup`, `OnBulletHitEnemy`, `OnPlayerHitByBullet`
- [ ] `CheckCollisions()` performs broadphase + narrowphase detection
- [ ] `CircleOverlap()` correctly detects overlapping circles
- [ ] `AABBOverlap()` correctly detects overlapping AABBs
- [ ] Events are raised for each detected collision
- [ ] Project compiles without errors

## Usage Example

```csharp
// In game initialization
var collisionSystem = new CollisionSystem(cellSize: 64);

collisionSystem.OnPlayerHitByEnemy += (sender, e) =>
{
    // Apply damage to player
    var player = e.Player as Player;
    player.TakeDamage(10);
};

collisionSystem.OnPlayerCollectPickup += (sender, e) =>
{
    // Collect the pickup
    var pickup = e.Pickup as Pickup;
    pickup.Collect(player);
};

collisionSystem.OnBulletHitEnemy += (sender, e) =>
{
    // Damage enemy and destroy bullet
    var enemy = e.Enemy as Enemy;
    var bullet = e.Bullet as Bullet;
    enemy.TakeDamage(bullet.Damage);
    bullet.Destroy();
};

// In game update
collisionSystem.CheckCollisions(player, bulletPool.ActiveItems);
```
