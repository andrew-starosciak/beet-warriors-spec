# Menu System - Implementation Prompts

## Phase 10A: Core Data Models

### 10A.1 Harvest Progression State
```
Implement the HarvestProgressionState class to track Mystic Seeds themed progression.

Requirements:
1. Create HarvestProgressionState class in src/BeetWarriors/Meta/
2. Add properties: TotalHarvest (long), Nutrients (int)
3. Add InstinctLevels dictionary (InstinctType -> int)
4. Add SeedMastery dictionary (characterId -> SeedMasteryData)
5. Add UnlockedFarmhands HashSet and SelectedFarmhands List
6. Implement CalculateTier() method using threshold constants
7. Implement AddHarvest(), SpendNutrients() methods
8. Ensure JSON serialization compatibility

Reference:
- Existing MetaProgressionState.cs for patterns
- design.md for threshold values
```

### 10A.2 Garden Definitions
```
Implement GardenDefinition and GardenType for difficulty tiers.

Requirements:
1. Create GardenType enum: Starter, Wild, Overgrown, Mythic, Legendary
2. Create GardenDefinition class with:
   - Type, Name, Description
   - HarvestRequired (long)
   - EnemyHPMultiplier, EnemyDamageMultiplier (float)
   - MaxStartLevel (int)
   - EnabledInstincts (HashSet<InstinctType>)
   - HarvestMultiplier (float)
3. Create static GetAllGardens() method returning all 4 definitions
4. Create GetGarden(GardenType) helper

Reference:
- design.md Garden Select section for exact values
```

### 10A.3 Farmhand Definitions
```
Implement FarmhandDefinition for helper bonuses.

Requirements:
1. Create FarmhandDefinition class with:
   - Id, Name, Icon (emoji string for now)
   - BonusDescription (text)
   - Effect type and value
   - UnlockCondition
2. Create all 8 farmhand definitions
3. Implement GetAllFarmhands() static method
4. Support unlock checking against HarvestProgressionState

Reference:
- design.md Farmhands section for definitions
- UnlockCondition.cs for unlock patterns
```

### 10A.4 Seed Mastery Data
```
Implement SeedMasteryData for per-character progression.

Requirements:
1. Create GrowthStage enum: Seedling, Sprout, Sapling, Mature, FullBloom
2. Create SeedMasteryData class with:
   - CharacterId
   - TotalXPEarned
   - RunsPlayed
   - TotalPlayTimeSeconds
3. Implement CalculateStage() using XP thresholds
4. Implement GetStartingWeaponLevel() based on stage

Reference:
- design.md Growth Stages section for XP thresholds
```

### 10A.5 Instinct Definitions
```
Implement InstinctType and InstinctDefinition for Primal Instincts.

Requirements:
1. Create InstinctType enum: PestSense, BarkSkin, AlphaBloom
2. Create InstinctDefinition class with:
   - Type, Name, Description
   - MaxLevel (typically 3 for basic, 2 for Alpha)
   - NutrientCosts array per level
   - Effects per level (stat modifications or special abilities)
3. Create GetAllInstincts() static method
4. Add unlock condition (tier-based for Alpha Bloom)

Reference:
- design.md Primal Instincts section
```

### 10A.6 Extended Character Definitions
```
Expand CharacterDefinition to support 11 Mystic Seeds.

Requirements:
1. Add 7 new character definitions to CharacterDefinition.GetAllCharacters()
2. Map to Mystic Seeds theme: Pepper/Ember, Mint/Frost, etc.
3. Add HarvestUnlockRequirement property
4. Update unlock conditions to use Harvest thresholds
5. Define starting weapons and passives per character
6. Add element type field for theming

Reference:
- design.md Character Expansion section
- Existing CharacterDefinition.cs
```

## Phase 10B: Meta System Extensions

### 10B.1 MetaManager Harvest Methods
```
Extend MetaManager/IMetaManager with Harvest progression methods.

Requirements:
1. Add to IMetaManager interface:
   - GetTotalHarvest(), AddHarvest(long amount)
   - GetCurrentTier() -> HarvestTier
   - GetNutrients(), SpendNutrients(int amount)
   - PurchaseInstinct(InstinctType) -> bool
   - GetInstinctLevel(InstinctType) -> int
2. Implement in MetaManager
3. Ensure HarvestProgressionState is saved/loaded

Reference:
- Existing IMetaManager.cs, MetaManager.cs
```

### 10B.2 Seed Mastery Tracking
```
Add seed mastery (Growth Stage) tracking to MetaManager.

Requirements:
1. Add methods:
   - AddSeedMasteryXP(string characterId, int xp)
   - GetSeedMasteryData(string characterId)
   - GetGrowthStage(string characterId)
   - GetStartingWeaponLevel(string characterId)
2. Track XP earned per character at end of each run
3. Persist mastery data in HarvestProgressionState

Reference:
- SeedMasteryData structure from 10A.4
```

