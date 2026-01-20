# Arena System - Implementation Prompts

## 9.1 Arena Definitions

Create the core arena data structures and define 3 starter arenas.

### Tasks
1. Create `ArenaDefinition` readonly struct with all properties
2. Create `ArenaDefinitions` static class with Garden, RootCellar, CompostHeap
3. Add `SpawnTableOverride` struct for spawn weight adjustments
4. Ensure WorldBounds defaults to 6000x3372 (current camera bounds)

### Acceptance Criteria
- [ ] ArenaDefinition compiles with all properties from design.md
- [ ] GetDefinition(id) returns correct arena
- [ ] All 3 arenas have distinct configurations

---

## 9.2 Background Tiling

Add tiled background rendering to RenderSystem.

### Tasks
1. Add `DrawBackground(ArenaDefinition, Camera2D)` to RenderSystem
2. Calculate visible tile region from camera bounds
3. Use PointWrap sampler for efficient tiling
4. Apply ambient color tinting
5. Call DrawBackground before DrawEntities in GameplayScene

### Acceptance Criteria
- [ ] Background tiles render correctly with camera movement
- [ ] Tiles don't render outside visible bounds (performance)
- [ ] Ambient color tints background appropriately

---

## 9.3 Arena Selection UI

Create arena selection screen following character select pattern.

### Tasks
1. Create `ArenaSelectScene` extending BaseScene
2. Display arena cards in horizontal layout
3. Show preview panel with name, description, hazards
4. Display unlock requirements for locked arenas
5. Wire into scene flow: CharacterSelect → ArenaSelect → Gameplay

### Acceptance Criteria
- [ ] Can navigate between arena cards
- [ ] Locked arenas show requirements, can't be selected
- [ ] Selecting arena starts gameplay with that arena

---

## 9.4 Hazard Base System

Create hazard infrastructure for environmental effects.

### Tasks
1. Create abstract `HazardDefinition` class with lifecycle methods
2. Create `HazardManager` for spawning and updating hazards
3. Add SpatialGrid integration for efficient collision queries
4. Implement Random, Fixed, and Pattern placement modes
5. Call HazardManager.Update() from GameplayScene

### Acceptance Criteria
- [ ] HazardManager spawns hazards on arena load
- [ ] Player enter/stay/exit callbacks fire correctly
- [ ] Hazards render in world space

---

## 9.5 Hazard Types

Implement specific hazard behaviors.

### Tasks
1. `SlowPuddleHazard`: Add -20% speed modifier on enter, remove on exit
2. `ToxicPuddleHazard`: Deal 3 DPS in OnPlayerStay
3. `RegenZoneHazard`: Heal 5 HP/sec in OnPlayerStay
4. `WallHazard`: Block movement, push player back on collision
5. Add placeholder colored rectangles for hazard sprites

### Acceptance Criteria
- [ ] Slow puddle visibly reduces player speed
- [ ] Toxic puddle damages player (damage numbers appear)
- [ ] Regen zone heals player
- [ ] Wall blocks player movement

---

## 9.6 Arena Spawn Tables

Connect arena overrides to wave system.

### Tasks
1. Add `ApplyArenaOverrides(SpawnTableOverride[])` to WaveManager
2. Apply overrides when arena loads
3. Test Root Cellar: more tanks, fewer ranged
4. Test Compost Heap: more swarmers, faster spawn rate

### Acceptance Criteria
- [ ] Enemy type distribution changes per arena
- [ ] Spawn rate modifiers apply correctly
- [ ] Baseline (Garden) has no changes

---

## 9.7 Arena Unlocks

Connect arena unlocks to meta-progression.

### Tasks
1. Add `UnlockedArenas` HashSet to MetaProgressionState
2. Add "garden" as default unlocked arena
3. Create unlock conditions for Root Cellar and Compost Heap
4. Persist unlocks in save file
5. Check unlock conditions after each run

### Acceptance Criteria
- [ ] Garden always available
- [ ] Root Cellar unlocks after 15 min survival
- [ ] Compost Heap unlocks after 10k kills
- [ ] Unlocks persist between sessions

---

## 9.8 Visual Polish

Create arena art and polish visuals.

### Tasks
1. Create 64x64 tileset for Garden (grass, dirt)
2. Create 64x64 tileset for Root Cellar (stone, wood)
3. Create 64x64 tileset for Compost Heap (decay, organic)
4. Create hazard sprites (puddles, zones)
5. Add subtle particle effects per arena (optional)

### Acceptance Criteria
- [ ] Each arena is visually distinct
- [ ] Tiles seamlessly repeat
- [ ] Hazards are clearly visible
