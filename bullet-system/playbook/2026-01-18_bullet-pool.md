# Playbook: Bullet System Implementation

**Date**: 2026-01-18
**Phase**: 3.4 - 3.5 (Bullet Pool + Behaviors, Collision)
**Agent**: bullet-system

## Overview

Implement the bullet system with object pooling, multiple behavior types, and collision detection with enemies.

## Tasks

### Task 1: Create Bullet Class
**File**: `src/BeetWarriors/Bullets/Bullet.cs`

Create a Bullet class that implements IPoolable and ICollidable:
- Position, Velocity, Damage, Lifetime, HitboxRadius
- BulletBehavior enum field
- IsPlayerBullet flag
- Source weapon identifier (for kill tracking)
- Piercing flag and pierce count

### Task 2: Create BulletBehavior Enum
**File**: `src/BeetWarriors/Bullets/BulletBehavior.cs`

Define bullet behavior types:
- Straight (linear motion)
- Homing (tracks nearest enemy)
- Spiral (rotates while moving)
- Orbit (circles around player)
- Boomerang (returns to player)

### Task 3: Create BulletManager
**File**: `src/BeetWarriors/Bullets/BulletManager.cs`

Implement BulletManager:
- ObjectPool<Bullet> for player bullets (~500 prewarm)
- ObjectPool<Bullet> for enemy bullets (~100 prewarm)
- Spawn methods with behavior configuration
- Update loop with behavior-specific logic
- Integration with SpawnBoundsManager for despawn
- Integration with SpatialGrid for collision

### Task 4: Implement Bullet Behaviors
**File**: `src/BeetWarriors/Bullets/BulletManager.cs`

Implement update logic for each behavior:
- Straight: position += velocity * deltaTime
- Homing: steer toward nearest enemy
- Spiral: rotate velocity over time
- Orbit: circular motion around player

### Task 5: Implement Collision Detection
**File**: `src/BeetWarriors/Bullets/BulletManager.cs`

- Query spatial grid for enemies near bullets
- Apply damage via Enemy.TakeDamage()
- Publish EnemyDamagedEvent
- Handle piercing bullets
- Despawn bullets on hit or out of bounds

### Task 6: Integration
- Add BulletManager to GameplayScene
- Hook up collision events
- Test with debug spawning

## Acceptance Criteria

- [ ] Bullet class implements IPoolable and ICollidable
- [ ] BulletManager pre-warms 500+ bullets without GC pressure
- [ ] Straight bullets move in constant direction
- [ ] Homing bullets track nearest enemy
- [ ] Bullets despawn when leaving SpawnBounds
- [ ] Bullets deal damage to enemies on collision
- [ ] Non-piercing bullets despawn on hit
- [ ] Build succeeds with 0 errors

## Dependencies

- ObjectPool<T> from Pooling/ObjectPool.cs
- IPoolable from Pooling/IPoolable.cs
- ICollidable from Spatial/ICollidable.cs
- SpatialGrid from Spatial/SpatialGrid.cs
- SpawnBoundsManager from SpawnBounds/SpawnBoundsManager.cs
- Enemy.TakeDamage() from Entities/Enemy.cs
- EventBus and EnemyDamagedEvent from Events/
