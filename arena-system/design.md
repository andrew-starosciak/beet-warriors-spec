# Arena System - Design

## Overview

The arena system provides multiple themed play spaces for Beet Warriors. Unlike traditional level-based games, arenas are **continuous survival environments** that provide visual variety and optional gameplay modifiers without changing the core VS-style loop.

This spec covers both visual theming AND spatial gameplay mechanics that make arena combat strategic.

## Key Insight

"Levels" in VS-style games are **arenas**, not discrete stages:
- Same survival gameplay structure
- Boss waves (timing varies by game mode)
- Death mode for endgame challenge
- Different visuals and optional hazards
- **Strategic spatial gameplay** through zone control and spawn flow
- **Multiple game modes** for different play experiences

---

## Part 0: Game Modes

### Overview

Beet Warriors supports multiple game modes that modify the pacing and structure of runs. All modes use the same arenas, enemies, and progression systems but alter timing and boss mechanics.

### Game Mode Definition

```csharp
public enum GameMode
{
    Standard,   // Normal 30-minute run with fixed boss times
    Infinite    // Accelerated survival with cycling bosses
}

public readonly struct GameModeConfig
{
    public GameMode Mode { get; init; }
    public string Name { get; init; }
    public string Description { get; init; }

    // Time scaling
    public float TimeMultiplier { get; init; }      // How fast game time progresses

    // Boss configuration
    public bool BossCycling { get; init; }          // Do bosses repeat after final boss?
    public float BossCycleInterval { get; init; }   // Minutes between cycling bosses

    // Death mode
    public float DeathModeTime { get; init; }       // Game time when death mode starts
}
```

### Mode Comparison

| Aspect | Standard Mode | Infinite Survival Mode |
|--------|---------------|------------------------|
| Time Multiplier | 1.0x | 1.5x |
| Boss Schedule | 10/20/30 min (fixed) | Every 10 min (cycling) |
| Death Mode Starts | 30 min game time | 30 min game time (~20 min real) |
| Real Time to Death Mode | ~30 minutes | ~20 minutes |
| Victory Condition | None - survive Death Mode | None - survive as long as possible |
| Target Audience | Standard experience | High-score chasers, replayability |

### Static Configurations

```csharp
public static class GameModeConfigs
{
    public static readonly GameModeConfig Standard = new()
    {
        Mode = GameMode.Standard,
        Name = "Standard",
        Description = "Classic survival experience. Bosses at 10, 20, and 30 minutes.",
        TimeMultiplier = 1.0f,
        BossCycling = false,
        BossCycleInterval = 0f,
        DeathModeTime = 30f
    };

    public static readonly GameModeConfig Infinite = new()
    {
        Mode = GameMode.Infinite,
        Name = "Infinite Survival",
        Description = "Accelerated chaos. 1.5x time speed, bosses cycle every 10 minutes.",
        TimeMultiplier = 1.5f,
        BossCycling = true,
        BossCycleInterval = 10f,
        DeathModeTime = 30f  // In game time, reached at ~20 min real time
    };

    public static GameModeConfig GetConfig(GameMode mode) => mode switch
    {
        GameMode.Standard => Standard,
        GameMode.Infinite => Infinite,
        _ => Standard
    };
}
```

### WaveManager Integration

The WaveManager applies the game mode configuration to modify spawn timing:

```csharp
public class WaveManager
{
    private GameModeConfig _modeConfig;
    private float _realElapsedTime;

    public float GameTime => _realElapsedTime * _modeConfig.TimeMultiplier;

    public void Initialize(GameModeConfig config)
    {
        _modeConfig = config;
    }

    public void Update(float deltaTime)
    {
        _realElapsedTime += deltaTime;

        // Use GameTime for all spawn calculations
        float gameMinutes = GameTime / 60f;

        // Check for boss spawns
        if (_modeConfig.BossCycling)
        {
            // Cycling: spawn boss every BossCycleInterval minutes
            int expectedBosses = (int)(gameMinutes / _modeConfig.BossCycleInterval);
            if (expectedBosses > _bossesSpawned)
            {
                SpawnCyclingBoss(_bossesSpawned);
                _bossesSpawned++;
            }
        }
        else
        {
            // Fixed: spawn at 10, 20, 30 minutes
            CheckFixedBossSpawns(gameMinutes);
        }

        // Death mode check
        if (gameMinutes >= _modeConfig.DeathModeTime && !_deathModeActive)
        {
            ActivateDeathMode();
        }
    }
}
```

