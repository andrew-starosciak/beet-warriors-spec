# Beet Warriors - Data-Driven Architecture Plan

## Overview

This document outlines the architecture for converting Beet Warriors to a data-driven design with JSON content files and a web-based CRUD dashboard for content management.

---

## Phase 1: JSON Content Layer

### Priority Systems (Implement First)

Based on tuning frequency and complexity:

1. **Weapons** - Most frequently balanced, complex evolution system
2. **Passives** - Catalyst relationships, stat modifiers
3. **Enemies** - Variety of behaviors, spawn weights

### Directory Structure

```
src/BeetWarriors/Content/
├── data/
│   ├── weapons.json
│   ├── passives.json
│   ├── enemies.json
│   ├── waves.json          (Phase 2)
│   ├── characters.json     (Phase 2)
│   └── meta/
│       ├── powerups.json   (Phase 2)
│       └── unlocks.json    (Phase 2)
└── schemas/
    ├── weapons.schema.json
    ├── passives.schema.json
    └── enemies.schema.json
```

---

## JSON Schemas

### weapons.json

```json
{
  "$schema": "./schemas/weapons.schema.json",
  "weapons": [
    {
      "id": "seed_shooter",
      "name": "Seed Shooter",
      "description": "Fires seeds in a straight line",
      "icon": "icons/weapons/seed_shooter",
      "rarity": "common",
      "maxLevel": 8,
      
      "baseStats": {
        "damage": 10,
        "cooldown": 1.0,
        "projectileSpeed": 300,
        "projectileCount": 1,
        "area": 1.0,
        "duration": 0,
        "piercing": 0,
        "knockback": 0.5
      },
      
      "levelScaling": [
        { "level": 2, "damage": "+5", "description": "+5 Damage" },
        { "level": 3, "projectileCount": "+1", "description": "+1 Projectile" },
        { "level": 4, "damage": "+10", "description": "+10 Damage" },
        { "level": 5, "cooldown": "-0.1", "description": "-0.1s Cooldown" },
        { "level": 6, "projectileCount": "+1", "description": "+1 Projectile" },
        { "level": 7, "damage": "+15", "piercing": "+1", "description": "+15 Damage, +1 Pierce" },
        { "level": 8, "damage": "+20", "area": "+0.2", "description": "+20 Damage, +20% Area" }
      ],
      
      "behavior": {
        "type": "directional",
        "targetingMode": "nearest",
        "firePattern": "burst",
        "burstCount": 1,
        "burstDelay": 0,
        "spread": 0,
        "inheritVelocity": false
      },
      
      "projectile": {
        "sprite": "projectiles/seed",
        "trailEffect": null,
        "hitEffect": "effects/seed_impact",
        "lifetime": 2.0,
        "gravity": 0,
        "homing": 0,
        "bounces": 0
      },
      
      "evolution": {
        "catalystPassiveId": "fertilizer",
        "evolvedWeaponId": "mega_seed_cannon",
        "unlocksAbilityId": "seed_storm"
      },
      
      "audio": {
        "fireSound": "sfx/weapons/seed_fire",
        "hitSound": "sfx/weapons/seed_hit"
      }
    },
    
    {
      "id": "mega_seed_cannon",
      "name": "Mega Seed Cannon",
      "description": "Evolved form - massive seeds that explode on impact",
      "icon": "icons/weapons/mega_seed_cannon",
      "rarity": "evolved",
      "maxLevel": 1,
      "isEvolved": true,
      "baseWeaponId": "seed_shooter",
      
      "baseStats": {
        "damage": 80,
        "cooldown": 0.6,
        "projectileSpeed": 400,
        "projectileCount": 5,
        "area": 1.5,
        "duration": 0,
        "piercing": 3,
        "knockback": 2.0
      },
      
      "levelScaling": [],
      
      "behavior": {
        "type": "directional",
        "targetingMode": "nearest",
        "firePattern": "spread",
        "burstCount": 1,
        "burstDelay": 0,
        "spread": 30,
        "inheritVelocity": false
      },
      
      "projectile": {
        "sprite": "projectiles/mega_seed",
        "trailEffect": "effects/seed_trail",
        "hitEffect": "effects/seed_explosion",
        "lifetime": 3.0,
        "gravity": 0,
        "homing": 0,
        "bounces": 0,
        "explosionRadius": 64,
        "explosionDamage": 40
      },
      
      "evolution": null,
      
      "audio": {
        "fireSound": "sfx/weapons/cannon_fire",
        "hitSound": "sfx/weapons/explosion"
      }
    }
  ]
}
```

