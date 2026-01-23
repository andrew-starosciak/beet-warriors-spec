# Minimap System - Technical Specification

## Overview

The minimap system provides a condensed view of the arena, showing player position, enemy density, hazards, and boss location. It enables strategic navigation in larger arena environments.

## Core Components

### MinimapManager

Singleton managing minimap state and configuration.

```csharp
public class MinimapManager
{
    // Configuration
    public Vector2 Position { get; set; }  // Screen position (corner HUD)
    public int Size { get; set; }          // Pixel size (128-256px)
    public float Scale { get; set; }       // World-to-minimap scale

    // State
    public bool IsVisible { get; set; }
    public RenderTarget2D MinimapTarget { get; }

    // Methods
    public void Update(GameTime gameTime);
    public void Draw(SpriteBatch spriteBatch);
    public Vector2 WorldToMinimap(Vector2 worldPos);
}
```

### Minimap Layers

1. **Background**: Arena bounds outline
2. **Terrain**: Walls, hazard zone outlines
3. **Enemy Density**: Heatmap by sector (9 sectors)
4. **Hazard Markers**: Color-coded icons
5. **Boss Marker**: Pulsing icon when active
6. **Player Icon**: Centered arrow/dot
7. **Compass**: Cardinal direction markers

## Visual Design

### Color Scheme
- **Background**: Semi-transparent dark (#1a1a1a at 80% opacity)
- **Arena Border**: White outline
- **Player**: Bright cyan dot/arrow
- **Enemies**: Red density gradient (low=yellow, high=red)
- **Hazards**:
  - Toxic = Lime green
  - Fire = Orange-red
  - Slow = Blue
  - Regen = Soft green
- **Boss**: Large pulsing red icon

### Size and Position
- Default size: 180x180 pixels
- Position: Bottom-right corner with 20px margin
- Toggle: Tab key or gamepad Select

## Dependencies

- SectorManager (9-sector grid)
- HazardManager (active hazards)
- EntityManager (enemies, boss)
- Camera2D (viewport bounds)

## Implementation Notes

- Render to RenderTarget2D for efficient updates
- Update frequency: Every 0.1s (not every frame)
- Enemy density uses sector counts from SectorManager
- Off-screen boss shows edge indicator with direction arrow
