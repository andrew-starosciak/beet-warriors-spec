# Save System - Design Specification

## Overview

The save system persists player progress between sessions: unlocks, gold, PowerUps, statistics, and settings. Uses JSON serialization to local storage.

## Requirements

### Functional Requirements

1. **Save Data Structure**
   - Meta: Version, LastPlayed, TotalPlayTime
   - Unlocks: Characters, Weapons, Passives, Stages
   - MetaProgression: Gold, PowerUps (stat: level)
   - Statistics: TotalRuns, TotalKills, HighestWave, etc.
   - Achievements: Completed achievement IDs
   - Settings: Video, Audio, Controls

2. **Save Operations**
   - Auto-save after each run ends
   - Manual save for settings changes
   - Load on game startup
   - Backup and recovery

3. **Data Integrity**
   - Version migration for updates
   - Checksum for corruption detection
   - Fallback to defaults on error

### Non-Functional Requirements

- Save/load under 100ms
- Support cloud save export/import
- Human-readable JSON for debugging

## Technical Design

### Save Data Structure

```csharp
[Serializable]
class SaveData
{
    public int Version = 1;
    public DateTime LastPlayed;
    public TimeSpan TotalPlayTime;

    public UnlockData Unlocks = new();
    public ProgressionData Progression = new();
    public StatisticsData Statistics = new();
    public List<string> Achievements = new();
    public SettingsData Settings = new();
}

[Serializable]
class UnlockData
{
    public List<string> Characters = new() { "beet" }; // Default unlocked
    public List<string> Weapons = new();
    public List<string> Passives = new();
    public List<string> Stages = new() { "garden" };
}

[Serializable]
class ProgressionData
{
    public int Gold;
    public Dictionary<string, int> PowerUps = new(); // stat name -> level
}

[Serializable]
class StatisticsData
{
    public int TotalRuns;
    public int TotalKills;
    public int TotalDeaths;
    public float LongestSurvival;
    public int HighestLevel;
    public int TotalGoldEarned;
}
```

### Save Manager

```csharp
static class SaveManager
{
    private const string SaveFileName = "save.json";
    private static string SavePath => Path.Combine(
        Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
        "BeetWarriors", SaveFileName);

    public static SaveData Data { get; private set; } = new();

    public static void Load()
    {
        try
        {
            if (File.Exists(SavePath))
            {
                string json = File.ReadAllText(SavePath);
                Data = JsonSerializer.Deserialize<SaveData>(json) ?? new();
                MigrateIfNeeded();
            }
        }
        catch (Exception e)
        {
            Console.WriteLine($"Save load failed: {e.Message}");
            Data = new SaveData();
        }
    }

    public static void Save()
    {
        try
        {
            Data.LastPlayed = DateTime.Now;
            Directory.CreateDirectory(Path.GetDirectoryName(SavePath));
            string json = JsonSerializer.Serialize(Data, new JsonSerializerOptions { WriteIndented = true });
            File.WriteAllText(SavePath, json);
        }
        catch (Exception e)
        {
            Console.WriteLine($"Save failed: {e.Message}");
        }
    }

    private static void MigrateIfNeeded()
    {
        if (Data.Version < 1)
        {
            // Migration logic for old saves
            Data.Version = 1;
        }
    }
}
```

### Event Integration

```csharp
class SaveSystem
{
    public void Initialize()
    {
        EventBus.Subscribe<RunEndedEvent>(OnRunEnded);
        EventBus.Subscribe<AchievementUnlockedEvent>(OnAchievement);
    }

    private void OnRunEnded(RunEndedEvent e)
    {
        SaveManager.Data.Statistics.TotalRuns++;
        SaveManager.Data.Statistics.TotalKills += e.Kills;
        SaveManager.Data.Progression.Gold += e.Gold;

        if (e.Time > SaveManager.Data.Statistics.LongestSurvival)
            SaveManager.Data.Statistics.LongestSurvival = e.Time;

        SaveManager.Save();
    }
}
```

## Integration Points

- **Event System**: Save on RunEnded, AchievementUnlocked
- **Scene System**: Load on boot, save on quit
- **Settings System**: Persist settings in save data
- **Meta System**: Gold and PowerUps storage

## Acceptance Criteria

- [ ] SaveData structure with all fields
- [ ] JSON serialization working
- [ ] Save to local app data folder
- [ ] Load on game startup
- [ ] Auto-save on run end
- [ ] Version migration support
- [ ] Error handling with fallback
