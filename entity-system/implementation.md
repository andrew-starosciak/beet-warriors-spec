# Entity System - Implementation Status

## Overview
- **Spec**: specs/entity-system/design.md
- **Status**: Phase 5.14-5.18 Complete
- **Progress**: 17/17 work items complete (Phase 1.2 + Phase 3.1-3.2 + Phase 5.14-5.18)

## Current Phase Scope (5.14-5.18: Specialist Enemy Types)

Five specialist enemy types implemented from Mystic Seed research:
- **Splitter**: Splits into smaller copies on death (up to 2 generations)
- **Summoner**: Periodically spawns swarmer minions
- **Phaser**: Teleports toward player, bypasses obstacles
- **Exploder**: Deals AOE damage on death (suicide bomber)
- **ShieldBearer**: Blocks damage from frontal arc, protects allies

## Playbook Status

| Playbook | Status | Created | Completed | Notes |
|----------|--------|---------|-----------|-------|
| 2026-01-17_player-core.md | [x] Complete | 2026-01-17 | 2026-01-17 | Entity base, Player, EntityManager |
| 2026-01-18_enemy-base.md | [x] Complete | 2026-01-18 | 2026-01-18 | Enemy base, stats, pooling, AI |
| 2026-01-19_specialist-enemies.md | [x] Complete | 2026-01-19 | 2026-01-19 | 5 specialist types: Splitter, Summoner, Phaser, Exploder, ShieldBearer |

## Completed Work

### Phase 1.2: Player Only

1. **Entity base class** - Position, Velocity, IsActive, HitboxRadius, Update()
2. **Player class** - HP, MoveSpeed, ProcessInput(), TakeDamage(), Heal(), invincibility frames
3. **EntityManager** - Holds player, Update(), Reset(), playfield bounds (1920x1080)
4. **Game1 integration** - Creates EntityManager, processes player input, updates entities
5. **Playfield bounds** - Player constrained to 1920x1080 reference resolution

### Phase 3.1-3.2: Enemy Base + Stats

1. **EnemyStats class** - HP, damage, speed, XP value container for enemies
2. **EnemyType enum** - Categories: Swarmer, Normal, Ranged, Tank, Elite, Boss
3. **EnemyDefinition struct** - Static configuration for each enemy type
4. **EnemyDefinitions registry** - Lookup table with balanced stats per type
5. **Enemy class** - Base enemy entity with:
   - Pooling support (IPoolable via Entity)
   - Stats integration (EnemyStats)
   - Basic AI (move toward player)
   - TakeDamage() with death handling
   - Damage flash visual effect support
   - Contact damage cooldown
6. **EntityManager updates** - Enemy pool (200 initial, 500 max), spawn/despawn methods

### Phase 5.14-5.18: Specialist Enemy Types

1. **EnemyType enum updates** - Added 5 new types: Splitter, Summoner, Phaser, Exploder, ShieldBearer
2. **EnemyBehavior enum updates** - Matching behavior patterns for each specialist type
3. **EnemyDefinition extensions** - Added properties for each specialist:
   - Splitter: SplitCount, SplitHPRatio, SplitSizeRatio, SplitSpeedRatio, SplitGeneration, MaxSplitGenerations
   - Summoner: SummonCooldown, SummonCount
   - Phaser: TeleportCooldown, TeleportDistance
   - Exploder: ExplosionRadius, ExplosionDamage
   - ShieldBearer: ShieldAngle
4. **EnemyDefinitions registry** - Added balanced definitions for all 5 specialist types
5. **EnemyStats updates** - Added all specialist properties, updated ResetFromDefinition()
6. **EnemyBehaviorState updates** - Added SummonTimer, TeleportTimer, IsTeleporting, FacingDirection
7. **EnemyBehaviors updates** - Added 5 behavior methods:
   - UpdateSplitter() - Move toward player, death handled by Enemy.Die()
   - UpdateSummoner() - Flee from player, periodically spawn swarmers via event
   - UpdatePhaser() - Move slowly, teleport closer to player on cooldown
   - UpdateExploder() - Rush toward player at increased speed
   - UpdateShieldBearer() - Move toward player, track facing direction for shield blocking
8. **Enemy.TakeDamage() updates** - Added damageSource parameter, shield blocking logic for ShieldBearer
9. **Enemy.Die() updates** - Publishes SplitterDeathEvent and ExploderDeathEvent for special death handling
10. **CreateSplitlingVariant()** - Factory method for spawning smaller split copies with reduced stats
11. **New game events** - SummonerSpawnEvent, PhaserTeleportEvent, SplitterDeathEvent, ExploderDeathEvent
12. **EnemySprites updates** - Added sprite mappings for 5 new enemy types
13. **DefaultSpawnTables updates** - Added specialist enemies to MidGame, LateGame, DeathMode tables

## Files Created

### Phase 1.2
- `src/BeetWarriors/Entities/Entity.cs`
- `src/BeetWarriors/Entities/Player.cs`
- `src/BeetWarriors/Entities/EntityManager.cs`

### Phase 3.1-3.2
- `src/BeetWarriors/Stats/EnemyStats.cs`
- `src/BeetWarriors/Entities/EnemyType.cs`
- `src/BeetWarriors/Entities/EnemyDefinition.cs`
- `src/BeetWarriors/Entities/Enemy.cs`

