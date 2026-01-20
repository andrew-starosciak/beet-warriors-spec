# Progression System - Design Specification

## Overview

The progression system handles the core gameplay loop of collecting XP, leveling up, and choosing upgrades. This is the primary decision-making mechanism that drives build variety and player engagement. It includes XP curves, level-up presentation, and player agency mechanics (reroll, banish, skip).

## Requirements

### Functional Requirements

1. **XP Collection**
   - XP orbs collected fill experience bar
   - Growth stat multiplies XP gained
   - Large orbs worth more than small orbs
   - Visual/audio feedback on collection

2. **Level-Up Trigger**
   - XP bar fills → level up occurs
   - Game pauses (or slows significantly)
   - Level-up UI overlay appears
   - Player must choose before gameplay resumes

3. **Upgrade Choices**
   - Present 3-4 random options (4th slot is Luck-dependent)
   - Options include: new weapons, weapon level-ups, new passives, passive level-ups
   - Weighted randomization favors level-ups for owned items
   - Clear visual distinction between option types

4. **Reroll Mechanic**
   - Player can reroll choices (default: 3 per run)
   - Reroll generates completely new random options
   - Reroll count persists across level-ups
   - Visual indicator of remaining rerolls

5. **Banish Mechanic**
   - Player can permanently remove an option from the pool (default: 5 per run)
   - Banished items never appear again this run
   - Useful for removing unwanted weapons/passives
   - Visual indicator of remaining banishes

6. **Skip Mechanic (Optional)**
   - Player can skip level-up entirely
   - Grants 20% XP toward next level as compensation
   - Useful when no good options available
   - Count is unlimited

7. **XP Curve**
   - XP required increases per level
   - Formula creates mid-game acceleration, late-game slowdown
   - Typical run reaches level 30-50 in 20-30 minutes

### Non-Functional Requirements

- Level-up overlay must appear within 1 frame of trigger
- Smooth transition into/out of level-up state
- Clear, readable upgrade cards even with many effects

## Technical Design

### XP Curve Formula

Based on Vampire Survivors research:

```csharp
int GetXPRequired(int level)
{
    // Piecewise linear with acceleration
    if (level <= 2) return 5;
    if (level <= 20) return 10 + (level - 2) * 10;        // +10 per level
    if (level <= 40) return 190 + (level - 20) * 13;      // +13 per level
    return 450 + (level - 40) * 16;                       // +16 per level

    // Additional spikes at milestones
    // Level 20: +600 bonus requirement
    // Level 40: +2400 bonus requirement
}

// Example values:
// Level 1: 5 XP
// Level 5: 45 XP
// Level 10: 95 XP
// Level 15: 145 XP
// Level 20: 790 XP (190 + 600 spike)
// Level 30: 1060 XP
// Level 40: 3710 XP (1310 + 2400 spike)
```

### XP State

```csharp
class ProgressionState
{
    int CurrentLevel;
    int CurrentXP;
    int XPToNextLevel;

    int RerollsRemaining;
    int BanishesRemaining;
    HashSet<string> BanishedItems;

    bool IsLevelingUp;              // True while level-up overlay shown

    const int StartingRerolls = 3;
    const int StartingBanishes = 5;

    void Initialize()
    {
        CurrentLevel = 1;
        CurrentXP = 0;
        XPToNextLevel = GetXPRequired(1);
        RerollsRemaining = StartingRerolls;
        BanishesRemaining = StartingBanishes;
        BanishedItems = new HashSet<string>();
    }

    void AddXP(int amount, PlayerStats stats)
    {
        // Apply Growth multiplier
        int adjustedXP = (int)(amount * stats.GetStat(StatType.Growth));
        CurrentXP += adjustedXP;

        while (CurrentXP >= XPToNextLevel)
        {
            CurrentXP -= XPToNextLevel;
            CurrentLevel++;
            XPToNextLevel = GetXPRequired(CurrentLevel);
            TriggerLevelUp();
        }
    }
}
```