---

### ModeSelectScene

The ModeSelectScene appears after ArenaSelect and before GameplayScene.

#### Scene Flow

```
MainMenu → CharacterSelect → ArenaSelect → ModeSelect → GameplayScene
                                              ▲
                                              │
                                    Select mode + difficulty
```

#### UI Layout

```
┌─────────────────────────────────────────────────────────────┐
│                     SELECT GAME MODE                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌─────────────────────┐    ┌─────────────────────┐       │
│   │     STANDARD        │    │  INFINITE SURVIVAL  │       │
│   │                     │    │                     │       │
│   │  Classic survival   │    │  Accelerated chaos  │       │
│   │  experience         │    │  1.5x time speed    │       │
│   │                     │    │                     │       │
│   │  Bosses: 10/20/30m  │    │  Bosses every 10m   │       │
│   │  Death Mode: 30m    │    │  Death Mode: ~20m   │       │
│   │                     │    │  (real time)        │       │
│   └─────────────────────┘    └─────────────────────┘       │
│                                                             │
│              [CONFIRM]        [BACK]                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### Implementation

```csharp
public class ModeSelectScene : Scene
{
    private int _selectedCharacterIndex;
    private string _selectedArenaId;
    private GameMode _selectedMode = GameMode.Standard;

    public ModeSelectScene(Game game, int characterIndex, string arenaId)
    {
        _selectedCharacterIndex = characterIndex;
        _selectedArenaId = arenaId;
    }

    private void OnConfirm()
    {
        var config = GameModeConfigs.GetConfig(_selectedMode);
        var gameplayScene = new GameplayScene(
            _game,
            _selectedCharacterIndex,
            _selectedArenaId,
            config
        );
        _sceneManager.PushScene(gameplayScene);
    }

    private void OnBack()
    {
        _sceneManager.PopScene(); // Return to ArenaSelect
    }
}
```

---

### RunEndStats Integration

```csharp
public class RunEndStats
{
    // Existing fields...
    public string CharacterId { get; set; }
    public float SurvivalTime { get; set; }
    public int EnemiesKilled { get; set; }

    // New fields for game mode
    public GameMode GameMode { get; set; }
    public string ArenaId { get; set; }
    public float RealTimePlayed { get; set; }  // Actual elapsed time
    public float GameTimePlayed { get; set; }  // Scaled game time
}
```

---

## Part 1: Spatial Gameplay Design

### Map Dimensions

```
Standard Arena: 2000px × 3000px (portrait orientation)
Player Hitbox: 24px
Map/Player Ratio: ~83×

Camera View (1920×1080 scaled):
- Shows ~96% of map width
- Shows ~36% of map height
- Off-screen buffer: ~40px beyond camera edge
- Spawn distance: 50-100px beyond camera
```

| Metric | Value | Notes |
|--------|-------|-------|
| Map Width | 2000px | Wide lanes for flow |
| Map Height | 3000px | Vertical kiting space |
| Player Hitbox | 24px | Tiny relative to map |
| Camera View | 1920×1080 | Most width visible |
| Spawn Buffer | 50-200px | Off-screen spawn zone |

### Zone Size Reference

Zones should cover meaningful area without trivializing positioning:

| Zone Type | Size | Coverage | Relative to Player |
|-----------|------|----------|-------------------|
| Fire Patch | 60px radius | ~0.2% of map | 5× player size |
| Ice Trail | 40px wide | ~2% when full | Chain segments |
| Room Sphere | 150px radius | ~1.2% of map | 12.5× player size |
| Slow Field | 100px radius | ~0.5% of map | 8× player size |
| Dark Vortex | 80px radius + 200px pull | Pull zone ~6% | Gravity funnel |

**Target Zone Coverage: 5-15% of visible screen at any time**
- <5%: Too sparse, enemies flow freely
- 5-15%: Strategic, forces pathing decisions
- >15%: Too crowded, trivializes positioning

---

### Spawn Zone Layout

```
┌─────────────────────────────────────────────────┐
│  ●NW            NORTH SPAWN                ●NE  │
│                                                 │
│ W                                             E │
│ E                                             A │
│ S                   PLAY AREA                 S │
│ T              (Player + Enemies)             T │
│                                                 │
│                                                 │
│  ●SW            SOUTH SPAWN                ●SE  │
└─────────────────────────────────────────────────┘

