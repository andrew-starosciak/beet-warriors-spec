# Playbook: Enemy Base + Stats (Phase 3.1-3.2)

**Date**: 2026-01-18
**Spec**: entity-system
**Phase**: 3.1-3.2
**Status**: Complete

## Overview

Implement the Enemy base class with stats integration, pooling support, and basic AI behavior. This builds upon the existing Entity base class and integrates with the stats system.

## Prerequisites

- Entity base class exists (`src/BeetWarriors/Entities/Entity.cs`)
- Player class exists with TakeDamage support
- Stats system complete (`src/BeetWarriors/Stats/`)
- Object pooling system (`src/BeetWarriors/Pooling/ObjectPool.cs`)
- Event system (`src/BeetWarriors/Events/`)
- EntityManager with spatial grid integration

## Tasks

### Task 1: Create EnemyStats Class

**File**: `src/BeetWarriors/Stats/EnemyStats.cs`

Create a simpler stats container for enemies (they don't need the full modifier system like players).

```csharp
namespace BeetWarriors.Stats;

public class EnemyStats
{
    public float MaxHP { get; set; }
    public float CurrentHP { get; set; }
    public float MoveSpeed { get; set; }
    public float ContactDamage { get; set; }
    public int XPValue { get; set; }
}
```

### Task 2: Create EnemyType Enum and EnemyDefinition

**File**: `src/BeetWarriors/Entities/EnemyType.cs`

Define enemy types and their base configurations.

```csharp
namespace BeetWarriors.Entities;

public enum EnemyType
{
    Swarmer,
    Normal,
    Ranged,
    Tank,
    Elite,
    Boss
}
```

**File**: `src/BeetWarriors/Entities/EnemyDefinition.cs`

Static configuration for each enemy type.

### Task 3: Create Enemy Base Class

**File**: `src/BeetWarriors/Entities/Enemy.cs`

- Extend Entity with IPoolable support (already in Entity)
- Add EnemyStats for HP, damage, speed
- Implement basic AI: move toward player reference
- Implement TakeDamage() with death handling
- Override OnSpawn()/OnDespawn() for pool reuse
- Publish EnemyKilledEvent on death

### Task 4: Update EntityManager

**File**: `src/BeetWarriors/Entities/EntityManager.cs`

- Add ObjectPool<Enemy> for enemy pooling
- Add SpawnEnemy/DespawnEnemy methods that use the pool
- Update collision detection to handle enemy-player contact damage

## Acceptance Criteria

- [x] EnemyStats class holds HP, damage, speed, XP value
- [x] EnemyType enum defines all enemy categories
- [x] EnemyDefinition provides base stats per type
- [x] Enemy class extends Entity with pooling support
- [x] Enemy moves toward player each frame
- [x] Enemy deals contact damage on collision (cooldown support)
- [x] Enemy death publishes EnemyKilledEvent
- [x] Enemy properly resets on pool spawn/despawn
- [x] Build succeeds with 0 errors

## Files to Create

1. `src/BeetWarriors/Stats/EnemyStats.cs`
2. `src/BeetWarriors/Entities/EnemyType.cs`
3. `src/BeetWarriors/Entities/EnemyDefinition.cs`
4. `src/BeetWarriors/Entities/Enemy.cs`

## Files to Modify

1. `src/BeetWarriors/Entities/EntityManager.cs` - Add enemy pool and spawning