### passives.json

```json
{
  "$schema": "./schemas/passives.schema.json",
  "passives": [
    {
      "id": "fertilizer",
      "name": "Fertilizer",
      "description": "Increases damage dealt",
      "icon": "icons/passives/fertilizer",
      "rarity": "common",
      "maxLevel": 5,
      
      "isCatalyst": true,
      "catalystFor": ["seed_shooter", "root_whip"],
      
      "baseStats": {
        "might": 0.10
      },
      
      "levelScaling": [
        { "level": 2, "might": "+0.05", "description": "+5% Might" },
        { "level": 3, "might": "+0.05", "description": "+5% Might" },
        { "level": 4, "might": "+0.10", "description": "+10% Might" },
        { "level": 5, "might": "+0.10", "description": "+10% Might" }
      ],
      
      "specialEffect": null,
      
      "tags": ["damage", "offensive"]
    },
    
    {
      "id": "thorny_skin",
      "name": "Thorny Skin",
      "description": "Deals damage to enemies that touch you",
      "icon": "icons/passives/thorny_skin",
      "rarity": "uncommon",
      "maxLevel": 5,
      
      "isCatalyst": true,
      "catalystFor": ["bramble_aura"],
      
      "baseStats": {
        "armor": 1
      },
      
      "levelScaling": [
        { "level": 2, "armor": "+1", "description": "+1 Armor" },
        { "level": 3, "armor": "+1", "specialEffect.damage": "+5", "description": "+1 Armor, +5 Thorn Damage" },
        { "level": 4, "armor": "+2", "description": "+2 Armor" },
        { "level": 5, "armor": "+2", "specialEffect.damage": "+10", "description": "+2 Armor, +10 Thorn Damage" }
      ],
      
      "specialEffect": {
        "type": "contactDamage",
        "damage": 10,
        "cooldown": 0.5,
        "radius": 32
      },
      
      "tags": ["defense", "retaliation"]
    },
    
    {
      "id": "runner_roots",
      "name": "Runner Roots",
      "description": "Increases movement speed",
      "icon": "icons/passives/runner_roots",
      "rarity": "common",
      "maxLevel": 5,
      
      "isCatalyst": false,
      "catalystFor": [],
      
      "baseStats": {
        "moveSpeed": 0.10
      },
      
      "levelScaling": [
        { "level": 2, "moveSpeed": "+0.05", "description": "+5% Move Speed" },
        { "level": 3, "moveSpeed": "+0.05", "description": "+5% Move Speed" },
        { "level": 4, "moveSpeed": "+0.10", "description": "+10% Move Speed" },
        { "level": 5, "moveSpeed": "+0.10", "description": "+10% Move Speed" }
      ],
      
      "specialEffect": {
        "type": "onMove",
        "trigger": "distanceTraveled",
        "threshold": 100,
        "action": "spawnZone",
        "zoneId": "speed_trail"
      },
      
      "tags": ["mobility", "utility"]
    }
  ]
}
```

### enemies.json