● = Corner spawn zones (Elites/Bosses)
```

#### Spawn Zones

| Zone | Position | Primary Enemies | Flow Direction | Pressure Type |
|------|----------|-----------------|----------------|---------------|
| North Edge | y: -50 to -150 | Swarmers, Chargers, Tanks | Downward | Main wave, pushes south |
| South Edge | y: 3050 to 3150 | Swarmers, Exploders | Upward | Flanking, punishes retreat |
| West Edge | x: -50 to -150 | Ranged, Summoners | Rightward | Crossfire from side |
| East Edge | x: 2050 to 2150 | Ranged, Summoners | Leftward | Crossfire from side |
| Corners | All 4 | Elites, Bosses, Phasers | Diagonal inward | High-threat vectors |

**Spawn Zone Dimensions:**
- Edge zones: 150px deep × full edge length
- Corner zones: 200px radius circles
- Min spawn distance: 50px beyond camera
- Max spawn distance: 200px beyond camera

---

### Sector System

The map divides into 9 sectors for strategic spawn weighting:

```
┌─────────┬─────────┬─────────┐
│   NW    │    N    │   NE    │
│         │         │         │
├─────────┼─────────┼─────────┤
│    W    │ CENTER  │    E    │
│         │ (Safe)  │         │
├─────────┼─────────┼─────────┤
│   SW    │    S    │   SE    │
│         │         │         │
└─────────┴─────────┴─────────┘

Each sector: ~667px × 1000px
Sector/Player ratio: ~28×
Zones per sector: 4-6 comfortably
```

#### Sector Roles

| Sector | Role | Spawn Weighting |
|--------|------|-----------------|
| CENTER | Safest, all directions equal | Balanced (easy to manage) |
| N/S | High traffic lanes | Primary wave paths |
| E/W | Ranged crossfire zones | Side pressure |
| Corners (NW/NE/SW/SE) | Elite/Boss spawn | High-threat vectors |

---

### Dynamic Spawn Weighting

Spawns **react to player position** to prevent camping and degenerate strategies:

| Player Position | Primary Spawns | Secondary Spawns | Result |
|-----------------|----------------|------------------|--------|
| Center | All edges equally | Random corners | Balanced pressure |
| North sectors | South heavy (60%) | E/W flanks | Push back to center |
| Corner (e.g., NW) | Opposite corner (SE) | Adjacent edges | Punish camping |
| Edge (e.g., W) | Opposite edge (E) | N/S | Crossfire pressure |

```csharp
public struct SpawnWeight
{
    public float North;
    public float South;
    public float East;
    public float West;
    public float Corners;
}

SpawnWeight CalculateSpawnWeights(Vector2 playerPosition, Rectangle worldBounds)
{
    // Normalize player position to 0-1
    float normalizedX = playerPosition.X / worldBounds.Width;
    float normalizedY = playerPosition.Y / worldBounds.Height;

    // Bias spawns opposite to player position
    return new SpawnWeight
    {
        North = MathF.Max(0.1f, normalizedY),         // More north spawns if player is south
        South = MathF.Max(0.1f, 1f - normalizedY),    // More south spawns if player is north
        East = MathF.Max(0.1f, 1f - normalizedX),     // More east spawns if player is west
        West = MathF.Max(0.1f, normalizedX),          // More west spawns if player is east
        Corners = IsInCornerSector(playerPosition) ? 0.5f : 0.2f  // More corners if camping
    };
}
```

---

### Flow Patterns

Named patterns define how enemies flow toward the player:

#### River Flow
- **When:** Early game, constant pressure
- **Behavior:** Single direction stream, enemies follow path
- **Counter:** Create perpendicular lane to slice flow
- **Best Fruits:** Fire (trail), Ice (slow wall), String (web)

#### Pincer
- **When:** Mid game, multi-directional
- **Behavior:** Enemies converge from 2-3 directions
- **Counter:** Circular zone around self, or escape one direction
- **Best Fruits:** Room (sphere), Dark (pull to center), Paw (push one side)

#### Spiral
- **When:** Late game, chaotic
- **Behavior:** Spawn points rotate around player
- **Counter:** Constant movement, trail behind self
- **Best Fruits:** Fire/Ice (trails), Shadow (echo attacks)

#### Siege
- **When:** Boss phase, all directions
- **Behavior:** Overwhelming from all edges simultaneously
- **Counter:** Burst abilities, clear waves, focus boss
- **Best Fruits:** Nuclear (chain), Flame Emperor (detonate all)

```csharp
public enum FlowPattern
{
    River,          // Single direction stream
    Pincer,         // 2-3 direction convergence
    Spiral,         // Rotating spawn points
    Siege,          // All directions at once
    Cluster         // Grouped spawns in one area
}

