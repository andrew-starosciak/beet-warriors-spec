# Character System - Design Specification

## Overview

The character system defines playable characters with unique starting weapons, base stats, and passive abilities. Character selection happens before each run and significantly affects playstyle and build options. Characters are unlocked through achievements and meta-progression.

## Requirements

### Functional Requirements

1. **Character Definition**
   - Unique name and visual appearance
   - Starting weapon (determines early game)
   - Modified base stats (2-3 stats differ from default)
   - Passive ability (unique mechanic or bonus)
   - Unlock condition (achievement or meta-purchase)

2. **Character Selection**
   - Pre-run menu showing available characters
   - Locked characters show unlock requirements
   - Display starting weapon and stat modifications
   - Preview passive ability description

3. **Character Variety (MVP: 4 characters)**
   - Different starting weapons create different early games
   - Stat variations encourage different playstyles
   - Passive abilities enable unique build paths

4. **Unlock System**
   - Default character always available
   - Others unlock via achievements or meta-currency
   - Visual distinction between locked/unlocked
   - Unlock notification on achievement completion

### Non-Functional Requirements

- Easy to add new characters via data definition
- Character selection loads quickly
- Clear visual differentiation between characters

## Technical Design

### Character Definition

```csharp
class CharacterDefinition
{
    string Id;                      // "beet_barry", "carrot_carl"
    string Name;                    // "Beet Barry"
    string Description;             // Flavor text
    Texture2D Portrait;             // Menu portrait
    Texture2D Sprite;               // In-game sprite

    // Starting loadout
    string StartingWeaponId;        // "pea_shooter", "beet_blade"

    // Stat modifications from default base
    List<StatModifier> BaseStatMods;

    // Unique passive ability
    PassiveAbility UniqueAbility;

    // Unlock requirement
    UnlockCondition UnlockCondition;
    bool IsUnlocked;
}
```

### Starter Characters (MVP)

#### Beet Barry (Default)
- **Starting Weapon**: Pea Shooter (balanced, easy to use)
- **Stat Mods**: None (baseline character)
- **Passive Ability**: "Beet Boost" - +5% Might for each weapon owned
- **Unlock**: Always available

```csharp
new CharacterDefinition
{
    Id = "beet_barry",
    Name = "Beet Barry",
    StartingWeaponId = "pea_shooter",
    BaseStatMods = { },  // Default stats
    UniqueAbility = new BeetBoost(),  // +5% Might per weapon
    UnlockCondition = UnlockCondition.Always,
}
```

#### Carrot Carl
- **Starting Weapon**: Carrot Missiles (homing, safer)
- **Stat Mods**: +20% Move Speed, -10% Might
- **Passive Ability**: "Root Runner" - Enemies killed while moving drop +50% more XP
- **Unlock**: Survive 10 minutes in a run

```csharp
new CharacterDefinition
{
    Id = "carrot_carl",
    Name = "Carrot Carl",
    StartingWeaponId = "carrot_missiles",
    BaseStatMods = {
        new(StatType.MoveSpeed, ModifierType.Additive, 0.20f),
        new(StatType.Might, ModifierType.Additive, -0.10f),
    },
    UniqueAbility = new RootRunner(),  // +50% XP while moving
    UnlockCondition = new SurviveTime(TimeSpan.FromMinutes(10)),
}
```

#### Tomato Tina
- **Starting Weapon**: Tomato Splat (area damage, risky)
- **Stat Mods**: +30% Area, -20% Move Speed
- **Passive Ability**: "Splash Zone" - Area weapons deal +15% damage to enemies hit by multiple projectiles
- **Unlock**: Kill 5000 enemies total

```csharp
new CharacterDefinition
{
    Id = "tomato_tina",
    Name = "Tomato Tina",
    StartingWeaponId = "tomato_splat",
    BaseStatMods = {
        new(StatType.Area, ModifierType.Additive, 0.30f),
        new(StatType.MoveSpeed, ModifierType.Additive, -0.20f),
    },
    UniqueAbility = new SplashZone(),  // +15% damage on multi-hits
    UnlockCondition = new TotalKills(5000),
}
```

#### Onion Oscar
- **Starting Weapon**: Onion Tears (DoT, sustained)
- **Stat Mods**: +50% Duration, -15% Cooldown (slower attacks)
- **Passive Ability**: "Layered Defense" - Gain +2 Armor for each passive item owned
- **Unlock**: Evolve 3 weapons in a single run

```csharp
new CharacterDefinition
{
    Id = "onion_oscar",
    Name = "Onion Oscar",
    StartingWeaponId = "onion_tears",
    BaseStatMods = {
        new(StatType.Duration, ModifierType.Additive, 0.50f),
        new(StatType.Cooldown, ModifierType.Additive, 0.15f),  // Higher = slower
    },
    UniqueAbility = new LayeredDefense(),  // +2 Armor per passive
    UnlockCondition = new EvolutionsInRun(3),
}
```