```json
{
  "$schema": "./schemas/enemies.schema.json",
  "enemies": [
    {
      "id": "swarmer",
      "name": "Aphid Swarmer",
      "description": "Fast but fragile",
      "sprite": "enemies/swarmer",
      "category": "swarmer",
      
      "baseStats": {
        "maxHp": 5,
        "damage": 5,
        "moveSpeed": 120,
        "xpValue": 1,
        "goldValue": 0
      },
      
      "scaling": {
        "hpPerMinute": 0.5,
        "damagePerMinute": 0.2
      },
      
      "behavior": {
        "type": "chase",
        "aggroRange": 1000,
        "attackRange": 16,
        "attackCooldown": 1.0,
        "fleeHealthPercent": 0
      },
      
      "visual": {
        "scale": 1.0,
        "tint": "#FFFFFF",
        "deathEffect": "effects/enemy_death_small",
        "hitFlashDuration": 0.1
      },
      
      "spawning": {
        "minMinute": 0,
        "maxMinute": 30,
        "baseWeight": 100,
        "groupSize": { "min": 3, "max": 8 },
        "groupSpawnDelay": 0.1
      },
      
      "drops": {
        "xpOrbSize": "small",
        "healthDropChance": 0.01,
        "goldDropChance": 0.05
      },
      
      "audio": {
        "spawnSound": null,
        "hitSound": "sfx/enemies/hit_small",
        "deathSound": "sfx/enemies/death_small"
      }
    },
    
    {
      "id": "tank",
      "name": "Beetle Tank",
      "description": "Slow but heavily armored",
      "sprite": "enemies/tank",
      "category": "tank",
      
      "baseStats": {
        "maxHp": 100,
        "damage": 15,
        "moveSpeed": 40,
        "armor": 5,
        "xpValue": 10,
        "goldValue": 2
      },
      
      "scaling": {
        "hpPerMinute": 5,
        "damagePerMinute": 0.5,
        "armorPerMinute": 0.2
      },
      
      "behavior": {
        "type": "chase",
        "aggroRange": 800,
        "attackRange": 24,
        "attackCooldown": 2.0,
        "fleeHealthPercent": 0,
        "chargeSpeed": 0,
        "chargeCooldown": 0
      },
      
      "visual": {
        "scale": 2.0,
        "tint": "#FFFFFF",
        "deathEffect": "effects/enemy_death_large",
        "hitFlashDuration": 0.15
      },
      
      "spawning": {
        "minMinute": 5,
        "maxMinute": 30,
        "baseWeight": 20,
        "groupSize": { "min": 1, "max": 2 },
        "groupSpawnDelay": 0.5
      },
      
      "drops": {
        "xpOrbSize": "large",
        "healthDropChance": 0.1,
        "goldDropChance": 0.2
      },
      
      "audio": {
        "spawnSound": "sfx/enemies/tank_spawn",
        "hitSound": "sfx/enemies/hit_armor",
        "deathSound": "sfx/enemies/death_large"
      }
    },
    
    {
      "id": "ranged",
      "name": "Spitter Bug",
      "description": "Keeps distance and shoots projectiles",
      "sprite": "enemies/ranged",
      "category": "ranged",
      
      "baseStats": {
        "maxHp": 15,
        "damage": 8,
        "moveSpeed": 60,
        "xpValue": 3,
        "goldValue": 1
      },
      
      "scaling": {
        "hpPerMinute": 1,
        "damagePerMinute": 0.3
      },
      
      "behavior": {
        "type": "ranged",
        "aggroRange": 600,
        "attackRange": 300,
        "attackCooldown": 2.5,
        "fleeHealthPercent": 0,
        "preferredDistance": 250,
        "projectileId": "enemy_spit"
      },
      
      "visual": {
        "scale": 1.2,
        "tint": "#FFFFFF",
        "deathEffect": "effects/enemy_death_medium",
        "hitFlashDuration": 0.1
      },
      
      "spawning": {
        "minMinute": 3,
        "maxMinute": 30,
        "baseWeight": 30,
        "groupSize": { "min": 1, "max": 3 },
        "groupSpawnDelay": 0.3
      },
      
      "drops": {
        "xpOrbSize": "medium",
        "healthDropChance": 0.05,
        "goldDropChance": 0.1
      },
      
      "audio": {
        "spawnSound": null,
        "hitSound": "sfx/enemies/hit_medium",
        "deathSound": "sfx/enemies/death_medium",
        "attackSound": "sfx/enemies/spit"
      }
    },
    
    {
      "id": "elite_swarmer",
      "name": "Elite Aphid",
      "description": "Enhanced swarmer with aura",
      "sprite": "enemies/elite_swarmer",
      "category": "elite",
      "baseEnemyId": "swarmer",
      
      "baseStats": {
        "maxHp": 50,
        "damage": 15,
        "moveSpeed": 100,
        "xpValue": 25,
        "goldValue": 10
      },
      
      "scaling": {
        "hpPerMinute": 3,
        "damagePerMinute": 0.5
      },
      
      "behavior": {
        "type": "chase",
        "aggroRange": 1000,
        "attackRange": 20,
        "attackCooldown": 0.8,
        "fleeHealthPercent": 0
      },
      
      "elite": {
        "isElite": true,
        "auraType": "speedBuff",
        "auraRadius": 150,
        "auraEffect": { "moveSpeed": 0.3 },
        "glowColor": "#FFD700",
        "sizeMultiplier": 1.5
      },
      
      "visual": {
        "scale": 1.5,
        "tint": "#FFD700",
        "deathEffect": "effects/elite_death",
        "hitFlashDuration": 0.15
      },
      
      "spawning": {
        "minMinute": 7,
        "maxMinute": 30,
        "baseWeight": 5,
        "groupSize": { "min": 1, "max": 1 },
        "groupSpawnDelay": 0
      },
      
      "drops": {
        "xpOrbSize": "large",
        "healthDropChance": 0.25,
        "goldDropChance": 0.5,
        "chestDropChance": 0.1
      },
      
      "audio": {
        "spawnSound": "sfx/enemies/elite_spawn",
        "hitSound": "sfx/enemies/hit_elite",
        "deathSound": "sfx/enemies/elite_death"
      }
    }
  ]
}
```

