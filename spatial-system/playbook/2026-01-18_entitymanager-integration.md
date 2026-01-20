# Playbook: EntityManager Integration

**Date**: 2026-01-18
**Estimated Time**: 30 minutes
**Todo Items**: #10
**Depends On**: `2026-01-18_collision-system.md`

## Objective

Integrate the spatial system with `EntityManager` so entities are automatically registered with the `SpatialGrid` on spawn and unregistered on despawn. Entity positions should be updated in the grid during the update loop.

## Files to Modify

| File | Change |
|------|--------|
| `src/BeetWarriors/Entities/Entity.cs` | Add CollisionLayer property override pattern |
| `src/BeetWarriors/Entities/Player.cs` | Set correct CollisionLayer |
| `src/BeetWarriors/Entities/EntityManager.cs` | Add SpatialGrid, register/update entities |

## Implementation Steps

### Step 1: Check Player Class Exists

First, verify or create the Player class with correct collision layer.

Check if `src/BeetWarriors/Entities/Player.cs` exists and update it:

```csharp
using Microsoft.Xna.Framework;
using BeetWarriors.Spatial;

namespace BeetWarriors.Entities;

/// <summary>
/// The player character entity.
/// </summary>
public class Player : Entity
{
    // Override Layer to return Player collision layer
    public override CollisionLayer Layer => CollisionLayer.Player;

    public float MoveSpeed { get; set; } = 80f;

    public Player()
    {
        HitboxRadius = 6f; // Small hitbox for player
    }

    public void ConstrainToBounds(Rectangle bounds)
    {
        Position = new Vector2(
            MathHelper.Clamp(Position.X, bounds.Left + HitboxRadius, bounds.Right - HitboxRadius),
            MathHelper.Clamp(Position.Y, bounds.Top + HitboxRadius, bounds.Bottom - HitboxRadius));
    }
}
```

### Step 2: Update EntityManager

Modify `src/BeetWarriors/Entities/EntityManager.cs` to integrate with the spatial grid:

```csharp
using System;
using System.Collections.Generic;
using Microsoft.Xna.Framework;
using BeetWarriors.Spatial;

namespace BeetWarriors.Entities;

/// <summary>
/// Manages all game entities and their spatial registration.
/// </summary>
public class EntityManager
{
    private readonly SpatialGrid _spatialGrid;
    private readonly CollisionSystem _collisionSystem;
    private readonly List<Entity> _enemies = new();
    private readonly List<Entity> _pickups = new();

    /// <summary>
    /// The spatial grid for collision queries.
    /// </summary>
    public SpatialGrid SpatialGrid => _spatialGrid;

    /// <summary>
    /// The collision system for collision detection.
    /// </summary>
    public CollisionSystem CollisionSystem => _collisionSystem;

    /// <summary>
    /// The player entity.
    /// </summary>
    public Player Player { get; private set; }

    /// <summary>
    /// Read-only list of active enemies.
    /// </summary>
    public IReadOnlyList<Entity> Enemies => _enemies;

    /// <summary>
    /// Read-only list of active pickups.
    /// </summary>
    public IReadOnlyList<Entity> Pickups => _pickups;

    /// <summary>
    /// Playfield bounds (384x216 native resolution).
    /// </summary>
    public Rectangle PlayfieldBounds { get; set; } = new(0, 0, 384, 216);

    public EntityManager(int spatialCellSize = SpatialGrid.DefaultCellSize)
    {
        _spatialGrid = new SpatialGrid(spatialCellSize);
        _collisionSystem = new CollisionSystem(_spatialGrid);

        Player = new Player
        {
            Position = new Vector2(PlayfieldBounds.Width / 2f, PlayfieldBounds.Height / 2f)
        };

        // Register player in spatial grid
        _spatialGrid.Insert(Player);
    }

    /// <summary>
    /// Update all entities and their spatial registration.
    /// </summary>
    public void Update(float deltaTime)
    {
        // Store old positions for spatial grid updates
        var playerOldPos = Player.Position;

        // Update player
        if (Player.IsActive)
        {
            Player.Update(deltaTime);
            Player.ConstrainToBounds(PlayfieldBounds);

            // Update player in spatial grid if moved
            if (playerOldPos != Player.Position)
            {
                _spatialGrid.Move(Player, playerOldPos);
            }
        }

        // Update enemies
        UpdateEntityList(_enemies, deltaTime);

        // Update pickups
        UpdateEntityList(_pickups, deltaTime);
    }

    /// <summary>
    /// Updates a list of entities and their spatial positions.
    /// Removes inactive entities.
    /// </summary>
    private void UpdateEntityList(List<Entity> entities, float deltaTime)
    {
        for (int i = entities.Count - 1; i >= 0; i--)
        {
            var entity = entities[i];

            if (!entity.IsActive)
            {
                // Remove from spatial grid and list
                _spatialGrid.Remove(entity);
                entities.RemoveAt(i);
                continue;
            }

            var oldPos = entity.Position;
            entity.Update(deltaTime);

            // Update in spatial grid if moved
            if (oldPos != entity.Position)
            {
                _spatialGrid.Move(entity, oldPos);
            }
        }
    }

    /// <summary>
    /// Spawns an enemy and registers it with the spatial grid.
    /// </summary>
    public void SpawnEnemy(Entity enemy)
    {
        if (enemy == null) throw new ArgumentNullException(nameof(enemy));

        _enemies.Add(enemy);
        _spatialGrid.Insert(enemy);
    }

    /// <summary>
    /// Spawns a pickup and registers it with the spatial grid.
    /// </summary>
    public void SpawnPickup(Entity pickup)
    {
        if (pickup == null) throw new ArgumentNullException(nameof(pickup));

        _pickups.Add(pickup);
        _spatialGrid.Insert(pickup);
    }

    /// <summary>
    /// Despawns an entity by marking it inactive.
    /// It will be removed from the spatial grid on next update.
    /// </summary>
    public void Despawn(Entity entity)
    {
        entity.IsActive = false;
    }

    /// <summary>
    /// Immediately removes an entity from all tracking.
    /// </summary>
    public void RemoveEntity(Entity entity)
    {
        _spatialGrid.Remove(entity);
        _enemies.Remove(entity);
        _pickups.Remove(entity);
    }

    /// <summary>
    /// Performs collision detection for this frame.
    /// </summary>
    /// <param name="playerBullets">Optional collection of active player bullets</param>
    public void CheckCollisions(IEnumerable<ICollidable>? playerBullets = null)
    {
        if (Player.IsActive)
        {
            _collisionSystem.CheckCollisions(Player, playerBullets);
        }
    }

    /// <summary>
    /// Reset the entity manager for a new run.
    /// </summary>
    public void Reset()
    {
        // Clear spatial grid
        _spatialGrid.Clear();

        // Clear entity lists
        _enemies.Clear();
        _pickups.Clear();

        // Reset player
        Player = new Player
        {
            Position = new Vector2(PlayfieldBounds.Width / 2f, PlayfieldBounds.Height / 2f)
        };

        _spatialGrid.Insert(Player);
    }

    /// <summary>
    /// Gets the number of entities in each category.
    /// </summary>
    public (int enemies, int pickups, int total) GetEntityCounts()
    {
        int enemies = _enemies.Count;
        int pickups = _pickups.Count;
        int total = enemies + pickups + 1; // +1 for player
        return (enemies, pickups, total);
    }
}
```