### Upgrade Option Generation

```csharp
class UpgradeGenerator
{
    List<UpgradeOption> GenerateOptions(
        Player player,
        ProgressionState state,
        WeaponManager weapons,
        PassiveManager passives)
    {
        int optionCount = 3;

        // 4th slot appears based on Luck
        float luckChance = player.Stats.GetStat(StatType.Luck) * 0.1f;
        if (Random.NextFloat() < luckChance)
            optionCount = 4;

        var pool = BuildUpgradePool(player, state, weapons, passives);
        var options = new List<UpgradeOption>();

        for (int i = 0; i < optionCount && pool.Count > 0; i++)
        {
            var option = WeightedRandomSelect(pool, player.Stats.GetStat(StatType.Luck));
            options.Add(option);
            pool.Remove(option);
        }

        return options;
    }

    List<UpgradeOption> BuildUpgradePool(
        Player player,
        ProgressionState state,
        WeaponManager weapons,
        PassiveManager passives)
    {
        var pool = new List<UpgradeOption>();

        // Weapon level-ups (higher weight)
        foreach (var weapon in weapons.GetAllWeapons())
        {
            if (weapon.Level < weapon.MaxLevel)
            {
                if (!state.BanishedItems.Contains(weapon.Id))
                    pool.Add(new WeaponLevelUp(weapon) { Weight = 2.0f });
            }
        }

        // New weapons (if slots available)
        if (weapons.CanAcquireNew)
        {
            foreach (var id in WeaponDatabase.GetAllIds())
            {
                if (!weapons.HasWeapon(id) && !state.BanishedItems.Contains(id))
                    pool.Add(new NewWeapon(id) { Weight = 1.0f });
            }
        }

        // Passive level-ups (higher weight)
        foreach (var passive in passives.GetAllPassives())
        {
            if (!passive.IsMaxLevel)
            {
                if (!state.BanishedItems.Contains(passive.Id))
                    pool.Add(new PassiveLevelUp(passive) { Weight = 2.0f });
            }
        }

        // New passives (if slots available)
        if (passives.CanAcquireNew)
        {
            foreach (var id in PassiveDatabase.GetAllIds())
            {
                if (!passives.HasPassive(id) && !state.BanishedItems.Contains(id))
                    pool.Add(new NewPassive(id) { Weight = 1.0f });
            }
        }

        return pool;
    }
}
```

### Upgrade Option Types

```csharp
abstract class UpgradeOption
{
    string Id;
    string Name;
    string Description;
    Texture2D Icon;
    UpgradeType Type;
    float Weight;              // For weighted random selection

    abstract void Apply(Player player, WeaponManager weapons, PassiveManager passives);
}

enum UpgradeType
{
    NewWeapon,
    WeaponLevelUp,
    NewPassive,
    PassiveLevelUp,
}

class NewWeapon : UpgradeOption
{
    string WeaponId;
    UpgradeType Type => UpgradeType.NewWeapon;

    void Apply(...) => weapons.AddWeapon(WeaponId);
}

class WeaponLevelUp : UpgradeOption
{
    Weapon Weapon;
    UpgradeType Type => UpgradeType.WeaponLevelUp;

    string Description => $"Level {Weapon.Level} → {Weapon.Level + 1}";
    void Apply(...) => weapons.LevelUp(Weapon.Id);
}

class NewPassive : UpgradeOption
{
    string PassiveId;
    UpgradeType Type => UpgradeType.NewPassive;

    void Apply(...) => passives.AcquirePassive(PassiveId);
}

class PassiveLevelUp : UpgradeOption
{
    PassiveItem Passive;
    UpgradeType Type => UpgradeType.PassiveLevelUp;

    string Description => $"Level {Passive.Level} → {Passive.Level + 1}";
    void Apply(...) => passives.AcquirePassive(Passive.Id);  // Handles level-up
}
```

### Reroll/Banish/Skip

