# Menu System - Design Specification

## Overview

The menu system implements the "Mystic Seeds" themed interface for Beet Warriors, introducing a cohesive narrative and progression layer that maps game mechanics to botanical terminology. This system transforms the existing character/meta systems into a more immersive experience while adding new progression mechanics.

## Theme Translation Summary

| Original Term | Mystic Seeds Term | Game Context |
|--------------|-------------------|--------------|
| Characters | Mystic Seeds | Playable characters grant powers based on plant essence |
| Bounty (new currency) | Harvest | Lifetime accumulated currency (separate from Gold) |
| Difficulty Tiers | Gardens | 4 difficulty levels with multipliers |
| Crew (new system) | Farmhands | Helper bonuses selected pre-run (3 slots) |
| Meta Hub | The Greenhouse | Between-run progression hub |
| Haki (new system) | Primal Instincts | Global passive abilities (Pest Sense, Bark Skin, Alpha Bloom) |
| Awakening | Full Bloom | Maximum seed mastery level |
| Mastery Levels | Growth Stages | Seedling -> Sprout -> Sapling -> Mature -> Full Bloom |

## Requirements

### Functional Requirements

#### 1. Main Menu (Themed Redesign)
- **Plant Your Flag** - Initiates run flow (replaces "Play")
- **The Greenhouse** - Opens meta hub
- **Seed Almanac** - Encyclopedia/bestiary (future)
- **Options** - Settings (existing)
- **Quit** - Exit game (existing)
- Harvest display bar always visible (shows lifetime currency + tier)

#### 2. The Greenhouse (New Meta Hub)
- **Primal Instincts Panel** - Purchase/view global passive upgrades
  - Pest Sense (tiers I-III): Enemy spawn warnings, telegraph indicators
  - Bark Skin (tiers I-III): Damage reduction, armor bonuses
  - Alpha Bloom (tiers I-II): Crowd control aura, enemy stagger
- **Seed Growth Panel** - View mastery progress per character
  - Track XP earned per character
  - Display Growth Stage (Seedling through Full Bloom)
  - Show starting level bonuses based on mastery
- **Harvest Log Panel** - Lifetime statistics display
  - Total runs, pests defeated, guardians felled
  - Best survival time, Full Blooms achieved
  - Nutrient balance (spendable meta currency)

#### 3. Seed Select (Enhanced Character Select)
- Grid layout showing all 11 Mystic Seeds
- Per-seed information:
  - Name, type (seed variety), portrait/icon
  - Stat modifiers (e.g., +15% Damage, -10% Speed)
  - Growth Stage progress bar
  - Starting weapon and passive information
- Lock states with Harvest requirements
- Selected seed detail panel with full description

#### 4. Garden Select (New Difficulty System)
- **Starter Garden** - Base difficulty (Harvest 0)
  - 1.0x enemy HP/damage, Lv1 max start, no Instincts
  - 1.0x Harvest multiplier
- **Wild Garden** - Medium difficulty (Harvest 30M)
  - 2.0x enemy HP, 1.5x damage, Lv2 max start, Pest Sense enabled
  - 2.0x Harvest multiplier
- **Overgrown Garden** - Hard difficulty (Harvest 500M)
  - 4.0x enemy HP, 2.0x damage, Lv4 max start, all basic Instincts
  - 4.0x Harvest multiplier
- **Mythic Garden** - Extreme difficulty (Harvest 1B)
  - 8.0x enemy HP, 3.0x damage, Full Bloom start, Alpha Bloom enabled
  - 8.0x Harvest multiplier

#### 5. Farmhands Select (New Helper System)
- 3 helper slots (unlocks at Sprout tier, 30M Harvest)
- 8+ farmhand types with unique bonuses:
  - Woodcutter: +10% Weapon Damage
  - Botanist: +25% XP Gain
  - Herbalist: Revive Once (25% HP)
  - Scout: +15% Move Speed
  - Cook: +50% Heal from Drops
  - Tinker: Bloom at Lv7 (instead of Lv8)
  - Bard: -15% Cooldowns
  - Beastmaster: Pet companion (locked behind achievement)
- Synergy system for certain combinations

