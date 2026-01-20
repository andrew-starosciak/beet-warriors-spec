# Playbook: Phase 1 - Core Interfaces

**Date**: 2026-01-18
**Estimated Time**: 20-30 minutes
**Dependencies**: None (foundational work)

## Objective

Create the foundational interfaces required by the pool system:
- `IPoolable` - Contract for objects that can be pooled
- `IUpdatable` - Contract for objects that receive update calls

## Files to Create

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Pooling/IPoolable.cs`
2. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Core/IUpdatable.cs`

## Step-by-Step Implementation

### Step 1: Create Directory Structure

```bash
mkdir -p src/BeetWarriors/Pooling
mkdir -p src/BeetWarriors/Core
```

### Step 2: Create IPoolable Interface

**File**: `src/BeetWarriors/Pooling/IPoolable.cs`

```csharp
namespace BeetWarriors.Pooling;

/// <summary>
/// Interface for objects that can be managed by an ObjectPool.
/// Provides lifecycle hooks for when objects are retrieved from or returned to the pool.
/// </summary>
public interface IPoolable
{
    /// <summary>
    /// Whether this pooled object is currently active (in use).
    /// Set to true when spawned, false when despawned.
    /// </summary>
    bool IsActive { get; set; }

    /// <summary>
    /// Called when the object is retrieved from the pool.
    /// Use this to reset state to default values for reuse.
    /// </summary>
    void OnSpawn();

    /// <summary>
    /// Called when the object is returned to the pool.
    /// Use this to clean up references and prepare for dormancy.
    /// </summary>
    void OnDespawn();
}
```

### Step 3: Create IUpdatable Interface

**File**: `src/BeetWarriors/Core/IUpdatable.cs`

```csharp
namespace BeetWarriors.Core;

/// <summary>
/// Interface for objects that can receive per-frame updates.
/// Used by ObjectPool.UpdateActive() to update all active pooled items.
/// </summary>
public interface IUpdatable
{
    /// <summary>
    /// Update the object's state for the current frame.
    /// </summary>
    /// <param name="deltaTime">Time elapsed since last frame in seconds.</param>
    void Update(float deltaTime);
}
```

## Acceptance Criteria

- [ ] `Pooling` directory exists at `src/BeetWarriors/Pooling/`
- [ ] `Core` directory exists at `src/BeetWarriors/Core/`
- [ ] `IPoolable.cs` compiles without errors
- [ ] `IUpdatable.cs` compiles without errors
- [ ] `IPoolable` defines `IsActive`, `OnSpawn()`, and `OnDespawn()`
- [ ] `IUpdatable` defines `Update(float deltaTime)`
- [ ] XML documentation comments are present on all public members
- [ ] Project builds successfully: `dotnet build`

## Verification Command

```bash
cd /home/a/Work/beet-warriors/engine
dotnet build src/BeetWarriors
```

## Notes

- `IPoolable.IsActive` already exists on `Entity` class, so integration will be smooth
- `IUpdatable.Update()` matches the existing `Entity.Update()` signature
- Keep interfaces minimal - no dependencies on other systems
- These interfaces will be implemented by Entity in Phase 4
