# Weapon System - Current Work Items

## Phase 3.6-3.8: Weapon System Foundation - COMPLETE

### Completed (2026-01-18)

- [x] Create WeaponType enum with 8 base weapon types
- [x] Create WeaponDefinition struct with base stats (BaseDamage, BaseCooldown, BaseArea, BaseSpeed, BaseProjectileCount, BaseDuration)
- [x] Create WeaponInstance class with level tracking (1-8), cooldown timer, IsReady property
- [x] Implement weapon stat scaling using StatCalculations (Might, Area, Duration, Cooldown, Amount)
- [x] Implement level-based stat multipliers (damage 100%-200%, area 100%-140%, cooldown 100%-65%)
- [x] Create WeaponManager with max 6 weapon slots
- [x] Implement auto-fire system (check IsReady, fire when cooldown complete)
- [x] Create stub IBulletSpawner interface for bullet-system integration
- [x] Define 8 base weapon definitions (PeaShooter, BeetBlade, CarrotMissiles, TomatoSplat, LettuceShield, OnionTears, RadishSpin, CornCobLauncher)

## Phase 4: Progression Loop - COMPLETE

- [x] Integration with progression-system for level-up choices (Phase 4.6-4.8)
- [x] Weapon level 1-8 scaling in upgrade flow (Phase 4.16)

## Phase 6: Evolution System - COMPLETE

- [x] Evolution recipes (weapon + passive pairings) (Phase 6.2)
- [x] Max level check for evolution eligibility (Phase 6.3)
- [x] Evolution trigger via treasure chest (Phase 6.4)
- [x] 8 evolved weapons with enhanced stats (Phase 6.5)
- [x] Evolution announcement UI (Phase 6.6)
- [x] Evolution→Ability link (Phase 6.7)

### Phase 6.7: Evolution→Ability Link (2026-01-19)
- [x] Add AbilityId field to EvolutionRecipes.Recipe struct
- [x] Add AbilityName field to EvolutionRecipes.Recipe struct
- [x] Add constructor overload for recipes with ability info
- [x] Define ability IDs for 4 evolution recipes:
  - GatlingPea → "rapid_fire" (Rapid Fire)
  - CrimsonCleaver → "crimson_fury" (Crimson Fury)
  - GuidedCarrotBarrage → "precision_strike" (Precision Strike)
  - RadishTornado → "cyclone_mastery" (Cyclone Mastery)
- [x] Add AbilityUnlockedEvent to GameEvents.cs
- [x] Publish AbilityUnlockedEvent from PickupManager on evolution

## Future Enhancements

- [ ] Ability system to handle unlocked abilities (Phase 6.5)

## Dependencies

- **Complete:** stats-system - StatCalculations for weapon stat scaling
- **In Progress:** bullet-system - Actual projectile spawning (using NullBulletSpawner stub)
- **Provides:** Weapon definitions and manager for progression-system and entity-system

## Files Created

- `src/BeetWarriors/Weapons/WeaponType.cs`
- `src/BeetWarriors/Weapons/WeaponDefinition.cs`
- `src/BeetWarriors/Weapons/WeaponLevelScaling.cs`
- `src/BeetWarriors/Weapons/WeaponInstance.cs`
- `src/BeetWarriors/Weapons/WeaponManager.cs`
- `src/BeetWarriors/Weapons/IBulletSpawner.cs`
