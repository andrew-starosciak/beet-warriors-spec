# Meta System - Design Specification

## Overview

The meta system handles between-run progression: permanent upgrades, currencies, character unlocks, and achievement tracking. This drives the "one more run" feeling by providing persistent rewards and new content to unlock. Players feel stronger and have more options over time.

## Requirements

### Functional Requirements

1. **Meta Currency (Gold)**
   - Earned during runs from enemies and bosses
   - Persists between runs
   - Spent on permanent upgrades
   - Greed stat multiplies gold gain

2. **Permanent Upgrades (PowerUps)**
   - Stat bonuses that apply to all future runs
   - Multiple tiers per upgrade (5 levels each)
   - Increasing cost per tier
   - Affects all characters

3. **Character Unlocks**
   - New characters unlock via achievements
   - Achievement progress tracks across all runs
   - Notifications on unlock

4. **Achievement System**
   - Track various accomplishments (kills, survival, evolutions)
   - Some achievements unlock characters
   - Some achievements unlock weapons/passives
   - Progress displayed in menu

5. **Run Statistics**
   - Track each run's performance
   - Display on death screen
   - Update lifetime totals for achievements

### Non-Functional Requirements

- Save data persists to disk
- Fast save/load (under 100ms)
- Corruption-resistant save format

## Technical Design

### Meta Progression State

```csharp
class MetaProgressionState
{
    // Currency
    int Gold;

    // Permanent upgrades (PowerUps)
    Dictionary<PowerUpType, int> PowerUpLevels;

    // Unlocks
    HashSet<string> UnlockedCharacters;
    HashSet<string> UnlockedWeapons;
    HashSet<string> UnlockedPassives;

    // Achievement progress
    Dictionary<string, AchievementProgress> Achievements;

    // Lifetime statistics
    int TotalRuns;
    int TotalKills;
    int TotalGoldEarned;
    TimeSpan TotalPlayTime;
    TimeSpan LongestSurvival;
    int MaxLevel;
    int MaxEvolutionsInRun;

    // Per-character stats
    Dictionary<string, CharacterStats> CharacterRecords;
}
```

### PowerUp System

```csharp
enum PowerUpType
{
    Might,          // +5% damage per level (max 50%)
    Armor,          // +1 armor per level (max 5)
    MaxHP,          // +10% HP per level (max 50%)
    MoveSpeed,      // +5% speed per level (max 25%)
    Cooldown,       // -4% cooldown per level (max 20%)
    Area,           // +5% area per level (max 25%)
    Magnet,         // +10% pickup radius per level (max 50%)
    Growth,         // +5% XP gain per level (max 25%)
    Greed,          // +5% gold gain per level (max 25%)
    Luck,           // +5% luck per level (max 25%)
    Revival,        // +1 revival per level (max 3)
}

class PowerUpDefinition
{
    PowerUpType Type;
    string Name;
    string Description;
    int MaxLevel;
    int[] GoldCost;         // Cost per level [100, 250, 500, 1000, 2000]
    float ValuePerLevel;    // Stat bonus per level
}

static class PowerUps
{
    static Dictionary<PowerUpType, PowerUpDefinition> Definitions = new()
    {
        [Might] = new()
        {
            Name = "Might",
            Description = "+5% damage per level",
            MaxLevel = 10,
            GoldCost = [100, 200, 400, 800, 1200, 1600, 2000, 3000, 4000, 5000],
            ValuePerLevel = 0.05f,
        },
        [Armor] = new()
        {
            Name = "Armor",
            Description = "+1 armor per level",
            MaxLevel = 5,
            GoldCost = [200, 400, 800, 1500, 3000],
            ValuePerLevel = 1f,
        },
        // ... etc for all types
    };

    static int GetUpgradeCost(PowerUpType type, int currentLevel)
    {
        var def = Definitions[type];
        if (currentLevel >= def.MaxLevel) return -1;  // Maxed
        return def.GoldCost[currentLevel];
    }

    static float GetTotalBonus(PowerUpType type, int level)
    {
        return Definitions[type].ValuePerLevel * level;
    }
}
```

### PowerUp Purchase

```csharp
class MetaUpgradeManager
{
    MetaProgressionState state;

    bool CanAfford(PowerUpType type)
    {
        int cost = PowerUps.GetUpgradeCost(type, state.PowerUpLevels[type]);
        return cost > 0 && state.Gold >= cost;
    }

    bool Purchase(PowerUpType type)
    {
        int cost = PowerUps.GetUpgradeCost(type, state.PowerUpLevels[type]);
        if (cost <= 0 || state.Gold < cost) return false;

        state.Gold -= cost;
        state.PowerUpLevels[type]++;
        Save();
        return true;
    }

    void ApplyToPlayer(PlayerStats stats)
    {
        foreach (var (type, level) in state.PowerUpLevels)
        {
            if (level == 0) continue;

            var statType = PowerUpTypeToStatType(type);
            float bonus = PowerUps.GetTotalBonus(type, level);
            var modType = IsFlat(type) ? ModifierType.Flat : ModifierType.Additive;

            stats.AddModifier(new StatModifier
            {
                Stat = statType,
                Type = modType,
                Value = bonus,
                Source = $"PowerUp: {type}"
            });
        }
    }
}
```

