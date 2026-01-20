# Playbook: Spawn Bounds System Implementation

**Date:** 2026-01-18
**Phase:** 3.3
**Status:** Complete

## Overview

Implemented the spawn bounds system that manages spawn/despawn zones relative to the camera viewport. This system is critical for enemy spawning (wave system) and entity culling for performance.

## Tasks Completed

### 1. SpawnBoundsConfig Class
- Created `/home/a/Work/beet-warriors/engine/src/BeetWarriors/SpawnBounds/SpawnBoundsConfig.cs`
- Defined configuration constants:
  - `SpawnBuffer = 64f` - how far outside screen enemies spawn
  - `DespawnDistance = 400f` - threshold for entity removal
  - `BossMinSpawnDistance = 200f` - minimum boss spawn distance from player
  - `PickupOffScreenLifetime = 10f` - how long pickups persist off-screen
  - `RenderCullMargin = 32f` - margin for render culling
  - `CollisionCullMargin = 64f` - margin for collision culling

### 2. SpawnBoundsManager Class
- Created `/home/a/Work/beet-warriors/engine/src/BeetWarriors/SpawnBounds/SpawnBoundsManager.cs`
- Implemented zone tracking:
  - `VisibleArea` - what the player sees
  - `SpawnZone` - ring around visible area where enemies spawn
  - `DespawnZone` - large area, entities outside are removed
  - `RenderCullArea` - area for render culling
  - `CollisionArea` - area for collision checks

### 3. Entity State Queries
- `ShouldDespawn(Vector2)` - check if entity should be removed
- `IsVisible(Vector2)` and `IsVisible(Rectangle)` - visibility checks
- `IsOnScreen(Vector2)` and `IsOnScreen(Rectangle)` - render cull checks
- `IsInCollisionRange(Vector2)` - collision cull check
- `IsInSpawnZone(Vector2)` - check if in spawn ring

### 4. Spawn Position Generation
- `GetSpawnPosition()` - random position on any edge
- `GetSpawnPositionOnEdge(int edge)` - position on specific edge
- `GetSpawnPositionOnEdge(int edge, float t)` - parameterized position
- `GetSpawnPositions(int count)` - multiple random positions
- `GetDistributedSpawnPositions(int count)` - evenly distributed positions

### 5. Boss Spawn Validation
- `GetBossSpawnPosition(Vector2 playerPosition)` - get valid boss spawn
- `IsValidBossSpawnPosition(Vector2, Vector2)` - validate minimum distance

### 6. Projectile Bounds
- `ShouldDestroyProjectile(Vector2, bool)` - check projectile destruction
- `GetMaxProjectileDistance()` - get despawn distance

## Zone Architecture

```
+--------------------------------------------------+
|              DESPAWN ZONE (entities removed)      |
|    +----------------------------------------+    |
|    |         SPAWN ZONE (enemies spawn)     |    |
|    |    +------------------------------+    |    |
|    |    |   COLLISION AREA (64px)      |    |    |
|    |    |  +------------------------+  |    |    |
|    |    |  |  RENDER AREA (32px)    |  |    |    |
|    |    |  | +------------------+   |  |    |    |
|    |    |  | | VISIBLE (1920x1080)  |  |    |    |
|    |    |  | +------------------+   |  |    |    |
|    |    |  +------------------------+  |    |    |
|    |    +------------------------------+    |    |
|    +----------------------------------------+    |
+--------------------------------------------------+
```

## Files Created

| File | Purpose |
|------|---------|
| `src/BeetWarriors/SpawnBounds/SpawnBoundsConfig.cs` | Configuration constants |
| `src/BeetWarriors/SpawnBounds/SpawnBoundsManager.cs` | Main manager class |

## Integration Points

The SpawnBoundsManager is ready to be used by:

1. **Wave System** - Use `GetSpawnPosition()` to spawn enemies
2. **Entity System** - Use `ShouldDespawn()` to cull distant entities
3. **Render System** - Use `IsOnScreen()` to skip off-screen rendering
4. **Collision System** - Use `IsInCollisionRange()` to optimize collision checks
5. **Bullet System** - Use `ShouldDestroyProjectile()` for projectile cleanup

## Usage Example

```csharp
// Initialize
var spawnBounds = new SpawnBoundsManager();
spawnBounds.Initialize(camera, worldBounds);

// In Update loop
spawnBounds.Update();

// Spawn enemy
Vector2 enemyPos = spawnBounds.GetSpawnPosition();

// Cull far entities
if (spawnBounds.ShouldDespawn(enemy.Position))
    RemoveEnemy(enemy);

// Render culling
if (spawnBounds.IsOnScreen(entity.Position))
    entity.Draw(spriteBatch);
```

## Build Status

- Build succeeded with 0 errors
- Only pre-existing warnings (nullable reference types, deprecated API usage)

## Next Steps

1. Integrate with GameplayScene for camera initialization
2. Use in wave system for enemy spawning
3. Add entity despawn logic in entity update loop
4. Add render culling in draw loop
