# Spatial System - Design Specification

## Overview

The spatial system provides efficient collision detection using spatial partitioning. With 100 entities, brute force requires 5000 collision checks per frame. A spatial grid reduces this by only checking entities in nearby cells.

## MonoGame.Extended Integration

MonoGame.Extended provides collision with spatial hashing:
- `CollisionComponent` - Attaches to entities
- `CollisionWorld` - Manages spatial partitioning
- Built-in AABB and circle collision shapes

```csharp
// NuGet package (already included for other systems)
<PackageReference Include="MonoGame.Extended" Version="4.0.0" />
```

## Requirements

### Functional Requirements

1. **Spatial Grid**
   - Cell size: 64-128 pixels (tuned to entity sizes)
   - Insert entity into cell(s) it overlaps
   - Remove entity from cells
   - Move updates cells efficiently
   - Query by AABB or radius

2. **Collision Layers**
   - Player vs Enemy (damage to player)
   - Player vs Pickup (collect XP/health)
   - PlayerBullet vs Enemy (damage to enemy)
   - EnemyBullet vs Player (damage to player)
   - Entities only check relevant layers

3. **Collision Shapes**
   - AABB (axis-aligned bounding box)
   - Circle (for projectiles, pickups)
   - Point (for fast checks)

4. **Query Types**
   - GetEntitiesInAABB(bounds)
   - GetEntitiesInRadius(center, radius)
   - GetNearestEntity(position, layer)
   - CheckOverlap(entityA, entityB)

### Non-Functional Requirements

- O(1) insert/remove with spatial hashing
- Collision checks 10-100x faster than brute force
- Support 500+ simultaneous entities

## Technical Design

### Using MonoGame.Extended Collision

```csharp
using MonoGame.Extended;
using MonoGame.Extended.Collisions;

class SpatialManager
{
    private CollisionComponent collisionComponent;
    private readonly List<ICollisionActor> actors = new();

    public void Initialize(Game game)
    {
        collisionComponent = new CollisionComponent(new RectangleF(0, 0, WorldWidth, WorldHeight));
        game.Components.Add(collisionComponent);
    }

    public void AddEntity(ICollisionActor actor)
    {
        collisionComponent.Insert(actor);
        actors.Add(actor);
    }

    public void RemoveEntity(ICollisionActor actor)
    {
        collisionComponent.Remove(actor);
        actors.Remove(actor);
    }
}
```

### Collision Layers

```csharp
[Flags]
enum CollisionLayer
{
    None = 0,
    Player = 1 << 0,
    Enemy = 1 << 1,
    PlayerBullet = 1 << 2,
    EnemyBullet = 1 << 3,
    Pickup = 1 << 4,
    Wall = 1 << 5,
}

// Layer interaction matrix
static class CollisionMatrix
{
    public static bool ShouldCollide(CollisionLayer a, CollisionLayer b)
    {
        // Player collides with: Enemy, EnemyBullet, Pickup
        if (a == CollisionLayer.Player)
            return b == CollisionLayer.Enemy ||
                   b == CollisionLayer.EnemyBullet ||
                   b == CollisionLayer.Pickup;

        // PlayerBullet collides with: Enemy
        if (a == CollisionLayer.PlayerBullet)
            return b == CollisionLayer.Enemy;

        // EnemyBullet collides with: Player
        if (a == CollisionLayer.EnemyBullet)
            return b == CollisionLayer.Player;

        // Enemy collides with: Player, PlayerBullet
        if (a == CollisionLayer.Enemy)
            return b == CollisionLayer.Player ||
                   b == CollisionLayer.PlayerBullet;

        return false;
    }
}
```

### Custom Spatial Grid (Alternative)

If MonoGame.Extended collision doesn't fit needs:

```csharp
class SpatialGrid
{
    private readonly int cellSize;
    private readonly Dictionary<Point, List<ICollidable>> cells;

    public SpatialGrid(int cellSize = 64)
    {
        this.cellSize = cellSize;
        cells = new Dictionary<Point, List<ICollidable>>();
    }

    private Point GetCellKey(Vector2 position)
    {
        return new Point(
            (int)(position.X / cellSize),
            (int)(position.Y / cellSize));
    }

    public void Insert(ICollidable entity)
    {
        var key = GetCellKey(entity.Position);
        if (!cells.TryGetValue(key, out var list))
        {
            list = new List<ICollidable>();
            cells[key] = list;
        }
        list.Add(entity);
    }

    public void Remove(ICollidable entity)
    {
        var key = GetCellKey(entity.Position);
        if (cells.TryGetValue(key, out var list))
        {
            list.Remove(entity);
        }
    }

    public void Move(ICollidable entity, Vector2 oldPosition)
    {
        var oldKey = GetCellKey(oldPosition);
        var newKey = GetCellKey(entity.Position);

        if (oldKey != newKey)
        {
            Remove(entity);
            Insert(entity);
        }
    }

    public IEnumerable<ICollidable> QueryRadius(Vector2 center, float radius)
    {
        // Check cells within radius
        int cellRadius = (int)Math.Ceiling(radius / cellSize);
        var centerCell = GetCellKey(center);

        for (int dx = -cellRadius; dx <= cellRadius; dx++)
        {
            for (int dy = -cellRadius; dy <= cellRadius; dy++)
            {
                var key = new Point(centerCell.X + dx, centerCell.Y + dy);
                if (cells.TryGetValue(key, out var list))
                {
                    foreach (var entity in list)
                    {
                        if (Vector2.Distance(center, entity.Position) <= radius)
                            yield return entity;
                    }
                }
            }
        }
    }

    public IEnumerable<ICollidable> QueryAABB(Rectangle bounds)
    {
        int startX = bounds.Left / cellSize;
        int startY = bounds.Top / cellSize;
        int endX = bounds.Right / cellSize;
        int endY = bounds.Bottom / cellSize;

        for (int x = startX; x <= endX; x++)
        {
            for (int y = startY; y <= endY; y++)
            {
                var key = new Point(x, y);
                if (cells.TryGetValue(key, out var list))
                {
                    foreach (var entity in list)
                    {
                        if (bounds.Contains(entity.Position.ToPoint()))
                            yield return entity;
                    }
                }
            }
        }
    }
}
```

### Collision Checking

```csharp
class CollisionSystem
{
    private SpatialGrid grid;

    public void CheckCollisions()
    {
        // Player vs Enemy/Pickup
        CheckPlayerCollisions();

        // PlayerBullet vs Enemy
        CheckBulletCollisions();
    }

    private void CheckPlayerCollisions()
    {
        var nearbyEntities = grid.QueryRadius(player.Position, player.Radius + MaxEnemyRadius);

        foreach (var entity in nearbyEntities)
        {
            if (entity is Enemy enemy && CircleOverlap(player, enemy))
            {
                OnPlayerHitByEnemy(enemy);
            }
            else if (entity is Pickup pickup && CircleOverlap(player, pickup))
            {
                OnPlayerCollectPickup(pickup);
            }
        }
    }

    private void CheckBulletCollisions()
    {
        foreach (var bullet in PoolManager.Bullets.ActiveItems)
        {
            var nearbyEnemies = grid.QueryRadius(bullet.Position, bullet.Radius + MaxEnemyRadius);

            foreach (var entity in nearbyEnemies)
            {
                if (entity is Enemy enemy && CircleOverlap(bullet, enemy))
                {
                    OnBulletHitEnemy(bullet, enemy);
                    break; // Bullet can only hit one enemy
                }
            }
        }
    }

    private bool CircleOverlap(ICollidable a, ICollidable b)
    {
        float dist = Vector2.Distance(a.Position, b.Position);
        return dist < a.Radius + b.Radius;
    }
}
```

### Optimization: Broad Phase / Narrow Phase

```csharp
void CheckCollisions()
{
    // Broad phase: spatial query to get candidates
    var candidates = grid.QueryRadius(player.Position, SearchRadius);

    // Narrow phase: precise collision check
    foreach (var candidate in candidates)
    {
        if (PreciseCollisionCheck(player, candidate))
        {
            HandleCollision(player, candidate);
        }
    }
}

bool PreciseCollisionCheck(ICollidable a, ICollidable b)
{
    // AABB check first (fast)
    if (!a.Bounds.Intersects(b.Bounds))
        return false;

    // Circle check if both have radii
    if (a.Radius > 0 && b.Radius > 0)
        return CircleOverlap(a, b);

    // AABB intersection is sufficient
    return true;
}
```

## Integration Points

- **Entity System**: Entities register with spatial grid
- **Bullet System**: Projectile collision queries
- **Pickup System**: Player pickup radius queries
- **Spawn Bounds System**: Uses grid for density checks
- **Pool System**: Entities added/removed from grid on spawn/despawn

## Acceptance Criteria

- [ ] Spatial grid with configurable cell size
- [ ] Insert/Remove/Move entity operations
- [ ] QueryRadius returns nearby entities
- [ ] QueryAABB returns entities in bounds
- [ ] Collision layers filter checks
- [ ] Player vs Enemy collision works
- [ ] Player vs Pickup collection works
- [ ] PlayerBullet vs Enemy collision works
- [ ] Performance: 500 entities at 60fps
- [ ] 10-100x faster than brute force
