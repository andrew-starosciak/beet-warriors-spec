# LDtk Tilemap Integration - Design Specification

## Overview

Integrate LDtk (Level Designer Toolkit) with the Beet Warriors engine to enable tileset-based map design using external tilesets like Sunnyside.

## Approach

**LDtkMonogame with Custom Renderer**

Use the **LDtkMonogame** library for loading/parsing, but write a custom renderer that integrates with your existing `RenderSystem` architecture.

### Rationale

- Maintains consistency with data-driven architecture (ContentDataManager pattern)
- Integrates with existing camera/viewport/layer systems
- Allows LDtk entities to map to entity-system
- Keeps rendering control in RenderSystem

## Components

### 1. LDtkMonogame Dependency (C.1)

**File:** `src/BeetWarriors/BeetWarriors.csproj`

Add NuGet package reference:
```xml
<PackageReference Include="LDtkMonogame" Version="*" />
```

### 2. LDtkMapData Model (C.2)

**File:** `src/BeetWarriors/Data/Models/LDtkMapData.cs`

Wrapper class for loaded LDtk world/level data:

```csharp
public class LDtkMapData
{
    public LDtkWorld World { get; set; }
    public LDtkLevel CurrentLevel { get; set; }
    public Dictionary<string, Texture2D> Tilesets { get; set; }
    public Rectangle Bounds { get; set; }
}
```

### 3. LDtkRenderer Class (C.3)

**File:** `src/BeetWarriors/Rendering/LDtkRenderer.cs`

Custom renderer that:
1. Loads LDtk level data via LDtkMonogame
2. Pre-renders tile layers to optimize draw calls
3. Integrates with RenderSystem draw pipeline
4. Respects existing Camera2D transforms
5. Uses RenderLayer.Background for proper ordering

Key methods:
- `LoadLevel(string levelPath)` - Parse LDtk JSON
- `PrerenderLevel()` - Cache tile draw data
- `Draw(SpriteBatch, Camera2D)` - Render to screen

### 4. RenderSystem Integration (C.4)

**File:** `src/BeetWarriors/Rendering/RenderSystem.cs`

Modifications:
- Replace or extend `DrawBackground()` to use LDtk renderer
- Add `SetLDtkMap(LDtkMapData map)` method
- Support fallback to simple tiled background when no map loaded

### 5. Content Pipeline Setup (C.5)

**File:** `src/BeetWarriors/Content/Content.mgcb`

Configuration:
- Add LDtk project file to content pipeline
- Add Sunnyside tileset PNG files
- Configure proper importer settings

**Directory Structure:**
```
Content/
  Maps/
    main.ldtk           # LDtk project file
    Sunnyside_World_16x16.png  # Tileset
```

### 6. Scene Integration (C.6)

**File:** `src/BeetWarriors/Scenes/GameplayScene.cs`

Changes:
- Load LDtk map in `Initialize()`
- Pass to RenderSystem for rendering
- Optionally: extract entity spawn points from LDtk entities

## File Changes Summary

| File | Action |
|------|--------|
| `BeetWarriors.csproj` | Add LDtkMonogame NuGet reference |
| `Data/Models/LDtkMapData.cs` | **New** - Data model for LDtk maps |
| `Rendering/LDtkRenderer.cs` | **New** - Custom LDtk renderer |
| `Rendering/RenderSystem.cs` | Modify - Integrate LDtk rendering |
| `Content/Content.mgcb` | Add LDtk file and tileset assets |
| `Scenes/GameplayScene.cs` | Modify - Load and use LDtk map |

## LDtk Workflow (For Map Creation)

1. Download LDtk from https://ldtk.io
2. Create new project in LDtk
3. Import tileset (Sunnyside PNG) into LDtk
4. Define layers: Background, Collision, Decorations, Entities
5. Paint maps using the visual editor
6. Export - LDtk auto-saves to JSON
7. Copy `.ldtk` file and tileset PNGs to `Content/Maps/`

## Verification Criteria

1. Build succeeds with new LDtkMonogame dependency
2. LDtk file loads without errors in GameplayScene
3. Tiles render at correct positions with proper scaling
4. Camera works - tiles scroll correctly with player movement
5. Performance - no frame drops with large maps
6. Sunnyside tileset renders correctly with proper pixel scaling

## Future Enhancements (Optional)

- **Collision layers**: Extract IntGrid data for walkable/blocked tiles
- **Entity spawning**: Use LDtk entity layer for enemy/pickup spawn points
- **Multiple levels**: Support level transitions
- **Parallax layers**: Multiple background layers with different scroll speeds
- **Auto-tiling**: Let LDtk handle tile adjacency rules

## Dependencies

- Phase 0 complete (viewport, camera systems)
- Phase 1 complete (rendering system)
- LDtkMonogame NuGet package
- Sunnyside tileset assets

## Technical Notes

### LDtkMonogame Library

The LDtkMonogame library provides:
- `LDtkWorld` - Root container for all levels
- `LDtkLevel` - Individual level with layers
- `LDtkTileLayer` - Tile data for rendering
- `LDtkIntGridLayer` - Collision/logic grids
- `LDtkEntityLayer` - Entity spawn definitions

### Rendering Order

```
1. RenderLayer.Background (LDtk tile layers)
2. RenderLayer.Entity (players, enemies)
3. RenderLayer.Projectile (bullets)
4. RenderLayer.Particle (effects)
5. RenderLayer.UI (HUD, menus)
```

### Camera Integration

```csharp
// LDtkRenderer respects Camera2D transform
public void Draw(SpriteBatch spriteBatch, Camera2D camera)
{
    spriteBatch.Begin(
        transformMatrix: camera.GetViewMatrix(),
        samplerState: SamplerState.PointClamp
    );
    // Draw tile layers
    spriteBatch.End();
}
```
