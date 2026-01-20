# Playbook: SpatialGrid Query Methods

**Date**: 2026-01-18
**Estimated Time**: 30 minutes
**Todo Items**: #5, #6, #7
**Depends On**: `2026-01-18_spatial-grid-core.md`

## Objective

Add query methods to `SpatialGrid` for finding entities by radius, AABB, and nearest entity searches. These are the primary APIs used by the collision system.

## Files to Modify

| File | Change |
|------|--------|
| `src/BeetWarriors/Spatial/SpatialGrid.cs` | Add QueryRadius, QueryAABB, GetNearestEntity methods |

## Implementation Steps

### Step 1: Add QueryRadius Method

Add to `SpatialGrid.cs`:

```csharp
/// <summary>
/// Finds all entities within a circular radius of a point.
/// </summary>
/// <param name="center">The center point of the query</param>
/// <param name="radius">The search radius in pixels</param>
/// <param name="layerMask">Optional layer mask to filter results (default: all layers)</param>
/// <returns>Enumerable of entities within the radius</returns>
public IEnumerable<ICollidable> QueryRadius(Vector2 center, float radius, CollisionLayer layerMask = (CollisionLayer)~0)
{
    if (radius <= 0)
        yield break;

    float radiusSquared = radius * radius;

    // Calculate cell range to check based on radius
    int cellRadius = (int)MathF.Ceiling(radius / _cellSize);
    var centerCell = GetCellKey(center);

    // Track yielded entities to avoid duplicates (entities may be in multiple cells)
    var yielded = new HashSet<ICollidable>();

    for (int dx = -cellRadius; dx <= cellRadius; dx++)
    {
        for (int dy = -cellRadius; dy <= cellRadius; dy++)
        {
            var key = new Point(centerCell.X + dx, centerCell.Y + dy);

            if (!_cells.TryGetValue(key, out var cell))
                continue;

            foreach (var entity in cell)
            {
                // Skip if already yielded (entity spans multiple cells)
                if (yielded.Contains(entity))
                    continue;

                // Check layer mask
                if (!CollisionMatrix.MatchesMask(entity.Layer, layerMask))
                    continue;

                // Distance check using squared distance (avoids sqrt)
                float distSquared = Vector2.DistanceSquared(center, entity.Position);
                float combinedRadius = radius + entity.HitboxRadius;

                if (distSquared <= combinedRadius * combinedRadius)
                {
                    yielded.Add(entity);
                    yield return entity;
                }
            }
        }
    }
}

/// <summary>
/// Finds all entities within a radius, excluding a specific entity.
/// Useful for finding nearby entities relative to a source.
/// </summary>
public IEnumerable<ICollidable> QueryRadiusExcluding(
    Vector2 center,
    float radius,
    ICollidable exclude,
    CollisionLayer layerMask = (CollisionLayer)~0)
{
    foreach (var entity in QueryRadius(center, radius, layerMask))
    {
        if (entity != exclude)
            yield return entity;
    }
}
```

### Step 2: Add QueryAABB Method

Add to `SpatialGrid.cs`:

```csharp
/// <summary>
/// Finds all entities that intersect with an axis-aligned bounding box.
/// </summary>
/// <param name="bounds">The query bounds</param>
/// <param name="layerMask">Optional layer mask to filter results (default: all layers)</param>
/// <returns>Enumerable of entities intersecting the bounds</returns>
public IEnumerable<ICollidable> QueryAABB(RectangleF bounds, CollisionLayer layerMask = (CollisionLayer)~0)
{
    if (bounds.Width <= 0 || bounds.Height <= 0)
        yield break;

    // Track yielded entities to avoid duplicates
    var yielded = new HashSet<ICollidable>();

    foreach (var cellKey in GetCellsForBounds(bounds))
    {
        if (!_cells.TryGetValue(cellKey, out var cell))
            continue;

        foreach (var entity in cell)
        {
            // Skip if already yielded
            if (yielded.Contains(entity))
                continue;

            // Check layer mask
            if (!CollisionMatrix.MatchesMask(entity.Layer, layerMask))
                continue;

            // Check bounds intersection
            if (bounds.Intersects(entity.Bounds))
            {
                yielded.Add(entity);
                yield return entity;
            }
        }
    }
}

/// <summary>
/// Finds all entities contained entirely within bounds.
/// </summary>
public IEnumerable<ICollidable> QueryAABBContained(RectangleF bounds, CollisionLayer layerMask = (CollisionLayer)~0)
{
    foreach (var entity in QueryAABB(bounds, layerMask))
    {
        if (bounds.Contains(entity.Bounds))
            yield return entity;
    }
}
```

### Step 3: Add GetNearestEntity Method

Add to `SpatialGrid.cs`:

