# Playbook: Data System Foundation (B.1-B.4)

**Date:** 2026-01-19
**Status:** Pending
**Scope:** JSON Schema Definitions, C# Data Models, ContentDataManager, Hot-Reload

---

## Overview

This playbook implements the foundation of the data-driven content system, enabling:
- JSON-based content definitions for weapons, passives, and enemies
- C# data models for deserialization with conversion to existing structs
- Central content manager with caching and reload capability
- Hot-reload support via FileSystemWatcher (DEBUG builds only)

---

## Task B.1: JSON Schema Definitions

### Objective
Export existing static definitions to JSON format in `Content/Data/` directory.

### Files to Create

#### B.1.1: Directory Structure
```
src/BeetWarriors/Content/Data/
```

Create the directory if it doesn't exist:
```bash
mkdir -p src/BeetWarriors/Content/Data
```

#### B.1.2: `src/BeetWarriors/Content/Data/weapons.json`

Export all 16 weapons (8 base + 8 evolved) from `WeaponDefinition.cs`:

```json
{
  "weapons": [
    {
      "id": "pea_shooter",
      "type": "PeaShooter",
      "name": "Pea Shooter",
      "description": "Fires peas in your movement direction. Simple but reliable.",
      "category": "Projectile",
      "baseDamage": 10.0,
      "baseCooldown": 0.5,
      "baseArea": 1.0,
      "baseSpeed": 650.0,
      "baseProjectileCount": 1,
      "baseDuration": 0.0,
      "maxLevel": 8,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 0.0,
      "arcAngle": 0.0,
      "isEvolved": false,
      "evolvedFrom": null,
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "beet_blade",
      "type": "BeetBlade",
      "name": "Beet Blade",
      "description": "Swings in an arc, hitting all enemies in front of you.",
      "category": "Melee",
      "baseDamage": 25.0,
      "baseCooldown": 1.2,
      "baseArea": 1.0,
      "baseSpeed": 0.0,
      "baseProjectileCount": 1,
      "baseDuration": 0.3,
      "maxLevel": 8,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 0.0,
      "arcAngle": 120.0,
      "isEvolved": false,
      "evolvedFrom": null,
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "carrot_missiles",
      "type": "CarrotMissiles",
      "name": "Carrot Missiles",
      "description": "Launches homing missiles that seek out enemies.",
      "category": "Projectile",
      "baseDamage": 15.0,
      "baseCooldown": 1.5,
      "baseArea": 1.0,
      "baseSpeed": 400.0,
      "baseProjectileCount": 1,
      "baseDuration": 3.0,
      "maxLevel": 8,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 0.0,
      "arcAngle": 0.0,
      "isEvolved": false,
      "evolvedFrom": null,
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "tomato_splat",
      "type": "TomatoSplat",
      "name": "Tomato Splat",
      "description": "Explodes at a random nearby enemy, dealing area damage.",
      "category": "Area",
      "baseDamage": 20.0,
      "baseCooldown": 2.0,
      "baseArea": 1.2,
      "baseSpeed": 0.0,
      "baseProjectileCount": 1,
      "baseDuration": 0.0,
      "maxLevel": 8,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 0.0,
      "arcAngle": 0.0,
      "isEvolved": false,
      "evolvedFrom": null,
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "lettuce_shield",
      "type": "LettuceShield",
      "name": "Lettuce Shield",
      "description": "Lettuce leaves orbit around you, damaging enemies on contact.",
      "category": "Orbital",
      "baseDamage": 8.0,
      "baseCooldown": 0.0,
      "baseArea": 1.0,
      "baseSpeed": 180.0,
      "baseProjectileCount": 2,
      "baseDuration": 0.0,
      "maxLevel": 8,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 80.0,
      "arcAngle": 0.0,
      "isEvolved": false,
      "evolvedFrom": null,
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "onion_tears",
      "type": "OnionTears",
      "name": "Onion Tears",
      "description": "Creates poison clouds that linger and damage enemies over time.",
      "category": "Area",
      "baseDamage": 5.0,
      "baseCooldown": 3.0,
      "baseArea": 1.5,
      "baseSpeed": 0.0,
      "baseProjectileCount": 1,
      "baseDuration": 4.0,
      "maxLevel": 8,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 0.0,
      "arcAngle": 0.0,
      "isEvolved": false,
      "evolvedFrom": null,
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "radish_spin",
      "type": "RadishSpin",
      "name": "Radish Spin",
      "description": "Spins rapidly, damaging all enemies around you.",
      "category": "Radial",
      "baseDamage": 18.0,
      "baseCooldown": 2.5,
      "baseArea": 1.0,
      "baseSpeed": 0.0,
      "baseProjectileCount": 1,
      "baseDuration": 0.5,
      "maxLevel": 8,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 100.0,
      "arcAngle": 0.0,
      "isEvolved": false,
      "evolvedFrom": null,
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "corn_cob_launcher",
      "type": "CornCobLauncher",
      "name": "Corn Cob Launcher",
      "description": "Fires corn kernels that pierce through enemies.",
      "category": "Projectile",
      "baseDamage": 8.0,
      "baseCooldown": 0.3,
      "baseArea": 0.8,
      "baseSpeed": 750.0,
      "baseProjectileCount": 1,
      "baseDuration": 0.0,
      "maxLevel": 8,
      "isPiercing": true,
      "pierceCount": 3,
      "orbitRadius": 0.0,
      "arcAngle": 0.0,
      "isEvolved": false,
      "evolvedFrom": null,
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "gatling_pea",
      "type": "GatlingPea",
      "name": "Gatling Pea",
      "description": "Rapid-fire peas devastate all in your path. Evolution of Pea Shooter.",
      "category": "Projectile",
      "baseDamage": 25.0,
      "baseCooldown": 0.15,
      "baseArea": 1.2,
      "baseSpeed": 800.0,
      "baseProjectileCount": 5,
      "baseDuration": 0.0,
      "maxLevel": 1,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 0.0,
      "arcAngle": 0.0,
      "isEvolved": true,
      "evolvedFrom": "PeaShooter",
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "crimson_cleaver",
      "type": "CrimsonCleaver",
      "name": "Crimson Cleaver",
      "description": "A massive cleaving strike that cuts through all foes. Evolution of Beet Blade.",
      "category": "Melee",
      "baseDamage": 75.0,
      "baseCooldown": 0.7,
      "baseArea": 1.5,
      "baseSpeed": 0.0,
      "baseProjectileCount": 1,
      "baseDuration": 0.4,
      "maxLevel": 1,
      "isPiercing": true,
      "pierceCount": 0,
      "orbitRadius": 0.0,
      "arcAngle": 180.0,
      "isEvolved": true,
      "evolvedFrom": "BeetBlade",
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "guided_carrot_barrage",
      "type": "GuidedCarrotBarrage",
      "name": "Guided Carrot Barrage",
      "description": "A swarm of precision-guided missiles seek out foes. Evolution of Carrot Missiles.",
      "category": "Projectile",
      "baseDamage": 35.0,
      "baseCooldown": 0.8,
      "baseArea": 1.3,
      "baseSpeed": 550.0,
      "baseProjectileCount": 8,
      "baseDuration": 4.0,
      "maxLevel": 1,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 0.0,
      "arcAngle": 0.0,
      "isEvolved": true,
      "evolvedFrom": "CarrotMissiles",
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "tomato_meteor_storm",
      "type": "TomatoMeteorStorm",
      "name": "Tomato Meteor Storm",
      "description": "Rains explosive tomatoes from the sky. Evolution of Tomato Splat.",
      "category": "Area",
      "baseDamage": 50.0,
      "baseCooldown": 1.0,
      "baseArea": 2.0,
      "baseSpeed": 0.0,
      "baseProjectileCount": 5,
      "baseDuration": 0.0,
      "maxLevel": 1,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 0.0,
      "arcAngle": 0.0,
      "isEvolved": true,
      "evolvedFrom": "TomatoSplat",
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "salad_barrier",
      "type": "SaladBarrier",
      "name": "Salad Barrier",
      "description": "A protective ring of vegetables that damages all nearby foes. Evolution of Lettuce Shield.",
      "category": "Orbital",
      "baseDamage": 20.0,
      "baseCooldown": 0.0,
      "baseArea": 1.5,
      "baseSpeed": 270.0,
      "baseProjectileCount": 8,
      "baseDuration": 0.0,
      "maxLevel": 1,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 100.0,
      "arcAngle": 0.0,
      "isEvolved": true,
      "evolvedFrom": "LettuceShield",
      "hasDamageAura": true,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "tear_gas_cloud",
      "type": "TearGasCloud",
      "name": "Tear Gas Cloud",
      "description": "Massive toxic clouds that choke all who enter. Evolution of Onion Tears.",
      "category": "Area",
      "baseDamage": 15.0,
      "baseCooldown": 2.0,
      "baseArea": 2.5,
      "baseSpeed": 0.0,
      "baseProjectileCount": 3,
      "baseDuration": 6.0,
      "maxLevel": 1,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 0.0,
      "arcAngle": 0.0,
      "isEvolved": true,
      "evolvedFrom": "OnionTears",
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": false
    },
    {
      "id": "radish_tornado",
      "type": "RadishTornado",
      "name": "Radish Tornado",
      "description": "A perpetual vortex that pulls enemies to their doom. Evolution of Radish Spin.",
      "category": "Radial",
      "baseDamage": 45.0,
      "baseCooldown": 0.3,
      "baseArea": 1.4,
      "baseSpeed": 0.0,
      "baseProjectileCount": 1,
      "baseDuration": 0.8,
      "maxLevel": 1,
      "isPiercing": false,
      "pierceCount": 0,
      "orbitRadius": 140.0,
      "arcAngle": 0.0,
      "isEvolved": true,
      "evolvedFrom": "RadishSpin",
      "hasDamageAura": false,
      "isContinuousSpin": true,
      "pullsEnemies": true,
      "explodesOnHit": false
    },
    {
      "id": "popcorn_explosion",
      "type": "PopcornExplosion",
      "name": "Popcorn Explosion",
      "description": "Kernels that pop into devastating explosions on impact. Evolution of Corn Cob Launcher.",
      "category": "Projectile",
      "baseDamage": 20.0,
      "baseCooldown": 0.2,
      "baseArea": 1.5,
      "baseSpeed": 850.0,
      "baseProjectileCount": 3,
      "baseDuration": 0.0,
      "maxLevel": 1,
      "isPiercing": true,
      "pierceCount": 0,
      "orbitRadius": 0.0,
      "arcAngle": 0.0,
      "isEvolved": true,
      "evolvedFrom": "CornCobLauncher",
      "hasDamageAura": false,
      "isContinuousSpin": false,
      "pullsEnemies": false,
      "explodesOnHit": true
    }
  ]
}
```

