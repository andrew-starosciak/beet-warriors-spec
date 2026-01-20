# Passive System - Prompts

## Implementation Prompts

### Initial Setup
```
Create PassiveItem class with Id, Name, Level, MaxLevel, Effects list.
Create PassiveEffect struct with StatType, ModifierType, ValuePerLevel.
Create PassiveDatabase with all passive definitions.
```

### Passive Manager
```
Implement PassiveManager with 6-slot limit.
Implement HasPassive(), GetPassive(), GetPassiveLevel() queries.
Implement CanAcquireNew check for available slots.
Implement GetAllPassives() for iteration.
```

### Passive Acquisition
```
Implement AcquirePassive() that handles both new and level-up cases.
Implement AddNewPassive() creating passive at level 1.
Implement ApplyPassiveEffects() adding StatModifiers to PlayerStats.
```

### Passive Level-Up
```
Implement LevelUpPassive() for existing passives.
Remove old modifiers before incrementing level.
Apply new modifiers with updated values.
Enforce max level 5 cap.
```

### Stat Integration
```
Connect PassiveManager to PlayerStats reference.
Implement RemovePassiveEffects() using source string matching.
Ensure stat recalculation triggers after passive changes.
```

### Evolution Catalysts
```
Create EvolutionCatalysts static class with weapon-to-passive mapping.
Implement GetRequiredPassive() lookup.
Implement CanEvolve() checking weapon level 8 + passive level 5.
```

### Regeneration Passive
```
Create special RegenerationPassive subclass.
Implement Update() method that heals player over time.
Scale healing rate with passive level (0.2 HP/s per level).
Only heal if player HP is below max.
```

### Passive Pool Building
```
Implement BuildPassivePool() for level-up choices.
Include level-ups for owned passives not at max.
Include new passives if slots available.
Exclude already-maxed passives from pool.
```

### All Passive Definitions
```
Implement Spinach: +10% Might per level.
Implement Boots: +10% MoveSpeed per level.
Implement Glasses: +10% Luck per level.
Implement Fertilizer: +10% Area per level.
Implement Magnet: +16px pickup radius per level.
Implement Armor: +5 flat armor per level.
Implement Blessing: +10% MaxHP per level.
Implement Crown: +1 Revival per level.
Implement Hourglass: +10% Duration per level.
Implement Rapid Fire: -6% Cooldown per level.
Implement Growth Serum: +10% Growth per level.
```
