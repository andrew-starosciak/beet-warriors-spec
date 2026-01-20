# Playbook: B.15 Extended Schemas

## User Request
> Implement Track B.15: Extended Schemas - Add JSON support for waves, characters, and meta (PowerUps) configuration

## Scope Boundaries

### MUST DO
- [ ] Task 1: Create CharacterData.cs model and characters.json
- [ ] Task 2: Create PowerUpData.cs model and powerups.json
- [ ] Task 3: Create SpawnTableData.cs and waves.json (simplified)
- [ ] Task 4: Add LoadCharacters(), LoadPowerUps(), LoadWaves() to ContentDataManager
- [ ] Task 5: Integrate JSON lookup in CharacterDefinition.GetDefinition()
- [ ] Task 6: Integrate JSON lookup in PowerUpDefinition.GetDefinition()
- [ ] Task 7: Add reload console commands for new content types

### MUST NOT DO
- Add wave editor to dashboard (complex nested structure)
- Modify WaveManager implementation
- Add full spawn pattern configuration (keep simplified)
- Create migration scripts
- Add versioning to JSON files

## Atomic Tasks

### Task 1: Create CharacterData.cs and characters.json
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Data/Models/CharacterData.cs`
**Action**: Create JSON model for character definitions

```csharp
using System;
using System.Text.Json.Serialization;
using BeetWarriors.Characters;
using BeetWarriors.Passives;
using BeetWarriors.Stats;
using BeetWarriors.Weapons;

namespace BeetWarriors.Data.Models;

public class CharacterData
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("type")]
    public string Type { get; set; } = string.Empty;

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("description")]
    public string Description { get; set; } = string.Empty;

    [JsonPropertyName("startingWeapon")]
    public string StartingWeapon { get; set; } = string.Empty;

    [JsonPropertyName("startingPassive")]
    public string? StartingPassive { get; set; }

    [JsonPropertyName("baseStatMods")]
    public StatModData[] BaseStatMods { get; set; } = Array.Empty<StatModData>();

    [JsonPropertyName("unlockCondition")]
    public string UnlockCondition { get; set; } = string.Empty;

    [JsonPropertyName("isDefaultCharacter")]
    public bool IsDefaultCharacter { get; set; }

    public CharacterDefinition ToCharacterDefinition()
    {
        var charType = Enum.Parse<CharacterType>(Type, ignoreCase: true);
        var weaponType = Enum.Parse<WeaponType>(StartingWeapon, ignoreCase: true);
        PassiveType? passiveType = string.IsNullOrEmpty(StartingPassive)
            ? null
            : Enum.Parse<PassiveType>(StartingPassive, ignoreCase: true);

        var mods = new StatModifier[BaseStatMods.Length];
        for (int i = 0; i < BaseStatMods.Length; i++)
        {
            mods[i] = BaseStatMods[i].ToStatModifier(Name);
        }

        return new CharacterDefinition(
            type: charType,
            id: Id,
            name: Name,
            description: Description,
            startingWeapon: weaponType,
            startingPassive: passiveType,
            baseStatMods: mods,
            unlockCondition: UnlockCondition,
            isDefaultCharacter: IsDefaultCharacter
        );
    }

    public static CharacterData FromCharacterDefinition(CharacterDefinition def)
    {
        return new CharacterData
        {
            Id = def.Id,
            Type = def.Type.ToString(),
            Name = def.Name,
            Description = def.Description,
            StartingWeapon = def.StartingWeapon.ToString(),
            StartingPassive = def.StartingPassive?.ToString(),
            BaseStatMods = def.BaseStatMods.Select(m => StatModData.FromStatModifier(m)).ToArray(),
            UnlockCondition = def.UnlockCondition,
            IsDefaultCharacter = def.IsDefaultCharacter
        };
    }
}

public class StatModData
{
    [JsonPropertyName("stat")]
    public string Stat { get; set; } = string.Empty;

    [JsonPropertyName("type")]
    public string Type { get; set; } = "Additive";

    [JsonPropertyName("value")]
    public float Value { get; set; }

    public StatModifier ToStatModifier(string source)
    {
        var statType = Enum.Parse<StatType>(Stat, ignoreCase: true);
        var modType = Enum.Parse<ModifierType>(Type, ignoreCase: true);
        return new StatModifier(statType, modType, Value, source);
    }

    public static StatModData FromStatModifier(StatModifier mod)
    {
        return new StatModData
        {
            Stat = mod.Stat.ToString(),
            Type = mod.Type.ToString(),
            Value = mod.Value
        };
    }
}
```

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Data/characters.json`
**Action**: Export existing character definitions to JSON