#### B.1.3: `src/BeetWarriors/Content/Data/passives.json`

Export all 12 passives from `PassiveDefinition.cs`:

```json
{
  "passives": [
    {
      "id": "spinach",
      "type": "Spinach",
      "name": "Spinach",
      "description": "Raises Might by 10% per level.",
      "affectedStat": "Might",
      "baseBonusPerLevel": 0.10,
      "bonusType": "Additive",
      "maxLevel": 5,
      "evolutionTargets": ["BeetBlade", "LettuceShield", "PeaShooter"],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    },
    {
      "id": "boots",
      "type": "Boots",
      "name": "Boots",
      "description": "Increases movement speed by 10% per level.",
      "affectedStat": "MoveSpeed",
      "baseBonusPerLevel": 0.10,
      "bonusType": "Additive",
      "maxLevel": 5,
      "evolutionTargets": ["RadishSpin"],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    },
    {
      "id": "glasses",
      "type": "Glasses",
      "name": "Glasses",
      "description": "Increases Luck by 10% per level.",
      "affectedStat": "Luck",
      "baseBonusPerLevel": 0.10,
      "bonusType": "Additive",
      "maxLevel": 5,
      "evolutionTargets": ["CarrotMissiles", "CornCobLauncher"],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    },
    {
      "id": "fertilizer",
      "type": "Fertilizer",
      "name": "Fertilizer",
      "description": "Augments Area of weapons by 10% per level.",
      "affectedStat": "Area",
      "baseBonusPerLevel": 0.10,
      "bonusType": "Additive",
      "maxLevel": 5,
      "evolutionTargets": ["TomatoSplat", "OnionTears"],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    },
    {
      "id": "magnet",
      "type": "Magnet",
      "name": "Magnet",
      "description": "Increases pickup attraction range by 16px per level.",
      "affectedStat": "Magnet",
      "baseBonusPerLevel": 16.0,
      "bonusType": "Flat",
      "maxLevel": 5,
      "evolutionTargets": [],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    },
    {
      "id": "armor",
      "type": "Armor",
      "name": "Armor",
      "description": "Reduces incoming damage by 5 per level.",
      "affectedStat": "Armor",
      "baseBonusPerLevel": 5.0,
      "bonusType": "Flat",
      "maxLevel": 5,
      "evolutionTargets": [],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    },
    {
      "id": "regen",
      "type": "Regen",
      "name": "Regeneration",
      "description": "Recovers 0.2 HP per second per level.",
      "affectedStat": "Revival",
      "baseBonusPerLevel": 0.2,
      "bonusType": "Flat",
      "maxLevel": 5,
      "evolutionTargets": [],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    },
    {
      "id": "blessing",
      "type": "Blessing",
      "name": "Blessing",
      "description": "Increases Max Health by 10% per level.",
      "affectedStat": "MaxHP",
      "baseBonusPerLevel": 0.10,
      "bonusType": "Additive",
      "maxLevel": 5,
      "evolutionTargets": [],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    },
    {
      "id": "crown",
      "type": "Crown",
      "name": "Crown",
      "description": "Grants +1 Revival per level.",
      "affectedStat": "Revival",
      "baseBonusPerLevel": 1.0,
      "bonusType": "Flat",
      "maxLevel": 5,
      "evolutionTargets": [],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    },
    {
      "id": "hourglass",
      "type": "Hourglass",
      "name": "Hourglass",
      "description": "Increases effect duration by 10% per level.",
      "affectedStat": "Duration",
      "baseBonusPerLevel": 0.10,
      "bonusType": "Additive",
      "maxLevel": 5,
      "evolutionTargets": [],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    },
    {
      "id": "rapid",
      "type": "Rapid",
      "name": "Rapid Fire",
      "description": "Reduces weapon cooldowns by 6% per level.",
      "affectedStat": "Cooldown",
      "baseBonusPerLevel": -0.06,
      "bonusType": "Additive",
      "maxLevel": 5,
      "evolutionTargets": [],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    },
    {
      "id": "growth",
      "type": "Growth",
      "name": "Growth Serum",
      "description": "Increases XP gained by 10% per level.",
      "affectedStat": "Growth",
      "baseBonusPerLevel": 0.10,
      "bonusType": "Additive",
      "maxLevel": 5,
      "evolutionTargets": [],
      "trailZoneType": "None",
      "trailSpawnInterval": 0.0,
      "trailDuration": 0.0
    }
  ]
}
```

