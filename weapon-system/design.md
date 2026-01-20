# Weapon System - Design Specification

## Overview

The weapon system handles player weapons, passive items, upgrades, and evolutions. Weapons auto-fire on cooldown, and players build their loadout through level-up choices during a run.

## Requirements

### Functional Requirements

1. **Weapons**
   - 6-8 base weapons with distinct behaviors
   - Each weapon auto-fires on cooldown (no manual input)
   - Weapons have upgradeable stats
   - Max 6 active weapons at once

2. **Passive Items**
   - Stat modifiers that enhance the player or weapons
   - Stack with multiple copies (up to level 5)
   - Max 6 passive slots

3. **Upgrade System**
   - On level-up, choose 1 of 3-4 random options
   - Options include: new weapon, weapon level-up, new passive, passive level-up
   - Weapons cap at level 8
   - Passives cap at level 5

4. **Evolution System**
   - Specific weapon + specific passive = evolved weapon
   - Evolution unlocks at weapon level 8 + passive level 5
   - Evolved weapons are significantly stronger
   - Treasure chests can trigger evolution if conditions met

### Non-Functional Requirements

- Weapon firing should feel responsive
- Clear visual feedback for weapon attacks
- Easy to add new weapons via data definitions

## Technical Design

### Weapon Base Class

```csharp
class Weapon
{
    string Id;
    string Name;
    string Description;
    Texture2D Icon;

    int Level;              // 1-8
    int MaxLevel;           // Usually 8

    // Base stats (modified by level)
    float BaseDamage;
    float BaseArea;         // Size/radius multiplier
    float BaseSpeed;        // Projectile speed
    float BaseCooldown;     // Seconds between attacks
    int BaseProjectiles;    // Number of projectiles per attack
    float BaseDuration;     // For lasting effects

    // Derived stats (after level scaling)
    float Damage => BaseDamage * GetLevelMultiplier(Level);
    float Cooldown => BaseCooldown * GetCooldownReduction(Level);

    // State
    float CooldownTimer;
    bool IsReady => CooldownTimer <= 0;

    // Methods
    void Update(float deltaTime);
    void Fire(Vector2 playerPosition, EntityManager entities);
    void LevelUp();
}
```

### Weapon Stats per Level

Each level improves weapon stats. Example scaling:

| Level | Damage | Area | Projectiles | Cooldown |
|-------|--------|------|-------------|----------|
| 1 | 100% | 100% | Base | 100% |
| 2 | 110% | 100% | Base | 95% |
| 3 | 120% | 110% | Base | 90% |
| 4 | 130% | 110% | +1 | 85% |
| 5 | 145% | 120% | +1 | 80% |
| 6 | 160% | 120% | +1 | 75% |
| 7 | 180% | 130% | +2 | 70% |
| 8 | 200% | 140% | +2 | 65% |

### Base Weapons

#### Beet Blade
- **Type**: Melee slash
- **Behavior**: Swings in an arc in front of the player
- **Base Stats**: High damage, short range, medium cooldown
- **Evolution**: Beet Blade + Spinach (Might) = Crimson Cleaver

```csharp
class BeetBlade : Weapon
{
    float ArcAngle = 120f;  // degrees

    void Fire(Vector2 position, EntityManager entities)
    {
        // Create arc hitbox in front of player
        // Damage all enemies in arc
    }
}
```

#### Carrot Missiles
- **Type**: Homing projectiles
- **Behavior**: Fires missiles that track nearest enemy
- **Base Stats**: Medium damage, homing, slow fire rate
- **Evolution**: Carrot Missiles + Glasses (Luck) = Guided Carrot Barrage

#### Tomato Splat
- **Type**: Area explosion
- **Behavior**: Explodes at random nearby enemy position
- **Base Stats**: High area damage, medium cooldown
- **Evolution**: Tomato Splat + Fertilizer (Growth) = Tomato Meteor Storm

#### Lettuce Shield
- **Type**: Orbital
- **Behavior**: Leaves orbit around player, damaging enemies on contact
- **Base Stats**: Continuous damage, rotates around player
- **Evolution**: Lettuce Shield + Spinach (Might) = Salad Barrier

#### Onion Tears
- **Type**: Area denial
- **Behavior**: Creates poison clouds that linger and damage over time
- **Base Stats**: DOT damage, area effect, long duration
- **Evolution**: Onion Tears + Fertilizer (Growth) = Tear Gas Cloud

#### Radish Spin
- **Type**: 360-degree attack
- **Behavior**: Spins rapidly, damaging all enemies around player
- **Base Stats**: Medium damage, hits all directions, long cooldown
- **Evolution**: Radish Spin + Boots (Speed) = Radish Tornado

#### Corn Cob Launcher
- **Type**: Piercing projectile
- **Behavior**: Fires corn kernels that pierce through enemies
- **Base Stats**: Low damage per hit, piercing, fast fire rate
- **Evolution**: Corn Cob Launcher + Glasses (Luck) = Popcorn Explosion

#### Pea Shooter
- **Type**: Basic projectile (starter weapon)
- **Behavior**: Fires peas in the direction player is moving
- **Base Stats**: Low damage, fast fire rate, simple
- **Evolution**: Pea Shooter + Spinach (Might) = Gatling Pea