### Achievement System

```csharp
class Achievement
{
    string Id;
    string Name;
    string Description;
    AchievementRequirement Requirement;
    AchievementReward Reward;
    bool IsCompleted;
}

abstract class AchievementRequirement
{
    abstract bool IsMet(MetaProgressionState state);
    abstract string GetProgressText(MetaProgressionState state);
}

class KillCountRequirement : AchievementRequirement
{
    int RequiredKills;

    bool IsMet(MetaProgressionState state) => state.TotalKills >= RequiredKills;
    string GetProgressText(MetaProgressionState state) =>
        $"{state.TotalKills}/{RequiredKills} kills";
}

class SurvivalTimeRequirement : AchievementRequirement
{
    TimeSpan RequiredTime;

    bool IsMet(MetaProgressionState state) => state.LongestSurvival >= RequiredTime;
    string GetProgressText(MetaProgressionState state) =>
        $"{state.LongestSurvival.TotalMinutes:F0}/{RequiredTime.TotalMinutes} minutes";
}

class AchievementReward
{
    RewardType Type;
    string TargetId;  // Character/weapon/passive ID to unlock
}

enum RewardType
{
    Character,
    Weapon,
    Passive,
    Gold,
}
```

### Run Statistics

```csharp
class RunStatistics
{
    TimeSpan Duration;
    int Level;
    int Kills;
    int GoldEarned;
    int DamageDealt;
    int DamageTaken;
    int EvolutionCount;
    string CharacterId;
    List<string> WeaponsUsed;
    List<string> PassivesUsed;
    string DeathCause;  // Or "Victory" if survived
}

void OnRunEnd(RunStatistics run)
{
    // Update lifetime stats
    state.TotalRuns++;
    state.TotalKills += run.Kills;
    state.TotalGoldEarned += run.GoldEarned;
    state.TotalPlayTime += run.Duration;

    if (run.Duration > state.LongestSurvival)
        state.LongestSurvival = run.Duration;

    if (run.Level > state.MaxLevel)
        state.MaxLevel = run.Level;

    if (run.EvolutionCount > state.MaxEvolutionsInRun)
        state.MaxEvolutionsInRun = run.EvolutionCount;

    // Add gold earned
    state.Gold += run.GoldEarned;

    // Check achievements
    CheckAchievements();

    // Save
    Save();
}
```

### Save/Load System

```csharp
class MetaSaveManager
{
    const string SaveFile = "save.json";

    void Save(MetaProgressionState state)
    {
        string json = JsonSerializer.Serialize(state);
        File.WriteAllText(GetSavePath(), json);
    }

    MetaProgressionState Load()
    {
        string path = GetSavePath();
        if (!File.Exists(path))
            return new MetaProgressionState();

        string json = File.ReadAllText(path);
        return JsonSerializer.Deserialize<MetaProgressionState>(json);
    }

    string GetSavePath()
    {
        // Platform-appropriate save location
        return Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "BeetWarriors",
            SaveFile
        );
    }
}
```

### Total Gold Cost to Max All PowerUps

| PowerUp | Levels | Total Cost |
|---------|--------|------------|
| Might | 10 | ~20,000 |
| Armor | 5 | ~6,000 |
| MaxHP | 10 | ~20,000 |
| MoveSpeed | 5 | ~5,000 |
| Cooldown | 5 | ~5,000 |
| Area | 5 | ~5,000 |
| Magnet | 5 | ~5,000 |
| Growth | 5 | ~5,000 |
| Greed | 5 | ~5,000 |
| Luck | 5 | ~5,000 |
| Revival | 3 | ~6,000 |
| **Total** | **63** | **~87,000** |

Estimated runs to max: 50-100 (targeting ~50 hours of gameplay)

## Integration Points

- **Stats System**: PowerUps add permanent modifiers
- **Character System**: Unlocks tracked in meta state
- **Progression System**: Gold earned during runs via Greed stat
- **UI System**: Upgrade menu, achievement display, run statistics
- **Pickup System**: Gold drops apply Greed multiplier

## Acceptance Criteria

- [ ] Gold earned during runs and persisted
- [ ] PowerUp shop displays all upgrades with costs
- [ ] Purchasing upgrades deducts gold and increases level
- [ ] PowerUp bonuses apply to all future runs
- [ ] Character unlocks tracked and checked
- [ ] Achievements track progress correctly
- [ ] Achievement rewards granted on completion
- [ ] Run statistics displayed on death screen
- [ ] Lifetime stats accumulate correctly
- [ ] Save/load persists meta state
- [ ] Greed stat affects gold gain
