# Playbook: Phase 5 - Unit Tests

**Date**: 2026-01-18
**Estimated Time**: 45-60 minutes
**Dependencies**: Phases 1-2 (IPoolable, ObjectPool)

## Objective

Create comprehensive unit tests for the `ObjectPool<T>` class to verify all functionality works correctly and edge cases are handled.

## Files to Create

1. `/home/a/Work/beet-warriors/engine/tests/BeetWarriors.Tests/BeetWarriors.Tests.csproj`
2. `/home/a/Work/beet-warriors/engine/tests/BeetWarriors.Tests/Pooling/ObjectPoolTests.cs`
3. `/home/a/Work/beet-warriors/engine/tests/BeetWarriors.Tests/Pooling/TestPoolableItem.cs`

## Step-by-Step Implementation

### Step 1: Create Test Project

First, create the test project directory structure:

```bash
mkdir -p tests/BeetWarriors.Tests/Pooling
```

Create the test project file.

**File**: `tests/BeetWarriors.Tests/BeetWarriors.Tests.csproj`

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net9.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
    <IsPackable>false</IsPackable>
    <IsTestProject>true</IsTestProject>
  </PropertyGroup>

  <ItemGroup>
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.12.0" />
    <PackageReference Include="xunit" Version="2.9.2" />
    <PackageReference Include="xunit.runner.visualstudio" Version="2.8.2">
      <PrivateAssets>all</PrivateAssets>
      <IncludeAssets>runtime; build; native; contentfiles; analyzers; buildtransitive</IncludeAssets>
    </PackageReference>
    <PackageReference Include="coverlet.collector" Version="6.0.2">
      <PrivateAssets>all</PrivateAssets>
      <IncludeAssets>runtime; build; native; contentfiles; analyzers; buildtransitive</IncludeAssets>
    </PackageReference>
  </ItemGroup>

  <ItemGroup>
    <ProjectReference Include="..\..\src\BeetWarriors\BeetWarriors.csproj" />
  </ItemGroup>

</Project>
```

### Step 2: Create Test Poolable Item

Create a simple test class that implements IPoolable for testing.

**File**: `tests/BeetWarriors.Tests/Pooling/TestPoolableItem.cs`

```csharp
using BeetWarriors.Core;
using BeetWarriors.Pooling;

namespace BeetWarriors.Tests.Pooling;

/// <summary>
/// Simple test implementation of IPoolable for unit testing ObjectPool.
/// </summary>
public class TestPoolableItem : IPoolable, IUpdatable
{
    public bool IsActive { get; set; }

    /// <summary>
    /// Counter for how many times OnSpawn was called.
    /// </summary>
    public int SpawnCount { get; private set; }

    /// <summary>
    /// Counter for how many times OnDespawn was called.
    /// </summary>
    public int DespawnCount { get; private set; }

    /// <summary>
    /// Counter for how many times Update was called.
    /// </summary>
    public int UpdateCount { get; private set; }

    /// <summary>
    /// Total delta time accumulated from Update calls.
    /// </summary>
    public float TotalDeltaTime { get; private set; }

    public void OnSpawn()
    {
        SpawnCount++;
    }

    public void OnDespawn()
    {
        DespawnCount++;
    }

    public void Update(float deltaTime)
    {
        UpdateCount++;
        TotalDeltaTime += deltaTime;
    }

    /// <summary>
    /// Resets all counters for testing multiple scenarios.
    /// </summary>
    public void ResetCounters()
    {
        SpawnCount = 0;
        DespawnCount = 0;
        UpdateCount = 0;
        TotalDeltaTime = 0f;
    }
}
```

### Step 3: Create ObjectPool Tests

**File**: `tests/BeetWarriors.Tests/Pooling/ObjectPoolTests.cs`

```csharp
using BeetWarriors.Pooling;
using Xunit;

namespace BeetWarriors.Tests.Pooling;

public class ObjectPoolTests
{
    #region Constructor Tests

    [Fact]
    public void Constructor_WithDefaults_CreatesEmptyPool()
    {
        var pool = new ObjectPool<TestPoolableItem>();

        Assert.Equal(0, pool.ActiveCount);
        Assert.Equal(0, pool.PooledCount);
        Assert.Equal(0, pool.TotalCount);
        Assert.Equal(0, pool.PeakCount);
    }

