# Wave System Todo

## Phase B.16.4: Wave Config Integration

**Depends On**: B.16.0 (data-system infrastructure) must be complete first
**Track B Task**: B.16.4

### Pending

- [ ] **B.16.4 Data-Driven Wave Timing** - Consume wave config from game_config.json
  - **Issue**: Wave timing constants are hardcoded in WaveManager.cs
  - **Fix**: Read wave settings from `ContentDataManager.GameConfig.Waves`
  - **Modify Files**:
    - `src/BeetWarriors/Waves/WaveManager.cs` - Read from GameConfig instead of hardcoded values
  - **Settings to consume**:
    - `eliteSpawnStartTime` (currently 300f / 5 min) - When elites start spawning
    - `deathModeStartTime` (currently 1800f / 30 min) - When death mode triggers
    - `clusterSpread` (currently 50f) - Cluster spawn radius in pixels
  - **Implementation**:
    ```csharp
    // In WaveManager constructor or Initialize
    private void LoadConfig()
    {
        var config = ContentDataManager.GameConfig.Waves;
        _eliteSpawnStartTime = config.EliteSpawnStartTime;
        _deathModeStartTime = config.DeathModeStartTime;
        _clusterSpread = config.ClusterSpread;
    }
    ```
  - **Hot-Reload Support**:
    - Subscribe to `ContentDataManager.OnDataReloaded`
    - On "game_config" reload, update timing thresholds
    - Note: Active waves continue with old settings; new thresholds apply going forward
  - **Verification**: Changes to game_config.json waves section affect spawn timing

### Future Considerations

- B.15.1 (Wave Data JSON) would allow full spawn table configuration
- This B.16.4 task focuses only on timing constants, not spawn tables