#### B.1.4: `src/BeetWarriors/Content/Data/enemies.json`

Export all 11 enemy types from `EnemyDefinitions.cs`:

```json
{
  "enemies": [
    {
      "id": "swarmer",
      "type": "Swarmer",
      "behavior": "ChasePlayer",
      "maxHp": 3.0,
      "moveSpeed": 180.0,
      "contactDamage": 5.0,
      "xpValue": 1,
      "hitboxRadius": 12.0,
      "isElite": false,
      "spriteScale": 0.8,
      "attackCooldown": 0.0,
      "projectileSpeed": 0.0,
      "projectileDamage": 0.0,
      "preferredRange": 0.0,
      "chargeCooldown": 0.0,
      "chargeDuration": 0.0,
      "chargeSpeedMultiplier": 0.0,
      "chargeWindupTime": 0.0,
      "splitCount": 0,
      "splitHpRatio": 0.0,
      "splitSizeRatio": 0.0,
      "splitSpeedRatio": 0.0,
      "splitGeneration": 0,
      "maxSplitGenerations": 0,
      "summonCooldown": 0.0,
      "summonCount": 0,
      "teleportCooldown": 0.0,
      "teleportDistance": 0.0,
      "explosionRadius": 0.0,
      "explosionDamage": 0.0,
      "shieldAngle": 0.0
    },
    {
      "id": "normal",
      "type": "Normal",
      "behavior": "ChasePlayer",
      "maxHp": 20.0,
      "moveSpeed": 120.0,
      "contactDamage": 10.0,
      "xpValue": 3,
      "hitboxRadius": 24.0,
      "isElite": false,
      "spriteScale": 1.0,
      "attackCooldown": 0.0,
      "projectileSpeed": 0.0,
      "projectileDamage": 0.0,
      "preferredRange": 0.0,
      "chargeCooldown": 0.0,
      "chargeDuration": 0.0,
      "chargeSpeedMultiplier": 0.0,
      "chargeWindupTime": 0.0,
      "splitCount": 0,
      "splitHpRatio": 0.0,
      "splitSizeRatio": 0.0,
      "splitSpeedRatio": 0.0,
      "splitGeneration": 0,
      "maxSplitGenerations": 0,
      "summonCooldown": 0.0,
      "summonCount": 0,
      "teleportCooldown": 0.0,
      "teleportDistance": 0.0,
      "explosionRadius": 0.0,
      "explosionDamage": 0.0,
      "shieldAngle": 0.0
    },
    {
      "id": "ranged",
      "type": "Ranged",
      "behavior": "Ranged",
      "maxHp": 20.0,
      "moveSpeed": 60.0,
      "contactDamage": 8.0,
      "xpValue": 5,
      "hitboxRadius": 20.0,
      "isElite": false,
      "spriteScale": 1.0,
      "attackCooldown": 2.0,
      "projectileSpeed": 200.0,
      "projectileDamage": 8.0,
      "preferredRange": 250.0,
      "chargeCooldown": 0.0,
      "chargeDuration": 0.0,
      "chargeSpeedMultiplier": 0.0,
      "chargeWindupTime": 0.0,
      "splitCount": 0,
      "splitHpRatio": 0.0,
      "splitSizeRatio": 0.0,
      "splitSpeedRatio": 0.0,
      "splitGeneration": 0,
      "maxSplitGenerations": 0,
      "summonCooldown": 0.0,
      "summonCount": 0,
      "teleportCooldown": 0.0,
      "teleportDistance": 0.0,
      "explosionRadius": 0.0,
      "explosionDamage": 0.0,
      "shieldAngle": 0.0
    },
    {
      "id": "tank",
      "type": "Tank",
      "behavior": "Tank",
      "maxHp": 75.0,
      "moveSpeed": 50.0,
      "contactDamage": 20.0,
      "xpValue": 10,
      "hitboxRadius": 36.0,
      "isElite": false,
      "spriteScale": 1.4,
      "attackCooldown": 0.0,
      "projectileSpeed": 0.0,
      "projectileDamage": 0.0,
      "preferredRange": 0.0,
      "chargeCooldown": 0.0,
      "chargeDuration": 0.0,
      "chargeSpeedMultiplier": 0.0,
      "chargeWindupTime": 0.0,
      "splitCount": 0,
      "splitHpRatio": 0.0,
      "splitSizeRatio": 0.0,
      "splitSpeedRatio": 0.0,
      "splitGeneration": 0,
      "maxSplitGenerations": 0,
      "summonCooldown": 0.0,
      "summonCount": 0,
      "teleportCooldown": 0.0,
      "teleportDistance": 0.0,
      "explosionRadius": 0.0,
      "explosionDamage": 0.0,
      "shieldAngle": 0.0
    },
    {
      "id": "charger",
      "type": "Charger",
      "behavior": "Charger",
      "maxHp": 35.0,
      "moveSpeed": 80.0,
      "contactDamage": 15.0,
      "xpValue": 7,
      "hitboxRadius": 24.0,
      "isElite": false,
      "spriteScale": 1.1,
      "attackCooldown": 0.0,
      "projectileSpeed": 0.0,
      "projectileDamage": 0.0,
      "preferredRange": 0.0,
      "chargeCooldown": 3.0,
      "chargeDuration": 0.8,
      "chargeSpeedMultiplier": 4.0,
      "chargeWindupTime": 0.5,
      "splitCount": 0,
      "splitHpRatio": 0.0,
      "splitSizeRatio": 0.0,
      "splitSpeedRatio": 0.0,
      "splitGeneration": 0,
      "maxSplitGenerations": 0,
      "summonCooldown": 0.0,
      "summonCount": 0,
      "teleportCooldown": 0.0,
      "teleportDistance": 0.0,
      "explosionRadius": 0.0,
      "explosionDamage": 0.0,
      "shieldAngle": 0.0
    },
    {
      "id": "elite",
      "type": "Elite",
      "behavior": "Elite",
      "maxHp": 200.0,
      "moveSpeed": 100.0,
      "contactDamage": 25.0,
      "xpValue": 25,
      "hitboxRadius": 30.0,
      "isElite": true,
      "spriteScale": 1.3,
      "attackCooldown": 3.0,
      "projectileSpeed": 180.0,
      "projectileDamage": 12.0,
      "preferredRange": 0.0,
      "chargeCooldown": 0.0,
      "chargeDuration": 0.0,
      "chargeSpeedMultiplier": 0.0,
      "chargeWindupTime": 0.0,
      "splitCount": 0,
      "splitHpRatio": 0.0,
      "splitSizeRatio": 0.0,
      "splitSpeedRatio": 0.0,
      "splitGeneration": 0,
      "maxSplitGenerations": 0,
      "summonCooldown": 0.0,
      "summonCount": 0,
      "teleportCooldown": 0.0,
      "teleportDistance": 0.0,
      "explosionRadius": 0.0,
      "explosionDamage": 0.0,
      "shieldAngle": 0.0
    },
    {
      "id": "boss",
      "type": "Boss",
      "behavior": "Boss",
      "maxHp": 500.0,
      "moveSpeed": 40.0,
      "contactDamage": 50.0,
      "xpValue": 100,
      "hitboxRadius": 56.0,
      "isElite": true,
      "spriteScale": 2.0,
      "attackCooldown": 2.5,
      "projectileSpeed": 150.0,
      "projectileDamage": 15.0,
      "preferredRange": 0.0,
      "chargeCooldown": 8.0,
      "chargeDuration": 1.2,
      "chargeSpeedMultiplier": 3.0,
      "chargeWindupTime": 1.0,
      "splitCount": 0,
      "splitHpRatio": 0.0,
      "splitSizeRatio": 0.0,
      "splitSpeedRatio": 0.0,
      "splitGeneration": 0,
      "maxSplitGenerations": 0,
      "summonCooldown": 0.0,
      "summonCount": 0,
      "teleportCooldown": 0.0,
      "teleportDistance": 0.0,
      "explosionRadius": 0.0,
      "explosionDamage": 0.0,
      "shieldAngle": 0.0
    },
    {
      "id": "splitter",
      "type": "Splitter",
      "behavior": "Splitter",
      "maxHp": 30.0,
      "moveSpeed": 100.0,
      "contactDamage": 8.0,
      "xpValue": 5,
      "hitboxRadius": 24.0,
      "isElite": false,
      "spriteScale": 1.0,
      "attackCooldown": 0.0,
      "projectileSpeed": 0.0,
      "projectileDamage": 0.0,
      "preferredRange": 0.0,
      "chargeCooldown": 0.0,
      "chargeDuration": 0.0,
      "chargeSpeedMultiplier": 0.0,
      "chargeWindupTime": 0.0,
      "splitCount": 2,
      "splitHpRatio": 0.5,
      "splitSizeRatio": 0.75,
      "splitSpeedRatio": 1.2,
      "splitGeneration": 0,
      "maxSplitGenerations": 2,
      "summonCooldown": 0.0,
      "summonCount": 0,
      "teleportCooldown": 0.0,
      "teleportDistance": 0.0,
      "explosionRadius": 0.0,
      "explosionDamage": 0.0,
      "shieldAngle": 0.0
    },
    {
      "id": "summoner",
      "type": "Summoner",
      "behavior": "Summoner",
      "maxHp": 40.0,
      "moveSpeed": 50.0,
      "contactDamage": 5.0,
      "xpValue": 15,
      "hitboxRadius": 28.0,
      "isElite": false,
      "spriteScale": 1.2,
      "attackCooldown": 0.0,
      "projectileSpeed": 0.0,
      "projectileDamage": 0.0,
      "preferredRange": 300.0,
      "chargeCooldown": 0.0,
      "chargeDuration": 0.0,
      "chargeSpeedMultiplier": 0.0,
      "chargeWindupTime": 0.0,
      "splitCount": 0,
      "splitHpRatio": 0.0,
      "splitSizeRatio": 0.0,
      "splitSpeedRatio": 0.0,
      "splitGeneration": 0,
      "maxSplitGenerations": 0,
      "summonCooldown": 4.0,
      "summonCount": 3,
      "teleportCooldown": 0.0,
      "teleportDistance": 0.0,
      "explosionRadius": 0.0,
      "explosionDamage": 0.0,
      "shieldAngle": 0.0
    },
    {
      "id": "phaser",
      "type": "Phaser",
      "behavior": "Phaser",
      "maxHp": 25.0,
      "moveSpeed": 80.0,
      "contactDamage": 12.0,
      "xpValue": 8,
      "hitboxRadius": 20.0,
      "isElite": false,
      "spriteScale": 0.9,
      "attackCooldown": 0.0,
      "projectileSpeed": 0.0,
      "projectileDamage": 0.0,
      "preferredRange": 0.0,
      "chargeCooldown": 0.0,
      "chargeDuration": 0.0,
      "chargeSpeedMultiplier": 0.0,
      "chargeWindupTime": 0.0,
      "splitCount": 0,
      "splitHpRatio": 0.0,
      "splitSizeRatio": 0.0,
      "splitSpeedRatio": 0.0,
      "splitGeneration": 0,
      "maxSplitGenerations": 0,
      "summonCooldown": 0.0,
      "summonCount": 0,
      "teleportCooldown": 3.0,
      "teleportDistance": 150.0,
      "explosionRadius": 0.0,
      "explosionDamage": 0.0,
      "shieldAngle": 0.0
    },
    {
      "id": "exploder",
      "type": "Exploder",
      "behavior": "Exploder",
      "maxHp": 15.0,
      "moveSpeed": 200.0,
      "contactDamage": 5.0,
      "xpValue": 4,
      "hitboxRadius": 18.0,
      "isElite": false,
      "spriteScale": 0.85,
      "attackCooldown": 0.0,
      "projectileSpeed": 0.0,
      "projectileDamage": 0.0,
      "preferredRange": 0.0,
      "chargeCooldown": 0.0,
      "chargeDuration": 0.0,
      "chargeSpeedMultiplier": 0.0,
      "chargeWindupTime": 0.0,
      "splitCount": 0,
      "splitHpRatio": 0.0,
      "splitSizeRatio": 0.0,
      "splitSpeedRatio": 0.0,
      "splitGeneration": 0,
      "maxSplitGenerations": 0,
      "summonCooldown": 0.0,
      "summonCount": 0,
      "teleportCooldown": 0.0,
      "teleportDistance": 0.0,
      "explosionRadius": 80.0,
      "explosionDamage": 30.0,
      "shieldAngle": 0.0
    },
    {
      "id": "shield_bearer",
      "type": "ShieldBearer",
      "behavior": "ShieldBearer",
      "maxHp": 50.0,
      "moveSpeed": 40.0,
      "contactDamage": 15.0,
      "xpValue": 12,
      "hitboxRadius": 32.0,
      "isElite": false,
      "spriteScale": 1.3,
      "attackCooldown": 0.0,
      "projectileSpeed": 0.0,
      "projectileDamage": 0.0,
      "preferredRange": 0.0,
      "chargeCooldown": 0.0,
      "chargeDuration": 0.0,
      "chargeSpeedMultiplier": 0.0,
      "chargeWindupTime": 0.0,
      "splitCount": 0,
      "splitHpRatio": 0.0,
      "splitSizeRatio": 0.0,
      "splitSpeedRatio": 0.0,
      "splitGeneration": 0,
      "maxSplitGenerations": 0,
      "summonCooldown": 0.0,
      "summonCount": 0,
      "teleportCooldown": 0.0,
      "teleportDistance": 0.0,
      "explosionRadius": 0.0,
      "explosionDamage": 0.0,
      "shieldAngle": 60.0
    }
  ]
}
```