```csharp
/// <summary>
/// Finds the nearest entity to a position within a maximum radius.
/// Uses an expanding cell search for efficiency.
/// </summary>
/// <param name="position">The position to search from</param>
/// <param name="layerMask">The layer mask to filter by</param>
/// <param name="maxRadius">Maximum search radius (default: no limit)</param>
/// <returns>The nearest entity, or null if none found</returns>
public ICollidable? GetNearestEntity(
    Vector2 position,
    CollisionLayer layerMask,
    float maxRadius = float.MaxValue)
{
    ICollidable? nearest = null;
    float nearestDistSquared = maxRadius * maxRadius;

    // Start with nearby cells and expand if needed
    int maxCellRadius = maxRadius == float.MaxValue
        ? int.MaxValue
        : (int)MathF.Ceiling(maxRadius / _cellSize);

    var centerCell = GetCellKey(position);
    var checkedCells = new HashSet<Point>();

    // Expanding ring search: check closer cells first
    for (int ring = 0; ring <= maxCellRadius; ring++)
    {
        bool foundInRing = false;

        // Check cells at this ring distance
        for (int dx = -ring; dx <= ring; dx++)
        {
            for (int dy = -ring; dy <= ring; dy++)
            {
                // Only check cells on the current ring border
                if (Math.Abs(dx) != ring && Math.Abs(dy) != ring)
                    continue;

                var key = new Point(centerCell.X + dx, centerCell.Y + dy);

                if (checkedCells.Contains(key))
                    continue;
                checkedCells.Add(key);

                if (!_cells.TryGetValue(key, out var cell))
                    continue;

                foreach (var entity in cell)
                {
                    // Check layer mask
                    if (!CollisionMatrix.MatchesMask(entity.Layer, layerMask))
                        continue;

                    float distSquared = Vector2.DistanceSquared(position, entity.Position);

                    if (distSquared < nearestDistSquared)
                    {
                        nearestDistSquared = distSquared;
                        nearest = entity;
                        foundInRing = true;
                    }
                }
            }
        }

        // If we found an entity and have checked enough rings to guarantee
        // no closer entity exists, we can stop early
        if (nearest != null && !foundInRing)
        {
            float nearestDist = MathF.Sqrt(nearestDistSquared);
            int minRingForCloser = (int)MathF.Floor(nearestDist / _cellSize);

            if (ring > minRingForCloser)
                break;
        }
    }

    return nearest;
}

/// <summary>
/// Finds the nearest entity to a position, excluding a specific entity.
/// </summary>
public ICollidable? GetNearestEntityExcluding(
    Vector2 position,
    ICollidable exclude,
    CollisionLayer layerMask,
    float maxRadius = float.MaxValue)
{
    ICollidable? nearest = null;
    float nearestDistSquared = maxRadius * maxRadius;

    foreach (var entity in QueryRadius(position, maxRadius, layerMask))
    {
        if (entity == exclude)
            continue;

        float distSquared = Vector2.DistanceSquared(position, entity.Position);

        if (distSquared < nearestDistSquared)
        {
            nearestDistSquared = distSquared;
            nearest = entity;
        }
    }

    return nearest;
}
```

### Step 4: Add Count Query Methods

Add helper methods for counting entities:

```csharp
/// <summary>
/// Counts entities within a radius without allocating results.
/// </summary>
public int CountInRadius(Vector2 center, float radius, CollisionLayer layerMask = (CollisionLayer)~0)
{
    int count = 0;
    foreach (var _ in QueryRadius(center, radius, layerMask))
    {
        count++;
    }
    return count;
}

/// <summary>
/// Checks if any entity exists within a radius.
/// More efficient than QueryRadius when you only need existence check.
/// </summary>
public bool AnyInRadius(Vector2 center, float radius, CollisionLayer layerMask = (CollisionLayer)~0)
{
    foreach (var _ in QueryRadius(center, radius, layerMask))
    {
        return true;
    }
    return false;
}
```

## Required Using Statements

Ensure these are at the top of `SpatialGrid.cs`:

```csharp
using System;
using System.Collections.Generic;
using Microsoft.Xna.Framework;
using MonoGame.Extended;
```

## Acceptance Criteria

- [ ] `QueryRadius()` returns entities within the specified radius
- [ ] `QueryRadius()` respects the layer mask filter
- [ ] `QueryRadius()` avoids duplicate results for multi-cell entities
- [ ] `QueryAABB()` returns entities intersecting the bounds
- [ ] `QueryAABB()` respects the layer mask filter
- [ ] `GetNearestEntity()` returns the closest entity
- [ ] `GetNearestEntity()` returns null if no entity found within radius
- [ ] `GetNearestEntity()` respects the layer mask
- [ ] Excluding variants work correctly
- [ ] All methods handle edge cases (empty grid, zero radius, etc.)

## Performance Notes

- `QueryRadius` uses squared distance to avoid sqrt operations
- `GetNearestEntity` uses expanding ring search for early termination
- All queries use `HashSet` to track yielded entities, avoiding duplicates
- Combined radius (search radius + entity hitbox) ensures entities on the boundary are included
