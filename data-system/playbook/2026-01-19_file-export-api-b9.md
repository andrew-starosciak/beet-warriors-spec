# Playbook: B.9 File Export API

## User Request
> Implement Track B.9: File Export API - Add save/export functionality to ContentDataManager and validation methods

## Scope Boundaries

### MUST DO
- [ ] Task 1: Add FromWeaponDefinition() static method to WeaponData.cs
- [ ] Task 2: Add FromPassiveDefinition() static method to PassiveData.cs
- [ ] Task 3: Add FromEnemyDefinition() static method to EnemyData.cs
- [ ] Task 4: Add SaveWeapons(), SavePassives(), SaveEnemies() methods to ContentDataManager.cs
- [ ] Task 5: Add validation methods (ValidateContent) to ContentDataManager.cs
- [ ] Task 6: Add export console commands to DataCommands.cs

### MUST NOT DO
- Add new data model classes (use existing WeaponData, PassiveData, EnemyData)
- Modify JSON schema structure
- Add dashboard components
- Add extended schemas (waves, characters)
- Create backup/restore system (simple overwrite is fine)
- Add undo/redo functionality

## Atomic Tasks

### Task 1: Add FromWeaponDefinition() to WeaponData.cs
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Data/Models/WeaponData.cs`
**Location**: After ToWeaponDefinition() method (line ~112)
**Action**: Add static factory method to convert WeaponDefinition back to WeaponData

```csharp
/// <summary>
/// Creates a WeaponData from a WeaponDefinition for export.
/// </summary>
public static WeaponData FromWeaponDefinition(WeaponDefinition def)
{
    return new WeaponData
    {
        Id = def.Type.ToString().ToLowerInvariant(),
        Type = def.Type.ToString(),
        Name = def.Name,
        Description = def.Description,
        Category = def.Category.ToString(),
        BaseDamage = def.BaseDamage,
        BaseCooldown = def.BaseCooldown,
        BaseArea = def.BaseArea,
        BaseSpeed = def.BaseSpeed,
        BaseProjectileCount = def.BaseProjectileCount,
        BaseDuration = def.BaseDuration,
        MaxLevel = def.MaxLevel,
        IsPiercing = def.IsPiercing,
        PierceCount = def.PierceCount,
        OrbitRadius = def.OrbitRadius,
        ArcAngle = def.ArcAngle,
        IsEvolved = def.IsEvolved,
        EvolvedFrom = def.EvolvedFrom?.ToString(),
        HasDamageAura = def.HasDamageAura,
        IsContinuousSpin = def.IsContinuousSpin,
        PullsEnemies = def.PullsEnemies,
        ExplodesOnHit = def.ExplodesOnHit
    };
}
```

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Acceptance**:
- Method signature: `public static WeaponData FromWeaponDefinition(WeaponDefinition def)`
- All WeaponDefinition properties mapped to WeaponData
- Build succeeds without errors

**Estimated Lines Changed**: 30

---

### Task 2: Add FromPassiveDefinition() to PassiveData.cs
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Data/Models/PassiveData.cs`
**Location**: After ToPassiveDefinition() method
**Action**: Add static factory method to convert PassiveDefinition back to PassiveData

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Acceptance**:
- Method signature: `public static PassiveData FromPassiveDefinition(PassiveDefinition def)`
- All PassiveDefinition properties mapped to PassiveData
- Build succeeds without errors

**Estimated Lines Changed**: 25

---

### Task 3: Add FromEnemyDefinition() to EnemyData.cs
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Data/Models/EnemyData.cs`
**Location**: After ToEnemyDefinition() method
**Action**: Add static factory method to convert EnemyDefinition back to EnemyData

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Acceptance**:
- Method signature: `public static EnemyData FromEnemyDefinition(EnemyDefinition def)`
- All EnemyDefinition properties mapped to EnemyData
- Build succeeds without errors

**Estimated Lines Changed**: 25

---

### Task 4: Add Save methods to ContentDataManager.cs
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Data/ContentDataManager.cs`
**Location**: After ReloadAll() method (line ~259)
**Action**: Add SaveWeapons(), SavePassives(), SaveEnemies(), and SaveAll() methods

