# Playbook: Unit Tests for Spatial System

**Date**: 2026-01-18
**Estimated Time**: 45 minutes
**Todo Items**: #11
**Depends On**: `2026-01-18_entitymanager-integration.md`

## Objective

Create comprehensive unit tests for the spatial system to verify correctness of spatial queries, collision detection, and performance with many entities.

## Files to Create

| File | Purpose |
|------|---------|
| `tests/BeetWarriors.Tests/BeetWarriors.Tests.csproj` | Test project file |
| `tests/BeetWarriors.Tests/Spatial/SpatialGridTests.cs` | Tests for SpatialGrid |
| `tests/BeetWarriors.Tests/Spatial/CollisionMatrixTests.cs` | Tests for CollisionMatrix |
| `tests/BeetWarriors.Tests/Spatial/CollisionSystemTests.cs` | Tests for CollisionSystem |

## Implementation Steps

### Step 1: Create Test Project

Create `tests/BeetWarriors.Tests/BeetWarriors.Tests.csproj`:

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net9.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
    <IsPackable>false</IsPackable>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.9.0" />
    <PackageReference Include="xunit" Version="2.7.0" />
    <PackageReference Include="xunit.runner.visualstudio" Version="2.5.7">
      <IncludeAssets>runtime; build; native; contentfiles; analyzers; buildtransitive</IncludeAssets>
      <PrivateAssets>all</PrivateAssets>
    </PackageReference>
    <PackageReference Include="coverlet.collector" Version="6.0.1">
      <IncludeAssets>runtime; build; native; contentfiles; analyzers; buildtransitive</IncludeAssets>
      <PrivateAssets>all</PrivateAssets>
    </PackageReference>
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="..\..\src\BeetWarriors\BeetWarriors.csproj" />
  </ItemGroup>

</Project>
```

### Step 2: Create Test Helper - MockCollidable

Create `tests/BeetWarriors.Tests/Spatial/MockCollidable.cs`:

```csharp
using Microsoft.Xna.Framework;
using MonoGame.Extended;
using BeetWarriors.Spatial;

namespace BeetWarriors.Tests.Spatial;

/// <summary>
/// Mock implementation of ICollidable for testing.
/// </summary>
public class MockCollidable : ICollidable
{
    public Vector2 Position { get; set; }
    public float HitboxRadius { get; set; } = 8f;
    public CollisionLayer Layer { get; set; } = CollisionLayer.None;

    public RectangleF Bounds => new RectangleF(
        Position.X - HitboxRadius,
        Position.Y - HitboxRadius,
        HitboxRadius * 2,
        HitboxRadius * 2);

    public MockCollidable() { }

    public MockCollidable(Vector2 position, float radius = 8f, CollisionLayer layer = CollisionLayer.None)
    {
        Position = position;
        HitboxRadius = radius;
        Layer = layer;
    }
}
```

### Step 3: Create SpatialGrid Tests

Create `tests/BeetWarriors.Tests/Spatial/SpatialGridTests.cs`:

```csharp
using Microsoft.Xna.Framework;
using BeetWarriors.Spatial;
using Xunit;

namespace BeetWarriors.Tests.Spatial;

public class SpatialGridTests
{
    [Fact]
    public void Insert_AddsEntityToGrid()
    {
        var grid = new SpatialGrid(64);
        var entity = new MockCollidable(new Vector2(100, 100));

        grid.Insert(entity);

        Assert.True(grid.Contains(entity));
        Assert.Equal(1, grid.EntityCount);
    }

    [Fact]
    public void Remove_RemovesEntityFromGrid()
    {
        var grid = new SpatialGrid(64);
        var entity = new MockCollidable(new Vector2(100, 100));

        grid.Insert(entity);
        var removed = grid.Remove(entity);

        Assert.True(removed);
        Assert.False(grid.Contains(entity));
        Assert.Equal(0, grid.EntityCount);
    }