### Verification
- [ ] `Content/Data/` directory exists
- [ ] `weapons.json` contains 16 weapons (8 base + 8 evolved)
- [ ] `passives.json` contains 12 passives
- [ ] `enemies.json` contains 11 enemy types
- [ ] JSON files are valid (parse without errors)

---

## Task B.2: C# Data Models

### Objective
Create C# classes for JSON deserialization with conversion methods to existing structs.

### Files to Create

#### B.2.1: `src/BeetWarriors/Data/Models/WeaponData.cs`

```csharp
using System;
using System.Text.Json.Serialization;
using BeetWarriors.Weapons;

namespace BeetWarriors.Data.Models;

/// <summary>
/// JSON-deserializable weapon data with conversion to WeaponDefinition.
/// </summary>
public class WeaponData
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("type")]
    public string Type { get; set; } = string.Empty;

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("description")]
    public string Description { get; set; } = string.Empty;

    [JsonPropertyName("category")]
    public string Category { get; set; } = string.Empty;

    [JsonPropertyName("baseDamage")]
    public float BaseDamage { get; set; }

    [JsonPropertyName("baseCooldown")]
    public float BaseCooldown { get; set; }

    [JsonPropertyName("baseArea")]
    public float BaseArea { get; set; } = 1f;

    [JsonPropertyName("baseSpeed")]
    public float BaseSpeed { get; set; } = 300f;

    [JsonPropertyName("baseProjectileCount")]
    public int BaseProjectileCount { get; set; } = 1;

    [JsonPropertyName("baseDuration")]
    public float BaseDuration { get; set; }

    [JsonPropertyName("maxLevel")]
    public int MaxLevel { get; set; } = 8;

    [JsonPropertyName("isPiercing")]
    public bool IsPiercing { get; set; }

    [JsonPropertyName("pierceCount")]
    public int PierceCount { get; set; }

    [JsonPropertyName("orbitRadius")]
    public float OrbitRadius { get; set; }

    [JsonPropertyName("arcAngle")]
    public float ArcAngle { get; set; }

    [JsonPropertyName("isEvolved")]
    public bool IsEvolved { get; set; }

    [JsonPropertyName("evolvedFrom")]
    public string? EvolvedFrom { get; set; }

    [JsonPropertyName("hasDamageAura")]
    public bool HasDamageAura { get; set; }

    [JsonPropertyName("isContinuousSpin")]
    public bool IsContinuousSpin { get; set; }

    [JsonPropertyName("pullsEnemies")]
    public bool PullsEnemies { get; set; }

    [JsonPropertyName("explodesOnHit")]
    public bool ExplodesOnHit { get; set; }

    /// <summary>
    /// Converts this JSON data to a WeaponDefinition struct.
    /// </summary>
    public WeaponDefinition ToWeaponDefinition()
    {
        var weaponType = Enum.Parse<WeaponType>(Type, ignoreCase: true);
        var weaponCategory = Enum.Parse<WeaponCategory>(Category, ignoreCase: true);
        WeaponType? evolvedFrom = string.IsNullOrEmpty(EvolvedFrom)
            ? null
            : Enum.Parse<WeaponType>(EvolvedFrom, ignoreCase: true);

        return new WeaponDefinition(
            type: weaponType,
            name: Name,
            description: Description,
            category: weaponCategory,
            baseDamage: BaseDamage,
            baseCooldown: BaseCooldown,
            baseArea: BaseArea,
            baseSpeed: BaseSpeed,
            baseProjectileCount: BaseProjectileCount,
            baseDuration: BaseDuration,
            maxLevel: MaxLevel,
            isPiercing: IsPiercing,
            pierceCount: PierceCount,
            orbitRadius: OrbitRadius,
            arcAngle: ArcAngle,
            isEvolved: IsEvolved,
            evolvedFrom: evolvedFrom,
            hasDamageAura: HasDamageAura,
            isContinuousSpin: IsContinuousSpin,
            pullsEnemies: PullsEnemies,
            explodesOnHit: ExplodesOnHit
        );
    }
}
```

