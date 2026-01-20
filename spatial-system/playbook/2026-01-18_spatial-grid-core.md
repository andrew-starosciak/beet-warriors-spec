# Playbook: SpatialGrid Core Implementation

**Date**: 2026-01-18
**Estimated Time**: 45 minutes
**Todo Items**: #3, #4
**Depends On**: `2026-01-18_core-interfaces.md`

## Objective

Create the `SpatialGrid` class that provides O(1) cell-based spatial partitioning. This is the core data structure for efficient collision detection.

## Files to Create

| File | Purpose |
|------|---------|
| `src/BeetWarriors/Spatial/SpatialGrid.cs` | Spatial grid with cell-based storage and CRUD operations |

## Implementation Steps

### Step 1: Create SpatialGrid Class

Create `src/BeetWarriors/Spatial/SpatialGrid.cs`:

```csharp
using System;
using System.Collections.Generic;
using Microsoft.Xna.Framework;
using MonoGame.Extended;

namespace BeetWarriors.Spatial;

/// <summary>
/// Spatial hash grid for efficient collision detection.
/// Divides the world into fixed-size cells and tracks which entities occupy each cell.
/// Provides O(1) insert/remove operations and localized queries.
/// </summary>
public class SpatialGrid
{
    /// <summary>
    /// Default cell size in pixels. Tuned for typical entity sizes.
    /// </summary>
    public const int DefaultCellSize = 64;

    private readonly int _cellSize;
    private readonly Dictionary<Point, List<ICollidable>> _cells;
    private readonly Dictionary<ICollidable, HashSet<Point>> _entityCells;

    /// <summary>
    /// The cell size in pixels.
    /// </summary>
    public int CellSize => _cellSize;

    /// <summary>
    /// The number of occupied cells in the grid.
    /// </summary>
    public int OccupiedCellCount => _cells.Count;

    /// <summary>
    /// Creates a new spatial grid with the specified cell size.
    /// </summary>
    /// <param name="cellSize">Size of each cell in pixels (default: 64)</param>
    public SpatialGrid(int cellSize = DefaultCellSize)
    {
        if (cellSize <= 0)
            throw new ArgumentException("Cell size must be positive", nameof(cellSize));

        _cellSize = cellSize;
        _cells = new Dictionary<Point, List<ICollidable>>();
        _entityCells = new Dictionary<ICollidable, HashSet<Point>>();
    }

    /// <summary>
    /// Gets the cell key for a world position.
    /// </summary>
    private Point GetCellKey(Vector2 position)
    {
        return new Point(
            (int)MathF.Floor(position.X / _cellSize),
            (int)MathF.Floor(position.Y / _cellSize));
    }

    /// <summary>
    /// Gets all cell keys that a bounds rectangle overlaps.
    /// Used for entities that span multiple cells.
    /// </summary>
    private IEnumerable<Point> GetCellsForBounds(RectangleF bounds)
    {
        int startX = (int)MathF.Floor(bounds.Left / _cellSize);
        int startY = (int)MathF.Floor(bounds.Top / _cellSize);
        int endX = (int)MathF.Floor(bounds.Right / _cellSize);
        int endY = (int)MathF.Floor(bounds.Bottom / _cellSize);

        for (int x = startX; x <= endX; x++)
        {
            for (int y = startY; y <= endY; y++)
            {
                yield return new Point(x, y);
            }
        }
    }

    /// <summary>
    /// Gets or creates the list for a cell.
    /// </summary>
    private List<ICollidable> GetOrCreateCell(Point key)
    {
        if (!_cells.TryGetValue(key, out var list))
        {
            list = new List<ICollidable>();
            _cells[key] = list;
        }
        return list;
    }

    /// <summary>
    /// Inserts an entity into the grid.
    /// The entity will be added to all cells its bounds overlap.
    /// </summary>
    /// <param name="entity">The entity to insert</param>
    public void Insert(ICollidable entity)
    {
        if (entity == null)
            throw new ArgumentNullException(nameof(entity));

        // Remove first if already in grid (prevents duplicates)
        if (_entityCells.ContainsKey(entity))
        {
            Remove(entity);
        }

        var occupiedCells = new HashSet<Point>();

        foreach (var cellKey in GetCellsForBounds(entity.Bounds))
        {
            var cell = GetOrCreateCell(cellKey);
            cell.Add(entity);
            occupiedCells.Add(cellKey);
        }

        _entityCells[entity] = occupiedCells;
    }

    /// <summary>
    /// Removes an entity from the grid.
    /// </summary>
    /// <param name="entity">The entity to remove</param>
    /// <returns>True if the entity was found and removed</returns>
    public bool Remove(ICollidable entity)
    {
        if (entity == null)
            throw new ArgumentNullException(nameof(entity));

        if (!_entityCells.TryGetValue(entity, out var occupiedCells))
        {
            return false;
        }

        foreach (var cellKey in occupiedCells)
        {
            if (_cells.TryGetValue(cellKey, out var cell))
            {
                cell.Remove(entity);

                // Clean up empty cells
                if (cell.Count == 0)
                {
                    _cells.Remove(cellKey);
                }
            }
        }

        _entityCells.Remove(entity);
        return true;
    }

    /// <summary>
    /// Updates an entity's position in the grid efficiently.
    /// Only moves between cells if the entity has crossed a cell boundary.
    /// </summary>
    /// <param name="entity">The entity that moved</param>
    /// <param name="oldPosition">The entity's previous position</param>
    public void Move(ICollidable entity, Vector2 oldPosition)
    {
        if (entity == null)
            throw new ArgumentNullException(nameof(entity));

        // Calculate old bounds from old position
        var oldBounds = new RectangleF(
            oldPosition.X - entity.HitboxRadius,
            oldPosition.Y - entity.HitboxRadius,
            entity.HitboxRadius * 2,
            entity.HitboxRadius * 2);

        var newBounds = entity.Bounds;

        // Get old and new cell sets
        var oldCells = new HashSet<Point>(GetCellsForBounds(oldBounds));
        var newCells = new HashSet<Point>(GetCellsForBounds(newBounds));

        // If cells haven't changed, nothing to do
        if (oldCells.SetEquals(newCells))
        {
            return;
        }

        // Remove from cells we're no longer in
        foreach (var cellKey in oldCells)
        {
            if (!newCells.Contains(cellKey))
            {
                if (_cells.TryGetValue(cellKey, out var cell))
                {
                    cell.Remove(entity);
                    if (cell.Count == 0)
                    {
                        _cells.Remove(cellKey);
                    }
                }
            }
        }

        // Add to cells we're now in
        foreach (var cellKey in newCells)
        {
            if (!oldCells.Contains(cellKey))
            {
                var cell = GetOrCreateCell(cellKey);
                cell.Add(entity);
            }
        }

        // Update tracking
        _entityCells[entity] = newCells;
    }

    /// <summary>
    /// Clears all entities from the grid.
    /// </summary>
    public void Clear()
    {
        _cells.Clear();
        _entityCells.Clear();
    }

    /// <summary>
    /// Checks if an entity is currently in the grid.
    /// </summary>
    public bool Contains(ICollidable entity)
    {
        return _entityCells.ContainsKey(entity);
    }

    /// <summary>
    /// Gets the total number of entities in the grid.
    /// </summary>
    public int EntityCount => _entityCells.Count;
}
```

