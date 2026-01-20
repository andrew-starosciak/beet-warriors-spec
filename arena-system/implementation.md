# Arena System - Implementation Progress

## Status: Not Started (Phase 9)

**Last Updated**: 2026-01-18

## Overview

The arena system provides multiple themed play spaces for Beet Warriors. Phase 9 in the roadmap, depends on Phase 7 (Characters & Meta) for unlock tracking and UI patterns.

## Dependencies

| Dependency | Status | Notes |
|------------|--------|-------|
| Meta-system unlock tracking (7.8) | Pending | Required for arena unlocks |
| Character select UI (7.11) | Pending | Pattern for arena select UI |
| Wave system spawn tables (5.1) | Pending | Required for spawn overrides |
| Complete gameplay loop (1-6) | Complete | Core game works |

## Implementation Status

### 9.1 Arena Definitions
- [ ] ArenaDefinition struct
- [ ] ArenaDefinitions static class
- [ ] SpawnTableOverride struct
- [ ] 3 starter arena configs

### 9.2 Background Tiling
- [ ] DrawBackground() in RenderSystem
- [ ] Visible tile culling
- [ ] PointWrap sampler
- [ ] Ambient color tinting

### 9.3 Arena Selection UI
- [ ] ArenaSelectScene
- [ ] Arena cards
- [ ] Preview panel
- [ ] Scene flow integration

### 9.4 Hazard Base System
- [ ] HazardDefinition abstract class
- [ ] HazardManager
- [ ] SpatialGrid integration
- [ ] Placement modes

### 9.5 Hazard Types
- [ ] SlowPuddleHazard
- [ ] ToxicPuddleHazard
- [ ] RegenZoneHazard
- [ ] WallHazard

### 9.6 Arena Spawn Tables
- [ ] ApplyArenaOverrides() in WaveManager
- [ ] Root Cellar overrides
- [ ] Compost Heap overrides

### 9.7 Arena Unlocks
- [ ] UnlockedArenas in MetaProgressionState
- [ ] Unlock conditions
- [ ] Save/load persistence

### 9.8 Visual Polish
- [ ] Garden tileset
- [ ] Root Cellar tileset
- [ ] Compost Heap tileset
- [ ] Hazard sprites

## File Structure (Planned)

```
src/BeetWarriors/Arena/
├── ArenaDefinition.cs
├── ArenaDefinitions.cs
├── ArenaManager.cs
└── Hazards/
    ├── HazardDefinition.cs
    ├── HazardManager.cs
    ├── SlowPuddleHazard.cs
    ├── ToxicPuddleHazard.cs
    ├── RegenZoneHazard.cs
    └── WallHazard.cs

src/BeetWarriors/Scenes/
└── ArenaSelectScene.cs

src/BeetWarriors/Content/Arenas/
├── garden.png
├── root_cellar.png
└── compost.png
```

## Next Steps

1. Wait for Phase 7 completion (meta-system, character select UI)
2. Begin with 9.1 Arena Definitions
3. Implement background tiling (9.2)
4. Build selection UI (9.3)
5. Add hazard system (9.4-9.5)
6. Connect spawn tables and unlocks (9.6-9.7)
7. Create art and polish (9.8)