#### B.2.2: `src/BeetWarriors/Data/Models/PassiveData.cs`

```csharp
using System;
using System.Text.Json.Serialization;
using BeetWarriors.Passives;
using BeetWarriors.Stats;
using BeetWarriors.Weapons;

namespace BeetWarriors.Data.Models;

/// <summary>
/// JSON-deserializable passive data with conversion to PassiveDefinition.
/// </summary>
public class PassiveData
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("type")]
    public string Type { get; set; } = string.Empty;

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("description")]
    public string Description { get; set; } = string.Empty;

    [JsonPropertyName("affectedStat")]
    public string AffectedStat { get; set; } = string.Empty;

    [JsonPropertyName("baseBonusPerLevel")]
    public float BaseBonusPerLevel { get; set; }

    [JsonPropertyName("bonusType")]
    public string BonusType { get; set; } = string.Empty;

    [JsonPropertyName("maxLevel")]
    public int MaxLevel { get; set; } = 5;

    [JsonPropertyName("evolutionTargets")]
    public string[] EvolutionTargets { get; set; } = Array.Empty<string>();

    [JsonPropertyName("trailZoneType")]
    public string TrailZoneType { get; set; } = "None";

    [JsonPropertyName("trailSpawnInterval")]
    public float TrailSpawnInterval { get; set; }

    [JsonPropertyName("trailDuration")]
    public float TrailDuration { get; set; }

    /// <summary>
    /// Converts this JSON data to a PassiveDefinition struct.
    /// </summary>
    public PassiveDefinition ToPassiveDefinition()
    {
        var passiveType = Enum.Parse<PassiveType>(Type, ignoreCase: true);
        var statType = Enum.Parse<StatType>(AffectedStat, ignoreCase: true);
        var modifierType = Enum.Parse<ModifierType>(BonusType, ignoreCase: true);
        var trailType = Enum.Parse<TrailZoneType>(TrailZoneType, ignoreCase: true);

        // Convert evolution targets from strings to WeaponType array
        WeaponType[]? targets = null;
        if (EvolutionTargets.Length > 0)
        {
            targets = new WeaponType[EvolutionTargets.Length];
            for (int i = 0; i < EvolutionTargets.Length; i++)
            {
                targets[i] = Enum.Parse<WeaponType>(EvolutionTargets[i], ignoreCase: true);
            }
        }

        return new PassiveDefinition(
            type: passiveType,
            name: Name,
            description: Description,
            affectedStat: statType,
            baseBonusPerLevel: BaseBonusPerLevel,
            bonusType: modifierType,
            evolutionTargets: targets,
            maxLevel: MaxLevel,
            trailZoneType: trailType,
            trailSpawnInterval: TrailSpawnInterval,
            trailDuration: TrailDuration
        );
    }
}
```

#### B.2.3: `src/BeetWarriors/Data/Models/EnemyData.cs`

