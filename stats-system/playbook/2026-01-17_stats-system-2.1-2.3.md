# Playbook: Stats System 2.1-2.3

**Date:** 2026-01-17
**Scope:** Stat definitions, modifier stacking, damage formulas
**Files:** `src/BeetWarriors/Stats/`

## Pre-flight Checks

- [x] Project builds: `dotnet build`
- [x] Phase 1 complete (player moves on screen)

## Tasks

### Task 1: Create Stats Directory Structure
```
mkdir -p src/BeetWarriors/Stats
```

### Task 2: Implement StatType.cs
Create `src/BeetWarriors/Stats/StatType.cs`:
- `StatType` enum with 14 values: MaxHP, MoveSpeed, Might, Armor, Area, Speed, Duration, Cooldown, Amount, Revival, Magnet, Luck, Growth, Greed
- `ModifierType` enum: Flat, Additive, Multiplicative

### Task 3: Implement StatModifier.cs
Create `src/BeetWarriors/Stats/StatModifier.cs`:
- `StatModifier` struct with fields:
  - `StatType Stat`
  - `ModifierType Type`
  - `float Value`
  - `string Source` (for debugging, e.g., "Spinach Lv3")

### Task 4: Implement PlayerStats.cs - Core Structure
Create `src/BeetWarriors/Stats/PlayerStats.cs`:
- Private `Dictionary<StatType, float> _baseStats`
- Private `List<StatModifier> _modifiers`
- Private `Dictionary<StatType, float> _finalStats`
- Private `bool _isDirty`
- Constructor initializes all dictionaries and sets defaults

### Task 5: Implement GetDefaultBase()
In PlayerStats.cs:
- Static method returning default base values per stat
- Values from design spec:
  - MaxHP: 100, MoveSpeed: 200, Might: 1.0, Armor: 0
  - Area: 1.0, Speed: 1.0, Duration: 1.0, Cooldown: 1.0
  - Amount: 0, Revival: 0, Magnet: 64, Luck: 1.0
  - Growth: 1.0, Greed: 1.0

### Task 6: Implement GetStat()
In PlayerStats.cs:
- Public `float GetStat(StatType stat)` method
- Check `_isDirty`, call `Recalculate()` if true
- Return cached value from `_finalStats`

### Task 7: Implement AddModifier/RemoveModifier
In PlayerStats.cs:
- `void AddModifier(StatModifier mod)` - adds to list, sets `_isDirty = true`
- `void RemoveModifier(StatModifier mod)` - removes from list, sets `_isDirty = true`
- `void RemoveModifiersFromSource(string source)` - removes all with matching source

### Task 8: Implement Recalculate()
In PlayerStats.cs:
- Loop through all StatType enum values
- For each stat:
  1. Get base value from `_baseStats` or `GetDefaultBase()`
  2. Sum all Flat modifiers for this stat
  3. Sum all Additive modifiers (percentages)
  4. Multiply all Multiplicative modifiers
  5. Calculate: `(base + flatSum) * (1 + additiveSum) * multiplicativeProduct`
  6. Apply caps via `ApplyCaps()`
  7. Store in `_finalStats`
- Set `_isDirty = false`

### Task 9: Implement ApplyCaps()
In PlayerStats.cs:
- `float ApplyCaps(StatType stat, float value, float baseValue)`
- MoveSpeed: clamp to 50%-300% of base
- Cooldown: minimum 0.1 (10%)
- Armor: maximum 90
- All stats: minimum 0 (except Amount/Revival which are integers)

### Task 10: Implement StatCalculations.cs
Create `src/BeetWarriors/Stats/StatCalculations.cs` with static methods:

**Damage:**
- `float CalculateDamage(float baseDamage, PlayerStats stats)` - returns `baseDamage * stats.GetStat(Might)`
- `float CalculateDamageTaken(float incoming, PlayerStats stats)` - armor diminishing returns: `reduction = armor / (armor + 100)`, min 1 damage

**Weapon:**
- `float CalculateCooldown(float baseCooldown, PlayerStats stats)` - returns `baseCooldown * stats.GetStat(Cooldown)`
- `int CalculateProjectileCount(int baseCount, PlayerStats stats)` - returns `baseCount + (int)stats.GetStat(Amount)`
- `float CalculateProjectileSpeed(float baseSpeed, PlayerStats stats)` - returns `baseSpeed * stats.GetStat(Speed)`
- `float CalculateEffectDuration(float baseDuration, PlayerStats stats)` - returns `baseDuration * stats.GetStat(Duration)`
- `float CalculateArea(float baseArea, PlayerStats stats)` - returns `baseArea * stats.GetStat(Area)`

**Pickup/XP:**
- `float CalculatePickupRadius(PlayerStats stats)` - returns `stats.GetStat(Magnet)`
- `int CalculateXPGain(int baseXP, PlayerStats stats)` - returns `(int)(baseXP * stats.GetStat(Growth))`
- `int CalculateGoldGain(int baseGold, PlayerStats stats)` - returns `(int)(baseGold * stats.GetStat(Greed))`

**Luck:**
- `float GetRareUpgradeChance(PlayerStats stats)` - base 5% scaled by Luck
- `float GetCritChance(PlayerStats stats)` - base 1% scaled by Luck
- `float GetBetterDropChance(PlayerStats stats)` - base 10% scaled by Luck

### Task 11: Verify Build
```
dotnet build
```
Fix any compilation errors.

### Task 12: Basic Integration Test
- In Game1.cs or a test, create a PlayerStats instance
- Add a few modifiers
- Query stats and verify calculation is correct
- Verify caps are applied

## Rollback

If issues arise:
```
git checkout -- src/BeetWarriors/Stats/
rmdir src/BeetWarriors/Stats/
```

## Verification Checklist

- [x] All 14 stats defined in enum
- [x] Modifier types (Flat, Additive, Multiplicative) work correctly
- [x] Calculation order is correct: (base + flat) × (1 + additive) × multiplicative
- [x] Stat caps enforced (MoveSpeed, Cooldown, Armor)
- [x] Damage calculation uses Might
- [x] Armor uses diminishing returns formula
- [x] All helper methods implemented
- [x] Project builds without errors

**Verified:** 2026-01-17