#### 6. Pre-Run Summary
- Displays complete loadout before run starts
- Warrior info (seed, stage, stat modifiers)
- Starting loadout (weapon level, passives, instincts)
- Destination (garden, multipliers)
- Farmhand bonuses summary
- Effective stats at run start
- Skip option for experienced players

#### 7. Harvest Progression Tiers
| Tier | Harvest Range | Title | Unlocks |
|------|---------------|-------|---------|
| 1 | 0 - 30M | Seedling | Starter Garden, 2 characters |
| 2 | 30M - 100M | Sprout | Wild Garden, Pest Sense, Farmhands |
| 3 | 100M - 500M | Sapling | Bark Skin, Full Bloom Tier 1, all standard chars |
| 4 | 500M - 1B | Mature | Overgrown Garden, Advanced Instincts |
| 5 | 1B - 3B | Ancient | Alpha Bloom, Mythic Garden, secret chars |
| 6 | 3B+ | Eternal | True ending, Legendary Garden |

### Non-Functional Requirements

- Consistent visual theme (dark greens, gold accents, botanical motifs)
- Smooth screen transitions between all menu states
- Responsive to keyboard and gamepad input
- All UI scales appropriately at supported resolutions
- Save/load for all new progression data

## Technical Design

### New Data Models

```csharp
/// <summary>
/// Extended meta progression state with Mystic Seeds theme.
/// </summary>
class HarvestProgressionState
{
    // New currency (separate from Gold)
    long TotalHarvest;  // Lifetime accumulated, never decreases
    int Nutrients;      // Spendable currency for Instincts

    // Harvest tier (calculated from TotalHarvest)
    HarvestTier CurrentTier => CalculateTier(TotalHarvest);

    // Primal Instincts levels
    Dictionary<InstinctType, int> InstinctLevels;

    // Per-character mastery (seed growth)
    Dictionary<string, SeedMasteryData> SeedMastery;

    // Farmhand unlocks and selections
    HashSet<string> UnlockedFarmhands;
    List<string> SelectedFarmhands; // Max 3

    // Garden unlocks (based on tier)
    HashSet<GardenType> UnlockedGardens;
}

enum HarvestTier
{
    Seedling,   // 0 - 30M
    Sprout,     // 30M - 100M
    Sapling,    // 100M - 500M
    Mature,     // 500M - 1B
    Ancient,    // 1B - 3B
    Eternal     // 3B+
}

enum InstinctType
{
    PestSense,   // Observation Haki equivalent
    BarkSkin,    // Armament Haki equivalent
    AlphaBloom   // Conqueror's Haki equivalent
}

enum GardenType
{
    Starter,
    Wild,
    Overgrown,
    Mythic,
    Legendary  // For Eternal tier
}

class SeedMasteryData
{
    string CharacterId;
    int TotalXPEarned;
    GrowthStage Stage;  // Calculated from XP
    int RunsPlayed;
    TimeSpan TotalPlayTime;
}

enum GrowthStage
{
    Seedling,   // 0 XP
    Sprout,     // 500 XP
    Sapling,    // 2000 XP
    Mature,     // 5000 XP
    FullBloom   // 10000 XP
}

class FarmhandDefinition
{
    string Id;
    string Name;
    string Icon;          // Emoji or sprite reference
    string BonusDescription;
    FarmhandEffect Effect;
    UnlockCondition UnlockCondition;
}

class GardenDefinition
{
    GardenType Type;
    string Name;
    string Description;
    long HarvestRequired;
    float EnemyHPMultiplier;
    float EnemyDamageMultiplier;
    int MaxStartLevel;
    HashSet<InstinctType> EnabledInstincts;
    float HarvestMultiplier;
}
```

### Scene Flow

```
MainMenuScene
    │
    ├─► The Greenhouse (GreenhouseScene)
    │       └─► Back to Main Menu
    │
    └─► Plant Your Flag
            │
            ├─► Seed Select (SeedSelectScene)
            │       │
            │       └─► Garden Select (GardenSelectScene)
            │               │
            │               └─► Farmhands Select (FarmhandsSelectScene)
            │                       │
            │                       └─► Pre-Run Summary (PreRunSummaryScene)
            │                               │
            │                               └─► GameplayScene
            │
            └─► ESC: Back to Main Menu
```

