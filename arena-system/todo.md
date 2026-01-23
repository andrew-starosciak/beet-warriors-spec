# Arena System - Todo

## Phase 9: Arena System

### Phase 9.0: Game Mode Foundation [COMPLETE]

#### 9.0.1 - GameMode Enum + GameModeConfig [COMPLETE]
- [x] Create `GameMode` enum (Standard, Infinite) in `src/BeetWarriors/Waves/GameMode.cs`
- [x] Create `GameModeConfig` struct with:
  - TimeMultiplier (Standard: 1.0, Infinite: 1.5)
  - BossCycling (Standard: false, Infinite: true)
  - BossCycleInterval (10 minutes for Infinite)
  - DeathModeTime (30 minutes for both)
- [x] Create static `GameModeConfigs` class with preset configurations

#### 9.0.2 - WaveManager Mode Support [COMPLETE]
- [x] Add `GameModeConfig` field to WaveManager
- [x] Apply `TimeMultiplier` to elapsed time calculations
- [x] Implement cycling boss spawns for Infinite mode (every 10 min)
- [x] Ensure death mode triggers at 30 min (real time for Standard, ~20 min real for Infinite)

#### 9.0.3 - GameplayScene Mode Parameters [COMPLETE]
- [x] Modify `GameplayScene` constructor to accept `arenaId`, `gameMode`, `difficulty`
- [x] Pass `GameModeConfig` to WaveManager on initialization
- [x] Store selected mode for end-of-run stats

#### 9.0.4 - ModeSelectScene [COMPLETE]
- [x] Create `ModeSelectScene` class (follows CharacterSelectScene pattern)
- [x] Display mode cards: Standard and Infinite Survival
- [x] Show mode description and key differences
- [x] Confirm selection proceeds to GameplayScene

#### 9.0.5 - Scene Flow Update [COMPLETE]
- [x] Update scene transitions: CharacterSelect → ModeSelect → GameplayScene
- [x] Pass character selection through ModeSelect to GameplayScene
- [x] Pass arena selection through ModeSelect to GameplayScene
- [x] Add back navigation support between selection scenes

#### 9.0.6 - RunEndStats GameMode Tracking [COMPLETE]
- [x] Add `GameMode` field to `RunEndStats`
- [x] Record selected mode when run starts
- [x] Display mode on death screen
- [ ] Consider separate leaderboards per mode (future - out of scope for 9.0)

---

### Phase 9A: Core Arena Infrastructure [COMPLETE]

#### 9.1 - ArenaDefinition Struct [COMPLETE]
- [x] Create `ArenaDefinition` struct with:
  - Identity: Id, Name, Description
  - Spatial: MapWidth, MapHeight (default 2000×3000)
  - Visuals: BackgroundTilesetName, TileSize, AmbientColor
  - Spawn: SpawnZoneConfig, AllowedPatterns, SpawnOverrides
  - Hazards: string[] (hazard IDs)
  - Unlock: ArenaUnlockCondition

#### 9.2 - 3 Starter Arena Definitions [COMPLETE]
- [x] The Garden (default)
  - 2000×3000, white ambient, no hazards
  - All flow patterns allowed
- [x] The Root Cellar
  - 1800×2800, darker ambient (80%)
  - Slow puddles, +20% Tank/-20% Ranged
  - River/Pincer only (no Spiral)
- [x] The Compost Heap
  - 2200×3200, greenish tint
  - Toxic puddles + regen zones
  - +30% Swarmer, +10% spawn rate

#### 9.3 - Background Tiling [COMPLETE]
- [x] Add `DrawArenaBackground()` method to RenderSystem
- [x] Implement tile rendering with camera transform
- [x] Calculate visible tile region from camera bounds
- [x] Support ambient color tinting per arena
- [x] Use `SamplerState.PointWrap` for efficient tiling

#### 9.4 - Arena Selection UI [COMPLETE]
- [x] Create `ArenaSelectScene` (follows CharacterSelectScene pattern)
- [x] Create `ArenaCard` UI component
- [x] Display arena cards with preview images
- [x] Show arena name, description, hazards list
- [x] Display map dimensions and flow pattern indicators
- [x] Display unlock requirements for locked arenas
- [x] Integrate into scene flow: CharacterSelect → ArenaSelect → ModeSelect → Gameplay

---

### Phase 9B: Spatial Gameplay Systems

#### 9.5 - Map Dimensions Config
- [ ] Create `SpawnZoneConfig` struct:
  - EdgeDepth (default: 150)
  - CornerRadius (default: 200)
  - MinSpawnDistance (default: 50)
  - MaxSpawnDistance (default: 200)
  - UseDirectionalWeighting (default: true)
