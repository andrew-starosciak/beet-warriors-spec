# Spatial System - Prompts

## Implementation Prompts

### Collision Layers
```
Create CollisionLayer flags enum.
Add Player, Enemy, PlayerBullet, EnemyBullet, Pickup layers.
Create CollisionMatrix.ShouldCollide(a, b) method.
Define which layers interact with each other.
```

### Spatial Grid
```
Create SpatialGrid class with cellSize parameter.
Use Dictionary<Point, List<ICollidable>> for cells.
Implement GetCellKey(position) converting to cell coordinates.
Initialize with reasonable default cell size (64px).
```

### Insert/Remove/Move
```
Implement Insert(entity) adding to cell list.
Implement Remove(entity) removing from cell list.
Implement Move(entity, oldPosition) updating cells if changed.
Create cell list if doesn't exist on insert.
```

### Query Methods
```
Implement QueryRadius(center, radius) method.
Calculate cell range from radius.
Iterate cells, filter by actual distance.
Implement QueryAABB(bounds) checking cell range.
Yield entities within bounds.
```

### Collision System
```
Create CollisionSystem using spatial grid.
Implement CheckPlayerCollisions() for enemy/pickup.
Implement CheckBulletCollisions() for bullet-enemy.
Use broad phase (query) then narrow phase (precise check).
```

### Precise Collision
```
Implement CircleOverlap(a, b) for circle collision.
Implement AABBOverlap for rectangle collision.
Use AABB first (fast), then circle if needed.
```

### Integration
```
Register entities with grid on spawn.
Remove entities from grid on despawn.
Call CollisionSystem.CheckCollisions() each frame.
Fire events on collision detection.
```