```csharp
using System;
using System.Text.Json.Serialization;
using BeetWarriors.Entities;

namespace BeetWarriors.Data.Models;

/// <summary>
/// JSON-deserializable enemy data with conversion to EnemyDefinition.
/// </summary>
public class EnemyData
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("type")]
    public string Type { get; set; } = string.Empty;

    [JsonPropertyName("behavior")]
    public string Behavior { get; set; } = string.Empty;

    [JsonPropertyName("maxHp")]
    public float MaxHp { get; set; }

    [JsonPropertyName("moveSpeed")]
    public float MoveSpeed { get; set; }

    [JsonPropertyName("contactDamage")]
    public float ContactDamage { get; set; }

    [JsonPropertyName("xpValue")]
    public int XpValue { get; set; }

    [JsonPropertyName("hitboxRadius")]
    public float HitboxRadius { get; set; }

    [JsonPropertyName("isElite")]
    public bool IsElite { get; set; }

    [JsonPropertyName("spriteScale")]
    public float SpriteScale { get; set; } = 1f;

    // Ranged behavior properties
    [JsonPropertyName("attackCooldown")]
    public float AttackCooldown { get; set; }

    [JsonPropertyName("projectileSpeed")]
    public float ProjectileSpeed { get; set; }

    [JsonPropertyName("projectileDamage")]
    public float ProjectileDamage { get; set; }

    [JsonPropertyName("preferredRange")]
    public float PreferredRange { get; set; }

    // Charger behavior properties
    [JsonPropertyName("chargeCooldown")]
    public float ChargeCooldown { get; set; }

    [JsonPropertyName("chargeDuration")]
    public float ChargeDuration { get; set; }

    [JsonPropertyName("chargeSpeedMultiplier")]
    public float ChargeSpeedMultiplier { get; set; }

    [JsonPropertyName("chargeWindupTime")]
    public float ChargeWindupTime { get; set; }

    // Splitter behavior properties
    [JsonPropertyName("splitCount")]
    public int SplitCount { get; set; }

    [JsonPropertyName("splitHpRatio")]
    public float SplitHpRatio { get; set; }

    [JsonPropertyName("splitSizeRatio")]
    public float SplitSizeRatio { get; set; }

    [JsonPropertyName("splitSpeedRatio")]
    public float SplitSpeedRatio { get; set; }

    [JsonPropertyName("splitGeneration")]
    public int SplitGeneration { get; set; }

    [JsonPropertyName("maxSplitGenerations")]
    public int MaxSplitGenerations { get; set; }

    // Summoner behavior properties
    [JsonPropertyName("summonCooldown")]
    public float SummonCooldown { get; set; }

    [JsonPropertyName("summonCount")]
    public int SummonCount { get; set; }

    // Phaser behavior properties
    [JsonPropertyName("teleportCooldown")]
    public float TeleportCooldown { get; set; }

    [JsonPropertyName("teleportDistance")]
    public float TeleportDistance { get; set; }

    // Exploder behavior properties
    [JsonPropertyName("explosionRadius")]
    public float ExplosionRadius { get; set; }

    [JsonPropertyName("explosionDamage")]
    public float ExplosionDamage { get; set; }

    // Shield bearer behavior properties
    [JsonPropertyName("shieldAngle")]
    public float ShieldAngle { get; set; }

    /// <summary>
    /// Converts this JSON data to an EnemyDefinition struct.
    /// </summary>
    public EnemyDefinition ToEnemyDefinition()
    {
        var enemyType = Enum.Parse<EnemyType>(Type, ignoreCase: true);
        var behavior = Enum.Parse<EnemyBehavior>(Behavior, ignoreCase: true);

        return new EnemyDefinition
        {
            Type = enemyType,
            Behavior = behavior,
            MaxHP = MaxHp,
            MoveSpeed = MoveSpeed,
            ContactDamage = ContactDamage,
            XPValue = XpValue,
            HitboxRadius = HitboxRadius,
            IsElite = IsElite,
            SpriteScale = SpriteScale,
            AttackCooldown = AttackCooldown,
            ProjectileSpeed = ProjectileSpeed,
            ProjectileDamage = ProjectileDamage,
            PreferredRange = PreferredRange,
            ChargeCooldown = ChargeCooldown,
            ChargeDuration = ChargeDuration,
            ChargeSpeedMultiplier = ChargeSpeedMultiplier,
            ChargeWindupTime = ChargeWindupTime,
            SplitCount = SplitCount,
            SplitHPRatio = SplitHpRatio,
            SplitSizeRatio = SplitSizeRatio,
            SplitSpeedRatio = SplitSpeedRatio,
            SplitGeneration = SplitGeneration,
            MaxSplitGenerations = MaxSplitGenerations,
            SummonCooldown = SummonCooldown,
            SummonCount = SummonCount,
            TeleportCooldown = TeleportCooldown,
            TeleportDistance = TeleportDistance,
            ExplosionRadius = ExplosionRadius,
            ExplosionDamage = ExplosionDamage,
            ShieldAngle = ShieldAngle
        };
    }
}
```

#### B.2.4: `src/BeetWarriors/Data/Models/ContentRoot.cs`

```csharp
using System.Text.Json.Serialization;

namespace BeetWarriors.Data.Models;

/// <summary>
/// Root wrapper for weapons JSON file.
/// </summary>
public class WeaponsRoot
{
    [JsonPropertyName("weapons")]
    public WeaponData[] Weapons { get; set; } = [];
}

/// <summary>
/// Root wrapper for passives JSON file.
/// </summary>
public class PassivesRoot
{
    [JsonPropertyName("passives")]
    public PassiveData[] Passives { get; set; } = [];
}

/// <summary>
/// Root wrapper for enemies JSON file.
/// </summary>
public class EnemiesRoot
{
    [JsonPropertyName("enemies")]
    public EnemyData[] Enemies { get; set; } = [];
}
```

### Verification
- [ ] All data models compile without errors
- [ ] `ToWeaponDefinition()` correctly converts all fields
- [ ] `ToPassiveDefinition()` correctly converts all fields including evolution targets
- [ ] `ToEnemyDefinition()` correctly converts all fields

---

## Task B.3: ContentDataManager Singleton

### Objective
Create a central manager for loading and caching JSON content with events for reload notification.

### File to Create

#### B.3.1: `src/BeetWarriors/Data/ContentDataManager.cs`

