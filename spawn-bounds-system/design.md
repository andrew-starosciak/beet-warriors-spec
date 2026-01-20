# Spawn Bounds System - Design Specification

## Overview

The spawn bounds system couples camera visibility to gameplay mechanics. It defines where enemies spawn (just outside visible area), when entities despawn (too far from player), and manages spatial rules for bosses, projectiles, and pickups. This is critical for performance with 200+ entities and creating the illusion of an infinite world.

## Requirements

### Functional Requirements

1. **Spawn Distance**
   - Enemies spawn just outside the visible screen area
   - Buffer zone of ~64 pixels beyond visible edge
   - Spawn positions distributed around screen perimeter
   - Prevents enemies from "popping in" visibly

2. **Despawn Distance**
   - Entities despawn when too far from camera/player
   - Prevents memory bloat from enemies player ran away from
   - Threshold larger than spawn distance (hysteresis)
   - Different thresholds for different entity types

3. **Boss Spawn Minimum**
   - Bosses cannot spawn within X units of player
   - Prevents unfair instant damage on spawn
   - Minimum distance calculated from player, not camera center

4. **Projectile Culling**
   - Player projectiles destroyed when exiting world bounds
   - Weapon-specific max projectiles on screen
   - Speed affects how quickly projectiles leave visible area
   - Enemy projectiles destroyed when far from player

5. **Pickup Persistence**
   - XP orbs and items remain for N seconds after leaving screen
   - Allows player to backtrack for missed pickups
   - Eventually despawn to prevent infinite accumulation
   - Magnetism can pull off-screen pickups back

6. **Viewport Culling**
   - Skip rendering entities outside visible area
   - Skip collision checks for distant entities
   - Major performance optimization

### Non-Functional Requirements

- Spatial queries must be fast (called every frame for many entities)
- Clear API for wave system to request spawn positions
- Configurable thresholds for tuning gameplay feel

## Technical Design

### Constants and Configuration

```csharp
static class SpawnBoundsConfig
{
    // Spawn buffer - how far outside screen enemies spawn
    public const float SpawnBuffer = 64f;

    // Despawn threshold - how far before entities are removed
    public const float DespawnDistance = 400f;  // Much larger than screen

    // Boss minimum spawn distance from player
    public const float BossMinSpawnDistance = 200f;

    // Pickup persistence time when off-screen (seconds)
    public const float PickupOffScreenLifetime = 10f;

    // Culling margin for rendering (pixels outside viewport)
    public const float RenderCullMargin = 32f;

    // Culling margin for collision checks
    public const float CollisionCullMargin = 64f;
}
```

### SpawnBoundsManager Class

```csharp
class SpawnBoundsManager
{
    Camera2D camera;
    Rectangle worldBounds;

    // Cached zones (updated when camera moves)
    Rectangle visibleArea;
    Rectangle spawnZone;        // Ring around visible area
    Rectangle despawnZone;      // Large area, entities outside are removed
    Rectangle renderCullArea;   // Slightly larger than visible for culling
    Rectangle collisionArea;    // Area for collision checks

    void Initialize(Camera2D camera, Rectangle worldBounds)
    {
        this.camera = camera;
        this.worldBounds = worldBounds;
    }

    void Update()
    {
        visibleArea = camera.GetVisibleWorldBounds();
        UpdateZones();
    }

    void UpdateZones()
    {
        // Spawn zone: ring around visible area
        spawnZone = visibleArea;
        spawnZone.Inflate((int)SpawnBoundsConfig.SpawnBuffer, (int)SpawnBoundsConfig.SpawnBuffer);

        // Despawn zone: large area around player
        despawnZone = new Rectangle(
            (int)(camera.Position.X - SpawnBoundsConfig.DespawnDistance),
            (int)(camera.Position.Y - SpawnBoundsConfig.DespawnDistance),
            (int)(SpawnBoundsConfig.DespawnDistance * 2),
            (int)(SpawnBoundsConfig.DespawnDistance * 2));

        // Render cull area: slightly larger than visible
        renderCullArea = visibleArea;
        renderCullArea.Inflate(
            (int)SpawnBoundsConfig.RenderCullMargin,
            (int)SpawnBoundsConfig.RenderCullMargin);

        // Collision area
        collisionArea = visibleArea;
        collisionArea.Inflate(
            (int)SpawnBoundsConfig.CollisionCullMargin,
            (int)SpawnBoundsConfig.CollisionCullMargin);
    }
}
```