public class WaveDefinition
{
    public FlowPattern Pattern { get; init; }
    public float StartTime { get; init; }
    public float Duration { get; init; }
    public EnemyType[] EnemyTypes { get; init; }
    public int EnemyCount { get; init; }
}
```

---

### Spawn Cycle Timeline

| Time | Enemies/10s | Max On Screen | Pattern | Notes |
|------|-------------|---------------|---------|-------|
| 0:00 - 2:00 | 5 | 15 | Single direction | Tutorial |
| 2:00 - 5:00 | 10 → 20 | 25 | River flow | Escalation |
| 5:00 - 10:00 | 25 → 35 | 40 | Pincer | Pre-boss buildup |
| 10:00 - 15:00 | 40 | 55 | Multi-directional | Post-evolution power |
| 15:00 - 20:00 | 50 | 70 | Spiral + siege | Zone mastery required |
| 20:00 - 25:00 | 60 | 85 | Chaos | All patterns mixed |
| 25:00+ | N/A (cap) | 100 (HARD CAP) | Elite conversion | Death mode |

#### Wave Composition Examples

**Basic Horde** (0:00 - 10:00)
- 12 Swarmers from single direction
- Spawns over 3 seconds
- Tests basic lane creation

**Firing Squad** (2:00+)
- 5 Ranged in a line from East or West
- Creates projectile wall
- Forces repositioning

**Charger Pack** (5:00+)
- 3 Chargers from different corners, 1s apart
- Staggered telegraphs
- Punishes standing still

**Splitter Swarm** (8:00+)
- 4 Splitters (→ 8 → 16 → 32 potential)
- Tests chain damage
- Nuclear fruit excels

**Death Wave** (25:00+)
- Every enemy type simultaneously
- Full kit required

---

## Part 2: Arena Definitions

### Arena Definition Structure

```csharp
public readonly struct ArenaDefinition
{
    // Identity
    public string Id { get; init; }              // "garden", "root_cellar", "compost"
    public string Name { get; init; }            // "The Garden"
    public string Description { get; init; }     // Flavor text for UI

    // Spatial Configuration
    public int MapWidth { get; init; }           // Default: 2000
    public int MapHeight { get; init; }          // Default: 3000
    public Rectangle WorldBounds => new(0, 0, MapWidth, MapHeight);

    // Visuals
    public Texture2D BackgroundTileset { get; init; }
    public int TileSize { get; init; }           // 64 or 128 typically
    public Color AmbientColor { get; init; }     // Atmosphere tint

    // Spawn Configuration
    public SpawnZoneConfig SpawnZones { get; init; }
    public FlowPattern[] AllowedPatterns { get; init; }
    public SpawnTableOverride[] SpawnOverrides { get; init; }

    // Hazards
    public HazardDefinition[] Hazards { get; init; }

    // Unlock
    public UnlockCondition UnlockCondition { get; init; }
}

public struct SpawnZoneConfig
{
    public int EdgeDepth { get; init; }          // Default: 150
    public int CornerRadius { get; init; }       // Default: 200
    public int MinSpawnDistance { get; init; }   // Default: 50
    public int MaxSpawnDistance { get; init; }   // Default: 200
    public bool UseDirectionalWeighting { get; init; }  // Default: true
}
```

---

### Starter Arenas (MVP)

#### 1. The Garden (Default)
- **Theme**: Bright, colorful vegetable garden
- **Dimensions**: 2000×3000 (standard)
- **Background**: Green grass tiles, dirt paths
- **Ambient Color**: White (no tint)
- **Hazards**: None (beginner-friendly)
- **Spawn Adjustments**: None (baseline)
- **Flow Patterns**: All allowed
- **Unlock**: Always available

#### 2. The Root Cellar
- **Theme**: Dark underground storage area
- **Dimensions**: 1800×2800 (slightly smaller, cramped feel)
- **Background**: Stone floor, wooden crate decorations
- **Ambient Color**: Darker (80% brightness)
- **Hazards**: Slow puddles (water/mud)
- **Spawn Adjustments**: +20% Tank weight, -20% Ranged weight
- **Flow Patterns**: River, Pincer (no Spiral - ceiling)
- **Unlock**: Survive 15 minutes total (cumulative)

#### 3. The Compost Heap
- **Theme**: Decaying organic matter, murky atmosphere
- **Dimensions**: 2200×3200 (larger, spread out)
- **Background**: Dark brown/green decomposing tiles
- **Ambient Color**: Greenish tint (toxic feel)
- **Hazards**:
  - Toxic puddles (3 DPS)
  - Regeneration zones (+5 HP/sec)
- **Spawn Adjustments**: +30% Swarmer weight, +10% spawn rate
- **Flow Patterns**: All allowed + increased Siege frequency
- **Unlock**: Kill 10,000 enemies total (cumulative)

---

## Part 3: Environmental Hazards

### Base Class

```csharp
public abstract class HazardDefinition
{
    public string Id { get; init; }
    public Texture2D Sprite { get; init; }
    public Vector2 Size { get; init; }
    public HazardPlacement Placement { get; init; }
    public int Count { get; init; }