---

## Phase 2: C# Data Loading System

### ContentDataManager.cs

Central manager for loading and hot-reloading JSON data.

```csharp
public class ContentDataManager : IDisposable
{
    // Singleton access
    public static ContentDataManager Instance { get; private set; }
    
    // Data stores
    public WeaponDataStore Weapons { get; private set; }
    public PassiveDataStore Passives { get; private set; }
    public EnemyDataStore Enemies { get; private set; }
    
    // Hot reload
    private FileSystemWatcher _watcher;
    private readonly string _dataPath;
    private readonly ConcurrentQueue<string> _pendingReloads;
    
    // Events for systems to subscribe
    public event Action<string> OnDataReloaded;
    public event Action<string, Exception> OnDataLoadError;
    
    public void Initialize(string contentRootPath)
    {
        _dataPath = Path.Combine(contentRootPath, "data");
        
        // Initial load
        Weapons = LoadData<WeaponDataStore>("weapons.json");
        Passives = LoadData<PassiveDataStore>("passives.json");
        Enemies = LoadData<EnemyDataStore>("enemies.json");
        
        // Set up hot reload watcher
        SetupFileWatcher();
    }
    
    private void SetupFileWatcher()
    {
        _watcher = new FileSystemWatcher(_dataPath, "*.json")
        {
            NotifyFilter = NotifyFilters.LastWrite | NotifyFilters.FileName,
            EnableRaisingEvents = true
        };
        
        _watcher.Changed += OnFileChanged;
        _watcher.Created += OnFileChanged;
    }
    
    private void OnFileChanged(object sender, FileSystemEventArgs e)
    {
        _pendingReloads.Enqueue(e.Name);
    }
    
    // Called from game update loop
    public void ProcessPendingReloads()
    {
        while (_pendingReloads.TryDequeue(out string fileName))
        {
            try
            {
                ReloadFile(fileName);
                OnDataReloaded?.Invoke(fileName);
            }
            catch (Exception ex)
            {
                OnDataLoadError?.Invoke(fileName, ex);
            }
        }
    }
    
    private void ReloadFile(string fileName)
    {
        switch (fileName.ToLower())
        {
            case "weapons.json":
                Weapons = LoadData<WeaponDataStore>("weapons.json");
                break;
            case "passives.json":
                Passives = LoadData<PassiveDataStore>("passives.json");
                break;
            case "enemies.json":
                Enemies = LoadData<EnemyDataStore>("enemies.json");
                break;
        }
    }
    
    private T LoadData<T>(string fileName)
    {
        var path = Path.Combine(_dataPath, fileName);
        var json = File.ReadAllText(path);
        return JsonSerializer.Deserialize<T>(json, _jsonOptions);
    }
}
```

### Data Model Classes

