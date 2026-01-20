# Spawn Bounds System - Prompts

## Implementation Prompts

### Configuration Constants
```
Create SpawnBoundsConfig static class.
Define SpawnBuffer = 64 pixels (spawn distance outside screen).
Define DespawnDistance = 400 pixels (when to remove entities).
Define BossMinSpawnDistance = 200 pixels (boss safety distance).
Define PickupOffScreenLifetime = 10 seconds.
Define cull margins for rendering and collision.
```

### SpawnBoundsManager Core
```
Create SpawnBoundsManager class with camera reference.
Add worldBounds Rectangle field.
Add cached zone Rectangles: visibleArea, spawnZone, despawnZone, renderCullArea, collisionArea.
Implement Initialize() with camera and world bounds.
```

### Zone Calculation
```
Implement Update() method called each frame.
Get visibleArea from camera.GetVisibleWorldBounds().
Calculate spawnZone by inflating visible area by SpawnBuffer.
Calculate despawnZone as large rectangle around camera position.
Calculate renderCullArea with small margin around visible.
Calculate collisionArea with collision margin.
```

### Spawn Position Generation
```
Implement GetSpawnPosition(Random) method.
Pick random edge (top, right, bottom, left).
Generate position along that edge, outside visible area.
Clamp result to world bounds.
Return Vector2 spawn position.
```

### Multiple Spawn Positions
```
Implement GetSpawnPositions(int count, Random) method.
Generate count positions using GetSpawnPosition().
Return List<Vector2> of spawn positions.
Implement GetSpawnPositionOnEdge(edge, t, random) for controlled placement.
```

### Boss Spawn Validation
```
Implement GetBossSpawnPosition(Vector2 playerPos, Random) method.
Generate candidate position.
Check distance from player >= BossMinSpawnDistance.
Retry up to 10 times if too close.
Implement IsValidBossSpawnPosition() for manual checks.
```

### Entity State Queries
```
Implement ShouldDespawn(Vector2 position) method.
Return true if position outside despawnZone.
Implement IsOnScreen(Vector2 position) for render culling.
Implement IsOnScreen(Rectangle bounds) for entities with size.
Implement IsInCollisionRange(Vector2 position) for physics culling.
```

### Projectile Bounds
```
Implement ShouldDestroyProjectile(Vector2 pos, bool isPlayerProjectile) method.
Player projectiles: destroy at world bounds.
Enemy projectiles: destroy at despawn distance.
Used by bullet system for cleanup.
```

### Pickup Persistence
```
Create PickupTracker class for off-screen timing.
Track how long each pickup has been off-screen.
Reset timer when pickup returns to screen.
Implement ShouldDespawnPickup() checking against lifetime.
```

### Integration with Entity System
```
Call spawnBounds.Update() in entity manager Update().
Check ShouldDespawn() for each enemy, remove if true.
Use IsInCollisionRange() to skip distant entity updates.
Use IsOnScreen() in Draw() to skip off-screen rendering.
```