    public abstract void OnPlayerEnter(Player player);
    public abstract void OnPlayerStay(Player player, float deltaTime);
    public abstract void OnPlayerExit(Player player);
    public virtual void OnEnemyEnter(Enemy enemy) { }
    public virtual void OnEnemyStay(Enemy enemy, float deltaTime) { }
}

public enum HazardPlacement
{
    Random,     // Randomly placed at arena start
    Fixed,      // Predefined positions
    Pattern,    // Generated pattern (grid, ring, etc.)
    Sector      // One per sector
}
```

### Hazard Types

| Hazard | Effect | Player | Enemy | Implementation |
|--------|--------|--------|-------|----------------|
| Slow Puddle | -20% move speed | Yes | Yes | StatModifier on enter |
| Toxic Pool | 3 damage/sec | Yes | No | TakeDamage in OnPlayerStay |
| Regen Zone | +5 HP/sec | Yes | No | Heal in OnPlayerStay |
| Wall | Blocks movement | Yes | Yes | Collision resolution |
| Fire Geyser | Periodic burst | Yes | Yes | Timed damage pulse |
| Darkness | Reduced vision | Yes | No | Shader effect |

---

## Part 3.5: Hazard Visual Specification

This section documents the visual representation approach for each hazard type, establishing a consistent visual language that allows players to quickly recognize and react to environmental elements.

### Visual Language Principles

#### Hazards vs Zones Distinction

Environmental hazards (arena-defined) must be visually distinct from player-spawned zones to avoid confusion:

| Aspect | Zones (Phase 6.5) | Hazards (Phase 9C) |
|--------|-------------------|-------------------|
| Origin | Player-spawned (trails, abilities) | Arena-defined (pre-placed) |
| Lifetime | Temporary (2-10 seconds) | Persistent or cycling |
| Visual Priority | Secondary feedback | Primary navigation |
| Shape | Circular | Varied (irregular, rectangular) |

**Key Insight**: Hazards use irregular, natural-looking shapes while player zones use clean geometric shapes. This immediate shape distinction helps players parse the battlefield at a glance.

### Color Palette

All hazard colors are defined with rgba values for consistent implementation:

| Hazard | Primary Color | Secondary/Border | Notes |
|--------|---------------|------------------|-------|
| SlowPuddle | rgba(100, 150, 200, 0.4) | Darker blue-brown border | Watery, mud-like |
| ToxicPool | rgba(50, 205, 50, 0.5) | rgba(20, 100, 20, 0.8) border | Lime green, toxic |
| RegenZone | rgba(100, 255, 150, 0.3) | rgba(255, 215, 0, 0.2) overlay | Soft green + golden |
| Wall | rgba(80, 80, 80, 1.0) | Dark 2px outline | Opaque stone gray |
| FireGeyser (idle) | rgba(100, 50, 20, 0.6) | - | Dark, dormant |
| FireGeyser (active) | rgba(255, 120, 0, 0.8) | Orange-red | Bright, dangerous |
| Darkness | rgba(0, 0, 0, 0.7) | Fades to transparent | Fog overlay |

### Per-Hazard Visual Specifications

#### 1. SlowPuddle (-20% move speed)

```
Visual Properties:
- Color: rgba(100, 150, 200, 0.4) blue/brown with darker border
- Shape: Irregular oval (NOT a perfect circle)
- Border: Wavy edge line, organic appearance
- Animation: Subtle ripple animation at 0.5Hz wave frequency

