# Living Greenhouse Scene - Technical Specification

## Overview

The Living Greenhouse is an explorable 2D hub scene that replaces static menu navigation. Players walk around a greenhouse environment, interacting with NPCs and features to configure their run before entering gameplay.

## Scene Structure

### GreenhouseScene

```csharp
public class GreenhouseScene : GameScreen
{
    // Components
    private HubPlayer player;
    private LDtkMapData tilemapData;
    private List<NPC> npcs;
    private InteractionSystem interactions;

    // State
    private NPC currentInteraction;
    private IOverlay activeOverlay;

    // Selected loadout
    public CharacterDefinition SelectedSeed { get; set; }
    public GardenDefinition SelectedGarden { get; set; }
    public List<FarmhandDefinition> SelectedFarmhands { get; set; }
}
```

### Hub Player Controller

Simplified player movement without combat:
- WASD/Arrow/Stick movement
- E key / A button for interaction
- No weapons, no damage, no collision damage

### NPC System

```csharp
public abstract class NPC
{
    public Vector2 Position { get; set; }
    public float InteractionRadius { get; set; }
    public string Name { get; set; }
    public string DialoguePrompt { get; set; }

    public abstract void OnInteract(GreenhouseScene scene);
    public virtual void Update(GameTime gameTime) { }
    public virtual void Draw(SpriteBatch spriteBatch) { }
}
```

### NPCs and Features

| NPC/Feature | Location | Function |
|-------------|----------|----------|
| Seed Keeper | Central area | Character selection |
| Garden Gate | East wing | Difficulty selection |
| Farmhand Quarters | West wing | Helper selection (3 slots) |
| Seed Beds | South garden | Mastery progress display |
| Harvest Shrine | North altar | Currency shop, PowerUps |
| Portal | Center-back | Start run (after selections) |

## Interaction Flow

```
Player approaches NPC → Interaction prompt appears
Player presses E → Dialogue overlay opens
Player makes selection → Overlay closes, selection stored
All selections made → Portal activates
Player enters Portal → Pre-run summary → GameplayScene
```

## Tilemap Design

Using LDtk with layers:
1. **Floor**: Walkable paths, grass, stone
2. **Walls**: Greenhouse walls, plant beds (collision)
3. **Decorations**: Plants, pots, furniture (no collision)
4. **Entities**: NPC spawn points, portal location

Recommended size: 40x30 tiles (640x480 at 16px)

## Overlays

Each NPC opens a specific overlay:
- **SeedSelectOverlay**: 3x4 grid of character portraits
- **GardenSelectOverlay**: 4 difficulty buttons with descriptions
- **FarmhandSelectOverlay**: 3 slots, 8 farmhand options
- **ShopOverlay**: PowerUp purchase grid
- **PreRunSummaryOverlay**: Confirm seed + garden + farmhands

## Visual Polish

- Ambient particle effects (floating seeds, dust motes)
- Day/night cycle based on real time (optional)
- NPC idle animations
- Portal glow effect when active

## Dependencies

- LDtk tilemap system (Track C)
- Menu system data models (Phase 10A/B)
- UI overlay system (Phase 8.9)
- Particle system (Phase 1)
- Lighting system (Phase 8.2/8.3)