## Files Modified

- `src/BeetWarriors/Game1.cs` - EntityManager integration (Phase 1.2)
- `src/BeetWarriors/Entities/EntityManager.cs` - Enemy pool integration (Phase 3.1-3.2)

### Phase 5.14-5.18
- `src/BeetWarriors/Entities/EnemyType.cs` - Added 5 enemy types and behaviors
- `src/BeetWarriors/Entities/EnemyDefinition.cs` - Added specialist properties and definitions
- `src/BeetWarriors/Entities/EnemyBehaviors.cs` - Added 5 specialist behavior methods
- `src/BeetWarriors/Entities/Enemy.cs` - Shield blocking, special death handling
- `src/BeetWarriors/Entities/EnemySprites.cs` - Sprite mappings for new types
- `src/BeetWarriors/Stats/EnemyStats.cs` - Specialist stat properties
- `src/BeetWarriors/Events/GameEvents.cs` - 4 new event types
- `src/BeetWarriors/Waves/DefaultSpawnTables.cs` - Specialist enemies in spawn tables

## API Reference

### Spawning Enemies

```csharp
// Spawn by type
Enemy? enemy = entityManager.SpawnEnemy(EnemyType.Swarmer, position);

// Spawn with custom definition
var def = new EnemyDefinition { MaxHP = 100, MoveSpeed = 200, ... };
Enemy? enemy = entityManager.SpawnEnemy(def, position);

// Despawn
entityManager.DespawnEnemy(enemy);
```

### Enemy Stats (from EnemyDefinitions)

| Type | HP | Speed | Damage | XP | Hitbox | Special |
|------|-----|-------|--------|-----|--------|---------|
| Swarmer | 5 | 180 | 5 | 1 | 16 | - |
| Normal | 20 | 120 | 10 | 3 | 24 | - |
| Ranged | 20 | 80 | 8 | 5 | 20 | Projectile: 250 spd, 15 dmg |
| Tank | 75 | 60 | 20 | 10 | 32 | - |
| Charger | 30 | 100 | 15 | 8 | 24 | Charge: 2.5x speed, 0.4s |
| Elite | 200 | 100 | 25 | 25 | 28 | - |
| Boss | 500 | 50 | 50 | 100 | 48 | - |
| Splitter | 40 | 90 | 12 | 5 | 28 | Splits into 3 (0.4x HP, 0.6x size) |
| Summoner | 60 | 70 | 8 | 15 | 24 | Summons 3 swarmers every 5s |
| Phaser | 25 | 60 | 18 | 8 | 22 | Teleports 150px every 3s |
| Exploder | 15 | 150 | 10 | 4 | 20 | Death: 80px radius, 25 dmg |
| ShieldBearer | 80 | 50 | 15 | 12 | 30 | Blocks 60° frontal arc |

### Events

- `EnemyDamagedEvent` - Published when enemy takes damage (Position, Damage, IsCritical)
- `EnemyKilledEvent` - Published when enemy dies (Enemy, Position, KillerWeapon, XPValue)
- `SummonerSpawnEvent` - Published when Summoner spawns minions (SummonerPosition, SpawnCount)
- `PhaserTeleportEvent` - Published when Phaser teleports (OldPosition, NewPosition)
- `SplitterDeathEvent` - Published when Splitter dies (Position, SplitlingDefinition, SpawnCount)
- `ExploderDeathEvent` - Published when Exploder dies (Position, Radius, Damage)

## Deferred Playbooks (Later Phases)

| Playbook | Phase | Notes |
|----------|-------|-------|
| pickup-system | 4.1-4.3 | XP orbs, health drops |
| collision-detection | 3.4 | Player-Enemy collision handling |
| drop-tables | 5.13 | Loot drops on death |

## Completed Playbooks (All Phases)

| Playbook | Phase | Notes |
|----------|-------|-------|
| enemy-types | 5.4-5.7 | Swarmer, Ranged, Tank, Charger behaviors |
| elite-boss | 5.9-5.10 | Elite behaviors, Boss definitions |
| specialist-enemies | 5.14-5.18 | Splitter, Summoner, Phaser, Exploder, ShieldBearer |

## Integration Notes

- **Stats System** (Phase 2) - EnemyStats used for HP, damage, speed
- **Event System** (Phase 0) - EnemyKilledEvent, EnemyDamagedEvent, specialist events published
- **Pool System** (Phase 0) - ObjectPool<Enemy> manages 200-500 enemies
- **Spatial System** (Phase 0) - Enemies registered in SpatialGrid for collision
- **Collision System** (Phase 3.4) - Enemy-Player collision handling pending
- **Wave System** (Phase 5) - DefaultSpawnTables include specialist enemies in MidGame/LateGame/DeathMode

### Specialist Enemy Event Handlers (to implement)

The following events require handlers in EntityManager or a dedicated system:

1. **SplitterDeathEvent** - EntityManager should spawn splitlings around death position
2. **SummonerSpawnEvent** - EntityManager should spawn swarmers around summoner
3. **PhaserTeleportEvent** - Optional: particle effects at old/new positions
4. **ExploderDeathEvent** - Collision system should deal AOE damage to player if in radius