Rendering Notes:
- Use noise-based edge distortion for organic shape
- Ripple effect radiates from center outward
- Semi-transparent to show floor beneath
```

#### 2. ToxicPool (3 DPS to player)

```
Visual Properties:
- Color: rgba(50, 205, 50, 0.5) lime green
- Shape: Irregular pool shape with rough edges
- Border: Sharp edge with rgba(20, 100, 20, 0.8) darker green outline
- Animation: Bubble particles rising (2-4 per second)
- Warning: Red tint flash on player enter (damage feedback)

Rendering Notes:
- Bubbles spawn at random positions within pool bounds
- Bubble size: 3-6 pixels, rise speed: 20-40 px/sec
- Flash effect: 100ms red overlay when player first takes damage
```

#### 3. RegenZone (+5 HP/sec)

```
Visual Properties:
- Color: rgba(100, 255, 150, 0.3) soft green base
- Overlay: rgba(255, 215, 0, 0.2) golden shimmer
- Shape: Soft circular glow with fading edges (NO hard border)
- Animation: Upward golden sparkle particles
- Indicator: Optional "+" or heart icon at center

Rendering Notes:
- Use radial gradient for soft edge falloff
- Sparkle particles: 4-8 per second, gold colored
- Sparkle trajectory: upward with slight random drift
- Beneficial hazard = warm, inviting colors
```

#### 4. Wall (blocks movement)

```
Visual Properties:
- Color: rgba(80, 80, 80, 1.0) stone gray, 100% opaque
- Shape: Rectangular or polygonal (level-designed)
- Border: Dark 2px outline for definition
- Animation: None (static obstacle)
- Shadow: Casts GI shadow for depth perception

Rendering Notes:
- Fully opaque - no transparency
- Integrate with GI system for shadow casting
- Shadow direction matches global light direction
- Consider subtle texture for visual interest
```

#### 5. FireGeyser (periodic burst damage)

```
State Machine:
idle(3-5s) -> warning(1s) -> active(2s) -> idle

Visual Properties by State:

IDLE STATE (3-5 seconds):
- Color: rgba(100, 50, 20, 0.6) dark circle
- Animation: Subtle ember particles (1-2 per second)
- Embers: Small orange dots, slow upward drift

WARNING STATE (1 second):
- Color: Transitions to rgba(200, 100, 50, 0.8)
- Animation: Pulsing glow (2Hz frequency)
- Effect: Brightness oscillates, embers increase to 4-6/sec
- Audio: Warning sound cue

ACTIVE STATE (2 seconds):
- Color: rgba(255, 120, 0, 0.8) bright orange
- Zone: Expanded damage radius visible
- Animation: Upward fire particle burst (20-30 particles)
- Effect: Screen shake on eruption (camera system integration)

Rendering Notes:
- State transitions should be smooth (lerp colors)
- Warning state is critical for player reaction time
- Particle burst should be dramatic and visible
```

#### 6. Darkness (reduced vision)

```
Visual Properties:
- Color: rgba(0, 0, 0, 0.7) at center
- Effect: Fades to transparent at edges (radial gradient)
- Shape: Large irregular area defined by arena

Implementation:
- Shader-based fog overlay affecting view
- Integration: Dims GI ambient lighting in affected area
- Player visibility: Reduced to ~150px radius within darkness
- Enemies in darkness: Partially visible (silhouettes)

Rendering Notes:
- Requires shader integration with lighting system
- Darkness zones override GI ambient in their bounds
- Consider subtle particle dust for atmosphere
```

### Visual Hierarchy (Threat Recognition)

Players should be able to instantly categorize hazards by visual intensity:

```
┌─────────────────────────────────────────────────────────────────┐
│                    VISUAL HIERARCHY                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  HIGH CONTRAST / SOLID                                          │
│  └── Wall (opaque, casts shadow)                                │
│      Immediately visible, blocks path                           │
│                                                                  │
│  WARNING / DANGEROUS                                            │
│  └── ToxicPool (bright green, bubbles)                         │
│  └── FireGeyser-active (bright orange, particles)              │
│      Demands attention, avoid or take damage                    │
│                                                                  │
│  UTILITY / NEUTRAL                                              │
│  └── SlowPuddle (blue, wavy)                                   │
│      Noticeable but not urgent                                  │
│                                                                  │
│  BENEFICIAL                                                      │
│  └── RegenZone (soft glow, sparkles)                           │
│      Inviting, warm colors indicate safety                      │
│                                                                  │
│  ATMOSPHERIC                                                     │
│  └── Darkness (shader overlay)                                  │
│      Environmental, affects visibility not health directly      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### Animation & Particle Requirements