```csharp
using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Text.Json;
using BeetWarriors.Data.Models;
using BeetWarriors.Entities;
using BeetWarriors.Passives;
using BeetWarriors.Weapons;

namespace BeetWarriors.Data;

/// <summary>
/// Central manager for loading and caching JSON content data.
/// Provides hot-reload capability in DEBUG builds.
/// </summary>
public static class ContentDataManager
{
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true,
        ReadCommentHandling = JsonCommentHandling.Skip,
        AllowTrailingCommas = true
    };

    // Cached definitions (converted from JSON)
    private static Dictionary<WeaponType, WeaponDefinition> _weapons = new();
    private static Dictionary<PassiveType, PassiveDefinition> _passives = new();
    private static Dictionary<EnemyType, EnemyDefinition> _enemies = new();

    // Thread-safe reload queue for hot-reload
    private static readonly ConcurrentQueue<string> _reloadQueue = new();

    /// <summary>
    /// Whether content data has been loaded.
    /// </summary>
    public static bool IsLoaded { get; private set; }

    /// <summary>
    /// Path to the Content/Data directory.
    /// </summary>
    public static string ContentPath { get; private set; } = string.Empty;

    /// <summary>
    /// Read-only access to loaded weapon definitions.
    /// </summary>
    public static IReadOnlyDictionary<WeaponType, WeaponDefinition> Weapons => _weapons;

    /// <summary>
    /// Read-only access to loaded passive definitions.
    /// </summary>
    public static IReadOnlyDictionary<PassiveType, PassiveDefinition> Passives => _passives;

    /// <summary>
    /// Read-only access to loaded enemy definitions.
    /// </summary>
    public static IReadOnlyDictionary<EnemyType, EnemyDefinition> Enemies => _enemies;

    /// <summary>
    /// Fired when content data is reloaded. Parameter is the content type ("weapons", "passives", "enemies", or "all").
    /// </summary>
    public static event Action<string>? OnDataReloaded;

    /// <summary>
    /// Fired when a content data load error occurs. Parameters are content type and exception.
    /// </summary>
    public static event Action<string, Exception>? OnDataLoadError;

#if DEBUG
    private static ContentWatcher? _watcher;
#endif

    /// <summary>
    /// Initializes the content data manager with the path to Content/Data.
    /// </summary>
    /// <param name="contentPath">Path to the Content directory.</param>
    public static void Initialize(string contentPath)
    {
        ContentPath = Path.Combine(contentPath, "Data");

        // Ensure directory exists
        if (!Directory.Exists(ContentPath))
        {
            Directory.CreateDirectory(ContentPath);
            System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Created data directory: {ContentPath}");
        }

#if DEBUG
        // Start file watcher for hot-reload
        _watcher = new ContentWatcher(ContentPath);
        _watcher.OnFileChanged += QueueReload;
        _watcher.Start();
        System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Hot-reload watcher started for: {ContentPath}");
#endif
    }

    /// <summary>
    /// Loads all content data from JSON files.
    /// </summary>
    public static void LoadAll()
    {
        LoadWeapons();
        LoadPassives();
        LoadEnemies();
        IsLoaded = true;
        System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Loaded {_weapons.Count} weapons, {_passives.Count} passives, {_enemies.Count} enemies");
    }

    /// <summary>
    /// Loads or reloads weapon definitions from JSON.
    /// </summary>
    public static void LoadWeapons()
    {
        var path = Path.Combine(ContentPath, "weapons.json");
        if (!File.Exists(path))
        {
            System.Diagnostics.Debug.WriteLine($"[ContentDataManager] No weapons.json found at {path}");
            return;
        }

        try
        {
            var json = File.ReadAllText(path);
            var root = JsonSerializer.Deserialize<WeaponsRoot>(json, JsonOptions);
            if (root?.Weapons == null)
            {
                System.Diagnostics.Debug.WriteLine("[ContentDataManager] weapons.json is empty or invalid");
                return;
            }

            var newWeapons = new Dictionary<WeaponType, WeaponDefinition>();
            foreach (var data in root.Weapons)
            {
                try
                {
                    var def = data.ToWeaponDefinition();
                    newWeapons[def.Type] = def;
                }
                catch (Exception ex)
                {
                    System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Failed to convert weapon '{data.Id}': {ex.Message}");
                }
            }

            _weapons = newWeapons;
            OnDataReloaded?.Invoke("weapons");
            System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Loaded {_weapons.Count} weapons from JSON");
        }
        catch (Exception ex)
        {
            OnDataLoadError?.Invoke("weapons", ex);
            System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Failed to load weapons.json: {ex.Message}");
        }
    }

    /// <summary>
    /// Loads or reloads passive definitions from JSON.
    /// </summary>
    public static void LoadPassives()
    {
        var path = Path.Combine(ContentPath, "passives.json");
        if (!File.Exists(path))
        {
            System.Diagnostics.Debug.WriteLine($"[ContentDataManager] No passives.json found at {path}");
            return;
        }

        try
        {
            var json = File.ReadAllText(path);
            var root = JsonSerializer.Deserialize<PassivesRoot>(json, JsonOptions);
            if (root?.Passives == null)
            {
                System.Diagnostics.Debug.WriteLine("[ContentDataManager] passives.json is empty or invalid");
                return;
            }

            var newPassives = new Dictionary<PassiveType, PassiveDefinition>();
            foreach (var data in root.Passives)
            {
                try
                {
                    var def = data.ToPassiveDefinition();
                    newPassives[def.Type] = def;
                }
                catch (Exception ex)
                {
                    System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Failed to convert passive '{data.Id}': {ex.Message}");
                }
            }

            _passives = newPassives;
            OnDataReloaded?.Invoke("passives");
            System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Loaded {_passives.Count} passives from JSON");
        }
        catch (Exception ex)
        {
            OnDataLoadError?.Invoke("passives", ex);
            System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Failed to load passives.json: {ex.Message}");
        }
    }

    /// <summary>
    /// Loads or reloads enemy definitions from JSON.
    /// </summary>
    public static void LoadEnemies()
    {
        var path = Path.Combine(ContentPath, "enemies.json");
        if (!File.Exists(path))
        {
            System.Diagnostics.Debug.WriteLine($"[ContentDataManager] No enemies.json found at {path}");
            return;
        }

        try
        {
            var json = File.ReadAllText(path);
            var root = JsonSerializer.Deserialize<EnemiesRoot>(json, JsonOptions);
            if (root?.Enemies == null)
            {
                System.Diagnostics.Debug.WriteLine("[ContentDataManager] enemies.json is empty or invalid");
                return;
            }

            var newEnemies = new Dictionary<EnemyType, EnemyDefinition>();
            foreach (var data in root.Enemies)
            {
                try
                {
                    var def = data.ToEnemyDefinition();
                    newEnemies[def.Type] = def;
                }
                catch (Exception ex)
                {
                    System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Failed to convert enemy '{data.Id}': {ex.Message}");
                }
            }

            _enemies = newEnemies;
            OnDataReloaded?.Invoke("enemies");
            System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Loaded {_enemies.Count} enemies from JSON");
        }
        catch (Exception ex)
        {
            OnDataLoadError?.Invoke("enemies", ex);
            System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Failed to load enemies.json: {ex.Message}");
        }
    }

    /// <summary>
    /// Reloads all content data from JSON files.
    /// </summary>
    public static void ReloadAll()
    {
        LoadWeapons();
        LoadPassives();
        LoadEnemies();
        OnDataReloaded?.Invoke("all");
    }

    /// <summary>
    /// Queues a file for reload (called by ContentWatcher).
    /// </summary>
    private static void QueueReload(string fileName)
    {
        _reloadQueue.Enqueue(fileName);
    }

    /// <summary>
    /// Processes any pending reload requests. Should be called from the main game loop.
    /// </summary>
    public static void ProcessPendingReloads()
    {
        while (_reloadQueue.TryDequeue(out var fileName))
        {
            var lowerName = fileName.ToLowerInvariant();
            if (lowerName.Contains("weapons"))
            {
                LoadWeapons();
            }
            else if (lowerName.Contains("passives"))
            {
                LoadPassives();
            }
            else if (lowerName.Contains("enemies"))
            {
                LoadEnemies();
            }
        }
    }

    /// <summary>
    /// Tries to get a weapon definition from JSON data, or returns null if not found.
    /// </summary>
    public static WeaponDefinition? TryGetWeapon(WeaponType type)
    {
        return _weapons.TryGetValue(type, out var def) ? def : null;
    }

    /// <summary>
    /// Tries to get a passive definition from JSON data, or returns null if not found.
    /// </summary>
    public static PassiveDefinition? TryGetPassive(PassiveType type)
    {
        return _passives.TryGetValue(type, out var def) ? def : null;
    }

    /// <summary>
    /// Tries to get an enemy definition from JSON data, or returns null if not found.
    /// </summary>
    public static EnemyDefinition? TryGetEnemy(EnemyType type)
    {
        return _enemies.TryGetValue(type, out var def) ? def : null;
    }

#if DEBUG
    /// <summary>
    /// Disposes the file watcher (DEBUG only).
    /// </summary>
    public static void Shutdown()
    {
        _watcher?.Dispose();
        _watcher = null;
    }
#endif
}
```

