# Menu System - Implementation Context

## Summary

This spec implements the "Mystic Seeds" themed menu system for Beet Warriors, replacing the generic menu flow with a cohesive botanical narrative. It introduces Harvest progression (lifetime currency with tiers), Gardens (difficulty levels), Farmhands (helper bonuses), and expands the character roster from 4 to 11 Mystic Seeds.

## Key Files

### Existing Files to Modify

| File | Changes |
|------|---------|
| `src/BeetWarriors/Scenes/MainMenuScene.cs` | Retheme with Mystic Seeds options, add Harvest bar |
| `src/BeetWarriors/Scenes/CharacterSelectScene.cs` | Rename to SeedSelectScene, add mastery display |
| `src/BeetWarriors/Meta/MetaManager.cs` | Add Harvest, mastery, farmhand, garden methods |
| `src/BeetWarriors/Meta/MetaProgressionState.cs` | Extend with HarvestProgressionState fields |
| `src/BeetWarriors/Data/CharacterDefinitions.cs` | Expand to 11 characters |
| `src/BeetWarriors/Wave/WaveManager.cs` | Accept garden multipliers |
| `src/BeetWarriors/Scenes/GameplayScene.cs` | Pass garden/farmhand selections |
| `src/BeetWarriors/UI/DeathScreen.cs` | Show Harvest earned, mastery XP |

### New Files to Create

| File | Purpose |
|------|---------|
| `src/BeetWarriors/Meta/HarvestProgressionState.cs` | Harvest currency, tiers, instincts, mastery |
| `src/BeetWarriors/Data/GardenDefinition.cs` | Garden difficulty configs |
| `src/BeetWarriors/Data/FarmhandDefinition.cs` | Farmhand helper definitions |
| `src/BeetWarriors/Data/InstinctDefinition.cs` | Primal Instinct definitions |
| `src/BeetWarriors/Scenes/GreenhouseScene.cs` | Meta hub scene |
| `src/BeetWarriors/Scenes/SeedSelectScene.cs` | Enhanced character select |
| `src/BeetWarriors/Scenes/GardenSelectScene.cs` | Difficulty selection |
| `src/BeetWarriors/Scenes/FarmhandsSelectScene.cs` | Helper selection |
| `src/BeetWarriors/Scenes/PreRunSummaryScene.cs` | Pre-run confirmation |
| `src/BeetWarriors/UI/HarvestBar.cs` | Harvest display component |

## Architecture Notes

### Data Flow

```
HarvestProgressionState
    │
    ├─► TotalHarvest (lifetime, never decreases)
    ├─► Nutrients (spendable for Instincts)
    ├─► InstinctLevels (PestSense, BarkSkin, AlphaBloom)
    ├─► SeedMastery (per-character XP and Growth Stage)
    ├─► UnlockedFarmhands + SelectedFarmhands
    └─► UnlockedGardens
```

### Harvest Tier Thresholds

```csharp
static readonly long[] TierThresholds = {
    0,           // Seedling
    30_000_000,  // Sprout
    100_000_000, // Sapling
    500_000_000, // Mature
    1_000_000_000, // Ancient
    3_000_000_000  // Eternal
};
```

### Growth Stage XP Thresholds

```csharp
static readonly int[] GrowthXPThresholds = {
    0,     // Seedling
    500,   // Sprout
    2000,  // Sapling
    5000,  // Mature
    10000  // Full Bloom
};
```

## Theme Terminology

Use these terms consistently in UI text and code comments:

| Game Concept | Theme Term |
|--------------|------------|
| Characters | Mystic Seeds / Seeds |
| Currency | Harvest |
| Difficulty | Gardens |
| Helpers | Farmhands |
| Meta Hub | The Greenhouse |
| Global Passives | Primal Instincts |
| Max Mastery | Full Bloom |
| Mastery Levels | Growth Stages |
| Start Run | Plant Your Flag |
