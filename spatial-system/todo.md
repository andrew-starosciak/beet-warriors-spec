# Spatial System - Current Work Items

## Status: Complete

## Pending Work Items

_All work items completed._

## Completed Work Items

### 1. Create ICollidable interface and CollisionLayer enum
- [x] Create `ICollidable` interface with Position, HitboxRadius, Bounds, Layer properties
- [x] Create `CollisionLayer` flags enum (None, Player, Enemy, PlayerBullet, EnemyBullet, Pickup, Wall)
- [x] Update `Entity` base class to implement `ICollidable`
- [x] File: `src/BeetWarriors/Spatial/ICollidable.cs`
- [x] File: `src/BeetWarriors/Spatial/CollisionLayer.cs`

### 2. Create CollisionMatrix for layer interaction rules
- [x] Create static `CollisionMatrix` class
- [x] Implement `ShouldCollide(CollisionLayer a, CollisionLayer b)` method
- [x] Define interaction rules: Player vs Enemy/EnemyBullet/Pickup, PlayerBullet vs Enemy
- [x] File: `src/BeetWarriors/Spatial/CollisionMatrix.cs`

### 3. Create SpatialGrid class with cell-based storage
- [x] Create `SpatialGrid` class with configurable cell size (default 64 pixels)
- [x] Add `Dictionary<Point, List<ICollidable>> cells` for O(1) cell lookup
- [x] Implement `GetCellKey(Vector2 position)` helper method
- [x] Add `GetCellsForBounds(RectangleF bounds)` for entities spanning multiple cells
- [x] File: `src/BeetWarriors/Spatial/SpatialGrid.cs`

### 4. Implement Insert/Remove/Move operations
- [x] Implement `Insert(ICollidable entity)` - add to appropriate cell(s)
- [x] Implement `Remove(ICollidable entity)` - remove from all cells
- [x] Implement `Move(ICollidable entity, Vector2 oldPosition)` - efficient cell update
- [x] Handle entities that span multiple cells based on HitboxRadius
- [x] Add `Clear()` method for resetting the grid

### 5. Implement QueryRadius method
- [x] Create `QueryRadius(Vector2 center, float radius)` returning `IEnumerable<ICollidable>`
- [x] Calculate cell range based on query radius and cell size
- [x] Filter results by actual distance check
- [x] Add optional `CollisionLayer layerMask` parameter for filtering

### 6. Implement QueryAABB method
- [x] Create `QueryAABB(RectangleF bounds)` returning `IEnumerable<ICollidable>`
- [x] Iterate cells within bounds
- [x] Filter results by actual bounds intersection
- [x] Add optional `CollisionLayer layerMask` parameter for filtering

### 7. Implement GetNearestEntity method
- [x] Create `GetNearestEntity(Vector2 position, CollisionLayer layer, float maxRadius = float.MaxValue)`
- [x] Use expanding cell search for efficiency
- [x] Return null if no entity found

### 8. Create CollisionSystem for frame-by-frame collision detection
- [x] Create `CollisionSystem` class that uses `SpatialGrid`
- [x] Implement `CheckPlayerCollisions()` for Player vs Enemy/Pickup
- [x] Implement `CheckBulletCollisions()` for PlayerBullet vs Enemy
- [x] Add precise collision methods: `CircleOverlap`, `AABBOverlap`
- [x] File: `src/BeetWarriors/Spatial/CollisionSystem.cs`

### 9. Create collision event types
- [x] Create `CollisionEventArgs` with EntityA, EntityB, CollisionPoint
- [x] Add events: `OnPlayerHitByEnemy`, `OnPlayerCollectPickup`, `OnBulletHitEnemy`
- [x] File: `src/BeetWarriors/Spatial/CollisionEvents.cs`

### 10. Integrate with EntityManager
- [x] Add `SpatialGrid` instance to `EntityManager`
- [x] Register entities on spawn, unregister on despawn
- [x] Update entity positions in grid during Update loop
- [x] Add `CollisionLayer` property to `Entity` base class

### 11. Add unit tests for spatial queries
- [x] Test Insert/Remove/Move operations
- [x] Test QueryRadius returns correct entities
- [x] Test QueryAABB returns correct entities
- [x] Test collision layer filtering works
- [x] Verify performance with 500+ entities
- [x] File: `tests/SpatialSystemTests.cs`