```csharp
// WeaponData.cs
public class WeaponData
{
    public string Id { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public string Icon { get; set; }
    public string Rarity { get; set; }
    public int MaxLevel { get; set; }
    public bool IsEvolved { get; set; }
    public string BaseWeaponId { get; set; }
    
    public WeaponBaseStats BaseStats { get; set; }
    public List<WeaponLevelScaling> LevelScaling { get; set; }
    public WeaponBehavior Behavior { get; set; }
    public ProjectileData Projectile { get; set; }
    public EvolutionData Evolution { get; set; }
    public AudioData Audio { get; set; }
    
    // Computed helpers
    public WeaponBaseStats GetStatsAtLevel(int level)
    {
        var stats = BaseStats.Clone();
        for (int i = 0; i < Math.Min(level - 1, LevelScaling.Count); i++)
        {
            LevelScaling[i].ApplyTo(stats);
        }
        return stats;
    }
}

// Similar pattern for PassiveData, EnemyData
```

### System Integration Pattern

```csharp
// In WeaponManager.cs
public class WeaponManager
{
    private ContentDataManager _content;
    
    public void Initialize()
    {
        _content = ContentDataManager.Instance;
        _content.OnDataReloaded += OnContentReloaded;
        
        // Build weapon instances from data
        RebuildWeaponCache();
    }
    
    private void OnContentReloaded(string fileName)
    {
        if (fileName == "weapons.json")
        {
            // Rebuild weapon cache, update active weapons
            RebuildWeaponCache();
            RefreshActiveWeapons();
        }
    }
    
    private void RebuildWeaponCache()
    {
        _weaponCache.Clear();
        foreach (var weaponData in _content.Weapons.Weapons)
        {
            _weaponCache[weaponData.Id] = CreateWeaponInstance(weaponData);
        }
    }
    
    public Weapon CreateWeapon(string weaponId, int level = 1)
    {
        var data = _content.Weapons.GetById(weaponId);
        if (data == null) throw new ArgumentException($"Unknown weapon: {weaponId}");
        
        return new Weapon(data, level);
    }
}
```

---

## Phase 3: CRUD Dashboard

### Architecture

The dashboard is a React SPA with multiple pages:

```
/dashboard
├── /weapons      - Weapon editor
├── /passives     - Passive editor
├── /enemies      - Enemy editor
├── /waves        - Wave configuration (Phase 2)
├── /characters   - Character editor (Phase 2)
├── /validation   - Cross-reference validation
└── /export       - Export/import functionality
```

### Core Features

1. **Schema-Driven Forms** - Auto-generate forms from JSON schemas
2. **Live Preview** - See stat curves, projectile patterns
3. **Validation** - Cross-reference checking (evolutions reference valid IDs)
4. **Search & Filter** - Find content quickly
5. **Diff View** - See changes before saving
6. **Undo/Redo** - Full history stack
7. **Export** - Download JSON files or copy to clipboard

### UI Components

```
┌─────────────────────────────────────────────────────────────┐
│  🥕 Beet Warriors Content Editor                    [Export]│
├─────────────────────────────────────────────────────────────┤
│  [Weapons] [Passives] [Enemies] [Waves] [Chars] [Validate]  │
├────────────────┬────────────────────────────────────────────┤
│                │                                            │
│  WEAPON LIST   │  WEAPON EDITOR                            │
│  ────────────  │  ────────────                             │
│  🔍 Search...  │  ID: seed_shooter                         │
│                │  Name: [Seed Shooter          ]           │
│  ▶ Seed Shooter│  Description: [Fires seeds... ]           │
│    Mega Seed   │                                            │
│  ▶ Root Whip   │  ┌─ Base Stats ─────────────────┐         │
│    Vine Lash   │  │ Damage: [10] Cooldown: [1.0] │         │
│  ▶ Spore Cloud │  │ Speed: [300] Count: [1]      │         │
│    Toxic Bloom │  └──────────────────────────────┘         │
│                │                                            │
│  [+ Add New]   │  ┌─ Level Scaling ──────────────┐         │
│                │  │ Lv2: +5 Damage               │         │
│                │  │ Lv3: +1 Projectile    [Edit] │         │
│                │  │ ...                          │         │
│                │  └──────────────────────────────┘         │
│                │                                            │
│                │  ┌─ Evolution ──────────────────┐         │
│                │  │ Catalyst: [fertilizer    ▼]  │         │
│                │  │ Evolves to: [mega_seed_c ▼]  │         │
│                │  └──────────────────────────────┘         │
│                │                                            │
│                │  [Save] [Revert] [Delete]     [Preview]   │
└────────────────┴────────────────────────────────────────────┘
```