### 10B.3 Farmhand Selection System
```
Implement farmhand unlock and selection tracking.

Requirements:
1. Add methods:
   - GetUnlockedFarmhands() -> List<FarmhandDefinition>
   - SetSelectedFarmhands(List<string> ids)
   - GetSelectedFarmhands() -> List<FarmhandDefinition>
2. Limit selection to 3 farmhands maximum
3. Check unlock conditions (tier-based and achievement-based)
4. Persist selections in HarvestProgressionState

Reference:
- FarmhandDefinition from 10A.3
```

### 10B.4 Garden Unlock System
```
Implement garden unlock based on Harvest tier.

Requirements:
1. Add methods:
   - GetUnlockedGardens() -> List<GardenDefinition>
   - IsGardenUnlocked(GardenType) -> bool
   - GetSelectedGarden() -> GardenDefinition
   - SetSelectedGarden(GardenType)
2. Check HarvestRequired against TotalHarvest
3. Persist selection for run startup

Reference:
- GardenDefinition from 10A.2
```

## Phase 10C: Menu Scenes

### 10C.1 Main Menu Retheme
```
Update MainMenuScene with Mystic Seeds theme.

Requirements:
1. Change menu options:
   - "Plant Your Flag" (starts run flow)
   - "The Greenhouse" (new scene)
   - "Seed Almanac" (placeholder/disabled)
   - "Options" (existing)
   - "Quit" (existing)
2. Add Harvest bar at top (TotalHarvest + tier name)
3. Apply green/gold color scheme from mockup
4. Add subtle botanical visual flourishes

Reference:
- Existing MainMenuScene.cs
- design.md Main Menu section
- UIStyles for color patterns
```

### 10C.2 Harvest Bar Component
```
Create reusable HarvestBar UI component.

Requirements:
1. Create HarvestBar class that displays:
   - Harvest icon (emoji or sprite)
   - Formatted Harvest amount (e.g., "147,500,000")
   - Current tier name (e.g., "SAPLING")
   - Optional progress to next tier
2. Support positioning in scene header
3. Apply gold/orange theming

Reference:
- design.md Harvest Display States
- UIStyles for formatting
```

### 10C.3 The Greenhouse Scene
```
Implement GreenhouseScene as the meta hub.

Requirements:
1. Create GreenhouseScene : BaseScene
2. Three-panel layout:
   - Left: Primal Instincts (purchase/view)
   - Center: Seed Growth (mastery per character)
   - Right: Harvest Log (lifetime stats)
3. Tab navigation between panels
4. Instinct purchase flow with Nutrients
5. Display all seeds' growth stages
6. Show comprehensive lifetime stats
7. Navigation: Plant Your Flag button, View Farmhands, Achievements

Reference:
- design.md Greenhouse section
- mockup Greenhouse tab for layout
```

### 10C.4 Seed Select Scene
```
Create SeedSelectScene replacing CharacterSelectScene.

Requirements:
1. Create SeedSelectScene : BaseScene
2. Grid layout for 11 seeds (4 columns suggested)
3. Seed card showing:
   - Portrait/icon, Name, Type
   - Stat modifiers
   - Growth Stage progress bar
   - Lock state with Harvest requirement
4. Selected seed detail panel
5. ESC goes back, Enter proceeds to Garden Select

Reference:
- Existing CharacterSelectScene.cs for patterns
- design.md Seed Select section
```

### 10C.5 Garden Select Scene
```
Create GardenSelectScene for difficulty selection.

Requirements:
1. Create GardenSelectScene : BaseScene
2. 4 garden cards in horizontal row
3. Each card shows:
   - Name with color-coded top bar
   - Harvest requirement
   - Stat multipliers (HP, DMG, max start level)
   - Harvest gain multiplier
   - Enabled Instincts
   - Lock state
4. Selected garden detail panel
5. ESC goes back, Enter proceeds to Farmhands (if unlocked) or Pre-Run

Reference:
- design.md Garden Select section
- mockup Garden tab for layout
```

### 10C.6 Farmhands Select Scene
```
Create FarmhandsSelectScene for helper selection.

Requirements:
1. Create FarmhandsSelectScene : BaseScene
2. Only accessible at Sprout tier (30M Harvest) or higher
3. Grid of farmhand cards
4. 3 selection slots at top
5. Each card shows:
   - Icon, Name, Bonus description
   - Lock state with unlock condition
6. Active bonuses summary panel
7. Synergy hints when applicable
8. ESC goes back, Enter proceeds to Pre-Run Summary

Reference:
- design.md Farmhands section
- mockup Farmhands tab for layout
```