## Design Decisions

### Multi-Cell Storage
Entities can occupy multiple cells if their bounds span cell boundaries. This is important for:
- Large entities (bosses, walls)
- Entities on cell edges
- Accurate query results

### Entity Tracking with `_entityCells`
We track which cells each entity occupies in a separate dictionary. This enables:
- O(1) removal without scanning all cells
- Efficient move operations that only update changed cells
- Quick `Contains()` checks

### Cell Cleanup
Empty cells are removed from the dictionary to prevent memory leaks during long play sessions with many moving entities.

### Move Optimization
The `Move()` method calculates the delta between old and new cell sets, only updating cells that actually changed. For small movements within the same cell, this is O(1).

## Acceptance Criteria

- [ ] `SpatialGrid` class compiles without errors
- [ ] Constructor accepts optional cell size parameter
- [ ] `Insert()` adds entity to all overlapping cells
- [ ] `Remove()` removes entity from all its cells
- [ ] `Move()` efficiently updates entity position across cells
- [ ] `Clear()` removes all entities from the grid
- [ ] `Contains()` returns true for inserted entities
- [ ] `EntityCount` returns correct count
- [ ] `OccupiedCellCount` returns correct count
- [ ] Empty cells are cleaned up after entity removal

## Notes

- The grid uses `Dictionary<Point, List<ICollidable>>` for O(1) cell lookup
- `Point` is used as the cell key (MonoGame struct, efficient hashing)
- Multi-cell occupancy is tracked in `_entityCells` for O(1) cleanup
- Thread safety is NOT provided (single-threaded game loop assumed)
