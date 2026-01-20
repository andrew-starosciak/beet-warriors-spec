# Bullet System - Implementation Progress

## Status: Phase 3.4-3.12 Complete

**Last Updated**: 2026-01-19

## Implemented Features

### Phase 3.4 - Bullet Pool & Behaviors

#### Bullet Class (`src/BeetWarriors/Bullets/Bullet.cs`)
- [x] Implements `IPoolable` for object pooling
- [x] Implements `ICollidable` for collision detection
- [x] Implements `IUpdatable` for frame updates
- [x] Core properties: Position, Velocity, Damage, Lifetime, HitboxRadius, IsActive
- [x] Behavior properties: BulletBehavior enum, IsPlayerBullet, IsPiercing, PierceCount
- [x] Source weapon tracking for kill attribution
- [x] Behavior-specific parameters (HomingTurnSpeed, SpiralRotationSpeed, OrbitRadius, etc.)

#### BulletBehavior Enum (`src/BeetWarriors/Bullets/BulletBehavior.cs`)
- [x] Straight - Linear motion
- [x] Homing - Tracks nearest enemy
- [x] Spiral - Rotates while moving
- [x] Orbit - Circles around player
- [x] Boomerang - Returns to player
- [x] Area - Stationary damage zone

#### Bullet Update Logic
- [x] Straight: `position += velocity * deltaTime`
- [x] Homing: Smooth steering toward nearest enemy with configurable turn speed
- [x] Spiral: Rotates velocity vector over time
- [x] Orbit: Circular motion around player with configurable radius and speed
- [x] Boomerang: Travels outward, then returns to origin
- [x] Area: Stationary, no movement

### Phase 3.5 - Bullet Manager & Collision

#### BulletManager (`src/BeetWarriors/Bullets/BulletManager.cs`)
- [x] Separate ObjectPool for player bullets (500 initial, 1000 max)
- [x] Separate ObjectPool for enemy bullets (100 initial, 200 max)
- [x] Pre-warming pools at startup to avoid runtime allocations
- [x] Integration with SpatialGrid for collision queries
- [x] Integration with SpawnBoundsManager for despawn checks
- [x] Integration with PlayerStats for damage/speed calculations

#### Spawning Methods
- [x] `SpawnPlayerBullet()` - Basic straight bullet with stat modifiers
- [x] `SpawnHomingBullet()` - Homing bullet with turn speed
- [x] `SpawnSpiralBullet()` - Spiral pattern bullet
- [x] `SpawnOrbitBullet()` - Orbital bullet around player
- [x] `SpawnBoomerangBullet()` - Returning boomerang
- [x] `SpawnAreaEffect()` - Stationary damage zone
- [x] `SpawnSpreadPattern()` - Multiple bullets in a fan
- [x] `SpawnBurstPattern()` - Radial burst pattern
- [x] `SpawnEnemyBullet()` - Enemy projectile aimed at player
- [x] `SpawnEnemyBulletDirectional()` - Enemy projectile in direction
- [x] `SpawnEnemySpreadPattern()` - Enemy spread attack

#### Collision Detection
- [x] Per-frame collision tracking to prevent duplicate hits
- [x] Circle-based collision check (bullet vs enemy hitboxes)
- [x] Damage application via `Enemy.TakeDamage()`
- [x] Piercing bullet support with pierce count tracking
- [x] EnemyDamagedEvent published on hit (via Enemy.TakeDamage)

#### Despawn Conditions
- [x] Lifetime expired (Lifetime <= 0)
- [x] Out of spawn bounds (via SpawnBoundsManager.ShouldDestroyProjectile)
- [x] Hit enemy (non-piercing bullets)
- [x] Pierce count exhausted

## Stats Integration

The bullet system integrates with PlayerStats via StatCalculations:
- `CalculateDamage()` - Applies Might multiplier to base damage
- `CalculateProjectileSpeed()` - Applies Speed multiplier
- `CalculateArea()` - Applies Area multiplier to orbit radius and area effects