---

## Implementation Roadmap

### New Phase 10: Data-Driven Content System

| Order | Task | Status | Dependencies |
|-------|------|--------|--------------|
| 10.1 | JSON schema definitions (weapons, passives, enemies) | [ ] Pending | None |
| 10.2 | C# data model classes | [ ] Pending | 10.1 |
| 10.3 | ContentDataManager core | [ ] Pending | 10.2 |
| 10.4 | FileSystemWatcher hot-reload | [ ] Pending | 10.3 |
| 10.5 | WeaponManager data integration | [ ] Pending | 10.4 |
| 10.6 | PassiveManager data integration | [ ] Pending | 10.4 |
| 10.7 | EnemyManager data integration | [ ] Pending | 10.4 |
| 10.8 | Debug console reload command | [ ] Pending | 10.4 |
| 10.9 | Dashboard: Core layout & routing | [ ] Pending | 10.1 |
| 10.10 | Dashboard: Weapon editor page | [ ] Pending | 10.9 |
| 10.11 | Dashboard: Passive editor page | [ ] Pending | 10.9 |
| 10.12 | Dashboard: Enemy editor page | [ ] Pending | 10.9 |
| 10.13 | Dashboard: Validation page | [ ] Pending | 10.10, 10.11, 10.12 |
| 10.14 | Dashboard: Export/Import | [ ] Pending | 10.13 |
| 10.15 | Phase 2 schemas (waves, characters, meta) | [ ] Pending | 10.14 |

**Milestone:** Edit JSON in dashboard → Save → Game hot-reloads instantly

---

## Hot-Reload Flow

```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│   Dashboard      │     │   File System    │     │   Game Runtime   │
│   (Browser)      │     │   (JSON files)   │     │   (MonoGame)     │
└────────┬─────────┘     └────────┬─────────┘     └────────┬─────────┘
         │                        │                        │
         │  1. Edit weapon        │                        │
         │─────────────────────▶  │                        │
         │                        │                        │
         │  2. Save JSON          │                        │
         │─────────────────────▶  │                        │
         │                        │                        │
         │                        │  3. FileWatcher fires  │
         │                        │───────────────────────▶│
         │                        │                        │
         │                        │  4. Queue reload       │
         │                        │                        │
         │                        │  5. ProcessPendingReloads()
         │                        │                        │
         │                        │  6. Reload JSON        │
         │                        │◀───────────────────────│
         │                        │                        │
         │                        │  7. Fire OnDataReloaded│
         │                        │                        │
         │                        │  8. Systems refresh    │
         │                        │                        │
         │                        │  9. Changes visible!   │
         │                        │                        │
```

### Hot-Reload Console Commands

```
> reload weapons      // Force reload weapons.json
> reload passives     // Force reload passives.json
> reload enemies      // Force reload enemies.json
> reload all          // Reload all data files
> hotreload on/off    // Toggle automatic hot-reload
```

---

## Validation Rules

The dashboard validates:

### Cross-References
- Evolution `catalystPassiveId` must exist in passives
- Evolution `evolvedWeaponId` must exist in weapons
- Evolution `unlocksAbilityId` must exist in abilities
- Enemy `projectileId` must exist in projectiles
- Passive `zoneId` must exist in zones

### Data Integrity
- Unique IDs across each file
- Required fields present
- Stats within valid ranges
- Level scaling count matches maxLevel - 1

### Warnings (Non-blocking)
- Missing icons/sprites
- Unused passives (not catalyst for anything)
- Orphaned evolutions (base weapon missing)

---

## Next Steps

1. **Create JSON schemas** - Start with weapons.json schema definition
2. **Implement data loader** - Basic C# classes and JSON deserialization
3. **Add hot-reload** - FileSystemWatcher integration
4. **Build dashboard MVP** - Weapon editor as first page
5. **Iterate** - Add passive and enemy editors
6. **Validation** - Cross-reference checking
