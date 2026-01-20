# Projectile System - Design Specification

## Overview

The projectile system manages player weapon projectiles and enemy attacks with efficient object pooling and collision detection. Unlike bullet hell games, the focus is on **player projectiles hitting many enemies** rather than dodging complex patterns.

## Requirements

### Functional Requirements

1. **Projectile Spawning**
   - Spawn projectiles from player weapons with configurable velocity and behavior
   - Support basic projectile types: linear, spread, burst, orbital, homing
   - Fast despawn when off-screen or on collision

2. **Projectile Types**
   - **Linear**: Constant velocity in a fixed direction
   - **Spread**: Multiple projectiles in a fan pattern
   - **Burst**: Radial pattern around the source
   - **Orbital**: Circles around the player
   - **Homing**: Tracks nearest enemy
   - **Area**: Persistent hitbox (auras, ground effects)

3. **Enemy Projectiles**
   - Simple aimed shots toward player
   - Occasional spread patterns from elites/bosses
   - Much lower volume than bullet hell (tens, not thousands)

4. **Collision Detection**
   - Player projectiles vs enemies (many projectiles, many enemies)
   - Enemy projectiles vs player (few projectiles, one target)
   - Player vs pickups
   - Spatial partitioning for efficiency

### Non-Functional Requirements

1. **Performance**
   - Support 500+ active player projectiles
   - Support 100+ enemy projectiles
   - Maintain 60fps with full projectile density
   - Memory-efficient storage via pooling

2. **Extensibility**
   - Easy to add new projectile behaviors
   - Data-driven projectile definitions

## Technical Design

### Object Pooling

```
ProjectilePool
├── ActiveProjectiles[] - Currently in-flight projectiles
├── InactivePool[] - Pre-allocated inactive projectiles
├── Spawn(type, position, velocity, params) -> Projectile
├── Despawn(projectile) - Return to pool
└── UpdateAll(deltaTime) - Update all active projectiles
```

- Pre-allocate maximum expected projectiles at startup
- No runtime allocations during gameplay
- Separate pools for player vs enemy projectiles

### Projectile Data Structure

```csharp
struct Projectile
{
    Vector2 Position;
    Vector2 Velocity;
    float Rotation;
    float Lifetime;           // Remaining time before auto-despawn
    float Damage;
    float Radius;             // Collision radius
    byte SpriteIndex;
    byte BehaviorType;        // Linear, Homing, Orbital, etc.
    byte Flags;               // Active, PlayerOwned, Piercing, etc.
    byte Reserved;

    // For homing/orbital
    int TargetId;             // Enemy ID for homing, or -1
    float BehaviorParam;      // Turn speed for homing, orbit radius, etc.
}
```

Target: 32-48 bytes per projectile for cache-friendly iteration.

### Projectile Behaviors

```csharp
enum ProjectileBehavior
{
    Linear,       // Constant velocity
    Homing,       // Tracks target enemy
    Orbital,      // Circles around player
    Boomerang,    // Returns to player
    Piercing,     // Passes through enemies
    Area,         // Stationary damage zone
}
```

### Behavior Update Logic

```csharp
void UpdateProjectile(ref Projectile p, float deltaTime)
{
    switch (p.BehaviorType)
    {
        case Linear:
            p.Position += p.Velocity * deltaTime;
            break;

        case Homing:
            var target = FindNearestEnemy(p.Position);
            if (target != null)
            {
                var toTarget = Vector2.Normalize(target.Position - p.Position);
                p.Velocity = Vector2.Lerp(p.Velocity.Normalized(), toTarget, p.BehaviorParam * deltaTime)
                           * p.Velocity.Length();
            }
            p.Position += p.Velocity * deltaTime;
            break;

        case Orbital:
            var angle = p.BehaviorParam;
            p.BehaviorParam += p.Velocity.Length() * deltaTime;
            p.Position = Player.Position + new Vector2(
                MathF.Cos(angle) * p.Radius,
                MathF.Sin(angle) * p.Radius
            );
            break;
    }

    p.Lifetime -= deltaTime;
    p.Rotation = MathF.Atan2(p.Velocity.Y, p.Velocity.X);
}
```

### Collision Optimization

```
SpatialGrid
├── CellSize (e.g., 32x32 pixels)
├── Cells[,] - 2D array of entity lists
├── Insert(entity, bounds)
├── Remove(entity)
├── Query(bounds) -> List<Entity>
└── Clear()
```

- Divide screen into grid cells for spatial partitioning
- Only check collisions between entities in same/adjacent cells
- Rebuild grid each frame (or use dynamic insertion)

### Collision Groups

| Projectile Source | Collides With |
|-------------------|---------------|
| Player weapons | Enemies, Destructibles |
| Enemy shots | Player |
| Area effects | Enemies (player) or Player (enemy) |

### Pickup Pooling

XP orbs and pickups use similar pooling:

```csharp
struct Pickup
{
    Vector2 Position;
    Vector2 Velocity;         // Slight drift, then magnetize to player
    PickupType Type;          // XP_Small, XP_Medium, XP_Large, Health, Magnet, Chest
    float Value;              // XP amount or heal amount
    float MagnetDistance;     // Distance at which it flies to player
    bool IsMagnetized;
}
```

### Projectile Lifetime

- Short default lifetime (2-3 seconds)
- Despawn immediately when off-screen
- Despawn on collision (unless piercing)
- Area effects have fixed duration

## Integration Points

- **Weapon System**: Weapons define projectile types and spawn patterns
- **Entity System**: Enemies/player receive damage from projectile collisions
- **Rendering**: Projectiles drawn in dedicated layer with glow effects

## Acceptance Criteria

- [ ] Can spawn and update 500+ player projectiles at 60fps
- [ ] Object pooling prevents garbage collection during gameplay
- [ ] Basic projectile types implemented (linear, spread, homing, orbital)
- [ ] Collision detection works between player projectiles and enemies
- [ ] Collision detection works between enemy projectiles and player
- [ ] Spatial partitioning reduces collision checks
- [ ] Piercing projectiles pass through enemies correctly
- [ ] Projectiles despawn when off-screen or expired
- [ ] Pickup pooling works for XP orbs
- [ ] Magnetism pulls pickups to player within range