    [Fact]
    public void Remove_ReturnsFalseForUnknownEntity()
    {
        var grid = new SpatialGrid(64);
        var entity = new MockCollidable(new Vector2(100, 100));

        var removed = grid.Remove(entity);

        Assert.False(removed);
    }

    [Fact]
    public void Move_UpdatesEntityPosition()
    {
        var grid = new SpatialGrid(64);
        var entity = new MockCollidable(new Vector2(30, 30)); // Cell (0,0)

        grid.Insert(entity);

        // Move to different cell
        var oldPos = entity.Position;
        entity.Position = new Vector2(130, 130); // Cell (2,2)
        grid.Move(entity, oldPos);

        Assert.True(grid.Contains(entity));

        // Verify it's in the new cell by querying
        var results = grid.QueryRadius(new Vector2(130, 130), 10, (CollisionLayer)~0).ToList();
        Assert.Contains(entity, results);
    }

    [Fact]
    public void Move_NoOpWhenSameCell()
    {
        var grid = new SpatialGrid(64);
        var entity = new MockCollidable(new Vector2(30, 30));

        grid.Insert(entity);

        // Move within same cell
        var oldPos = entity.Position;
        entity.Position = new Vector2(35, 35);
        grid.Move(entity, oldPos);

        Assert.True(grid.Contains(entity));
    }

    [Fact]
    public void Clear_RemovesAllEntities()
    {
        var grid = new SpatialGrid(64);
        var entity1 = new MockCollidable(new Vector2(100, 100));
        var entity2 = new MockCollidable(new Vector2(200, 200));

        grid.Insert(entity1);
        grid.Insert(entity2);
        grid.Clear();

        Assert.Equal(0, grid.EntityCount);
        Assert.Equal(0, grid.OccupiedCellCount);
    }

    [Fact]
    public void QueryRadius_ReturnsEntitiesInRange()
    {
        var grid = new SpatialGrid(64);
        var entity1 = new MockCollidable(new Vector2(100, 100));
        var entity2 = new MockCollidable(new Vector2(150, 100));
        var entity3 = new MockCollidable(new Vector2(500, 500)); // Far away

        grid.Insert(entity1);
        grid.Insert(entity2);
        grid.Insert(entity3);

        var results = grid.QueryRadius(new Vector2(100, 100), 60, (CollisionLayer)~0).ToList();

        Assert.Contains(entity1, results);
        Assert.Contains(entity2, results);
        Assert.DoesNotContain(entity3, results);
    }

    [Fact]
    public void QueryRadius_RespectsLayerMask()
    {
        var grid = new SpatialGrid(64);
        var player = new MockCollidable(new Vector2(100, 100), layer: CollisionLayer.Player);
        var enemy = new MockCollidable(new Vector2(110, 100), layer: CollisionLayer.Enemy);
        var pickup = new MockCollidable(new Vector2(120, 100), layer: CollisionLayer.Pickup);

        grid.Insert(player);
        grid.Insert(enemy);
        grid.Insert(pickup);

        var results = grid.QueryRadius(new Vector2(100, 100), 50, CollisionLayer.Enemy).ToList();

        Assert.Single(results);
        Assert.Contains(enemy, results);
    }

    [Fact]
    public void QueryRadius_NoDuplicatesForMultiCellEntities()
    {
        var grid = new SpatialGrid(32); // Small cells
        // Large entity spanning multiple cells
        var entity = new MockCollidable(new Vector2(32, 32), radius: 20f);

        grid.Insert(entity);

        var results = grid.QueryRadius(new Vector2(32, 32), 50, (CollisionLayer)~0).ToList();

        Assert.Single(results);
    }

    [Fact]
    public void QueryAABB_ReturnsEntitiesInBounds()
    {
        var grid = new SpatialGrid(64);
        var entity1 = new MockCollidable(new Vector2(50, 50));
        var entity2 = new MockCollidable(new Vector2(150, 50));
        var entity3 = new MockCollidable(new Vector2(500, 500));

        grid.Insert(entity1);
        grid.Insert(entity2);
        grid.Insert(entity3);

        var bounds = new MonoGame.Extended.RectangleF(0, 0, 200, 100);
        var results = grid.QueryAABB(bounds, (CollisionLayer)~0).ToList();

        Assert.Contains(entity1, results);
        Assert.Contains(entity2, results);
        Assert.DoesNotContain(entity3, results);
    }