    #endregion

    #region Spawn Tests

    [Fact]
    public void Spawn_FromEmptyPool_CreatesNewItem()
    {
        var pool = new ObjectPool<TestPoolableItem>();

        var item = pool.Spawn();

        Assert.NotNull(item);
        Assert.True(item.IsActive);
        Assert.Equal(1, pool.ActiveCount);
        Assert.Equal(0, pool.PooledCount);
        Assert.Equal(1, pool.TotalCount);
    }

    [Fact]
    public void Spawn_FromEmptyPool_CallsOnSpawn()
    {
        var pool = new ObjectPool<TestPoolableItem>();

        var item = pool.Spawn();

        Assert.Equal(1, item!.SpawnCount);
    }

    [Fact]
    public void Spawn_FromPreWarmedPool_ReusesExistingItem()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        pool.PreWarm(5);

        var item = pool.Spawn();

        Assert.NotNull(item);
        Assert.Equal(1, pool.ActiveCount);
        Assert.Equal(4, pool.PooledCount);
        Assert.Equal(5, pool.TotalCount);
    }

    [Fact]
    public void Spawn_ReusesPooledItem_AfterDespawn()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        var originalItem = pool.Spawn();
        pool.Despawn(originalItem!);

        var reusedItem = pool.Spawn();

        Assert.Same(originalItem, reusedItem);
        Assert.Equal(2, reusedItem!.SpawnCount); // Called twice
    }

    [Fact]
    public void Spawn_TracksPeakCount()
    {
        var pool = new ObjectPool<TestPoolableItem>();

        pool.Spawn();
        pool.Spawn();
        pool.Spawn();
        Assert.Equal(3, pool.PeakCount);

        pool.Despawn(pool.ActiveItems[0]);
        Assert.Equal(3, pool.PeakCount); // Peak unchanged

        pool.Spawn();
        Assert.Equal(3, pool.PeakCount); // Still at 3

        pool.Spawn();
        Assert.Equal(4, pool.PeakCount); // New peak
    }

    [Fact]
    public void Spawn_WithMaxCapacity_ReturnsNullWhenExhausted()
    {
        var pool = new ObjectPool<TestPoolableItem>(
            initialCapacity: 2,
            maxCapacity: 3,
            allowExpansion: true);

        pool.Spawn();
        pool.Spawn();
        pool.Spawn();
        var fourthItem = pool.Spawn();

        Assert.Null(fourthItem);
        Assert.Equal(3, pool.ActiveCount);
    }

    [Fact]
    public void Spawn_WithExpansionDisabled_ReturnsNullWhenPoolEmpty()
    {
        var pool = new ObjectPool<TestPoolableItem>(
            initialCapacity: 2,
            maxCapacity: -1,
            allowExpansion: false);

        pool.PreWarm(2);
        pool.Spawn();
        pool.Spawn();
        var thirdItem = pool.Spawn();

        Assert.Null(thirdItem);
    }

    [Fact]
    public void Spawn_AddsToActiveItems()
    {
        var pool = new ObjectPool<TestPoolableItem>();

        var item = pool.Spawn();

        Assert.Contains(item, pool.ActiveItems);
    }

    #endregion

    #region Despawn Tests

    [Fact]
    public void Despawn_ReturnsItemToPool()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        var item = pool.Spawn();

        pool.Despawn(item!);

        Assert.Equal(0, pool.ActiveCount);
        Assert.Equal(1, pool.PooledCount);
        Assert.False(item!.IsActive);
    }

    [Fact]
    public void Despawn_CallsOnDespawn()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        var item = pool.Spawn();

        pool.Despawn(item!);

        Assert.Equal(1, item!.DespawnCount);
    }

    [Fact]
    public void Despawn_IgnoresInactiveItem()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        var item = pool.Spawn();
        pool.Despawn(item!);
        var despawnCountBefore = item!.DespawnCount;

        pool.Despawn(item); // Try to despawn again

        Assert.Equal(despawnCountBefore, item.DespawnCount);
        Assert.Equal(1, pool.PooledCount); // Only one item in pool
    }

    [Fact]
    public void Despawn_RemovesFromActiveItems()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        var item = pool.Spawn();

        pool.Despawn(item!);

        Assert.DoesNotContain(item, pool.ActiveItems);
    }

    [Fact]
    public void Despawn_WithNull_DoesNotThrow()
    {
        var pool = new ObjectPool<TestPoolableItem>();

        var exception = Record.Exception(() => pool.Despawn(null!));

        Assert.Null(exception);
    }

    #endregion

    #region PreWarm Tests

    [Fact]
    public void PreWarm_AllocatesSpecifiedCount()
    {
        var pool = new ObjectPool<TestPoolableItem>();

        pool.PreWarm(10);

        Assert.Equal(0, pool.ActiveCount);
        Assert.Equal(10, pool.PooledCount);
        Assert.Equal(10, pool.TotalCount);
    }

    [Fact]
    public void PreWarm_ItemsAreInactive()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        pool.PreWarm(5);

        // Spawn all to check their state before spawn
        for (int i = 0; i < 5; i++)
        {
            var item = pool.Spawn();
            Assert.Equal(1, item!.SpawnCount); // Only spawned once (by us)
        }
    }

    [Fact]
    public void PreWarm_RespectsMaxCapacity()
    {
        var pool = new ObjectPool<TestPoolableItem>(
            initialCapacity: 10,
            maxCapacity: 5,
            allowExpansion: true);

        pool.PreWarm(10); // Try to pre-warm 10, but max is 5

        Assert.Equal(5, pool.PooledCount);
    }

    [Fact]
    public void PreWarm_CanBeCalledMultipleTimes()
    {
        var pool = new ObjectPool<TestPoolableItem>();

        pool.PreWarm(5);
        pool.PreWarm(3);

        Assert.Equal(8, pool.PooledCount);
    }

    #endregion

    #region Clear Tests

    [Fact]
    public void Clear_ReturnsAllActiveItemsToPool()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        pool.Spawn();
        pool.Spawn();
        pool.Spawn();

        pool.Clear();

        Assert.Equal(0, pool.ActiveCount);
        Assert.Equal(3, pool.PooledCount);
    }

    [Fact]
    public void Clear_CallsOnDespawnOnAllItems()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        var items = new List<TestPoolableItem>
        {
            pool.Spawn()!,
            pool.Spawn()!,
            pool.Spawn()!
        };

        pool.Clear();

        Assert.All(items, item => Assert.Equal(1, item.DespawnCount));
    }

    [Fact]
    public void Clear_SetsAllItemsInactive()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        var items = new List<TestPoolableItem>
        {
            pool.Spawn()!,
            pool.Spawn()!,
            pool.Spawn()!
        };

        pool.Clear();

        Assert.All(items, item => Assert.False(item.IsActive));
    }

    [Fact]
    public void Clear_OnEmptyPool_DoesNotThrow()
    {
        var pool = new ObjectPool<TestPoolableItem>();

        var exception = Record.Exception(() => pool.Clear());

        Assert.Null(exception);
    }

    #endregion

    #region UpdateActive Tests

    [Fact]
    public void UpdateActive_UpdatesAllActiveItems()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        var items = new List<TestPoolableItem>
        {
            pool.Spawn()!,
            pool.Spawn()!,
            pool.Spawn()!
        };

        pool.UpdateActive(0.016f);

        Assert.All(items, item =>
        {
            Assert.Equal(1, item.UpdateCount);
            Assert.Equal(0.016f, item.TotalDeltaTime, precision: 5);
        });
    }

    [Fact]
    public void UpdateActive_DoesNotUpdatePooledItems()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        var activeItem = pool.Spawn()!;
        var despawnedItem = pool.Spawn()!;
        pool.Despawn(despawnedItem);

        pool.UpdateActive(0.016f);

        Assert.Equal(1, activeItem.UpdateCount);
        Assert.Equal(0, despawnedItem.UpdateCount);
    }

    [Fact]
    public void UpdateActive_OnEmptyPool_DoesNotThrow()
    {
        var pool = new ObjectPool<TestPoolableItem>();

        var exception = Record.Exception(() => pool.UpdateActive(0.016f));

        Assert.Null(exception);
    }

    #endregion

    #region Statistics Tests

    [Fact]
    public void Statistics_AccurateAfterMixedOperations()
    {
        var pool = new ObjectPool<TestPoolableItem>();

        // Pre-warm 5
        pool.PreWarm(5);
        Assert.Equal(0, pool.ActiveCount);
        Assert.Equal(5, pool.PooledCount);
        Assert.Equal(5, pool.TotalCount);

        // Spawn 3
        pool.Spawn();
        pool.Spawn();
        var item = pool.Spawn();
        Assert.Equal(3, pool.ActiveCount);
        Assert.Equal(2, pool.PooledCount);
        Assert.Equal(5, pool.TotalCount);

        // Despawn 1
        pool.Despawn(item!);
        Assert.Equal(2, pool.ActiveCount);
        Assert.Equal(3, pool.PooledCount);
        Assert.Equal(5, pool.TotalCount);

        // Spawn 4 more (2 from pool, 2 new)
        pool.Spawn();
        pool.Spawn();
        pool.Spawn();
        pool.Spawn();
        Assert.Equal(6, pool.ActiveCount);
        Assert.Equal(0, pool.PooledCount);
        Assert.Equal(6, pool.TotalCount);
        Assert.Equal(6, pool.PeakCount);

        // Clear all
        pool.Clear();
        Assert.Equal(0, pool.ActiveCount);
        Assert.Equal(6, pool.PooledCount);
        Assert.Equal(6, pool.TotalCount);
        Assert.Equal(6, pool.PeakCount); // Peak unchanged
    }

    #endregion

    #region ActiveItems Tests

    [Fact]
    public void ActiveItems_IsReadOnly()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        pool.Spawn();

        var activeItems = pool.ActiveItems;

        Assert.IsAssignableFrom<IReadOnlyList<TestPoolableItem>>(activeItems);
    }

    [Fact]
    public void ActiveItems_ReflectsCurrentState()
    {
        var pool = new ObjectPool<TestPoolableItem>();
        var item1 = pool.Spawn();
        var item2 = pool.Spawn();

        Assert.Equal(2, pool.ActiveItems.Count);
        Assert.Contains(item1, pool.ActiveItems);
        Assert.Contains(item2, pool.ActiveItems);

        pool.Despawn(item1!);

        Assert.Single(pool.ActiveItems);
        Assert.DoesNotContain(item1, pool.ActiveItems);
        Assert.Contains(item2, pool.ActiveItems);
    }

    #endregion
}
```

### Step 4: Update Solution File (if needed)

If the solution doesn't already include the test project, add it:

```bash
cd /home/a/Work/beet-warriors/engine
dotnet sln add tests/BeetWarriors.Tests/BeetWarriors.Tests.csproj
```

## Acceptance Criteria

- [ ] Test project builds successfully
- [ ] All tests pass: `dotnet test`
- [ ] Tests cover Spawn scenarios:
  - [x] Spawn from empty pool creates new item
  - [x] Spawn from pre-warmed pool reuses item
  - [x] Spawn reuses despawned items
  - [x] Spawn calls OnSpawn
  - [x] Spawn tracks peak count
  - [x] Spawn respects max capacity
  - [x] Spawn returns null when exhausted
- [ ] Tests cover Despawn scenarios:
  - [x] Despawn returns item to pool
  - [x] Despawn calls OnDespawn
  - [x] Despawn ignores inactive items
  - [x] Despawn handles null safely
- [ ] Tests cover PreWarm scenarios:
  - [x] PreWarm allocates correct count
  - [x] PreWarm respects max capacity
  - [x] PreWarmed items are inactive
- [ ] Tests cover Clear scenarios:
  - [x] Clear returns all items to pool
  - [x] Clear calls OnDespawn on all items
- [ ] Tests cover UpdateActive scenarios:
  - [x] UpdateActive calls Update on IUpdatable items
  - [x] UpdateActive doesn't update pooled items
- [ ] Tests cover Statistics accuracy

## Verification Commands

```bash
cd /home/a/Work/beet-warriors/engine

# Build test project
dotnet build tests/BeetWarriors.Tests

# Run all tests
dotnet test

# Run with verbose output
dotnet test --logger "console;verbosity=detailed"
```

## Notes

- Use xUnit as the testing framework (standard for .NET)
- `TestPoolableItem` provides tracking counters to verify lifecycle methods are called
- Tests are organized into regions by functionality
- Each test follows Arrange-Act-Assert pattern
- Test names follow `Method_Scenario_ExpectedBehavior` convention
- Tests avoid testing implementation details, focus on behavior
