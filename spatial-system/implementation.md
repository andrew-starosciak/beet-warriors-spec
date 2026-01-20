# Spatial System - Implementation Progress

## Status: Complete

**Progress:** 11/11 work items complete

## Overview

The spatial system provides efficient collision detection using spatial partitioning (spatial hashing). With 100+ entities, brute force requires O(n^2) collision checks per frame. A spatial grid reduces this to O(n) by only checking entities in nearby cells.

## Architecture

```
+-----------------------------------------------------------------+
|                     SPATIAL SYSTEM                               |
+-----------------------------------------------------------------+
|                                                                  |
|  +--------------+    +--------------+    +--------------+       |
|  | ICollidable  |    |CollisionLayer|    |CollisionMatrix|      |
|  |  (Interface) |    |   (Enum)     |    |   (Static)   |       |
|  +------+-------+    +--------------+    +--------------+       |
|         |                                                        |
|         v                                                        |
|  +--------------+                                               |
|  | SpatialGrid  | <-- Core spatial hashing structure            |
|  |  - Insert    |                                               |
|  |  - Remove    |                                               |
|  |  - Move      |                                               |
|  |  - QueryRadius|                                              |
|  |  - QueryAABB |                                               |
|  +------+-------+                                               |
|         |                                                        |
|         v                                                        |
|  +--------------+    +--------------+                           |
|  |CollisionSystem|-->|CollisionEvents|                         |
|  | - CheckPlayer |    | - OnHit      |                          |
|  | - CheckBullets|    | - OnCollect  |                          |
|  +--------------+    +--------------+                           |
|                                                                  |
+-----------------------------------------------------------------+
```

## File Structure

```
src/BeetWarriors/Spatial/
+-- ICollidable.cs        # Interface for collidable entities
+-- CollisionLayer.cs     # Layer flags enum
+-- CollisionMatrix.cs    # Layer interaction rules
+-- SpatialGrid.cs        # Spatial hashing grid with queries
+-- CollisionSystem.cs    # Frame-by-frame collision detection
+-- CollisionEvents.cs    # Collision event types
```

## Playbook Status

| Playbook | Status | Date | Notes |
|----------|--------|------|-------|
| 1. ICollidable + CollisionLayer | [x] Complete | 2026-01-18 | Foundation interfaces |
| 2. CollisionMatrix | [x] Complete | 2026-01-18 | Layer interaction rules |
| 3. SpatialGrid core | [x] Complete | 2026-01-18 | Cell-based storage |
| 4. Insert/Remove/Move | [x] Complete | 2026-01-18 | Entity operations |
| 5. QueryRadius | [x] Complete | 2026-01-18 | Circle queries |
| 6. QueryAABB | [x] Complete | 2026-01-18 | Rectangle queries |
| 7. GetNearestEntity | [x] Complete | 2026-01-18 | Nearest neighbor |
| 8. CollisionSystem | [x] Complete | 2026-01-18 | Detection logic |
| 9. CollisionEvents | [x] Complete | 2026-01-18 | Event types |
| 10. EntityManager integration | [x] Complete | 2026-01-18 | Wire it all together |
| 11. Unit tests | [x] Complete | 2026-01-18 | Verification |

## Integration Points

| System | Integration | Status |
|--------|-------------|--------|
| Entity System | Entities implement ICollidable | [x] Complete |
| Bullet System | Projectile collision queries | [ ] Pending (Phase 3) |
| Pickup System | Player pickup radius queries | [ ] Pending (Phase 4) |
| Spawn Bounds | Uses grid for density checks | [ ] Pending (Phase 3) |
| Pool System | Entities added/removed on spawn/despawn | [ ] Pending (Phase 3) |

## Implementation Summary

### Files Created

| File | Purpose |
|------|---------|
| `src/BeetWarriors/Spatial/CollisionLayer.cs` | Flags enum defining collision layers (Player, Enemy, PlayerBullet, EnemyBullet, Pickup, Wall) |
| `src/BeetWarriors/Spatial/ICollidable.cs` | Interface for entities participating in collision (Position, HitboxRadius, Bounds, Layer) |
| `src/BeetWarriors/Spatial/CollisionMatrix.cs` | Static class with ShouldCollide() and MatchesMask() for layer filtering |
| `src/BeetWarriors/Spatial/SpatialGrid.cs` | Spatial hash grid with Insert/Remove/Move/QueryRadius/QueryAABB/GetNearestEntity |
| `src/BeetWarriors/Spatial/CollisionEvents.cs` | Event args classes for collision events |
| `src/BeetWarriors/Spatial/CollisionSystem.cs` | Frame-by-frame collision detection with events |

### Files Modified

| File | Change |
|------|--------|
| `src/BeetWarriors/Entities/Entity.cs` | Implements ICollidable with Bounds property |
| `src/BeetWarriors/Entities/Player.cs` | Added CollisionLayer.Player override |
| `src/BeetWarriors/Entities/EntityManager.cs` | Integrated SpatialGrid and CollisionSystem |

### Test Files Created

| File | Purpose |
|------|---------|
| `tests/BeetWarriors.Tests/Spatial/MockCollidable.cs` | Test mock for ICollidable |
| `tests/BeetWarriors.Tests/Spatial/SpatialGridTests.cs` | Tests for spatial grid operations |
| `tests/BeetWarriors.Tests/Spatial/CollisionMatrixTests.cs` | Tests for layer collision rules |
| `tests/BeetWarriors.Tests/Spatial/CollisionSystemTests.cs` | Tests for collision detection events |

## Performance Targets

- [x] O(1) insert/remove with spatial hashing
- [x] 10-100x faster than brute force collision detection
- [x] Support 500+ simultaneous entities at 60fps (verified by Performance_500Entities test)
- [x] Cell size: 64 pixels (configurable via SpatialGrid constructor)

## Acceptance Criteria

- [x] Spatial grid with configurable cell size
- [x] Insert/Remove/Move entity operations
- [x] QueryRadius returns nearby entities
- [x] QueryAABB returns entities in bounds
- [x] Collision layers filter checks
- [x] Player vs Enemy collision works
- [x] Player vs Pickup collection works
- [x] PlayerBullet vs Enemy collision works
- [x] Performance: 500 entities at 60fps
- [x] 10-100x faster than brute force

## Usage Example

```csharp
// In EntityManager constructor
_spatialGrid = new SpatialGrid(64); // 64 pixel cells
_collisionSystem = new CollisionSystem(_spatialGrid);

// Subscribe to collision events
_collisionSystem.OnPlayerHitByEnemy += (sender, e) => {
    var player = e.Player as Player;
    player.TakeDamage(10);
};

// In Update loop
_spatialGrid.Move(entity, oldPosition);
_collisionSystem.CheckCollisions(player, playerBullets);
```

## Notes

- The Entity base class implements ICollidable, so all entities can participate in collision
- MonoGame.Extended has collision support but we use a custom implementation for more control
- Cell size of 64 pixels works well for typical entity sizes (8-32 pixel radius)
- Collision events are decoupled from collision response for flexibility