    [Fact]
    public void GetNearestEntity_ReturnsClosest()
    {
        var grid = new SpatialGrid(64);
        var far = new MockCollidable(new Vector2(200, 100), layer: CollisionLayer.Enemy);
        var near = new MockCollidable(new Vector2(110, 100), layer: CollisionLayer.Enemy);

        grid.Insert(far);
        grid.Insert(near);

        var nearest = grid.GetNearestEntity(new Vector2(100, 100), CollisionLayer.Enemy);

        Assert.Equal(near, nearest);
    }

    [Fact]
    public void GetNearestEntity_ReturnsNullWhenEmpty()
    {
        var grid = new SpatialGrid(64);

        var nearest = grid.GetNearestEntity(new Vector2(100, 100), CollisionLayer.Enemy);

        Assert.Null(nearest);
    }

    [Fact]
    public void GetNearestEntity_RespectsMaxRadius()
    {
        var grid = new SpatialGrid(64);
        var entity = new MockCollidable(new Vector2(200, 100), layer: CollisionLayer.Enemy);

        grid.Insert(entity);

        var nearest = grid.GetNearestEntity(new Vector2(100, 100), CollisionLayer.Enemy, maxRadius: 50);

        Assert.Null(nearest);
    }

    [Fact]
    public void Performance_500Entities()
    {
        var grid = new SpatialGrid(64);
        var entities = new List<MockCollidable>();

        // Insert 500 entities
        var random = new Random(42); // Seeded for reproducibility
        for (int i = 0; i < 500; i++)
        {
            var entity = new MockCollidable(
                new Vector2(random.Next(0, 1000), random.Next(0, 1000)),
                layer: CollisionLayer.Enemy);
            entities.Add(entity);
            grid.Insert(entity);
        }

        Assert.Equal(500, grid.EntityCount);

        // Perform many queries
        var stopwatch = System.Diagnostics.Stopwatch.StartNew();
        for (int i = 0; i < 1000; i++)
        {
            var center = new Vector2(random.Next(0, 1000), random.Next(0, 1000));
            var results = grid.QueryRadius(center, 100, (CollisionLayer)~0).ToList();
        }
        stopwatch.Stop();

        // 1000 queries should complete in under 1 second
        Assert.True(stopwatch.ElapsedMilliseconds < 1000,
            $"1000 queries took {stopwatch.ElapsedMilliseconds}ms, expected < 1000ms");
    }
}
```

### Step 4: Create CollisionMatrix Tests

Create `tests/BeetWarriors.Tests/Spatial/CollisionMatrixTests.cs`:

```csharp
using BeetWarriors.Spatial;
using Xunit;

namespace BeetWarriors.Tests.Spatial;

public class CollisionMatrixTests
{
    [Theory]
    [InlineData(CollisionLayer.Player, CollisionLayer.Enemy, true)]
    [InlineData(CollisionLayer.Player, CollisionLayer.EnemyBullet, true)]
    [InlineData(CollisionLayer.Player, CollisionLayer.Pickup, true)]
    [InlineData(CollisionLayer.Player, CollisionLayer.PlayerBullet, false)]
    [InlineData(CollisionLayer.PlayerBullet, CollisionLayer.Enemy, true)]
    [InlineData(CollisionLayer.PlayerBullet, CollisionLayer.Player, false)]
    [InlineData(CollisionLayer.Enemy, CollisionLayer.Player, true)]
    [InlineData(CollisionLayer.Enemy, CollisionLayer.PlayerBullet, true)]
    [InlineData(CollisionLayer.Enemy, CollisionLayer.Enemy, false)]
    [InlineData(CollisionLayer.EnemyBullet, CollisionLayer.Player, true)]
    [InlineData(CollisionLayer.Pickup, CollisionLayer.Player, true)]
    [InlineData(CollisionLayer.Pickup, CollisionLayer.Enemy, false)]
    public void ShouldCollide_ReturnsCorrectResult(CollisionLayer a, CollisionLayer b, bool expected)
    {
        var result = CollisionMatrix.ShouldCollide(a, b);
        Assert.Equal(expected, result);
    }

