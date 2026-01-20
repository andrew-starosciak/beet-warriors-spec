# Playbook: Weapon System Base Implementation

**Date:** 2026-01-18
**Phase:** 3.6, 3.7, 3.8
**Spec:** weapon-system
**Focus:** Weapon definitions, stat scaling, auto-fire system, and 6-slot management

## Prerequisites

- [x] Stats system complete (PlayerStats, StatModifier, StatCalculations)
- [x] Entity base class available
- [ ] Bullet system in progress (create stub interface)

## Tasks

### Task 1: Create Weapon Type Enum

**File:** `src/BeetWarriors/Weapons/WeaponType.cs`

Create enum defining all 8 base weapon types:
- PeaShooter (starter)
- BeetBlade (melee arc)
- CarrotMissiles (homing)
- TomatoSplat (area explosion)
- LettuceShield (orbital)
- OnionTears (area denial/DOT)
- RadishSpin (360 attack)
- CornCobLauncher (piercing)

---

### Task 2: Create WeaponDefinition Struct

**File:** `src/BeetWarriors/Weapons/WeaponDefinition.cs`

Data-driven weapon configuration with:
- Type, Name, Description
- BaseDamage, BaseCooldown, BaseArea, BaseSpeed
- BaseProjectileCount, BaseDuration
- Static factory methods for all 8 weapon definitions

---

### Task 3: Create WeaponInstance Class

**File:** `src/BeetWarriors/Weapons/WeaponInstance.cs`

Runtime weapon state with:
- Reference to WeaponDefinition
- Level (1-8) with LevelUp method
- CooldownTimer, IsReady property
- Level-based stat multipliers

---

### Task 4: Create IBulletSpawner Interface (Stub)

**File:** `src/BeetWarriors/Weapons/IBulletSpawner.cs`

Stub interface for bullet-system integration:
- SpawnProjectile method signature
- SpawnAOE method signature
- To be implemented by BulletManager when available

---

### Task 5: Create WeaponManager

**File:** `src/BeetWarriors/Weapons/WeaponManager.cs`

Central weapon management:
- List of equipped WeaponInstances (max 6)
- Update method with auto-fire logic
- AddWeapon, RemoveWeapon, LevelUpWeapon methods
- Integration with PlayerStats for scaling

---

### Task 6: Add Weapon Stat Scaling

**File:** Extend `src/BeetWarriors/Stats/StatCalculations.cs` (already has weapon methods)

Verify existing weapon calculations work with WeaponInstance:
- CalculateDamage (BaseDamage * Might)
- CalculateCooldown (BaseCooldown * Cooldown stat)
- CalculateProjectileCount (BaseCount + Amount)
- CalculateArea (BaseArea * Area)
- CalculateEffectDuration (BaseDuration * Duration)

---

### Task 7: Build and Verify

Run `dotnet build` and ensure 0 errors.

---

## Acceptance Criteria

- [ ] WeaponType enum defines 8 weapon types
- [ ] WeaponDefinition contains all base stats
- [ ] WeaponInstance tracks level (1-8) and cooldown
- [ ] WeaponManager enforces 6-slot limit
- [ ] Auto-fire triggers when cooldown ready
- [ ] Weapon stats scale with PlayerStats
- [ ] Builds with 0 errors

## Integration Notes

- Bullet spawning is stubbed - will be wired when bullet-system ready
- Weapon behaviors (Fire methods) return spawn requests, not actual projectiles
- Level-up choices integration deferred to progression-system (Phase 4)