### Passive Items

```csharp
class PassiveItem
{
    string Id;
    string Name;
    string Description;
    Texture2D Icon;

    int Level;        // 1-5
    int MaxLevel;     // 5

    // Stat modifiers (additive or multiplicative)
    StatModifier[] Modifiers;

    void ApplyToPlayer(Player player);
    void LevelUp();
}

struct StatModifier
{
    StatType Stat;
    ModifierType Type;    // Additive, Multiplicative
    float ValuePerLevel;
}
```

### Passive Item List

| Item | Stat | Per Level | Max Effect |
|------|------|-----------|------------|
| Spinach | Might (damage) | +10% | +50% |
| Boots | Move Speed | +10% | +50% |
| Glasses | Luck | +10% | +50% |
| Fertilizer | Area | +10% | +50% |
| Magnet | Pickup Radius | +25% | +125% |
| Armor | Damage Reduction | +5% | +25% |
| Regeneration | HP Regen/sec | +0.2 | +1.0 |
| Blessing | Max HP | +10% | +50% |

### Evolution Table

| Weapon | Required Passive | Evolved Form |
|--------|------------------|--------------|
| Beet Blade | Spinach | Crimson Cleaver |
| Carrot Missiles | Glasses | Guided Carrot Barrage |
| Tomato Splat | Fertilizer | Tomato Meteor Storm |
| Lettuce Shield | Spinach | Salad Barrier |
| Onion Tears | Fertilizer | Tear Gas Cloud |
| Radish Spin | Boots | Radish Tornado |
| Corn Cob Launcher | Glasses | Popcorn Explosion |
| Pea Shooter | Spinach | Gatling Pea |

### Evolution Check

```csharp
bool CanEvolve(Weapon weapon, Player player)
{
    if (weapon.Level < weapon.MaxLevel)
        return false;

    var requiredPassive = GetEvolutionPassive(weapon.Id);
    var passive = player.GetPassive(requiredPassive);

    return passive != null && passive.Level >= passive.MaxLevel;
}

Weapon Evolve(Weapon weapon)
{
    var evolvedId = GetEvolvedWeaponId(weapon.Id);
    return CreateWeapon(evolvedId);
}
```

### Upgrade Selection

```csharp
class UpgradeSystem
{
    List<UpgradeOption> GenerateOptions(Player player, int count = 4)
    {
        var options = new List<UpgradeOption>();
        var pool = BuildUpgradePool(player);

        // Weighted random selection
        for (int i = 0; i < count && pool.Count > 0; i++)
        {
            var option = WeightedRandom(pool, player.Luck);
            options.Add(option);
            pool.Remove(option);
        }

        return options;
    }

    List<UpgradeOption> BuildUpgradePool(Player player)
    {
        var pool = new List<UpgradeOption>();

        // Add weapon level-ups for equipped weapons
        foreach (var weapon in player.Weapons)
        {
            if (weapon.Level < weapon.MaxLevel)
                pool.Add(new WeaponLevelUp(weapon));
        }

        // Add new weapons if slots available
        if (player.Weapons.Count < 6)
        {
            foreach (var weaponId in GetUnownedWeapons(player))
                pool.Add(new NewWeapon(weaponId));
        }

        // Add passive level-ups
        foreach (var passive in player.Passives)
        {
            if (passive.Level < passive.MaxLevel)
                pool.Add(new PassiveLevelUp(passive));
        }

        // Add new passives if slots available
        if (player.Passives.Count < 6)
        {
            foreach (var passiveId in GetUnownedPassives(player))
                pool.Add(new NewPassive(passiveId));
        }

        return pool;
    }
}
```

### Weapon Manager

```csharp
class WeaponManager
{
    List<Weapon> ActiveWeapons;

    void Update(float deltaTime, Vector2 playerPosition, EntityManager entities)
    {
        foreach (var weapon in ActiveWeapons)
        {
            weapon.Update(deltaTime);

            if (weapon.IsReady)
            {
                weapon.Fire(playerPosition, entities);
                weapon.ResetCooldown();
            }
        }
    }

    void AddWeapon(Weapon weapon);
    void RemoveWeapon(string weaponId);
    void LevelUpWeapon(string weaponId);
    bool TryEvolve(string weaponId, Player player);
}
```

## Integration Points

- **Entity System**: Player holds weapon and passive slots
- **Projectile System**: Weapons spawn projectiles
- **Rendering**: Weapon effects and icons displayed
- **Audio**: Each weapon has distinct fire sound

## Acceptance Criteria

- [ ] All 8 base weapons implemented with distinct behaviors
- [ ] Weapons auto-fire on cooldown
- [ ] Weapon stats scale with level
- [ ] All 8 passive items implemented
- [ ] Passive effects apply correctly to player/weapons
- [ ] Level-up presents 3-4 random upgrade options
- [ ] Weapons can be leveled up to max level 8
- [ ] Passives can be leveled up to max level 5
- [ ] Evolution triggers when conditions met
- [ ] Evolved weapons are noticeably stronger
- [ ] Max 6 weapons and 6 passives enforced
- [ ] Upgrade pool excludes maxed items appropriately
