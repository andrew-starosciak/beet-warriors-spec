# Stats System - Design Specification

## Overview

The stats system defines all player and entity statistics, how they calculate, and how modifiers from multiple sources (base stats, passives, character bonuses, meta-upgrades) combine. This is the foundation that every other system depends on for damage, speed, and gameplay feel.

## Requirements

### Functional Requirements

1. **Core Player Stats**
   - Max HP: Player's maximum health pool
   - Move Speed: Movement velocity (pixels/second)
   - Might: Damage multiplier for all weapons
   - Armor: Flat damage reduction
   - Area: Size/radius multiplier for weapon effects
   - Speed: Projectile velocity multiplier
   - Duration: Effect duration multiplier
   - Cooldown: Weapon cooldown reduction (inverse - lower is better)
   - Amount: Additional projectiles per weapon attack
   - Revival: Extra lives (0 by default)
   - Magnet: Pickup collection radius
   - Luck: Affects upgrade rarity, crit chance, drop quality
   - Growth: XP gain multiplier
   - Greed: Gold/currency gain multiplier

2. **Stat Calculation Order**
   - Base stat (from character)
   - + Flat bonuses (from passives, meta-upgrades)
   - × Percentage multipliers (stacked additively, then applied)
   - = Final stat value

3. **Modifier Stacking**
   - Additive modifiers: Sum all flat bonuses
   - Multiplicative modifiers: Sum percentages, apply as single multiplier
   - Example: Base 100 + (10 flat + 5 flat) × (1 + 0.10 + 0.20) = 149.5

4. **Stat Caps and Floors**
   - Move Speed: 50-300% of base (prevent too slow or too fast)
   - Cooldown: Min 10% of base (90% reduction cap)
   - Armor: Caps at 90% damage reduction
   - No negative stats (floor at 0 or 1%)

### Non-Functional Requirements

- Stat recalculation must be fast (called on every passive pickup)
- Clear API for other systems to query final stats
- Easy to add new stats in the future

## Technical Design

### Stat Enumeration

```csharp
enum StatType
{
    MaxHP,
    MoveSpeed,
    Might,
    Armor,
    Area,
    Speed,
    Duration,
    Cooldown,
    Amount,
    Revival,
    Magnet,
    Luck,
    Growth,
    Greed,
}
```

### Base Stat Values

| Stat | Default Base | Unit | Description |
|------|-------------|------|-------------|
| MaxHP | 100 | HP | Starting health |
| MoveSpeed | 200 | px/sec | Movement speed |
| Might | 1.0 | multiplier | Damage dealt |
| Armor | 0 | flat | Damage reduction |
| Area | 1.0 | multiplier | Weapon size |
| Speed | 1.0 | multiplier | Projectile speed |
| Duration | 1.0 | multiplier | Effect duration |
| Cooldown | 1.0 | multiplier | Attack interval (lower = faster) |
| Amount | 0 | count | Extra projectiles |
| Revival | 0 | count | Extra lives |
| Magnet | 64 | pixels | Pickup radius |
| Luck | 1.0 | multiplier | Rarity/crit bonus |
| Growth | 1.0 | multiplier | XP gain |
| Greed | 1.0 | multiplier | Gold gain |

### Stat Modifier Structure

```csharp
struct StatModifier
{
    StatType Stat;
    ModifierType Type;
    float Value;
    string Source;          // For debugging: "Spinach Lv3", "Meta: PowerUp"
}

enum ModifierType
{
    Flat,           // Added to base before multipliers
    Additive,       // Percentage added to multiplier pool (0.10 = +10%)
    Multiplicative, // Applied after additive multipliers (rare)
}
```

### Stats Container

```csharp
class PlayerStats
{
    // Base values (from character definition)
    Dictionary<StatType, float> BaseStats;

    // Active modifiers from all sources
    List<StatModifier> Modifiers;

    // Cached final values (recalculated when modifiers change)
    Dictionary<StatType, float> FinalStats;
    bool isDirty;

    // Query final stat value
    float GetStat(StatType stat)
    {
        if (isDirty) Recalculate();
        return FinalStats[stat];
    }

    // Modifier management
    void AddModifier(StatModifier mod);
    void RemoveModifier(StatModifier mod);
    void RemoveModifiersFromSource(string source);

    // Recalculation
    void Recalculate()
    {
        foreach (var stat in Enum.GetValues<StatType>())
        {
            float baseValue = BaseStats.GetValueOrDefault(stat, GetDefaultBase(stat));
            float flatBonus = 0f;
            float additivePercent = 0f;
            float multiplicativePercent = 1f;

            foreach (var mod in Modifiers.Where(m => m.Stat == stat))
            {
                switch (mod.Type)
                {
                    case Flat: flatBonus += mod.Value; break;
                    case Additive: additivePercent += mod.Value; break;
                    case Multiplicative: multiplicativePercent *= (1 + mod.Value); break;
                }
            }

            float final = (baseValue + flatBonus) * (1 + additivePercent) * multiplicativePercent;
            FinalStats[stat] = ApplyCaps(stat, final);
        }
        isDirty = false;
    }

    float ApplyCaps(StatType stat, float value)
    {
        return stat switch
        {
            MoveSpeed => Math.Clamp(value, BaseStats[stat] * 0.5f, BaseStats[stat] * 3f),
            Cooldown => Math.Max(value, 0.1f),  // Min 10% cooldown
            Armor => Math.Min(value, 90f),       // Max 90 armor (90% reduction)
            _ => Math.Max(value, 0f),            // No negative stats
        };
    }
}
```

