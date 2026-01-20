# Achievement System - Design Specification

## Overview

The achievement system tracks player accomplishments, unlocks new content, and optionally syncs with platform achievements (Steam/Xbox).

## Requirements

### Functional Requirements

1. **Achievement Types**
   - Kill-based: First kill, 100 kills, 1000 kills
   - Survival-based: Survive 5 min, 15 min, 30 min
   - Level-based: Reach level 10, 25, 50
   - Evolution-based: Evolve first weapon, all weapons
   - Character-based: Complete run with each character
   - Challenge-based: No-hit boss, speedrun

2. **Achievement Definition**
   - ID, Name, Description
   - Unlock condition (event-based or stat-based)
   - Reward (character unlock, weapon unlock, gold)
   - Icon

3. **Achievement Tracking**
   - Progress counters for incremental achievements
   - Event-based checks for instant achievements
   - Persistent storage via save system

### Non-Functional Requirements

- Achievement popup notification
- Platform sync (Steam/Xbox) optional
- No gameplay advantage from achievements

## Technical Design

```csharp
class Achievement
{
    public string Id;
    public string Name;
    public string Description;
    public AchievementType Type;
    public int TargetValue; // For progress-based
    public string RewardType; // "character", "weapon", "gold"
    public string RewardId;
    public int RewardAmount;
}

enum AchievementType
{
    Instant,    // Single event triggers
    Progress,   // Counter reaches target
    Stat,       // Check stats on run end
}

static class AchievementManager
{
    private static Dictionary<string, Achievement> definitions;
    private static Dictionary<string, int> progress; // For progress-based

    public static void Initialize()
    {
        LoadDefinitions();
        EventBus.Subscribe<EnemyKilledEvent>(OnEnemyKilled);
        EventBus.Subscribe<RunEndedEvent>(OnRunEnded);
        EventBus.Subscribe<WeaponEvolvedEvent>(OnWeaponEvolved);
    }

    private void OnEnemyKilled(EnemyKilledEvent e)
    {
        IncrementProgress("kill_count", 1);

        if (e.Enemy is Boss)
            TryUnlock("boss_slayer");
    }

    private void OnRunEnded(RunEndedEvent e)
    {
        if (e.Time >= 30 * 60)
            TryUnlock("survivor_30");
        if (e.Victory)
            TryUnlock("victory");
    }

    public static void TryUnlock(string achievementId)
    {
        if (IsUnlocked(achievementId)) return;

        SaveManager.Data.Achievements.Add(achievementId);
        var achievement = definitions[achievementId];
        ApplyReward(achievement);
        EventBus.Publish(new AchievementUnlockedEvent { AchievementId = achievementId });
        SaveManager.Save();
    }

    public static bool IsUnlocked(string id) =>
        SaveManager.Data.Achievements.Contains(id);
}
```

## Integration Points

- **Event System**: Achievement triggers
- **Save System**: Persistence
- **UI System**: Unlock notification
- **Meta System**: Reward application

## Acceptance Criteria

- [ ] Achievement definitions loaded
- [ ] Progress tracking for incremental
- [ ] Event-based unlocks work
- [ ] Rewards applied on unlock
- [ ] Achievements persist via save
- [ ] Unlock notification shown
