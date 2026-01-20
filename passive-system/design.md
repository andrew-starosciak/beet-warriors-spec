# Passive System - Design Specification

## Overview

The passive system manages passive items that grant stat bonuses and serve as evolution catalysts for weapons. Players acquire passives through level-up choices and can hold up to 6 passive items, each upgradeable to level 5. Specific passives are required to evolve weapons into their powerful final forms.

## Requirements

### Functional Requirements

1. **Passive Item Slots**
   - 6 passive slots (separate from 6 weapon slots)
   - Each slot holds one passive item type
   - Passives level up when selecting the same passive again (max level 5)
   - Passives cannot be removed or replaced during a run

2. **Passive Effects**
   - Each passive grants stat modifiers via the Stats System
   - Effects scale with passive level (stronger per level)
   - Multiple passive types can stack (e.g., two damage passives)
   - Effects apply immediately on acquisition

3. **Evolution Catalyst Role**
   - Specific passives are required to evolve specific weapons
   - Evolution requires: Max-level weapon (8) + Max-level passive (5) + Treasure chest
   - Each weapon has exactly one matching passive catalyst
   - A single passive can be catalyst for multiple weapons

4. **Passive Acquisition**
   - Appear as options during level-up (via Progression System)
   - Pool includes new passives (if slots available) and level-ups (if owned)
   - Luck stat affects chance of seeing rare/desirable passives

### Non-Functional Requirements

- Passive effects must apply without frame delay
- Clear visual indication of passive level in UI
- Easy to add new passives via data definitions

## Technical Design

### Passive Item Structure

```csharp
class PassiveItem
{
    string Id;                    // "spinach", "boots", etc.
    string Name;                  // Display name
    string Description;           // Effect description
    Texture2D Icon;               // UI icon

    int Level;                    // 1-5
    int MaxLevel = 5;

    // Stat modifiers granted per level
    List<PassiveEffect> Effects;

    // Which weapons this passive can evolve
    List<string> EvolutionTargets;

    bool IsMaxLevel => Level >= MaxLevel;
}

struct PassiveEffect
{
    StatType Stat;
    ModifierType Type;           // Flat or Additive
    float ValuePerLevel;         // Amount added per level
}
```

### Passive Definitions

| ID | Name | Stat | Type | Per Level | Max (Lv5) | Evolves |
|----|------|------|------|-----------|-----------|---------|
| spinach | Spinach | Might | Additive | +10% | +50% | Beet Blade, Lettuce Shield, Pea Shooter |
| boots | Boots | MoveSpeed | Additive | +10% | +50% | Radish Spin |
| glasses | Glasses | Luck | Additive | +10% | +50% | Carrot Missiles, Corn Cob Launcher |
| fertilizer | Fertilizer | Area | Additive | +10% | +50% | Tomato Splat, Onion Tears |
| magnet | Magnet | Magnet | Flat | +16px | +80px | - |
| armor | Armor | Armor | Flat | +5 | +25 | - |
| regen | Regeneration | - | Special | +0.2 HP/s | +1.0 HP/s | - |
| blessing | Blessing | MaxHP | Additive | +10% | +50% | - |
| crown | Crown | Revival | Flat | +1 | +5 | - |
| hourglass | Hourglass | Duration | Additive | +10% | +50% | - |
| rapid | Rapid Fire | Cooldown | Additive | -6% | -30% | - |
| growth | Growth Serum | Growth | Additive | +10% | +50% | - |

### Passive Manager

```csharp
class PassiveManager
{
    const int MaxSlots = 6;
    List<PassiveItem> OwnedPassives;
    PlayerStats playerStats;      // Reference to apply modifiers

    // Query
    bool HasPassive(string passiveId);
    PassiveItem GetPassive(string passiveId);
    int GetPassiveLevel(string passiveId);
    bool CanAcquireNew => OwnedPassives.Count < MaxSlots;
    List<PassiveItem> GetAllPassives();

    // Acquisition
    void AcquirePassive(string passiveId)
    {
        var existing = GetPassive(passiveId);
        if (existing != null)
        {
            LevelUpPassive(existing);
        }
        else if (CanAcquireNew)
        {
            AddNewPassive(passiveId);
        }
    }

    void AddNewPassive(string passiveId)
    {
        var passive = PassiveDatabase.Create(passiveId);
        passive.Level = 1;
        OwnedPassives.Add(passive);
        ApplyPassiveEffects(passive);
    }

    void LevelUpPassive(PassiveItem passive)
    {
        if (passive.Level >= passive.MaxLevel) return;

        // Remove old modifiers
        RemovePassiveEffects(passive);

        // Increase level
        passive.Level++;

        // Apply new modifiers
        ApplyPassiveEffects(passive);
    }

    // Stat integration
    void ApplyPassiveEffects(PassiveItem passive)
    {
        foreach (var effect in passive.Effects)
        {
            float totalValue = effect.ValuePerLevel * passive.Level;
            var modifier = new StatModifier
            {
                Stat = effect.Stat,
                Type = effect.Type,
                Value = totalValue,
                Source = $"{passive.Name} Lv{passive.Level}"
            };
            playerStats.AddModifier(modifier);
        }
    }

    void RemovePassiveEffects(PassiveItem passive)
    {
        playerStats.RemoveModifiersFromSource($"{passive.Name} Lv{passive.Level}");
    }
}
```