- [ ] Update camera bounds to use arena-specific dimensions
- [ ] Validate spawn positions against map bounds

#### 9.6 - SectorManager (9 Sectors)
- [ ] Create `SectorManager` class
- [ ] Define 3×3 sector grid enum (NW, N, NE, W, CENTER, E, SW, S, SE)
- [ ] `GetPlayerSector(Vector2 position)` method
- [ ] `IsCornerSector(Sector)` helper
- [ ] `GetSectorBounds(Sector)` for spatial queries

#### 9.7 - SpawnZoneManager (Edge/Corner)
- [ ] Create `SpawnZoneManager` class
- [ ] Define edge zones (N, S, E, W) with depth
- [ ] Define corner zones (NW, NE, SW, SE) with radius
- [ ] `GetSpawnPosition(SpawnZone zone, int index, int count)` method
- [ ] Enemy type mapping per zone:
  - North: Swarmers, Chargers, Tanks
  - South: Swarmers, Exploders
  - East/West: Ranged, Summoners
  - Corners: Elites, Bosses, Phasers

#### 9.8 - Dynamic Spawn Weighting
- [ ] Create `SpawnWeight` struct (North, South, East, West, Corners)
- [ ] `CalculateSpawnWeights(playerPosition, worldBounds)` method
- [ ] Bias spawns opposite to player position
- [ ] Increase corner spawn weight when player camps corners
- [ ] Integrate with WaveManager spawn selection

#### 9.9 - FlowPatternManager
- [ ] Create `FlowPattern` enum (River, Pincer, Spiral, Siege, Cluster)
- [ ] Create `FlowPatternManager` class
- [ ] `GetActivePattern(elapsedTime)` method
- [ ] Pattern timing:
  - 0:00-5:00: River
  - 5:00-10:00: Pincer
  - 10:00-20:00: Multi-directional (mixed)
  - 20:00+: Spiral/Siege/Chaos

#### 9.10 - Flow Pattern Implementation
- [ ] River: Single direction stream
- [ ] Pincer: 2-3 direction convergence
- [ ] Spiral: Rotating spawn points
- [ ] Siege: All directions simultaneously
- [ ] Cluster: Grouped spawns in one area
- [ ] Pattern transitions with blending

---

### Phase 9C: Environmental Hazards

#### 9.11 - HazardDefinition Base
- [ ] Create `HazardDefinition` abstract class
- [ ] Properties: Id, Sprite, Size, Placement, Count
- [ ] Abstract methods: OnPlayerEnter, OnPlayerStay, OnPlayerExit
- [ ] Virtual methods: OnEnemyEnter, OnEnemyStay (for hazards affecting enemies)
- [ ] Create `HazardPlacement` enum (Random, Fixed, Pattern, Sector)

#### 9.12 - HazardManager
- [ ] Create `HazardManager` class
- [ ] `Initialize(HazardDefinition[])` on arena load
- [ ] Spawn hazards based on placement type
- [ ] Update hazards (tick OnPlayerStay for overlapping players)
- [ ] Integrate with SpatialGrid for collision queries
- [ ] Draw hazards on appropriate render layer

#### 9.13 - SlowPuddle Hazard
- [ ] Create `SlowPuddleHazard` class
- [ ] OnPlayerEnter: Apply -20% MoveSpeed modifier
- [ ] OnPlayerExit: Remove modifier
- [ ] OnEnemyEnter/Exit: Same effect on enemies
- [ ] Placeholder sprite (blue-ish puddle)

