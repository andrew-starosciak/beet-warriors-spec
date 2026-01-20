# Playbook: Phase 4 - Entity Integration

**Date**: 2026-01-18
**Estimated Time**: 20-30 minutes
**Dependencies**: Phase 1 (IPoolable interface)

## Objective

Update the existing `Entity` base class to implement `IPoolable`, enabling all entities (Player, enemies, pickups) to be managed by object pools.

## Files to Modify

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Entities/Entity.cs`

## Current State

The current `Entity.cs` looks like:

```csharp
using Microsoft.Xna.Framework;

namespace BeetWarriors.Entities;

/// <summary>
/// Base class for all game entities (player, enemies, pickups).
/// </summary>
public abstract class Entity
{
    public Vector2 Position { get; set; }
    public Vector2 Velocity { get; set; }
    public bool IsActive { get; set; } = true;
    public float HitboxRadius { get; set; } = 8f;

    /// <summary>
    /// Update entity state. Called each frame.
    /// </summary>
    public virtual void Update(float deltaTime)
    {
        Position += Velocity * deltaTime;
    }
}
```

**Key observation**: `IsActive` property already exists - this matches IPoolable's requirement!

## Step-by-Step Implementation

### Step 1: Add Using Statement

Add the Pooling namespace import at the top:

```csharp
using Microsoft.Xna.Framework;
using BeetWarriors.Pooling;

namespace BeetWarriors.Entities;
```

### Step 2: Implement IPoolable Interface

Update the class declaration to implement IPoolable:

```csharp
public abstract class Entity : IPoolable
```

### Step 3: Add OnSpawn Method

Add the OnSpawn virtual method:

```csharp
    /// <summary>
    /// Called when the entity is retrieved from the pool.
    /// Override in derived classes to reset entity-specific state.
    /// </summary>
    public virtual void OnSpawn()
    {
        // Reset to default state for reuse
        // Position and Velocity will be set by the spawner
        IsActive = true;
    }
```

### Step 4: Add OnDespawn Method

Add the OnDespawn virtual method:

```csharp
    /// <summary>
    /// Called when the entity is returned to the pool.
    /// Override in derived classes to clean up entity-specific references.
    /// </summary>
    public virtual void OnDespawn()
    {
        // Clean up for dormancy
        Position = Vector2.Zero;
        Velocity = Vector2.Zero;
        IsActive = false;
    }
```

## Complete Updated File

The complete updated `Entity.cs` should look like:

```csharp
using Microsoft.Xna.Framework;
using BeetWarriors.Pooling;

namespace BeetWarriors.Entities;

/// <summary>
/// Base class for all game entities (player, enemies, pickups).
/// Implements IPoolable for object pool integration.
/// </summary>
public abstract class Entity : IPoolable
{
    public Vector2 Position { get; set; }
    public Vector2 Velocity { get; set; }
    public bool IsActive { get; set; } = true;
    public float HitboxRadius { get; set; } = 8f;

    /// <summary>
    /// Update entity state. Called each frame.
    /// </summary>
    public virtual void Update(float deltaTime)
    {
        Position += Velocity * deltaTime;
    }

    /// <summary>
    /// Called when the entity is retrieved from the pool.
    /// Override in derived classes to reset entity-specific state.
    /// </summary>
    public virtual void OnSpawn()
    {
        // Reset to default state for reuse
        // Position and Velocity will be set by the spawner
        IsActive = true;
    }

    /// <summary>
    /// Called when the entity is returned to the pool.
    /// Override in derived classes to clean up entity-specific references.
    /// </summary>
    public virtual void OnDespawn()
    {
        // Clean up for dormancy
        Position = Vector2.Zero;
        Velocity = Vector2.Zero;
        IsActive = false;
    }
}
```

## Impact on Derived Classes

### Player.cs

The `Player` class will inherit the default `OnSpawn()`/`OnDespawn()` implementations. If player-specific state needs to be reset, `Player` can override these methods:

```csharp
// Example future override in Player.cs
public override void OnSpawn()
{
    base.OnSpawn();
    // Reset player-specific state
    Health = MaxHealth;
    InvincibilityTimer = 0f;
}

public override void OnDespawn()
{
    base.OnDespawn();
    // Clean up player-specific references
    CurrentWeapon = null;
}
```

### Future Enemy Classes

Enemy classes will also inherit these methods and can override as needed:

```csharp
// Example future Enemy class
public class Swarmer : Entity
{
    public EnemyType Type { get; set; }
    public float Health { get; set; }

    public override void OnSpawn()
    {
        base.OnSpawn();
        Health = 10f; // Reset health for reuse
    }
}
```

## Acceptance Criteria

- [ ] `Entity.cs` imports `BeetWarriors.Pooling` namespace
- [ ] `Entity` class implements `IPoolable` interface
- [ ] `IsActive` property satisfies interface requirement (already exists)
- [ ] `OnSpawn()` method is virtual and resets basic state
- [ ] `OnDespawn()` method is virtual and clears state
- [ ] Both methods have XML documentation
- [ ] No breaking changes to existing `Player` class
- [ ] Project builds successfully: `dotnet build`

## Verification Command

```bash
cd /home/a/Work/beet-warriors/engine
dotnet build src/BeetWarriors
```

## Notes

- `IsActive` already existed on Entity, so we just need to ensure it satisfies the interface
- Methods are `virtual` so derived classes can override with entity-specific behavior
- `OnSpawn()` sets `IsActive = true` even though ObjectPool also sets it - this ensures correct state even if called manually
- `OnDespawn()` resets Position/Velocity to zero to prevent stale data
- The abstract `Entity` class cannot have a parameterless constructor constraint, so concrete enemy types that need pooling will need to be non-abstract classes

## Considerations for Abstract Classes

Since `Entity` is abstract, it cannot be directly pooled (ObjectPool requires `new()`). Pooling will be done on concrete derived classes:

```csharp
// This works - Bullet is concrete
public class Bullet : Entity { }
var bulletPool = new ObjectPool<Bullet>();

// This won't work - Entity is abstract
// var entityPool = new ObjectPool<Entity>(); // Compile error
```

This is the correct design - pools should be type-specific for proper initialization.