| Hazard | Particle System | Frequency | Direction |
|--------|-----------------|-----------|-----------|
| SlowPuddle | Ripple shader | 0.5Hz | Radial outward |
| ToxicPool | Bubble particles | 2-4/sec | Upward |
| RegenZone | Sparkle particles | 4-8/sec | Upward with drift |
| Wall | None | - | - |
| FireGeyser (idle) | Ember particles | 1-2/sec | Upward slow |
| FireGeyser (warning) | Ember particles | 4-6/sec | Upward fast |
| FireGeyser (active) | Fire burst | 20-30 burst | Upward explosive |
| Darkness | Dust particles | 1-2/sec | Random drift |

### GI/Shadow Integration

Hazards interact with the lighting system:

| Hazard | GI Interaction |
|--------|----------------|
| Wall | Casts shadow (occluder) |
| Darkness | Dims ambient light in bounds |
| RegenZone | Optional subtle glow emission |
| FireGeyser (active) | Optional point light emission |
| Others | No GI interaction |

### Implementation Class: HazardRenderer

```csharp
public class HazardRenderer
{
    public void Draw(SpriteBatch spriteBatch, HazardDefinition hazard, Vector2 position)
    {
        switch (hazard)
        {
            case SlowPuddleHazard slow:
                DrawSlowPuddle(spriteBatch, slow, position);
                break;
            case ToxicPuddleHazard toxic:
                DrawToxicPool(spriteBatch, toxic, position);
                break;
            case RegenZoneHazard regen:
                DrawRegenZone(spriteBatch, regen, position);
                break;
            case WallHazard wall:
                DrawWall(spriteBatch, wall, position);
                break;
            case FireGeyserHazard geyser:
                DrawFireGeyser(spriteBatch, geyser, position);
                break;
        }
    }

    // Per-hazard type Draw methods with particle/animation state
    private void DrawSlowPuddle(SpriteBatch spriteBatch, SlowPuddleHazard hazard, Vector2 position);
    private void DrawToxicPool(SpriteBatch spriteBatch, ToxicPuddleHazard hazard, Vector2 position);
    private void DrawRegenZone(SpriteBatch spriteBatch, RegenZoneHazard hazard, Vector2 position);
    private void DrawWall(SpriteBatch spriteBatch, WallHazard hazard, Vector2 position);
    private void DrawFireGeyser(SpriteBatch spriteBatch, FireGeyserHazard hazard, Vector2 position);
}
```

---

## Part 4: Rendering & UI

### Background Rendering

```csharp
public void DrawBackground(ArenaDefinition arena, Camera2D camera)
{
    var visibleBounds = camera.GetVisibleWorldBounds();

    int startX = (visibleBounds.Left / arena.TileSize) * arena.TileSize;
    int startY = (visibleBounds.Top / arena.TileSize) * arena.TileSize;
    int endX = visibleBounds.Right + arena.TileSize;
    int endY = visibleBounds.Bottom + arena.TileSize;

    for (int y = startY; y < endY; y += arena.TileSize)
    {
        for (int x = startX; x < endX; x += arena.TileSize)
        {
            _spriteBatch.Draw(
                arena.BackgroundTileset,
                new Rectangle(x, y, arena.TileSize, arena.TileSize),
                arena.AmbientColor);
        }
    }
}
```

### Transform Order
1. Camera transform (player follow, zoom, shake)
2. Viewport scale (reference → screen)
3. Letterbox offset

---

### Arena Selection Flow

```
Main Menu
    │
    ▼
Character Select (Phase 7.11)
    │
    ▼
Arena Select (Phase 9.4)
    │
    ▼
Mode Select (Phase 9.0.4)  ◀── NEW
    │
    ▼
Gameplay Scene (with character, arena, mode)
```

### Selection UI Components
- Arena cards (similar to character cards)
- Preview panel showing:
  - Arena name and description
  - Map dimensions and preview
  - Hazard list with icons
  - Spawn table adjustments (if any)
  - Flow pattern indicators
  - Unlock requirement (if locked)

---

## Part 5: Integration Points