## File Structure

```
src/BeetWarriors/Bullets/
├── Bullet.cs           # Bullet class with behaviors and pooling
├── BulletBehavior.cs   # Behavior enum
└── BulletManager.cs    # Pool management and collision
```

## Usage Example

```csharp
// In GameplayScene or similar
var bulletManager = new BulletManager(entityManager.SpatialGrid);
bulletManager.Initialize(spawnBoundsManager, entityManager.Player, playerStats);

// Spawn bullets
bulletManager.SpawnPlayerBullet(
    position: player.Position,
    direction: aimDirection,
    speed: 300f,
    baseDamage: 10f,
    lifetime: 3f,
    sourceWeapon: "BasicGun"
);

// Update each frame
bulletManager.Update(deltaTime);
```

## Build Status

- Build: PASSED (0 errors, 0 warnings)
- Date: 2026-01-18

---

## Phase 3.10-3.12 - Advanced Bullet Features (Complete)

**Date**: 2026-01-19

### Phase 3.10 - Bullet Trails

Added particle trail system for bullets:

#### Bullet Trail Properties (`src/BeetWarriors/Bullets/Bullet.cs`)
- `TrailParticleShape` - Optional particle shape index (null = no trail)
- `TrailColor` - Color of trail particles
- `TrailSpawnInterval` - Time between particle spawns (default 0.02s)
- `TrailSpawnTimer` - Timer for spawning
- `TrailParticleScale` - Scale of particles (default 0.5f)
- `TrailParticleLifetime` - Lifetime of particles (default 0.3s)

#### BulletManager Trail Support
- Added `ParticleManager` dependency with optional parameter in `Initialize()`
- Added `UpdateBulletTrail()` method that spawns trail particles at configured intervals
- Trail update called for each bullet during the update loop

### Phase 3.11 - OnHit/OnExpire Hooks

Added callback hooks for zone system and effect spawning:

#### Bullet Hooks (`src/BeetWarriors/Bullets/Bullet.cs`)
```csharp
/// Callback invoked when this bullet hits an enemy.
public Action<Bullet, Enemy>? OnHitCallback { get; set; }

/// Callback invoked when this bullet expires.
public Action<Bullet>? OnExpireCallback { get; set; }
```

#### BulletManager Integration
- `OnHitCallback` invoked in `CheckPlayerBulletCollisions()` when a bullet damages an enemy
- `OnExpireCallback` invoked in `DespawnBullet()` when a bullet is returned to the pool

### Phase 3.12 - SnapBack Behavior

Added boomerang-style return behavior that tracks live player position:

#### BulletBehavior Enum (`src/BeetWarriors/Bullets/BulletBehavior.cs`)
```csharp
/// Travels outward to max distance, then snaps back to the current player position.
SnapBack,
```

#### SnapBack Properties (`src/BeetWarriors/Bullets/Bullet.cs`)
- `SnapBackDistanceTraveled` - Tracks distance from origin
- `SnapBackOrigin` - Return position (updated to player position)
- `SnapBackMaxDistance` - Max distance before returning (default 150f)
- `IsSnappingBack` - Whether bullet is in return phase
- `SnapBackTurnSpeed` - Steering speed for return (default 8f radians/sec)

#### SnapBack Methods
- `UpdateSnapBack()` - Handles outbound travel and smooth return steering
- `InitializeSnapBack()` - Initialization method for setup
- `SpawnSnapBackBullet()` - BulletManager spawn method

#### Behavior Logic
1. Tracks outbound distance traveled
2. When max distance reached, switches to return phase
3. Steers smoothly toward the player's current position using turn speed
4. Despawns when close to player

## Build Status

- Build: PASSED (0 errors, 0 warnings)
- Date: 2026-01-19

## Next Steps

1. **Visual rendering** - Add sprite-based bullet rendering
2. **Audio** - Add sound effects for bullet spawn/hit
3. **Zone integration** - Use OnHit hooks to spawn fire patches, etc.
