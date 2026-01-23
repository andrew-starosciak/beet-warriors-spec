# Greenhouse Scene - Implementation Context

## Agent: greenhouse-scene

This spec covers the explorable 2D hub that serves as the meta-progression interface between runs.

## Key Files (to create)

- `src/BeetWarriors/Scenes/GreenhouseScene.cs` - Main scene
- `src/BeetWarriors/Hub/HubPlayer.cs` - Simplified player controller
- `src/BeetWarriors/Hub/NPC.cs` - Base NPC class
- `src/BeetWarriors/Hub/NPCs/` - Individual NPC implementations
- `src/BeetWarriors/Hub/InteractionSystem.cs` - Interaction handling
- `src/BeetWarriors/Content/Maps/greenhouse.ldtk` - Tilemap

## Existing Infrastructure

- `LDtkRenderer` - Can render tilemap (from Track C)
- `Player.cs` - Reference for movement (simplify for hub)
- `OverlayManager` - Will handle selection overlays (from 8.9)
- `CharacterDefinition` - Seed data (from 10A)
- `GardenDefinition` - Difficulty data (from 10A)
- `FarmhandDefinition` - Helper data (from 10A)

## Implementation Order

1. GreenhouseScene base with empty tilemap
2. LDtk tilemap layout design and loading
3. HubPlayer controller (movement only)
4. InteractionSystem with proximity detection
5. NPC base class with interaction callbacks
6. Individual NPCs (Seed Keeper, Garden Gate, etc.)
7. Seed Beds mastery display
8. Harvest Shrine shop
9. Portal with pre-run summary
10. UI overlays for each NPC
11. Selection grid overlay component
12. Pre-run summary overlay
13. Ambient particles
14. Day/night lighting (optional)

## Design Notes

- Player cannot leave greenhouse until selecting a seed
- Portal only activates when seed is selected
- Garden defaults to "Starter" if not selected
- Farmhands are optional (0-3 selected)
- Preserve selections between visits (stored in MetaManager)