```csharp
/// <summary>
/// Saves current weapon definitions to JSON file.
/// </summary>
public static void SaveWeapons()
{
    var path = Path.Combine(ContentPath, "weapons.json");
    var weaponList = _weapons.Values.Select(WeaponData.FromWeaponDefinition).ToList();
    var root = new WeaponsRoot { Weapons = weaponList };

    var options = new JsonSerializerOptions
    {
        WriteIndented = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };
    var json = JsonSerializer.Serialize(root, options);
    File.WriteAllText(path, json);
    System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Saved {weaponList.Count} weapons to {path}");
}

/// <summary>
/// Saves current passive definitions to JSON file.
/// </summary>
public static void SavePassives()
{
    var path = Path.Combine(ContentPath, "passives.json");
    var passiveList = _passives.Values.Select(PassiveData.FromPassiveDefinition).ToList();
    var root = new PassivesRoot { Passives = passiveList };

    var options = new JsonSerializerOptions
    {
        WriteIndented = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };
    var json = JsonSerializer.Serialize(root, options);
    File.WriteAllText(path, json);
    System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Saved {passiveList.Count} passives to {path}");
}

/// <summary>
/// Saves current enemy definitions to JSON file.
/// </summary>
public static void SaveEnemies()
{
    var path = Path.Combine(ContentPath, "enemies.json");
    var enemyList = _enemies.Values.Select(EnemyData.FromEnemyDefinition).ToList();
    var root = new EnemiesRoot { Enemies = enemyList };

    var options = new JsonSerializerOptions
    {
        WriteIndented = true,
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };
    var json = JsonSerializer.Serialize(root, options);
    File.WriteAllText(path, json);
    System.Diagnostics.Debug.WriteLine($"[ContentDataManager] Saved {enemyList.Count} enemies to {path}");
}

/// <summary>
/// Saves all content data to JSON files.
/// </summary>
public static void SaveAll()
{
    SaveWeapons();
    SavePassives();
    SaveEnemies();
}
```

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Acceptance**:
- SaveWeapons(), SavePassives(), SaveEnemies(), SaveAll() methods exist
- Uses WriteIndented for readable JSON output
- Build succeeds without errors

**Estimated Lines Changed**: 60

---

### Task 5: Add validation methods to ContentDataManager.cs
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Data/ContentDataManager.cs`
**Location**: After Save methods
**Action**: Add ValidateContent() method that returns validation results

```csharp
/// <summary>
/// Validation result containing errors and warnings.
/// </summary>
public class ValidationResult
{
    public List<string> Errors { get; } = new();
    public List<string> Warnings { get; } = new();
    public bool IsValid => Errors.Count == 0;
}

/// <summary>
/// Validates all loaded content for cross-reference integrity.
/// </summary>
public static ValidationResult ValidateContent()
{
    var result = new ValidationResult();

    // Check weapon evolution references
    foreach (var weapon in _weapons.Values)
    {
        if (weapon.IsEvolved && weapon.EvolvedFrom.HasValue)
        {
            if (!_weapons.ContainsKey(weapon.EvolvedFrom.Value))
            {
                result.Errors.Add($"Weapon '{weapon.Name}' references non-existent base weapon '{weapon.EvolvedFrom.Value}'");
            }
        }
    }

    // Check passive catalyst references
    foreach (var passive in _passives.Values)
    {
        if (passive.EvolutionTargets != null)
        {
            foreach (var target in passive.EvolutionTargets)
            {
                if (!_weapons.ContainsKey(target))
                {
                    result.Warnings.Add($"Passive '{passive.Name}' references evolution target '{target}' not found in weapons");
                }
            }
        }
    }

    return result;
}
```

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Acceptance**:
- ValidationResult class with Errors, Warnings, IsValid properties
- ValidateContent() returns validation results
- Checks weapon evolution references
- Checks passive catalyst references
- Build succeeds without errors

**Estimated Lines Changed**: 45

---

### Task 6: Add export console commands to DataCommands.cs
**File**: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Debug/DataCommands.cs`
**Location**: After data_status command registration (line ~65)
**Action**: Add export_weapons, export_passives, export_enemies, export_all, and validate_data commands

