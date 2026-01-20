# Stats System - Prompts

## Implementation Prompts

### Initial Setup
```
Create the StatType enum with all 14 core stats.
Implement StatModifier struct with Stat, Type, Value, and Source fields.
Create ModifierType enum (Flat, Additive, Multiplicative).
```

### PlayerStats Container
```
Implement PlayerStats class with BaseStats, Modifiers, and FinalStats dictionaries.
Add dirty flag pattern for efficient recalculation.
Implement GetStat() method that returns cached final value.
Implement AddModifier() and RemoveModifier() methods.
```

### Stat Calculation
```
Implement Recalculate() method with correct calculation order:
  - Start with base value
  - Add all flat bonuses
  - Sum all additive percentages, apply as single multiplier
  - Apply any multiplicative modifiers
Implement ApplyCaps() for stat floors and ceilings.
```

### Damage Formulas
```
Implement CalculateDamage() using Might multiplier.
Implement CalculateDamageTaken() with armor diminishing returns.
Formula: reduction = armor / (armor + 100)
Ensure minimum 1 damage is always dealt.
```

### Weapon Stat Queries
```
Implement CalculateCooldown() using Cooldown stat as multiplier.
Implement CalculateProjectileCount() adding Amount to base count.
Implement CalculateProjectileSpeed() using Speed multiplier.
Implement effect duration scaling using Duration stat.
```

### Pickup and XP Stats
```
Implement CalculatePickupRadius() returning Magnet stat value.
Implement CalculateXPGain() using Growth multiplier.
Implement gold/currency calculation using Greed multiplier.
```

### Luck System
```
Implement GetRareUpgradeChance() scaling with Luck.
Implement GetCritChance() if critical hits are supported.
Implement GetBetterDropChance() for enemy drop quality.
```

### Stat Caps
```
Implement move speed cap (50-300% of base).
Implement cooldown floor (minimum 10% of base cooldown).
Implement armor cap (maximum 90% damage reduction).
Ensure no negative stat values (floor at 0 or appropriate minimum).
```

### Integration
```
Create public API for other systems to query stats.
Add helper methods for common calculations (damage, cooldown, etc.).
Implement RemoveModifiersFromSource() for when passives are removed.
Add debug logging for stat calculation (optional, toggleable).
```