### Spawn Position Generation

```csharp
// Part of SpawnBoundsManager
Vector2 GetSpawnPosition(Random random)
{
    // Pick a random edge (0=top, 1=right, 2=bottom, 3=left)
    int edge = random.Next(4);

    float x, y;
    float buffer = SpawnBoundsConfig.SpawnBuffer;

    switch (edge)
    {
        case 0: // Top edge
            x = random.Next(spawnZone.Left, spawnZone.Right);
            y = visibleArea.Top - buffer / 2;
            break;
        case 1: // Right edge
            x = visibleArea.Right + buffer / 2;
            y = random.Next(spawnZone.Top, spawnZone.Bottom);
            break;
        case 2: // Bottom edge
            x = random.Next(spawnZone.Left, spawnZone.Right);
            y = visibleArea.Bottom + buffer / 2;
            break;
        case 3: // Left edge
        default:
            x = visibleArea.Left - buffer / 2;
            y = random.Next(spawnZone.Top, spawnZone.Bottom);
            break;
    }

    // Clamp to world bounds
    x = MathHelper.Clamp(x, worldBounds.Left, worldBounds.Right);
    y = MathHelper.Clamp(y, worldBounds.Top, worldBounds.Bottom);

    return new Vector2(x, y);
}

// Get multiple spawn positions distributed around screen
List<Vector2> GetSpawnPositions(int count, Random random)
{
    var positions = new List<Vector2>(count);
    for (int i = 0; i < count; i++)
    {
        positions.Add(GetSpawnPosition(random));
    }
    return positions;
}

// Get spawn position on specific edge
Vector2 GetSpawnPositionOnEdge(int edge, float t, Random random)
{
    // t is 0-1 position along edge
    float x, y;
    float buffer = SpawnBoundsConfig.SpawnBuffer;

    switch (edge % 4)
    {
        case 0: // Top
            x = MathHelper.Lerp(spawnZone.Left, spawnZone.Right, t);
            y = visibleArea.Top - buffer / 2;
            break;
        case 1: // Right
            x = visibleArea.Right + buffer / 2;
            y = MathHelper.Lerp(spawnZone.Top, spawnZone.Bottom, t);
            break;
        case 2: // Bottom
            x = MathHelper.Lerp(spawnZone.Left, spawnZone.Right, t);
            y = visibleArea.Bottom + buffer / 2;
            break;
        case 3: // Left
        default:
            x = visibleArea.Left - buffer / 2;
            y = MathHelper.Lerp(spawnZone.Top, spawnZone.Bottom, t);
            break;
    }

    return new Vector2(
        MathHelper.Clamp(x, worldBounds.Left, worldBounds.Right),
        MathHelper.Clamp(y, worldBounds.Top, worldBounds.Bottom));
}
```

### Boss Spawn Validation

```csharp
Vector2 GetBossSpawnPosition(Vector2 playerPosition, Random random)
{
    // Keep trying until we get a valid position
    for (int attempts = 0; attempts < 10; attempts++)
    {
        Vector2 spawnPos = GetSpawnPosition(random);

        float distanceToPlayer = Vector2.Distance(spawnPos, playerPosition);
        if (distanceToPlayer >= SpawnBoundsConfig.BossMinSpawnDistance)
        {
            return spawnPos;
        }
    }

    // Fallback: spawn at maximum distance on a random edge
    int edge = random.Next(4);
    return GetSpawnPositionOnEdge(edge, 0.5f, random);
}

bool IsValidBossSpawnPosition(Vector2 position, Vector2 playerPosition)
{
    float distance = Vector2.Distance(position, playerPosition);
    return distance >= SpawnBoundsConfig.BossMinSpawnDistance;
}
```

### Entity State Queries

```csharp
// Check if entity should be despawned
bool ShouldDespawn(Vector2 entityPosition)
{
    return !despawnZone.Contains(entityPosition.ToPoint());
}

// Check if entity is on screen (for rendering)
bool IsOnScreen(Vector2 entityPosition)
{
    return renderCullArea.Contains(entityPosition.ToPoint());
}

// Check if entity is on screen with bounds
bool IsOnScreen(Rectangle entityBounds)
{
    return renderCullArea.Intersects(entityBounds);
}

// Check if entity should be included in collision checks
bool IsInCollisionRange(Vector2 entityPosition)
{
    return collisionArea.Contains(entityPosition.ToPoint());
}

// Check if entity is in spawn zone (just spawned, not yet on screen)
bool IsInSpawnZone(Vector2 entityPosition)
{
    return spawnZone.Contains(entityPosition.ToPoint()) &&
           !visibleArea.Contains(entityPosition.ToPoint());
}
```

