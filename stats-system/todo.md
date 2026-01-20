# Stats System Todo

## Pending

_None - all tasks complete_

## Completed

### 2.1 - Stat Definitions (2026-01-17)
- [x] Create `StatType` enum with all 14 core stats
- [x] Create `ModifierType` enum (Flat, Additive, Multiplicative)
- [x] Create `StatModifier` struct with Stat, Type, Value, and Source fields
- [x] Create `PlayerStats` class with BaseStats, Modifiers, and FinalStats dictionaries
- [x] Implement `GetDefaultBase()` returning default values per stat from design spec
- [x] Implement dirty flag pattern with `isDirty` field
- [x] Implement `GetStat()` method that returns cached final value

### 2.2 - Modifier Stacking (2026-01-17)
- [x] Implement `AddModifier()` method that adds modifier and sets dirty flag
- [x] Implement `RemoveModifier()` method that removes modifier and sets dirty flag
- [x] Implement `RemoveModifiersFromSource()` for bulk removal by source string
- [x] Implement `Recalculate()` with correct calculation order
- [x] Implement `ApplyCaps()` for stat floors and ceilings

### 2.3 - Damage Formulas (2026-01-17)
- [x] Implement `CalculateDamage()` using Might multiplier
- [x] Implement `CalculateDamageTaken()` with armor diminishing returns
- [x] Ensure minimum 1 damage is always dealt
- [x] Implement `CalculateCooldown()` using Cooldown stat as multiplier
- [x] Implement `CalculateProjectileCount()` adding Amount to base count
- [x] Implement `CalculateProjectileSpeed()` using Speed multiplier
- [x] Implement `CalculatePickupRadius()` returning Magnet stat value
- [x] Implement `CalculateXPGain()` using Growth multiplier
- [x] Implement luck helper methods

---

## Phase B.16.3: Stats Config Integration

**Depends On**: B.16.0 (data-system infrastructure) must be complete first
**Track B Task**: B.16.3

### Pending

- [ ] **B.16.3 Data-Driven Stat Defaults and Caps** - Consume stats config from game_config.json
  - **Issue**: Stat defaults and caps are hardcoded in PlayerStats.cs and StatCalculations.cs
  - **Fix**: Read stats settings from `ContentDataManager.GameConfig.Stats`
  - **Modify Files**:
    - `src/BeetWarriors/Stats/PlayerStats.cs` - Read defaults from GameConfig
    - `src/BeetWarriors/Stats/StatCalculations.cs` - Read caps from GameConfig
  - **Settings to consume**:
    - **Defaults**:
      - `maxHP` (currently 100f)
      - `moveSpeed` (currently 200f)
      - `magnet` (currently 64f)
      - `might` (currently 1.0f)
      - `armor` (currently 0f)
      - `area` (currently 1.0f)
      - `speed` (currently 1.0f)
      - `duration` (currently 1.0f)
      - `cooldown` (currently 1.0f)
      - `luck` (currently 1.0f)
      - `growth` (currently 1.0f)
      - `greed` (currently 1.0f)
    - **Caps**:
      - `moveSpeedMin` (currently 0.5x)
      - `moveSpeedMax` (currently 3.0x)
      - `cooldownMin` (currently 0.1f)
      - `armorMax` (currently 90f)
  - **Implementation**:
    ```csharp
    // In PlayerStats.GetDefaultBase()
    public static float GetDefaultBase(StatType type)
    {
        var defaults = ContentDataManager.GameConfig.Stats.Defaults;
        return type switch
        {
            StatType.MaxHP => defaults.MaxHP,
            StatType.MoveSpeed => defaults.MoveSpeed,
            StatType.Magnet => defaults.Magnet,
            // ... etc
        };
    }

    // In StatCalculations.ApplyCaps()
    var caps = ContentDataManager.GameConfig.Stats.Caps;
    speed = Math.Clamp(speed, caps.MoveSpeedMin, caps.MoveSpeedMax);
    cooldown = Math.Max(cooldown, caps.CooldownMin);
    armor = Math.Min(armor, caps.ArmorMax);
    ```
  - **Hot-Reload Support**:
    - Subscribe to `ContentDataManager.OnDataReloaded`
    - On "game_config" reload, trigger stat recalculation for active entities
  - **Verification**: Changes to game_config.json stats section affect base stats and caps