#### 9.14 - ToxicPool Hazard
- [ ] Create `ToxicPuddleHazard` class
- [ ] OnPlayerStay: Deal 3 DPS (ignore armor?)
- [ ] Visual: Green bubbling effect
- [ ] No effect on enemies (thematic - they're vegetables)

#### 9.15 - RegenZone Hazard
- [ ] Create `RegenZoneHazard` class
- [ ] OnPlayerStay: Heal +5 HP/sec
- [ ] Visual: Soft green glow
- [ ] Limited placement (1-2 per arena)

#### 9.16 - Wall Hazard
- [ ] Create `WallHazard` class
- [ ] OnPlayerEnter: Push back collision resolution
- [ ] OnEnemyEnter: Same collision resolution
- [ ] Static obstacle, blocks line of sight
- [ ] Fixed placement only

#### 9C.V - Hazard Visual Implementation

##### 9C.V1 - HazardRenderer Class
- [ ] Create `HazardRenderer` class in `src/BeetWarriors/Arena/Hazards/`
- [ ] Add type-specific `Draw()` method dispatch
- [ ] Integrate with RenderSystem hazard layer
- [ ] Support animation state tracking per hazard instance

##### 9C.V2 - SlowPuddle Visuals
- [ ] Implement irregular oval shape (noise-based edge distortion)
- [ ] Base color: rgba(100, 150, 200, 0.4) with darker border
- [ ] Wavy edge line rendering
- [ ] Subtle ripple animation at 0.5Hz wave frequency
- [ ] Semi-transparent to show floor beneath

##### 9C.V3 - ToxicPool Visuals
- [ ] Implement irregular pool shape with rough edges
- [ ] Base color: rgba(50, 205, 50, 0.5) lime green
- [ ] Sharp border: rgba(20, 100, 20, 0.8) darker green outline
- [ ] Bubble particle system (2-4/sec, upward, 3-6px size)
- [ ] Red tint flash on player enter (100ms damage feedback)

##### 9C.V4 - RegenZone Visuals
- [ ] Implement soft circular glow with radial gradient falloff
- [ ] Base color: rgba(100, 255, 150, 0.3) soft green
- [ ] Golden overlay: rgba(255, 215, 0, 0.2) shimmer
- [ ] Upward sparkle particles (4-8/sec, gold, drift)
- [ ] Optional center indicator ("+" or heart icon)

##### 9C.V5 - Wall Visuals
- [ ] Implement solid rectangular/polygonal shape
- [ ] Color: rgba(80, 80, 80, 1.0) stone gray, 100% opaque
- [ ] Dark 2px outline border for definition
- [ ] GI shadow casting integration (occluder)
- [ ] Shadow direction matches global light

##### 9C.V6 - FireGeyser State Machine Visuals
- [ ] Implement 3-state visual system (idle/warning/active)
- [ ] IDLE: rgba(100, 50, 20, 0.6), ember particles 1-2/sec
- [ ] WARNING: Transition to rgba(200, 100, 50, 0.8), pulsing glow 2Hz, embers 4-6/sec
- [ ] ACTIVE: rgba(255, 120, 0, 0.8), fire particle burst 20-30, expanded damage zone
- [ ] Smooth color lerp transitions between states
- [ ] Camera shake on eruption (coordinate with camera system)

##### 9C.V7 - Darkness Shader Integration
- [ ] Implement shader-based fog overlay
- [ ] Base color: rgba(0, 0, 0, 0.7) center fading to transparent
- [ ] Radial gradient edge falloff
- [ ] GI system integration: dim ambient light in darkness bounds
- [ ] Player visibility reduction (~150px radius in darkness)
- [ ] Optional dust particle atmosphere (1-2/sec random drift)

---

### Phase 9D: Integration & Polish

#### 9.17 - WaveManager Integration
- [ ] `ApplyArenaConfig(ArenaDefinition)` method
- [ ] Store spawn zone config
- [ ] Store allowed flow patterns
- [ ] Apply spawn table overrides
- [ ] Route spawn position queries through SpawnZoneManager

#### 9.18 - Arena Spawn Tables
- [ ] Create per-arena spawn table overrides
- [ ] Root Cellar: Tank-heavy, less Ranged
- [ ] Compost Heap: Swarmer-heavy, faster spawns
- [ ] Validate spawn tables at load time

#### 9.19 - Arena Unlocks
- [ ] Add `UnlockedArenas` HashSet to MetaProgressionState
- [ ] Garden: Always unlocked
- [ ] Root Cellar: Survive 15 minutes total (cumulative)
- [ ] Compost Heap: Kill 10,000 enemies total (cumulative)
- [ ] Persist unlocks via meta-system Save/Load
- [ ] Display unlock progress on locked arena cards

#### 9.20 - Visual Polish
- [ ] Create background tileset art for each arena
- [ ] Add edge decoration tiles (optional)
- [ ] Implement parallax background layers (optional)
- [ ] Add arena-specific particle effects (optional)

#### 9.21 - Zone Coverage Tuning
- [ ] Verify zone abilities hit 5-15% coverage target
- [ ] Adjust zone sizes if needed for strategic depth
- [ ] Test flow patterns with various zone builds
- [ ] Balance hazard placement for each arena

---

## Future Enhancements (Not in Phase 9)

- [ ] Additional arenas (4+)
- [ ] Arena-specific bosses
- [ ] Arena-specific music tracks
- [ ] Day/night cycle within arenas
- [ ] Destructible environment elements
- [ ] Arena events (random occurrences during run)
- [ ] Haki Strike aimed combat (Phase 9.25)