```csharp
class LevelUpController
{
    ProgressionState state;
    UpgradeGenerator generator;
    List<UpgradeOption> currentOptions;
    int selectedIndex;

    void ShowLevelUp(Player player, WeaponManager weapons, PassiveManager passives)
    {
        state.IsLevelingUp = true;
        currentOptions = generator.GenerateOptions(player, state, weapons, passives);
        selectedIndex = 0;
        // Pause game, show overlay
    }

    void Reroll(Player player, WeaponManager weapons, PassiveManager passives)
    {
        if (state.RerollsRemaining <= 0) return;

        state.RerollsRemaining--;
        currentOptions = generator.GenerateOptions(player, state, weapons, passives);
        // Play reroll sound/animation
    }

    void Banish(int optionIndex)
    {
        if (state.BanishesRemaining <= 0) return;

        var option = currentOptions[optionIndex];
        state.BanishesRemaining--;
        state.BanishedItems.Add(option.Id);
        currentOptions.RemoveAt(optionIndex);
        // Adjust selection if needed
        // Play banish sound/animation
    }

    void Skip(ProgressionState state)
    {
        // Grant 20% XP toward next level
        int bonusXP = (int)(state.XPToNextLevel * 0.20f);
        state.CurrentXP += bonusXP;
        CloseLevelUp();
    }

    void SelectOption(int index, Player player, WeaponManager weapons, PassiveManager passives)
    {
        currentOptions[index].Apply(player, weapons, passives);
        CloseLevelUp();
    }

    void CloseLevelUp()
    {
        state.IsLevelingUp = false;
        currentOptions = null;
        // Resume game, hide overlay
    }
}
```

### Weighted Random Selection

```csharp
UpgradeOption WeightedRandomSelect(List<UpgradeOption> pool, float luck)
{
    // Luck increases chance of "better" options (level-ups have higher weight)
    float totalWeight = pool.Sum(o => o.Weight * (1 + luck * 0.1f));
    float roll = Random.NextFloat() * totalWeight;

    float cumulative = 0;
    foreach (var option in pool)
    {
        cumulative += option.Weight * (1 + luck * 0.1f);
        if (roll <= cumulative)
            return option;
    }

    return pool.Last();
}
```

## Level-Up Flow

```
1. XP collected fills bar
2. Bar full → TriggerLevelUp()
3. Pause game state
4. Generate 3-4 options
5. Display level-up overlay
6. Player can:
   - Navigate options (arrow keys / d-pad)
   - Select option (confirm button) → Apply and close
   - Reroll (if charges remain) → Regenerate options
   - Banish selected option (if charges remain) → Remove from pool
   - Skip (always available) → Gain 20% XP bonus, close
7. Close overlay
8. Resume game
```

## Integration Points

- **Pickup System**: XP orbs trigger AddXP()
- **Stats System**: Growth stat multiplies XP gain, Luck affects option count
- **Weapon System**: Provides weapons for pool, applies weapon upgrades
- **Passive System**: Provides passives for pool, applies passive upgrades
- **UI System**: Displays XP bar, level-up overlay, reroll/banish counts
- **Input System**: Handles navigation and selection during level-up
- **Audio System**: Level-up jingle, selection sounds

## Acceptance Criteria

- [ ] XP collection fills experience bar
- [ ] Growth stat multiplies XP gained correctly
- [ ] Level-up triggers when XP bar is full
- [ ] XP curve follows designed formula
- [ ] 3-4 upgrade options generated (4th is Luck-dependent)
- [ ] Options include new weapons, level-ups, new passives, passive level-ups
- [ ] Banished items never appear in options
- [ ] Reroll generates new random options
- [ ] Reroll count decrements and persists across level-ups
- [ ] Banish removes option permanently for run
- [ ] Banish count decrements correctly
- [ ] Skip grants 20% XP toward next level
- [ ] Selecting option applies it correctly
- [ ] Level-up overlay pauses game appropriately
- [ ] Weighted selection favors level-ups over new items