### Evolution Catalyst Lookup

```csharp
static class EvolutionCatalysts
{
    static Dictionary<string, string> WeaponToPassive = new()
    {
        ["beet_blade"] = "spinach",
        ["carrot_missiles"] = "glasses",
        ["tomato_splat"] = "fertilizer",
        ["lettuce_shield"] = "spinach",
        ["onion_tears"] = "fertilizer",
        ["radish_spin"] = "boots",
        ["corn_cob"] = "glasses",
        ["pea_shooter"] = "spinach",
    };

    static string GetRequiredPassive(string weaponId)
    {
        return WeaponToPassive.GetValueOrDefault(weaponId);
    }

    static bool CanEvolve(string weaponId, int weaponLevel, PassiveManager passives)
    {
        if (weaponLevel < 8) return false;

        var requiredPassive = GetRequiredPassive(weaponId);
        if (requiredPassive == null) return false;

        var passive = passives.GetPassive(requiredPassive);
        return passive != null && passive.IsMaxLevel;
    }
}
```

### Special Passive: Regeneration

```csharp
// Regeneration doesn't use the stat system directly
class RegenerationPassive : PassiveItem
{
    float RegenPerSecond => 0.2f * Level;  // 0.2, 0.4, 0.6, 0.8, 1.0 HP/s

    void Update(float deltaTime, Player player)
    {
        if (player.CurrentHP < player.MaxHP)
        {
            player.Heal(RegenPerSecond * deltaTime);
        }
    }
}
```

### Passive Pool for Level-Up

```csharp
List<PassiveOption> BuildPassivePool(PassiveManager passives)
{
    var pool = new List<PassiveOption>();

    // Add level-ups for owned passives not at max
    foreach (var passive in passives.GetAllPassives())
    {
        if (!passive.IsMaxLevel)
        {
            pool.Add(new PassiveLevelUp(passive));
        }
    }

    // Add new passives if slots available
    if (passives.CanAcquireNew)
    {
        foreach (var id in PassiveDatabase.GetAllIds())
        {
            if (!passives.HasPassive(id))
            {
                pool.Add(new NewPassive(id));
            }
        }
    }

    return pool;
}
```

## Evolution System Integration

The passive system is critical for the evolution mechanic:

```
Evolution Requirements:
1. Weapon at max level (8)
2. Matching passive at max level (5)
3. Player opens a Treasure Chest (boss/elite drop)

When chest opened:
  - Check all max-level weapons
  - For each, check if matching passive is at max level
  - If yes, trigger evolution for first matching weapon
  - Replace weapon with evolved form
  - Play evolution fanfare/effects
```

## Integration Points

- **Stats System**: Passives add StatModifiers to PlayerStats
- **Weapon System**: Provides evolution catalyst requirements
- **Progression System**: Includes passives in level-up choices
- **Pickup System**: Treasure chests trigger evolution checks
- **UI System**: Displays passive icons and levels in HUD

## Acceptance Criteria

- [ ] 6 passive slots enforced
- [ ] All 12 passive items implemented with correct stat effects
- [ ] Passives level up to max level 5
- [ ] Stat modifiers apply correctly via Stats System
- [ ] Passive effects scale with level
- [ ] Evolution catalyst lookup works correctly
- [ ] CanEvolve check requires max weapon + max passive
- [ ] Regeneration passive heals over time
- [ ] Passives appear in level-up pool correctly
- [ ] Visual feedback for passive acquisition and level-up
- [ ] Passive icons display in HUD with level indicators