    [Fact]
    public void MatchesMask_SingleLayer()
    {
        Assert.True(CollisionMatrix.MatchesMask(CollisionLayer.Player, CollisionLayer.Player));
        Assert.False(CollisionMatrix.MatchesMask(CollisionLayer.Player, CollisionLayer.Enemy));
    }

    [Fact]
    public void MatchesMask_MultipleLayers()
    {
        var mask = CollisionLayer.Player | CollisionLayer.Enemy;

        Assert.True(CollisionMatrix.MatchesMask(CollisionLayer.Player, mask));
        Assert.True(CollisionMatrix.MatchesMask(CollisionLayer.Enemy, mask));
        Assert.False(CollisionMatrix.MatchesMask(CollisionLayer.Pickup, mask));
    }

    [Fact]
    public void MatchesMask_AllLayers()
    {
        var allLayers = (CollisionLayer)~0;

        Assert.True(CollisionMatrix.MatchesMask(CollisionLayer.Player, allLayers));
        Assert.True(CollisionMatrix.MatchesMask(CollisionLayer.Enemy, allLayers));
        Assert.True(CollisionMatrix.MatchesMask(CollisionLayer.Pickup, allLayers));
    }
}
```

### Step 5: Create CollisionSystem Tests

Create `tests/BeetWarriors.Tests/Spatial/CollisionSystemTests.cs`:

```csharp
using Microsoft.Xna.Framework;
using BeetWarriors.Spatial;
using Xunit;

namespace BeetWarriors.Tests.Spatial;

public class CollisionSystemTests
{
    [Fact]
    public void CircleOverlap_ReturnsTrue_WhenOverlapping()
    {
        var a = new MockCollidable(new Vector2(0, 0), radius: 10);
        var b = new MockCollidable(new Vector2(15, 0), radius: 10);

        Assert.True(CollisionSystem.CircleOverlap(a, b));
    }

    [Fact]
    public void CircleOverlap_ReturnsFalse_WhenNotOverlapping()
    {
        var a = new MockCollidable(new Vector2(0, 0), radius: 10);
        var b = new MockCollidable(new Vector2(25, 0), radius: 10);

        Assert.False(CollisionSystem.CircleOverlap(a, b));
    }

    [Fact]
    public void AABBOverlap_ReturnsTrue_WhenOverlapping()
    {
        var a = new MockCollidable(new Vector2(0, 0), radius: 10);
        var b = new MockCollidable(new Vector2(15, 0), radius: 10);

        Assert.True(CollisionSystem.AABBOverlap(a, b));
    }

    [Fact]
    public void AABBOverlap_ReturnsFalse_WhenNotOverlapping()
    {
        var a = new MockCollidable(new Vector2(0, 0), radius: 10);
        var b = new MockCollidable(new Vector2(30, 0), radius: 10);

        Assert.False(CollisionSystem.AABBOverlap(a, b));
    }

    [Fact]
    public void OnPlayerHitByEnemy_RaisedWhenCollision()
    {
        var system = new CollisionSystem(64);
        var player = new MockCollidable(new Vector2(100, 100), radius: 10, layer: CollisionLayer.Player);
        var enemy = new MockCollidable(new Vector2(105, 100), radius: 10, layer: CollisionLayer.Enemy);

        system.Grid.Insert(enemy);

        PlayerHitByEnemyEventArgs? eventArgs = null;
        system.OnPlayerHitByEnemy += (s, e) => eventArgs = e;

        system.CheckCollisions(player);

        Assert.NotNull(eventArgs);
        Assert.Equal(player, eventArgs.Player);
        Assert.Equal(enemy, eventArgs.Enemy);
    }

