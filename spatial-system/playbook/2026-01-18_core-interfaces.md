# Playbook: Core Interfaces and Enums

**Date**: 2026-01-18
**Estimated Time**: 30 minutes
**Todo Items**: #1, #2

## Objective

Create the foundational types for the spatial system: the `ICollidable` interface, `CollisionLayer` flags enum, and `CollisionMatrix` static class for layer interaction rules.

## Files to Create

| File | Purpose |
|------|---------|
| `src/BeetWarriors/Spatial/ICollidable.cs` | Interface for collidable entities |
| `src/BeetWarriors/Spatial/CollisionLayer.cs` | Flags enum for collision layers |
| `src/BeetWarriors/Spatial/CollisionMatrix.cs` | Static class defining layer interactions |

## Files to Modify

| File | Change |
|------|--------|
| `src/BeetWarriors/Entities/Entity.cs` | Implement `ICollidable` interface |

## Implementation Steps

### Step 1: Create Spatial Directory

```bash
mkdir -p src/BeetWarriors/Spatial
```

### Step 2: Create CollisionLayer Enum

Create `src/BeetWarriors/Spatial/CollisionLayer.cs`:

```csharp
namespace BeetWarriors.Spatial;

/// <summary>
/// Flags enum defining collision layers for entities.
/// Each layer represents a category of collidable objects.
/// </summary>
[Flags]
public enum CollisionLayer
{
    None = 0,
    Player = 1 << 0,        // 1
    Enemy = 1 << 1,         // 2
    PlayerBullet = 1 << 2,  // 4
    EnemyBullet = 1 << 3,   // 8
    Pickup = 1 << 4,        // 16
    Wall = 1 << 5,          // 32
}
```

### Step 3: Create ICollidable Interface

Create `src/BeetWarriors/Spatial/ICollidable.cs`:

```csharp
using Microsoft.Xna.Framework;
using MonoGame.Extended;

namespace BeetWarriors.Spatial;

/// <summary>
/// Interface for entities that can participate in collision detection.
/// </summary>
public interface ICollidable
{
    /// <summary>
    /// The world position of the entity.
    /// </summary>
    Vector2 Position { get; }

    /// <summary>
    /// The collision radius for circle-based collision detection.
    /// </summary>
    float HitboxRadius { get; }

    /// <summary>
    /// The axis-aligned bounding box for the entity.
    /// Calculated from Position and HitboxRadius.
    /// </summary>
    RectangleF Bounds { get; }

    /// <summary>
    /// The collision layer this entity belongs to.
    /// </summary>
    CollisionLayer Layer { get; }
}
```

### Step 4: Create CollisionMatrix Class

Create `src/BeetWarriors/Spatial/CollisionMatrix.cs`:

```csharp
namespace BeetWarriors.Spatial;

/// <summary>
/// Defines which collision layers can interact with each other.
/// This is the core of the collision filtering system.
/// </summary>
public static class CollisionMatrix
{
    /// <summary>
    /// Determines if two collision layers should check for collisions.
    /// </summary>
    /// <param name="a">First collision layer</param>
    /// <param name="b">Second collision layer</param>
    /// <returns>True if the layers should collide, false otherwise</returns>
    public static bool ShouldCollide(CollisionLayer a, CollisionLayer b)
    {
        // Player collides with: Enemy, EnemyBullet, Pickup
        if (a == CollisionLayer.Player)
        {
            return b == CollisionLayer.Enemy ||
                   b == CollisionLayer.EnemyBullet ||
                   b == CollisionLayer.Pickup;
        }

        // PlayerBullet collides with: Enemy
        if (a == CollisionLayer.PlayerBullet)
        {
            return b == CollisionLayer.Enemy;
        }

        // EnemyBullet collides with: Player
        if (a == CollisionLayer.EnemyBullet)
        {
            return b == CollisionLayer.Player;
        }

        // Enemy collides with: Player, PlayerBullet
        if (a == CollisionLayer.Enemy)
        {
            return b == CollisionLayer.Player ||
                   b == CollisionLayer.PlayerBullet;
        }

        // Pickup collides with: Player
        if (a == CollisionLayer.Pickup)
        {
            return b == CollisionLayer.Player;
        }

        return false;
    }

    /// <summary>
    /// Checks if a layer matches a layer mask (for filtered queries).
    /// </summary>
    /// <param name="layer">The layer to check</param>
    /// <param name="mask">The layer mask to check against</param>
    /// <returns>True if the layer matches the mask</returns>
    public static bool MatchesMask(CollisionLayer layer, CollisionLayer mask)
    {
        return (layer & mask) != 0;
    }
}
```

### Step 5: Update Entity Base Class

Modify `src/BeetWarriors/Entities/Entity.cs` to implement `ICollidable`:

```csharp
using Microsoft.Xna.Framework;
using MonoGame.Extended;
using BeetWarriors.Spatial;

namespace BeetWarriors.Entities;

/// <summary>
/// Base class for all game entities (player, enemies, pickups).
/// </summary>
public abstract class Entity : ICollidable
{
    public Vector2 Position { get; set; }
    public Vector2 Velocity { get; set; }
    public bool IsActive { get; set; } = true;
    public float HitboxRadius { get; set; } = 8f;

    /// <summary>
    /// The collision layer for this entity. Override in derived classes.
    /// </summary>
    public virtual CollisionLayer Layer { get; protected set; } = CollisionLayer.None;

    /// <summary>
    /// The axis-aligned bounding box calculated from Position and HitboxRadius.
    /// </summary>
    public RectangleF Bounds => new RectangleF(
        Position.X - HitboxRadius,
        Position.Y - HitboxRadius,
        HitboxRadius * 2,
        HitboxRadius * 2);

    /// <summary>
    /// Update entity state. Called each frame.
    /// </summary>
    public virtual void Update(float deltaTime)
    {
        Position += Velocity * deltaTime;
    }
}
```

### Step 6: Update Player Class (if needed)

Check if `Player` class exists and update it to set the correct `CollisionLayer`:

```csharp
// In Player class constructor or property:
public override CollisionLayer Layer => CollisionLayer.Player;
```

## Acceptance Criteria

- [ ] `CollisionLayer` enum exists with all required flags (None, Player, Enemy, PlayerBullet, EnemyBullet, Pickup, Wall)
- [ ] `ICollidable` interface defines Position, HitboxRadius, Bounds, and Layer properties
- [ ] `CollisionMatrix.ShouldCollide()` correctly determines layer interactions
- [ ] `CollisionMatrix.MatchesMask()` supports filtered queries
- [ ] `Entity` base class implements `ICollidable`
- [ ] `Entity.Bounds` property correctly calculates AABB from Position and HitboxRadius
- [ ] Project compiles without errors

## Notes

- Use `RectangleF` from MonoGame.Extended for floating-point bounds
- The `Layer` property in `Entity` is virtual so derived classes can override it
- `CollisionMatrix` is symmetric - if A collides with B, then B collides with A
