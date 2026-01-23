# Minimap System - Implementation Context

## Agent: minimap-system

This spec covers the minimap HUD component that provides strategic awareness in arena gameplay.

## Key Files

- `src/BeetWarriors/UI/MinimapManager.cs` - Core manager (to create)
- `src/BeetWarriors/UI/MinimapRenderer.cs` - Rendering logic (to create)
- `src/BeetWarriors/Arena/SectorManager.cs` - Sector grid (exists)
- `src/BeetWarriors/Arena/HazardManager.cs` - Hazard tracking (to be created in 9C)

## Integration Points

1. **SectorManager**: Query enemy counts per sector for density heatmap
2. **EntityManager**: Get boss entity for boss marker
3. **HazardManager**: Get active hazards for markers
4. **HUDManager**: Register minimap as HUD component
5. **RenderSystem**: Draw minimap to screen layer

## Implementation Order

1. MinimapManager singleton with RenderTarget2D
2. Basic rendering (arena bounds, player icon)
3. Player position tracking with rotation
4. Terrain overlay (walls, bounds)
5. Enemy density heatmap from sectors
6. Hazard markers (after 9C hazard tasks)
7. Boss marker with off-screen indicator
8. Compass directions and edge arrows

## Technical Considerations

- Use RenderTarget2D for minimap buffer
- Scale factor: minimap_size / arena_size
- Update at 10Hz, not every frame
- Player icon always centered, world rotates around it
- Consider fog-of-war option for unexplored areas (future)