### Character Expansion (11 Seeds)

| Seed | Character | Element | Starting Weapon | Starting Passive | Special Ability |
|------|-----------|---------|-----------------|------------------|-----------------|
| Pepper | Ember | Fire/Heat | Pepper Shot | Heat Aura | Inferno |
| Beet | Beet Barry | Elastic | Root Whip | Flexible Form | Overgrowth |
| Mint | Frost | Ice/Cold | Frost Breath | Chill Aura | Deep Freeze |
| Pumpkin | Patch | Space/Room | Seed Scatter | Pumpkin Patch | Transplant |
| Vine | Ivy | String/Web | Vine Lash | Creeping Vines | Entangle |
| Nightshade | Shade | Poison | Toxic Spore | Blight | Pandemic |
| Sunflower | Sol | Light | Solar Beam | Photosynthesis | Supernova |
| Mushroom | Fungus | Dark/Shadow | Spore Cloud | Mycelium Network | Sporulation |
| Acorn | Oak | Earth/Force | Acorn Barrage | Deep Roots | Earthquake |
| Cactus | Spike | Thorn/Reflect | Needle Spray | Thorny Hide | Needle Storm |
| Blackberry | Void | Gravity | Dark Berry | Event Horizon | Black Hole |

## Gap Analysis

### Existing Systems (Reuse)
| Component | Status | Integration Effort |
|-----------|--------|-------------------|
| MainMenuScene | Exists | Retheme, add Harvest bar |
| CharacterSelectScene | Exists | Refactor to SeedSelectScene |
| MetaProgressionState | Exists | Extend with Harvest data |
| MetaManager | Exists | Add Harvest/Instinct methods |
| CharacterDefinition | Exists | Expand to 11, add mastery |
| UnlockCondition | Exists | Add Harvest tier conditions |
| SaveManager | Exists | Add Harvest persistence |
| UIStyles | Exists | Add themed colors |
| FontManager | Exists | Reuse |

### New Systems (Build)
| Component | Complexity | Dependencies |
|-----------|------------|--------------|
| HarvestProgressionState | Medium | MetaProgressionState |
| GardenDefinition | Low | None |
| FarmhandDefinition | Low | UnlockCondition |
| InstinctSystem | Medium | PlayerStats |
| SeedMasteryData | Low | CharacterDefinition |
| GreenhouseScene | High | All meta systems |
| GardenSelectScene | Medium | GardenDefinition |
| FarmhandsSelectScene | Medium | FarmhandDefinition |
| PreRunSummaryScene | Medium | All selection data |
| Harvest bar UI component | Low | HarvestProgressionState |

## Acceptance Criteria

### Main Menu
- [ ] Menu displays themed options (Plant Your Flag, Greenhouse, etc.)
- [ ] Harvest bar visible showing lifetime Harvest + tier
- [ ] Navigation with keyboard/gamepad works

### The Greenhouse
- [ ] Three panels navigable (Instincts, Seed Growth, Harvest Log)
- [ ] Primal Instincts purchasable with Nutrients
- [ ] Seed mastery progress visible for all characters
- [ ] Lifetime stats display correctly

### Seed Select
- [ ] All 11 seeds displayed in grid
- [ ] Locked seeds show Harvest requirements
- [ ] Selected seed shows full details
- [ ] Mastery progress bars update correctly

### Garden Select
- [ ] All 4 gardens displayed with requirements
- [ ] Locked gardens show Harvest requirements
- [ ] Selected garden shows multipliers
- [ ] Garden selection passed to gameplay

### Farmhands Select
- [ ] Farmhand grid with unlock states
- [ ] 3-slot selection system
- [ ] Synergy hints displayed
- [ ] Farmhand bonuses passed to gameplay

### Pre-Run Summary
- [ ] All selections displayed comprehensively
- [ ] Effective stats calculated and shown
- [ ] Confirm starts run, back returns to flow

### Integration
- [ ] Harvest accumulated during runs
- [ ] Mastery XP tracked per character
- [ ] Garden multipliers affect enemies
- [ ] Farmhand bonuses apply to player
- [ ] All data persists between sessions

## Reference

- Design mockup: `specs/_research/beet-warriors-menu-system.html`