### GameplayScene
```csharp
public GameplayScene(Game game, int characterIndex, string arenaId, GameModeConfig modeConfig)
{
    _characterIndex = characterIndex;
    _arena = ArenaDefinitions.GetArena(arenaId);
    _modeConfig = modeConfig;

    _camera.SetWorldBounds(_arena.WorldBounds);
    _hazardManager.Initialize(_arena.Hazards);
    _sectorManager.Initialize(_arena.WorldBounds);
    _spawnZoneManager.Initialize(_arena.SpawnZones);
    _waveManager.Initialize(_modeConfig);  // Apply game mode to wave spawning
}
```

### WaveManager
```csharp
public void ApplyArenaConfig(ArenaDefinition arena)
{
    _spawnZones = arena.SpawnZones;
    _allowedPatterns = arena.AllowedPatterns;

    foreach (var override in arena.SpawnOverrides)
    {
        _spawnWeights[override.EnemyType] *= override.WeightMultiplier;
    }
}

public Vector2 GetSpawnPosition(FlowPattern pattern)
{
    var weights = CalculateSpawnWeights(_player.Position, _arena.WorldBounds);
    var zone = SelectZone(weights);
    return GetPositionInZone(zone, pattern);
}
```

### SectorManager (NEW)
```csharp
public class SectorManager
{
    public const int SectorColumns = 3;
    public const int SectorRows = 3;

    public Sector GetPlayerSector(Vector2 position);
    public SpawnWeight GetSpawnWeightsForSector(Sector sector);
    public bool IsCornerSector(Sector sector);
}
```

### MetaProgressionState
```csharp
public HashSet<string> UnlockedArenas { get; set; } = new() { "garden" };
```

---

## Dependencies

| Dependency | Required For | Phase |
|------------|--------------|-------|
| Meta-system unlock tracking | Arena unlocks | 7.8 |
| Character select UI pattern | Arena select UI | 7.11 |
| Wave system spawn tables | Arena overrides | 5.1 |
| Zone system | Zone coverage balancing | 6.5 |
| Complete gameplay loop | Testing | Phases 1-6 |

---

## File Structure

```
src/BeetWarriors/Waves/
├── GameMode.cs             # GameMode enum + GameModeConfig struct
└── GameModeConfigs.cs      # Static mode configurations (or in GameMode.cs)

src/BeetWarriors/Arena/
├── ArenaDefinition.cs      # Arena data structure
├── ArenaDefinitions.cs     # Static arena definitions
├── ArenaManager.cs         # Arena loading and state
├── SectorManager.cs        # 9-sector system
├── SpawnZoneManager.cs     # Directional spawn zones
├── FlowPatternManager.cs   # Wave flow patterns
└── Hazards/
    ├── HazardDefinition.cs # Base hazard class
    ├── HazardManager.cs    # Hazard spawning and update
    ├── SlowPuddleHazard.cs
    ├── ToxicPuddleHazard.cs
    ├── RegenZoneHazard.cs
    ├── WallHazard.cs
    └── FireGeyserHazard.cs

src/BeetWarriors/Scenes/
├── ArenaSelectScene.cs     # Arena selection UI
└── ModeSelectScene.cs      # Game mode selection UI

src/BeetWarriors/Content/Arenas/
├── garden.png              # Garden tileset
├── root_cellar.png         # Root Cellar tileset
└── compost.png             # Compost Heap tileset
```

---

## Acceptance Criteria

### Game Mode Foundation (Phase 9.0)
- [ ] GameMode enum with Standard and Infinite values
- [ ] GameModeConfig struct with all timing parameters
- [ ] WaveManager applies time multiplier correctly
- [ ] Infinite mode cycles bosses every 10 minutes (game time)
- [ ] ModeSelectScene displays both modes with descriptions
- [ ] Scene flow: CharacterSelect → ArenaSelect → ModeSelect → Gameplay
- [ ] RunEndStats tracks game mode played

### Core Arena System
- [ ] ArenaDefinition struct with all properties
- [ ] 3 starter arenas defined (Garden, Root Cellar, Compost)
- [ ] Background tiling renders correctly
- [ ] Arena selection UI works

### Spatial Gameplay
- [ ] Map dimensions configurable per arena
- [ ] 9-sector system tracks player position
- [ ] Spawn zones at edges and corners
- [ ] Dynamic spawn weighting based on player position
- [ ] Flow patterns affect spawn behavior

### Hazards
- [ ] Hazard base class with enter/stay/exit hooks
- [ ] At least 4 hazard types implemented
- [ ] Hazards affect both players and enemies (where applicable)

### Integration
- [ ] WaveManager respects arena spawn config
- [ ] Zone coverage stays in 5-15% range
- [ ] Arena unlocks persist via meta-system