### Projectile Bounds

```csharp
// Check if projectile should be destroyed
bool ShouldDestroyProjectile(Vector2 projectilePosition, bool isPlayerProjectile)
{
    if (isPlayerProjectile)
    {
        // Player projectiles destroyed when leaving world bounds
        return !worldBounds.Contains(projectilePosition.ToPoint());
    }
    else
    {
        // Enemy projectiles destroyed when far from camera
        return ShouldDespawn(projectilePosition);
    }
}

// Get maximum distance a projectile can travel before despawn
float GetMaxProjectileDistance()
{
    return SpawnBoundsConfig.DespawnDistance;
}
```

### Pickup Management

```csharp
class PickupTracker
{
    Dictionary<int, float> offScreenTimers;  // entityId -> time off screen

    void Update(float deltaTime, List<Pickup> pickups, Rectangle visibleArea)
    {
        foreach (var pickup in pickups)
        {
            bool onScreen = visibleArea.Contains(pickup.Position.ToPoint());

            if (onScreen)
            {
                // Reset timer when on screen
                offScreenTimers.Remove(pickup.Id);
            }
            else
            {
                // Track off-screen time
                if (!offScreenTimers.ContainsKey(pickup.Id))
                {
                    offScreenTimers[pickup.Id] = 0f;
                }

                offScreenTimers[pickup.Id] += deltaTime;
            }
        }
    }

    bool ShouldDespawnPickup(int pickupId)
    {
        if (offScreenTimers.TryGetValue(pickupId, out float time))
        {
            return time >= SpawnBoundsConfig.PickupOffScreenLifetime;
        }
        return false;
    }
}
```

### Viewport Culling Integration

```csharp
// Example usage in EntityManager
class EntityManager
{
    SpawnBoundsManager spawnBounds;

    void Update(float deltaTime)
    {
        // Update spawn bounds zones
        spawnBounds.Update();

        // Process enemies
        for (int i = enemies.Count - 1; i >= 0; i--)
        {
            var enemy = enemies[i];

            // Despawn check
            if (spawnBounds.ShouldDespawn(enemy.Position))
            {
                enemies.RemoveAt(i);
                continue;
            }

            // Only update AI/physics for nearby enemies
            if (spawnBounds.IsInCollisionRange(enemy.Position))
            {
                enemy.Update(deltaTime);
            }
        }
    }

    void Draw(SpriteBatch spriteBatch)
    {
        foreach (var enemy in enemies)
        {
            // Only render on-screen enemies
            if (spawnBounds.IsOnScreen(enemy.Position))
            {
                enemy.Draw(spriteBatch);
            }
        }
    }
}
```

## Zone Diagram

```
+--------------------------------------------------+
|                    DESPAWN ZONE                   |
|   +------------------------------------------+   |
|   |              SPAWN ZONE                  |   |
|   |   +----------------------------------+   |   |
|   |   |        RENDER CULL AREA          |   |   |
|   |   |   +---------------------------+  |   |   |
|   |   |   |      VISIBLE AREA         |  |   |   |
|   |   |   |                           |  |   |   |
|   |   |   |      (Player here)        |  |   |   |
|   |   |   |                           |  |   |   |
|   |   |   +---------------------------+  |   |   |
|   |   +----------------------------------+   |   |
|   +------------------------------------------+   |
+--------------------------------------------------+
```

## Integration Points

- **Camera System**: Provides GetVisibleWorldBounds() for zone calculations
- **Wave System**: Requests spawn positions for enemy waves
- **Entity System**: Queries for despawn, culling, collision range
- **Bullet System**: Queries for projectile destruction
- **Pickup System**: Uses pickup persistence tracking

## Acceptance Criteria

- [ ] Spawn positions generated outside visible area
- [ ] Spawn positions clamped to world bounds
- [ ] Enemies despawn when far from player
- [ ] Boss spawn distance validation working
- [ ] Render culling skips off-screen entities
- [ ] Collision culling optimizes physics checks
- [ ] Player projectiles destroyed at world bounds
- [ ] Enemy projectiles destroyed when far from player
- [ ] Pickups persist briefly when off-screen
- [ ] Pickups eventually despawn when off-screen too long