### 10C.7 Pre-Run Summary Scene
```
Create PreRunSummaryScene for final confirmation.

Requirements:
1. Create PreRunSummaryScene : BaseScene
2. Three-column layout:
   - Warrior (seed info, stage, stats)
   - Starting Loadout (weapon, passives, instincts)
   - Destination (garden, farmhands)
3. Effective Stats calculation panel
4. "Plant Your Flag" button to start
5. ESC goes back to previous screen
6. Tab option to skip this screen in future

Reference:
- design.md Pre-Run Summary section
- mockup Pre-Run tab for layout
```

## Phase 10D: Gameplay Integration

### 10D.1 Wave Manager Garden Multipliers
```
Integrate garden difficulty into WaveManager.

Requirements:
1. Add SetGardenMultipliers(GardenDefinition) method
2. Apply EnemyHPMultiplier to spawned enemy HP
3. Apply EnemyDamageMultiplier to enemy damage
4. Ensure multipliers persist through run
5. Pass multipliers through GameplayScene initialization

Reference:
- Existing WaveManager.cs
- GardenDefinition from 10A.2
```

### 10D.2 Farmhand Bonuses Application
```
Apply farmhand bonuses to player at run start.

Requirements:
1. Create FarmhandBonusApplicator class
2. Apply selected farmhand effects to PlayerStats
3. Handle special effects (Herbalist revive, Tinker bloom level)
4. Integrate into GameplayScene initialization

Reference:
- PlayerStats for stat application patterns
- FarmhandDefinition effects
```

### 10D.3 Harvest Earning at Run End
```
Calculate and add Harvest at run completion.

Requirements:
1. Calculate base Harvest from run performance (kills, time, level)
2. Apply garden HarvestMultiplier
3. Call MetaManager.AddHarvest() in OnRunEnd
4. Display Harvest earned on death/victory screen
5. Also track mastery XP for played character

Reference:
- GameOverScene for run end handling
- design.md Harvest calculations
```

### 10D.4 Instinct Effects Application
```
Apply Primal Instinct effects during gameplay.

Requirements:
1. Pest Sense: Enable spawn warning UI indicators
2. Bark Skin: Add armor stat modifier based on level
3. Alpha Bloom: Periodic stagger/damage to nearby enemies
4. Apply at run start based on MetaManager.GetInstinctLevel()
5. Respect garden's EnabledInstincts restriction

Reference:
- PlayerStats for stat modifiers
- Wave system for spawn warnings
```

## Phase 10E: Save System Extension

### 10E.1 Harvest State Persistence
```
Extend save system for HarvestProgressionState.

Requirements:
1. Add HarvestProgressionState to save file
2. Ensure all fields serialize correctly (dictionaries, enums)
3. Handle migration from saves without Harvest data
4. Test load/save cycle with all data types

Reference:
- Existing MetaSaveManager.cs
- HarvestProgressionState structure
```

### 10E.2 Data Migration
```
Handle save data migration for existing players.

Requirements:
1. Detect saves without Harvest data
2. Initialize new HarvestProgressionState with defaults
3. Convert existing character unlocks to Harvest-based
4. Set initial TotalHarvest based on lifetime kills/gold (optional)
5. Preserve all existing MetaProgressionState data

Reference:
- Existing save file structure
```

## Phase 10F: Polish & Validation

### 10F.1 Scene Flow Testing
```
Validate complete menu navigation flow.

Requirements:
1. Test Main Menu -> Greenhouse -> back
2. Test Main Menu -> Seed Select -> Garden -> Farmhands -> Summary -> Game
3. Test all back navigation (ESC)
4. Test locked state display at each step
5. Verify data passes correctly through flow

Reference:
- design.md Scene Flow diagram
```

### 10F.2 Progression Balance Testing
```
Validate progression curves and unlock timing.

Requirements:
1. Estimate Harvest per run at each difficulty
2. Verify tier unlock feels achievable
3. Verify Nutrient earning/spending balance
4. Test mastery XP accumulation rate
5. Adjust thresholds if needed

Reference:
- design.md Harvest Progression Tiers
```

### 10F.3 Visual Polish
```
Apply consistent theming across all menu scenes.

Requirements:
1. Audit all scenes for color consistency
2. Add transition animations between scenes
3. Add hover/selection animations for cards
4. Add audio feedback for navigation/selection
5. Test at all supported resolutions

Reference:
- mockup color scheme
- Existing UIStyles patterns
```

### 10F.4 Debug Commands
```
Add console commands for testing menu system.

Requirements:
1. Add `harvest_add <amount>` command
2. Add `harvest_set_tier <tier>` command
3. Add `nutrients_add <amount>` command
4. Add `unlock_all_seeds` command
5. Add `unlock_all_gardens` command
6. Add `unlock_all_farmhands` command
7. Add `mastery_set <characterId> <stage>` command

Reference:
- Existing ConsoleSystem commands
```