```json
{
  "characters": [
    {
      "id": "beet_barry",
      "type": "BeetBarry",
      "name": "Beet Barry",
      "description": "A brave beet warrior with balanced abilities. Perfect for learning the ropes.",
      "startingWeapon": "PeaShooter",
      "startingPassive": null,
      "baseStatMods": [],
      "unlockCondition": "Always available",
      "isDefaultCharacter": true
    },
    {
      "id": "carrot_carl",
      "type": "CarrotCarl",
      "name": "Carrot Carl",
      "description": "A speedy carrot who relies on homing missiles. Fast but fragile.",
      "startingWeapon": "CarrotMissiles",
      "startingPassive": null,
      "baseStatMods": [
        { "stat": "MoveSpeed", "type": "Additive", "value": 0.20 },
        { "stat": "Might", "type": "Additive", "value": -0.10 }
      ],
      "unlockCondition": "Survive 10 minutes in a run",
      "isDefaultCharacter": false
    },
    {
      "id": "tomato_tina",
      "type": "TomatoTina",
      "name": "Tomato Tina",
      "description": "A tomato who excels at crowd control with massive area attacks.",
      "startingWeapon": "TomatoSplat",
      "startingPassive": null,
      "baseStatMods": [
        { "stat": "Area", "type": "Additive", "value": 0.30 },
        { "stat": "Cooldown", "type": "Additive", "value": 0.15 }
      ],
      "unlockCondition": "Kill 1000 enemies total",
      "isDefaultCharacter": false
    },
    {
      "id": "radish_rex",
      "type": "RadishRex",
      "name": "Radish Rex",
      "description": "A mighty radish who hits hard but moves slow. A true powerhouse.",
      "startingWeapon": "RadishSpin",
      "startingPassive": null,
      "baseStatMods": [
        { "stat": "Might", "type": "Additive", "value": 0.25 },
        { "stat": "MoveSpeed", "type": "Additive", "value": -0.20 }
      ],
      "unlockCondition": "Reach level 20 in a run",
      "isDefaultCharacter": false
    }
  ]
}
```

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Estimated Lines Changed**: 100

---

### Task 2: Create PowerUpData.cs and powerups.json
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Data/Models/PowerUpData.cs`
**Action**: Create JSON model for PowerUp definitions

```csharp
using System;
using System.Text.Json.Serialization;
using BeetWarriors.Meta;
using BeetWarriors.Stats;

namespace BeetWarriors.Data.Models;

public class PowerUpData
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("type")]
    public string Type { get; set; } = string.Empty;

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("description")]
    public string Description { get; set; } = string.Empty;

    [JsonPropertyName("affectedStat")]
    public string AffectedStat { get; set; } = string.Empty;

    [JsonPropertyName("bonusPerLevel")]
    public float BonusPerLevel { get; set; }

    [JsonPropertyName("modifierType")]
    public string ModifierType { get; set; } = "Additive";

    [JsonPropertyName("maxLevel")]
    public int MaxLevel { get; set; }

    [JsonPropertyName("costPerLevel")]
    public int[] CostPerLevel { get; set; } = Array.Empty<int>();

    public PowerUpDefinition ToPowerUpDefinition()
    {
        var powerUpType = Enum.Parse<PowerUpType>(Type, ignoreCase: true);
        var statType = Enum.Parse<StatType>(AffectedStat, ignoreCase: true);
        var modType = Enum.Parse<Stats.ModifierType>(ModifierType, ignoreCase: true);

        return new PowerUpDefinition
        {
            Type = powerUpType,
            Name = Name,
            Description = Description,
            AffectedStat = statType,
            BonusPerLevel = BonusPerLevel,
            ModifierType = modType,
            MaxLevel = MaxLevel,
            CostPerLevel = CostPerLevel
        };
    }

    public static PowerUpData FromPowerUpDefinition(PowerUpDefinition def)
    {
        return new PowerUpData
        {
            Id = def.Type.ToString().ToLowerInvariant(),
            Type = def.Type.ToString(),
            Name = def.Name,
            Description = def.Description,
            AffectedStat = def.AffectedStat.ToString(),
            BonusPerLevel = def.BonusPerLevel,
            ModifierType = def.ModifierType.ToString(),
            MaxLevel = def.MaxLevel,
            CostPerLevel = def.CostPerLevel
        };
    }
}
```

**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Content/Data/powerups.json`
**Action**: Export existing PowerUp definitions to JSON (11 PowerUps)

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Estimated Lines Changed**: 80

---

### Task 3: Add ContentRoot classes for new types
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Data/Models/ContentRoot.cs`
**Action**: Add CharactersRoot and PowerUpsRoot classes

```csharp
// Add to existing ContentRoot.cs:

public class CharactersRoot
{
    [JsonPropertyName("characters")]
    public List<CharacterData> Characters { get; set; } = new();
}

public class PowerUpsRoot
{
    [JsonPropertyName("powerups")]
    public List<PowerUpData> PowerUps { get; set; } = new();
}
```

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Estimated Lines Changed**: 15

---

### Task 4: Add Load/Save methods to ContentDataManager
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Data/ContentDataManager.cs`
**Action**: Add dictionaries and Load/Save methods for characters and powerups

Add to class:
- `private static Dictionary<CharacterType, CharacterDefinition> _characters = new();`
- `private static Dictionary<PowerUpType, PowerUpDefinition> _powerups = new();`
- `public static IReadOnlyDictionary<CharacterType, CharacterDefinition> Characters => _characters;`
- `public static IReadOnlyDictionary<PowerUpType, PowerUpDefinition> PowerUps => _powerups;`