### Passive Ability System

```csharp
abstract class PassiveAbility
{
    string Name;
    string Description;

    // Called on various game events
    virtual void OnWeaponAdded(Player player, Weapon weapon) { }
    virtual void OnPassiveAdded(Player player, PassiveItem passive) { }
    virtual void OnEnemyKilled(Player player, Enemy enemy, Vector2 playerVelocity) { }
    virtual void OnDamageDone(Player player, Enemy enemy, DamageInfo info) { }
    virtual void OnUpdate(Player player, float deltaTime) { }

    // For stat-modifying abilities
    virtual void ApplyStats(PlayerStats stats) { }
}

class BeetBoost : PassiveAbility
{
    Name = "Beet Boost";
    Description = "+5% Might for each weapon owned";

    void ApplyStats(PlayerStats stats)
    {
        int weaponCount = player.Weapons.Count;
        float bonus = weaponCount * 0.05f;
        stats.AddModifier(new(StatType.Might, ModifierType.Additive, bonus, "Beet Boost"));
    }

    void OnWeaponAdded(Player player, Weapon weapon)
    {
        // Recalculate stats when weapons change
        player.Stats.MarkDirty();
    }
}

class RootRunner : PassiveAbility
{
    Name = "Root Runner";
    Description = "Enemies killed while moving drop +50% more XP";

    void OnEnemyKilled(Player player, Enemy enemy, Vector2 playerVelocity)
    {
        if (playerVelocity.Length() > 50f)  // Moving
        {
            // Bonus XP handled by drop system
            enemy.BonusXPMultiplier += 0.50f;
        }
    }
}
```

### Character Manager

```csharp
class CharacterManager
{
    List<CharacterDefinition> AllCharacters;
    CharacterDefinition SelectedCharacter;

    List<CharacterDefinition> GetUnlockedCharacters()
    {
        return AllCharacters.Where(c => c.IsUnlocked).ToList();
    }

    List<CharacterDefinition> GetLockedCharacters()
    {
        return AllCharacters.Where(c => !c.IsUnlocked).ToList();
    }

    void SelectCharacter(string characterId)
    {
        SelectedCharacter = AllCharacters.First(c => c.Id == characterId);
    }

    void CheckUnlocks(MetaProgressionState meta)
    {
        foreach (var character in AllCharacters)
        {
            if (!character.IsUnlocked && character.UnlockCondition.IsMet(meta))
            {
                character.IsUnlocked = true;
                OnCharacterUnlocked?.Invoke(character);
            }
        }
    }

    Player CreatePlayer(CharacterDefinition character)
    {
        var player = new Player();

        // Apply base stat modifications
        foreach (var mod in character.BaseStatMods)
        {
            player.Stats.AddModifier(mod);
        }

        // Grant starting weapon
        player.Weapons.AddWeapon(character.StartingWeaponId);

        // Attach unique ability
        player.UniqueAbility = character.UniqueAbility;
        player.UniqueAbility.ApplyStats(player.Stats);

        return player;
    }
}
```

### Unlock Conditions

```csharp
abstract class UnlockCondition
{
    abstract bool IsMet(MetaProgressionState meta);
    abstract string GetDescription();
}

class Always : UnlockCondition
{
    bool IsMet(MetaProgressionState meta) => true;
    string GetDescription() => "Always available";
}

class SurviveTime : UnlockCondition
{
    TimeSpan RequiredTime;

    bool IsMet(MetaProgressionState meta) => meta.LongestSurvival >= RequiredTime;
    string GetDescription() => $"Survive {RequiredTime.TotalMinutes} minutes";
}

class TotalKills : UnlockCondition
{
    int RequiredKills;

    bool IsMet(MetaProgressionState meta) => meta.TotalKills >= RequiredKills;
    string GetDescription() => $"Kill {RequiredKills} enemies total";
}

class EvolutionsInRun : UnlockCondition
{
    int RequiredEvolutions;

    bool IsMet(MetaProgressionState meta) => meta.MaxEvolutionsInRun >= RequiredEvolutions;
    string GetDescription() => $"Evolve {RequiredEvolutions} weapons in one run";
}
```

## Integration Points

- **Stats System**: Characters provide base stat modifiers
- **Weapon System**: Characters have starting weapons
- **Passive System**: Character abilities may interact with passives
- **Meta System**: Unlock conditions checked against meta-progression
- **UI System**: Character selection screen, unlock notifications
- **Entity System**: Player entity created from character definition

## Acceptance Criteria

- [ ] 4 starter characters defined with unique stats/weapons/abilities
- [ ] Default character (Beet Barry) always available
- [ ] Character selection menu shows all characters
- [ ] Locked characters show unlock requirements
- [ ] Selecting character applies base stat mods
- [ ] Starting weapon granted correctly
- [ ] Unique passive abilities function correctly
- [ ] Unlock conditions checked against meta-progression
- [ ] Unlock notification displayed on achievement
- [ ] Character visual distinction in-game