```csharp
// Export weapons to JSON
DebugConsole.RegisterCommand("export_weapons", "Save current weapons to weapons.json", args =>
{
    DebugConsole.Log("Exporting weapons to JSON...");
    ContentDataManager.SaveWeapons();
    DebugConsole.LogSuccess($"Exported {ContentDataManager.Weapons.Count} weapons to weapons.json");
});

// Export passives to JSON
DebugConsole.RegisterCommand("export_passives", "Save current passives to passives.json", args =>
{
    DebugConsole.Log("Exporting passives to JSON...");
    ContentDataManager.SavePassives();
    DebugConsole.LogSuccess($"Exported {ContentDataManager.Passives.Count} passives to passives.json");
});

// Export enemies to JSON
DebugConsole.RegisterCommand("export_enemies", "Save current enemies to enemies.json", args =>
{
    DebugConsole.Log("Exporting enemies to JSON...");
    ContentDataManager.SaveEnemies();
    DebugConsole.LogSuccess($"Exported {ContentDataManager.Enemies.Count} enemies to enemies.json");
});

// Export all content data
DebugConsole.RegisterCommand("export_all", "Save all content data to JSON files", args =>
{
    DebugConsole.Log("Exporting all content data...");
    ContentDataManager.SaveAll();
    DebugConsole.LogSuccess($"Exported: {ContentDataManager.Weapons.Count} weapons, " +
                            $"{ContentDataManager.Passives.Count} passives, " +
                            $"{ContentDataManager.Enemies.Count} enemies");
});

// Validate content data
DebugConsole.RegisterCommand("validate_data", "Validate content data cross-references", args =>
{
    var result = ContentDataManager.ValidateContent();
    DebugConsole.Log("=== Content Validation Results ===");
    if (result.IsValid)
    {
        DebugConsole.LogSuccess("All validation checks passed!");
    }
    else
    {
        foreach (var error in result.Errors)
        {
            DebugConsole.LogError($"ERROR: {error}");
        }
    }
    foreach (var warning in result.Warnings)
    {
        DebugConsole.LogWarning($"WARNING: {warning}");
    }
});
```

Also update Unregister() to remove these commands.

**Verification**:
```bash
cd /home/a/Work/beet-warriors/engine && dotnet build
```

**Acceptance**:
- export_weapons, export_passives, export_enemies, export_all commands registered
- validate_data command registered
- Unregister() removes all new commands
- Build succeeds without errors

**Estimated Lines Changed**: 55

---

## Verification Checklist

After ALL tasks completed:
- [ ] `dotnet build` succeeds without errors
- [ ] `dotnet test` passes (if tests exist)
- [ ] No new files created (only modifications)
- [ ] WeaponData.FromWeaponDefinition() exists and compiles
- [ ] PassiveData.FromPassiveDefinition() exists and compiles
- [ ] EnemyData.FromEnemyDefinition() exists and compiles
- [ ] ContentDataManager.SaveWeapons/Passives/Enemies/All() exist
- [ ] ContentDataManager.ValidateContent() exists
- [ ] DataCommands registers export_* and validate_data commands
- [ ] Total lines changed: ~240

## Rollback Plan

If verification fails:
1. Revert all changes: `git checkout -- src/BeetWarriors/Data/ src/BeetWarriors/Debug/DataCommands.cs`
2. Review error messages and fix specific issues
3. Re-run playbook tasks one at a time to isolate problems