Add methods:
- `LoadCharacters()`
- `LoadPowerUps()`
- `SaveCharacters()`
- `SavePowerUps()`
- `TryGetCharacter(CharacterType)`
- `TryGetPowerUp(PowerUpType)`

Update:
- `LoadAll()` - call LoadCharacters and LoadPowerUps
- `ReloadAll()` - call LoadCharacters and LoadPowerUps
- `ProcessPendingReloads()` - handle characters.json and powerups.json

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Estimated Lines Changed**: 120

---

### Task 5: Integrate JSON lookup in CharacterDefinition
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Characters/CharacterDefinition.cs`
**Action**: Add JSON lookup to GetDefinition()

```csharp
// Modify GetDefinition to check JSON first:
public static CharacterDefinition GetDefinition(CharacterType type)
{
    // Try JSON data first
    if (ContentDataManager.IsLoaded)
    {
        var jsonDef = ContentDataManager.TryGetCharacter(type);
        if (jsonDef.HasValue)
            return jsonDef.Value;
    }

    // Fall back to static definitions
    return GetStaticDefinition(type);
}

// Rename existing switch statement to GetStaticDefinition
private static CharacterDefinition GetStaticDefinition(CharacterType type)
{
    return type switch
    {
        CharacterType.BeetBarry => BeetBarry,
        // ... etc
    };
}
```

Add using directive: `using BeetWarriors.Data;`

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Estimated Lines Changed**: 20

---

### Task 6: Integrate JSON lookup in PowerUpDefinition
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Meta/PowerUpDefinition.cs`
**Action**: Add JSON lookup to GetDefinition()

Same pattern as Task 5:
- Check ContentDataManager.TryGetPowerUp() first
- Fall back to static GetStaticDefinition()
- Add using directive

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Estimated Lines Changed**: 20

---

### Task 7: Add reload console commands
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Debug/DataCommands.cs`
**Action**: Add reload_characters, reload_powerups, export_characters, export_powerups commands

```csharp
// Reload characters from JSON
DebugConsole.RegisterCommand("reload_characters", "Reload characters.json from disk", args =>
{
    DebugConsole.Log("Reloading characters.json...");
    ContentDataManager.LoadCharacters();
    DebugConsole.LogSuccess($"Reloaded {ContentDataManager.Characters.Count} characters from JSON");
});

// Reload powerups from JSON
DebugConsole.RegisterCommand("reload_powerups", "Reload powerups.json from disk", args =>
{
    DebugConsole.Log("Reloading powerups.json...");
    ContentDataManager.LoadPowerUps();
    DebugConsole.LogSuccess($"Reloaded {ContentDataManager.PowerUps.Count} powerups from JSON");
});

// Export characters to JSON
DebugConsole.RegisterCommand("export_characters", "Save current characters to characters.json", args =>
{
    DebugConsole.Log("Exporting characters to JSON...");
    ContentDataManager.SaveCharacters();
    DebugConsole.LogSuccess($"Exported {ContentDataManager.Characters.Count} characters");
});

// Export powerups to JSON
DebugConsole.RegisterCommand("export_powerups", "Save current powerups to powerups.json", args =>
{
    DebugConsole.Log("Exporting powerups to JSON...");
    ContentDataManager.SavePowerUps();
    DebugConsole.LogSuccess($"Exported {ContentDataManager.PowerUps.Count} powerups");
});
```

Also update:
- `data_status` to show characters and powerups counts
- `reload_data` to reload all including new types
- `export_all` to export all including new types
- `Unregister()` to unregister new commands

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Estimated Lines Changed**: 50

---

## Verification Checklist

After ALL tasks completed:
- [ ] `dotnet build` succeeds without errors
- [ ] CharacterData.cs exists with ToCharacterDefinition and FromCharacterDefinition
- [ ] PowerUpData.cs exists with ToPowerUpDefinition and FromPowerUpDefinition
- [ ] characters.json exists with 4 character definitions
- [ ] powerups.json exists with 11 PowerUp definitions
- [ ] ContentDataManager loads characters and powerups on startup
- [ ] CharacterDefinition.GetDefinition() checks JSON first
- [ ] PowerUpDefinition.GetDefinition() checks JSON first
- [ ] Console commands work: reload_characters, reload_powerups
- [ ] Total lines changed: ~400

## Rollback Plan

If verification fails:
1. Revert all changes:
   ```bash
   git checkout -- src/BeetWarriors/Data/ src/BeetWarriors/Characters/CharacterDefinition.cs src/BeetWarriors/Meta/PowerUpDefinition.cs src/BeetWarriors/Debug/DataCommands.cs src/BeetWarriors/Content/Data/
   ```
2. Review error messages and fix specific issues
3. Re-run playbook tasks one at a time

## Notes

- Waves schema is omitted from this phase due to complexity (nested spawn tables, time windows)
- Can be added as B.15.4 in a future phase if needed
- Characters and PowerUps are straightforward static-to-JSON conversions