### Step 3: Update Game1 to Use Collision Events

In `Game1.cs`, subscribe to collision events:

```csharp
// In Game1 initialization (LoadContent or Initialize)
protected override void Initialize()
{
    base.Initialize();

    // Subscribe to collision events
    _entityManager.CollisionSystem.OnPlayerHitByEnemy += HandlePlayerHitByEnemy;
    _entityManager.CollisionSystem.OnPlayerCollectPickup += HandlePlayerCollectPickup;
    _entityManager.CollisionSystem.OnBulletHitEnemy += HandleBulletHitEnemy;
}

private void HandlePlayerHitByEnemy(object? sender, PlayerHitByEnemyEventArgs e)
{
    // TODO: Apply damage to player, trigger i-frames
}

private void HandlePlayerCollectPickup(object? sender, PlayerCollectPickupEventArgs e)
{
    // TODO: Collect pickup, add XP/health
    var pickup = e.Pickup as Entity;
    if (pickup != null)
    {
        _entityManager.Despawn(pickup);
    }
}

private void HandleBulletHitEnemy(object? sender, BulletHitEnemyEventArgs e)
{
    // TODO: Apply bullet damage to enemy
}

// In Update method
protected override void Update(GameTime gameTime)
{
    float deltaTime = (float)gameTime.ElapsedGameTime.TotalSeconds;

    // ... input handling ...

    _entityManager.Update(deltaTime);

    // Check collisions (pass bullet pool if available)
    _entityManager.CheckCollisions(/* bulletPool?.ActiveItems */);

    base.Update(gameTime);
}
```

## Design Decisions

### Deferred Removal
Entities are marked as `IsActive = false` rather than immediately removed. The update loop handles removal to avoid collection modification during iteration.

### Position Change Detection
The spatial grid is only updated when an entity's position actually changes. This optimization avoids unnecessary hash operations.

### Centralized Collision
`EntityManager.CheckCollisions()` provides a single entry point for collision detection each frame.

## Acceptance Criteria

- [ ] `EntityManager` has `SpatialGrid` and `CollisionSystem` properties
- [ ] Player is registered in spatial grid on construction
- [ ] `SpawnEnemy()` adds enemy to list and spatial grid
- [ ] `SpawnPickup()` adds pickup to list and spatial grid
- [ ] `Despawn()` marks entity inactive for deferred removal
- [ ] `Update()` updates spatial grid positions for moved entities
- [ ] `Update()` removes inactive entities from spatial grid and lists
- [ ] `CheckCollisions()` delegates to collision system
- [ ] `Reset()` clears spatial grid and all entity lists
- [ ] Project compiles without errors

## Notes

- The `Entity` base class now requires the `using BeetWarriors.Spatial;` directive
- Future entity types (Enemy, Pickup, etc.) should override `Layer` property
- Bullet management is separate (handled by bullet pool system)