    [Fact]
    public void OnPlayerCollectPickup_RaisedWhenCollision()
    {
        var system = new CollisionSystem(64);
        var player = new MockCollidable(new Vector2(100, 100), radius: 10, layer: CollisionLayer.Player);
        var pickup = new MockCollidable(new Vector2(105, 100), radius: 5, layer: CollisionLayer.Pickup);

        system.Grid.Insert(pickup);

        PlayerCollectPickupEventArgs? eventArgs = null;
        system.OnPlayerCollectPickup += (s, e) => eventArgs = e;

        system.CheckCollisions(player);

        Assert.NotNull(eventArgs);
        Assert.Equal(player, eventArgs.Player);
        Assert.Equal(pickup, eventArgs.Pickup);
    }

    [Fact]
    public void OnBulletHitEnemy_RaisedWhenCollision()
    {
        var system = new CollisionSystem(64);
        var bullet = new MockCollidable(new Vector2(100, 100), radius: 4, layer: CollisionLayer.PlayerBullet);
        var enemy = new MockCollidable(new Vector2(105, 100), radius: 10, layer: CollisionLayer.Enemy);

        system.Grid.Insert(enemy);

        BulletHitEnemyEventArgs? eventArgs = null;
        system.OnBulletHitEnemy += (s, e) => eventArgs = e;

        system.CheckCollisions(null, new[] { bullet });

        Assert.NotNull(eventArgs);
        Assert.Equal(bullet, eventArgs.Bullet);
        Assert.Equal(enemy, eventArgs.Enemy);
    }

    [Fact]
    public void NoEvent_WhenNoCollision()
    {
        var system = new CollisionSystem(64);
        var player = new MockCollidable(new Vector2(100, 100), radius: 10, layer: CollisionLayer.Player);
        var enemy = new MockCollidable(new Vector2(500, 500), radius: 10, layer: CollisionLayer.Enemy);

        system.Grid.Insert(enemy);

        bool eventRaised = false;
        system.OnPlayerHitByEnemy += (s, e) => eventRaised = true;

        system.CheckCollisions(player);

        Assert.False(eventRaised);
    }

    [Fact]
    public void CollisionEventArgs_HasCorrectData()
    {
        var a = new MockCollidable(new Vector2(0, 0), radius: 10);
        var b = new MockCollidable(new Vector2(15, 0), radius: 10);

        var args = new CollisionEventArgs(a, b);

        Assert.Equal(a, args.EntityA);
        Assert.Equal(b, args.EntityB);
        Assert.Equal(new Vector2(7.5f, 0), args.CollisionPoint);
        Assert.True(args.PenetrationDepth > 0);
    }
}
```

### Step 6: Update Solution File

Add the test project to the solution. Update `BeetWarriors.slnx`:

```xml
<Solution>
  <Project Path="src/BeetWarriors/BeetWarriors.csproj" />
  <Project Path="tests/BeetWarriors.Tests/BeetWarriors.Tests.csproj" />
</Solution>
```

Or run:

```bash
dotnet sln add tests/BeetWarriors.Tests/BeetWarriors.Tests.csproj
```

### Step 7: Create Test Directory Structure

```bash
mkdir -p tests/BeetWarriors.Tests/Spatial
```

## Acceptance Criteria

- [ ] Test project compiles and is added to solution
- [ ] All `SpatialGridTests` pass
- [ ] All `CollisionMatrixTests` pass
- [ ] All `CollisionSystemTests` pass
- [ ] Performance test verifies 500+ entities work efficiently
- [ ] `dotnet test` runs all tests successfully

## Running Tests

```bash
# Run all tests
dotnet test

# Run with verbose output
dotnet test --logger "console;verbosity=detailed"

# Run specific test class
dotnet test --filter "FullyQualifiedName~SpatialGridTests"
```

## Notes

- `MockCollidable` is a simple test double implementing `ICollidable`
- Tests use seeded random for reproducibility in performance tests
- Layer mask `(CollisionLayer)~0` represents "all layers"
- Performance test threshold is generous (1 second for 1000 queries)