### Integration with Game1.cs

Add to `Game1.Initialize()`:
```csharp
// Initialize content data manager
ContentDataManager.Initialize(Content.RootDirectory);
ContentDataManager.LoadAll();
```

Add to `Game1.Update()`:
```csharp
#if DEBUG
// Process hot-reload requests
ContentDataManager.ProcessPendingReloads();
#endif
```

### Verification
- [ ] ContentDataManager initializes without errors
- [ ] LoadAll() loads all JSON files
- [ ] TryGetWeapon/Passive/Enemy return correct definitions
- [ ] Events fire on reload
- [ ] Graceful handling of missing/invalid files

---

## Task B.4: FileSystemWatcher Hot-Reload

### Objective
Implement file watching for automatic content reload in DEBUG builds.

### File to Create

#### B.4.1: `src/BeetWarriors/Data/ContentWatcher.cs`

```csharp
#if DEBUG
using System;
using System.Collections.Generic;
using System.IO;
using System.Timers;

namespace BeetWarriors.Data;

/// <summary>
/// Watches Content/Data directory for changes and triggers reloads.
/// Only active in DEBUG builds for hot-reload during development.
/// </summary>
internal class ContentWatcher : IDisposable
{
    private readonly FileSystemWatcher _watcher;
    private readonly Timer _debounceTimer;
    private readonly HashSet<string> _pendingFiles = new();
    private readonly object _lock = new();
    private bool _isDisposed;

    private const double DebounceDelayMs = 100;

    /// <summary>
    /// Fired when a watched file changes (after debounce).
    /// </summary>
    public event Action<string>? OnFileChanged;

    /// <summary>
    /// Creates a new content watcher for the specified directory.
    /// </summary>
    /// <param name="path">Path to the Content/Data directory.</param>
    public ContentWatcher(string path)
    {
        _watcher = new FileSystemWatcher(path)
        {
            Filter = "*.json",
            NotifyFilter = NotifyFilters.LastWrite | NotifyFilters.FileName,
            EnableRaisingEvents = false
        };

        _watcher.Changed += OnWatcherEvent;
        _watcher.Created += OnWatcherEvent;
        _watcher.Renamed += OnWatcherRenamed;

        _debounceTimer = new Timer(DebounceDelayMs)
        {
            AutoReset = false
        };
        _debounceTimer.Elapsed += OnDebounceElapsed;
    }

    /// <summary>
    /// Starts watching for file changes.
    /// </summary>
    public void Start()
    {
        _watcher.EnableRaisingEvents = true;
        System.Diagnostics.Debug.WriteLine($"[ContentWatcher] Started watching: {_watcher.Path}");
    }

    /// <summary>
    /// Stops watching for file changes.
    /// </summary>
    public void Stop()
    {
        _watcher.EnableRaisingEvents = false;
        System.Diagnostics.Debug.WriteLine("[ContentWatcher] Stopped watching");
    }

    private void OnWatcherEvent(object sender, FileSystemEventArgs e)
    {
        QueueFile(e.Name ?? e.FullPath);
    }

    private void OnWatcherRenamed(object sender, RenamedEventArgs e)
    {
        QueueFile(e.Name ?? e.FullPath);
    }

    private void QueueFile(string fileName)
    {
        lock (_lock)
        {
            _pendingFiles.Add(fileName);
            // Reset the debounce timer
            _debounceTimer.Stop();
            _debounceTimer.Start();
        }
    }

    private void OnDebounceElapsed(object? sender, ElapsedEventArgs e)
    {
        string[] filesToProcess;
        lock (_lock)
        {
            filesToProcess = new string[_pendingFiles.Count];
            _pendingFiles.CopyTo(filesToProcess);
            _pendingFiles.Clear();
        }

        foreach (var file in filesToProcess)
        {
            System.Diagnostics.Debug.WriteLine($"[ContentWatcher] File changed: {file}");
            OnFileChanged?.Invoke(file);
        }
    }

    public void Dispose()
    {
        if (_isDisposed) return;
        _isDisposed = true;

        _debounceTimer.Stop();
        _debounceTimer.Dispose();
        _watcher.EnableRaisingEvents = false;
        _watcher.Dispose();
    }
}
#endif
```

### Verification
- [ ] ContentWatcher only compiles in DEBUG builds
- [ ] File changes are detected for *.json files
- [ ] Rapid changes are debounced (100ms)
- [ ] OnFileChanged fires with correct filename
- [ ] Proper disposal of resources

---

## Integration Steps

After completing all tasks, integrate with the game:

### 1. Update Game1.cs

```csharp
// In Initialize():
ContentDataManager.Initialize(Content.RootDirectory);
ContentDataManager.LoadAll();

// In Update():
#if DEBUG
ContentDataManager.ProcessPendingReloads();
#endif

// In OnExiting() or Dispose():
#if DEBUG
ContentDataManager.Shutdown();
#endif
```

### 2. Verify Build

```bash
dotnet build
```

### 3. Test Hot-Reload (DEBUG)

1. Run the game
2. Edit `weapons.json` in `Content/Data/`
3. Save the file
4. Verify weapon changes are detected in debug output

---

## File Summary

| Task | File | Status |
|------|------|--------|
| B.1.1 | `src/BeetWarriors/Content/Data/` (directory) | |
| B.1.2 | `src/BeetWarriors/Content/Data/weapons.json` | |
| B.1.3 | `src/BeetWarriors/Content/Data/passives.json` | |
| B.1.4 | `src/BeetWarriors/Content/Data/enemies.json` | |
| B.2.1 | `src/BeetWarriors/Data/Models/WeaponData.cs` | |
| B.2.2 | `src/BeetWarriors/Data/Models/PassiveData.cs` | |
| B.2.3 | `src/BeetWarriors/Data/Models/EnemyData.cs` | |
| B.2.4 | `src/BeetWarriors/Data/Models/ContentRoot.cs` | |
| B.3.1 | `src/BeetWarriors/Data/ContentDataManager.cs` | |
| B.4.1 | `src/BeetWarriors/Data/ContentWatcher.cs` | |

---

## Completion Criteria

- [ ] All JSON files created with correct data from existing definitions
- [ ] All C# data models compile and convert correctly
- [ ] ContentDataManager loads and caches all content
- [ ] Hot-reload detects file changes and reloads content (DEBUG)
- [ ] No compilation errors
- [ ] Game runs and loads content from JSON
