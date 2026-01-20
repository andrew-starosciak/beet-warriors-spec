# Spatial System - Claude Context

## Purpose

Provides efficient collision detection using spatial partitioning.

## Key Files

- `engine/src/BeetWarriors/Systems/Spatial/` - Implementation
- `specs/spatial-system/design.md` - Specification

## MonoGame.Extended Option

Can use MonoGame.Extended's CollisionComponent, or implement custom SpatialGrid.

## Implementation Notes

- Cell size should match typical entity sizes (64-128px)
- Use collision layers to filter checks
- Broad phase (spatial query) + narrow phase (precise check)

## Common Tasks

### Adding Entity to Grid

```csharp
grid.Insert(entity);
// On despawn: grid.Remove(entity);
```

### Querying Nearby Entities

```csharp
var nearby = grid.QueryRadius(position, radius);
```

### Moving Entity

```csharp
var oldPos = entity.Position;
entity.Position = newPos;
grid.Move(entity, oldPos);
```

## Integration Dependencies

- Entity System: Registration
- Bullet System: Collision queries
- Pickup System: Collection radius
- Pool System: Spawn/despawn hooks