### Damage Calculation

```csharp
float CalculateDamage(float baseDamage, PlayerStats attacker)
{
    // Apply Might modifier
    float damage = baseDamage * attacker.GetStat(StatType.Might);

    // Apply Area scaling for area weapons (visual + damage)
    // Note: Area affects hitbox size, not damage directly

    return damage;
}

float CalculateDamageTaken(float incomingDamage, PlayerStats defender)
{
    // Armor is flat reduction
    float armor = defender.GetStat(StatType.Armor);
    float reduction = armor / (armor + 100);  // Diminishing returns formula

    float damage = incomingDamage * (1 - reduction);
    return Math.Max(damage, 1);  // Minimum 1 damage
}
```

### Cooldown Calculation

```csharp
float CalculateCooldown(float baseCooldown, PlayerStats stats)
{
    // Cooldown stat is a multiplier (lower = faster attacks)
    // 0.7 cooldown = 70% of base cooldown = 30% faster
    float cooldownMult = stats.GetStat(StatType.Cooldown);
    return baseCooldown * cooldownMult;
}
```

### Projectile Calculation

```csharp
int CalculateProjectileCount(int baseCount, PlayerStats stats)
{
    // Amount adds extra projectiles
    int bonus = (int)stats.GetStat(StatType.Amount);
    return baseCount + bonus;
}

float CalculateProjectileSpeed(float baseSpeed, PlayerStats stats)
{
    return baseSpeed * stats.GetStat(StatType.Speed);
}
```

### Pickup Radius Calculation

```csharp
float CalculatePickupRadius(PlayerStats stats)
{
    // Magnet stat is the actual radius in pixels
    return stats.GetStat(StatType.Magnet);
}
```

### XP Calculation

```csharp
int CalculateXPGain(int baseXP, PlayerStats stats)
{
    // Growth multiplies XP gained
    return (int)(baseXP * stats.GetStat(StatType.Growth));
}
```

### Luck Effects

```csharp
// Luck affects multiple systems:

// 1. Upgrade rarity in level-up choices
float GetRareUpgradeChance(PlayerStats stats)
{
    float basechance = 0.05f;  // 5% base
    return baseChance * stats.GetStat(StatType.Luck);
}

// 2. Critical hit chance (if implemented)
float GetCritChance(PlayerStats stats)
{
    float baseChance = 0.01f;  // 1% base
    return baseChance * stats.GetStat(StatType.Luck);
}

// 3. Drop quality from enemies
float GetBetterDropChance(PlayerStats stats)
{
    float baseChance = 0.10f;  // 10% base for better drops
    return baseChance * stats.GetStat(StatType.Luck);
}
```

## Integration Points

- **Character System**: Provides base stats per character
- **Passive System**: Adds stat modifiers when passives are acquired/leveled
- **Weapon System**: Queries Might, Area, Speed, Cooldown, Amount for weapon calculations
- **Entity System**: Player uses stats for movement, HP; enemies may have simplified stats
- **Progression System**: Queries Growth for XP calculation
- **Meta System**: Adds permanent stat modifiers from upgrades
- **Pickup System**: Queries Magnet for collection radius

## Acceptance Criteria

- [ ] All 14 core stats defined and queryable
- [ ] Stat calculation follows correct order (base + flat × multipliers)
- [ ] Modifiers can be added/removed dynamically
- [ ] Stat caps enforced (move speed, cooldown, armor)
- [ ] Damage calculation uses Might correctly
- [ ] Armor provides diminishing returns reduction
- [ ] Cooldown reduction works (lower = faster)
- [ ] Pickup radius scales with Magnet stat
- [ ] XP gain scales with Growth stat
- [ ] Luck affects rarity/drops appropriately
- [ ] Stats recalculate efficiently when modifiers change
