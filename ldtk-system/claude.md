# LDtk System - Claude Context

## Purpose

This document provides context for Claude when working on the LDtk tilemap integration system.

## Key Files

- `engine/src/BeetWarriors/Rendering/RenderSystem.cs` - Existing render system to integrate with
- `engine/src/BeetWarriors/Camera/Camera2D.cs` - Camera for view matrix
- `engine/src/BeetWarriors/Scenes/GameplayScene.cs` - Scene to load maps in
- `engine/src/BeetWarriors/Data/ContentDataManager.cs` - Reference for data loading patterns
- `specs/ldtk-system/design.md` - Design specification

## Implementation Notes

- Use LDtkMonogame library for parsing LDtk JSON
- Create custom renderer for integration with existing architecture
- Respect existing RenderLayer enum for draw order
- Use SamplerState.PointClamp for pixel-perfect rendering
- Integrate with Camera2D for proper scrolling

## Common Tasks

### Loading an LDtk Map

1. Parse `.ldtk` file using LDtkMonogame
2. Load tileset textures
3. Cache level data in LDtkMapData
4. Pass to RenderSystem

### Drawing Tile Layers

1. Get Camera2D view matrix
2. Begin SpriteBatch with transform
3. Iterate through visible tiles only
4. Draw each tile at world position
5. End SpriteBatch

### Adding Collision Data

1. Read IntGrid layer from LDtk
2. Create collision grid from IntGrid values
3. Expose collision queries for entity system
4. Update collision queries each frame

## Architecture Patterns

### Data Loading Pattern (from ContentDataManager)

```csharp
// Follow existing ContentDataManager pattern
public void LoadMap(string path)
{
    var json = File.ReadAllText(path);
    // Parse LDtk JSON
    // Load associated tilesets
}
```

### Render Integration Pattern

```csharp
// Integrate with existing RenderSystem.DrawBackground()
public void DrawBackground()
{
    if (_ldtkRenderer != null)
        _ldtkRenderer.Draw(_spriteBatch, _camera);
    else
        DrawDefaultBackground();
}
```

## LDtkMonogame Specifics

```csharp
// Loading a world
using LDtk;

var world = LDtkWorld.Load("Content/Maps/main.ldtk");
var level = world.Levels[0];

// Iterating tiles
foreach (var layer in level.LayerInstances)
{
    if (layer is LDtkTileLayer tileLayer)
    {
        foreach (var tile in tileLayer.GridTiles)
        {
            // tile.Px - pixel position
            // tile.Src - source rect in tileset
            // tile.T - tile ID
        }
    }
}
```

## Performance Tips

- Only draw tiles within camera view
- Cache tile data after loading
- Minimize texture switches by drawing per-tileset
- Consider RenderTarget2D for static backgrounds
- Use culling based on camera bounds
