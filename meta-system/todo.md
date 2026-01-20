# Meta System Todo

## Phase B.16.6: Meta Config Integration

**Depends On**: B.16.0 (data-system infrastructure) must be complete first
**Track B Task**: B.16.6

### Pending

- [ ] **B.16.6 Data-Driven PowerUp Costs** - Consume meta config from game_config.json
  - **Issue**: PowerUp upgrade costs are hardcoded in PowerUpDefinition.cs
  - **Fix**: Read meta settings from `ContentDataManager.GameConfig.Meta`
  - **Modify Files**:
    - `src/BeetWarriors/Meta/PowerUpDefinition.cs` - Read from GameConfig instead of hardcoded arrays
  - **Settings to consume**:
    - `standardUpgradeCosts` (currently [100, 250, 500, 1000, 2000]) - Cost per level for standard PowerUps
    - `revivalUpgradeCosts` (currently [500, 1500, 3000]) - Cost per level for Revival PowerUp
  - **Implementation**:
    ```csharp
    // In PowerUpDefinition
    public int GetUpgradeCost(int currentLevel)
    {
        var config = ContentDataManager.GameConfig.Meta;
        var costs = Type == PowerUpType.Revival
            ? config.RevivalUpgradeCosts
            : config.StandardUpgradeCosts;

        if (currentLevel >= costs.Length)
            return int.MaxValue; // Max level reached

        return costs[currentLevel];
    }
    ```
  - **Hot-Reload Support**:
    - No subscription needed - costs are read on each shop interaction
    - Changes take effect immediately in PowerUp shop
  - **Verification**: Changes to game_config.json meta section affect shop prices
  - **Note**: Supports variable-length cost arrays for different progression curves
