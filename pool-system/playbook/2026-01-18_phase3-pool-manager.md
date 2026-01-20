# Playbook: Phase 3 - PoolManager Static Class

**Date**: 2026-01-18
**Estimated Time**: 25-35 minutes
**Dependencies**: Phase 2 (ObjectPool class)

## Objective

Create the `PoolManager` static class that serves as the central access point for all game object pools. This provides a singleton-like pattern for easy access to typed pools throughout the codebase.

## Files to Create

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Pooling/PoolManager.cs`

## Step-by-Step Implementation

### Step 1: Create PoolManager Class Structure

**File**: `src/BeetWarriors/Pooling/PoolManager.cs`

```csharp
using System.Text;

namespace BeetWarriors.Pooling;

/// <summary>
/// Central manager for all object pools in the game.
/// Provides static access to typed pools and batch operations.
/// </summary>
/// <remarks>
/// Pool properties are stubs that will be implemented when their
/// corresponding entity types are created (Bullet, XPOrb, etc.).
/// </remarks>
public static class PoolManager
{
    /// <summary>
    /// Whether the pool manager has been initialized.
    /// </summary>
    public static bool IsInitialized { get; private set; }

    // Future pool properties - uncomment when entity types exist:
    // public static ObjectPool<Bullet> Bullets { get; private set; }
    // public static ObjectPool<XPOrb> XPOrbs { get; private set; }
    // public static ObjectPool<Enemy> Enemies { get; private set; }
    // public static ObjectPool<Particle> Particles { get; private set; }
    // public static ObjectPool<DamageNumber> DamageNumbers { get; private set; }
}
```

### Step 2: Implement Initialize Method

Add the Initialize method:

```csharp
    /// <summary>
    /// Initializes all object pools. Call once during game startup.
    /// </summary>
    public static void Initialize()
    {
        if (IsInitialized)
        {
            return;
        }

        // Initialize pools when entity types are available:
        // Bullets = new ObjectPool<Bullet>(500, 2000);
        // XPOrbs = new ObjectPool<XPOrb>(200, 500);
        // Enemies = new ObjectPool<Enemy>(100, 500);
        // Particles = new ObjectPool<Particle>(1000, 5000);
        // DamageNumbers = new ObjectPool<DamageNumber>(50, 200);

        IsInitialized = true;

#if DEBUG
        System.Diagnostics.Debug.WriteLine("PoolManager initialized");
#endif
    }
```

### Step 3: Implement PreWarmAll Method

Add the PreWarmAll method:

```csharp
    /// <summary>
    /// Pre-warms all pools by pre-allocating items at load time.
    /// Call after Initialize() during loading screen.
    /// </summary>
    public static void PreWarmAll()
    {
        if (!IsInitialized)
        {
            Initialize();
        }

        // Pre-warm pools when entity types are available:
        // Bullets?.PreWarm(500);
        // XPOrbs?.PreWarm(200);
        // Enemies?.PreWarm(100);
        // Particles?.PreWarm(500);
        // DamageNumbers?.PreWarm(50);

#if DEBUG
        System.Diagnostics.Debug.WriteLine("PoolManager pre-warmed all pools");
#endif
    }
```

### Step 4: Implement ClearAll Method

Add the ClearAll method:

```csharp
    /// <summary>
    /// Clears all pools, returning all active items to their pools.
    /// Call when transitioning between game states (e.g., returning to menu).
    /// </summary>
    public static void ClearAll()
    {
        // Clear all pools when entity types are available:
        // Bullets?.Clear();
        // XPOrbs?.Clear();
        // Enemies?.Clear();
        // Particles?.Clear();
        // DamageNumbers?.Clear();

#if DEBUG
        System.Diagnostics.Debug.WriteLine("PoolManager cleared all pools");
#endif
    }
```

### Step 5: Implement GetStats Method

Add the GetStats method for debug output:

```csharp
    /// <summary>
    /// Gets a summary of all pool statistics for debug display.
    /// </summary>
    /// <returns>Formatted string with pool statistics.</returns>
    public static string GetStats()
    {
        if (!IsInitialized)
        {
            return "PoolManager not initialized";
        }

        var sb = new StringBuilder();
        sb.AppendLine("=== Pool Statistics ===");

        // Add stats for each pool when entity types are available:
        // if (Bullets != null)
        //     sb.AppendLine($"Bullets: {Bullets.ActiveCount}/{Bullets.TotalCount} (peak: {Bullets.PeakCount})");
        // if (XPOrbs != null)
        //     sb.AppendLine($"XPOrbs: {XPOrbs.ActiveCount}/{XPOrbs.TotalCount} (peak: {XPOrbs.PeakCount})");
        // if (Enemies != null)
        //     sb.AppendLine($"Enemies: {Enemies.ActiveCount}/{Enemies.TotalCount} (peak: {Enemies.PeakCount})");
        // if (Particles != null)
        //     sb.AppendLine($"Particles: {Particles.ActiveCount}/{Particles.TotalCount} (peak: {Particles.PeakCount})");
        // if (DamageNumbers != null)
        //     sb.AppendLine($"DamageNumbers: {DamageNumbers.ActiveCount}/{DamageNumbers.TotalCount} (peak: {DamageNumbers.PeakCount})");

        sb.AppendLine("(No pools configured yet)");

        return sb.ToString();
    }
```

### Step 6: Add Shutdown Method (Optional but Recommended)

Add a Shutdown method for clean teardown:

```csharp
    /// <summary>
    /// Shuts down the pool manager and releases all pools.
    /// Call when exiting the game.
    /// </summary>
    public static void Shutdown()
    {
        if (!IsInitialized)
        {
            return;
        }

        ClearAll();

        // Set pools to null when entity types are available:
        // Bullets = null;
        // XPOrbs = null;
        // Enemies = null;
        // Particles = null;
        // DamageNumbers = null;

        IsInitialized = false;

#if DEBUG
        System.Diagnostics.Debug.WriteLine("PoolManager shutdown");
#endif
    }
```

## Complete File

The complete `PoolManager.cs` should look like:

```csharp
using System.Text;

namespace BeetWarriors.Pooling;

/// <summary>
/// Central manager for all object pools in the game.
/// Provides static access to typed pools and batch operations.
/// </summary>
/// <remarks>
/// Pool properties are stubs that will be implemented when their
/// corresponding entity types are created (Bullet, XPOrb, etc.).
/// </remarks>
public static class PoolManager
{
    /// <summary>
    /// Whether the pool manager has been initialized.
    /// </summary>
    public static bool IsInitialized { get; private set; }

    // Future pool properties - uncomment when entity types exist:
    // public static ObjectPool<Bullet> Bullets { get; private set; }
    // public static ObjectPool<XPOrb> XPOrbs { get; private set; }
    // public static ObjectPool<Enemy> Enemies { get; private set; }
    // public static ObjectPool<Particle> Particles { get; private set; }
    // public static ObjectPool<DamageNumber> DamageNumbers { get; private set; }

    /// <summary>
    /// Initializes all object pools. Call once during game startup.
    /// </summary>
    public static void Initialize()
    {
        if (IsInitialized)
        {
            return;
        }

        // Initialize pools when entity types are available:
        // Bullets = new ObjectPool<Bullet>(500, 2000);
        // XPOrbs = new ObjectPool<XPOrb>(200, 500);
        // Enemies = new ObjectPool<Enemy>(100, 500);
        // Particles = new ObjectPool<Particle>(1000, 5000);
        // DamageNumbers = new ObjectPool<DamageNumber>(50, 200);

        IsInitialized = true;

#if DEBUG
        System.Diagnostics.Debug.WriteLine("PoolManager initialized");
#endif
    }

    /// <summary>
    /// Pre-warms all pools by pre-allocating items at load time.
    /// Call after Initialize() during loading screen.
    /// </summary>
    public static void PreWarmAll()
    {
        if (!IsInitialized)
        {
            Initialize();
        }

        // Pre-warm pools when entity types are available:
        // Bullets?.PreWarm(500);
        // XPOrbs?.PreWarm(200);
        // Enemies?.PreWarm(100);
        // Particles?.PreWarm(500);
        // DamageNumbers?.PreWarm(50);

#if DEBUG
        System.Diagnostics.Debug.WriteLine("PoolManager pre-warmed all pools");
#endif
    }

    /// <summary>
    /// Clears all pools, returning all active items to their pools.
    /// Call when transitioning between game states (e.g., returning to menu).
    /// </summary>
    public static void ClearAll()
    {
        // Clear all pools when entity types are available:
        // Bullets?.Clear();
        // XPOrbs?.Clear();
        // Enemies?.Clear();
        // Particles?.Clear();
        // DamageNumbers?.Clear();

#if DEBUG
        System.Diagnostics.Debug.WriteLine("PoolManager cleared all pools");
#endif
    }

    /// <summary>
    /// Gets a summary of all pool statistics for debug display.
    /// </summary>
    /// <returns>Formatted string with pool statistics.</returns>
    public static string GetStats()
    {
        if (!IsInitialized)
        {
            return "PoolManager not initialized";
        }

        var sb = new StringBuilder();
        sb.AppendLine("=== Pool Statistics ===");

        // Add stats for each pool when entity types are available:
        // if (Bullets != null)
        //     sb.AppendLine($"Bullets: {Bullets.ActiveCount}/{Bullets.TotalCount} (peak: {Bullets.PeakCount})");
        // if (XPOrbs != null)
        //     sb.AppendLine($"XPOrbs: {XPOrbs.ActiveCount}/{XPOrbs.TotalCount} (peak: {XPOrbs.PeakCount})");
        // if (Enemies != null)
        //     sb.AppendLine($"Enemies: {Enemies.ActiveCount}/{Enemies.TotalCount} (peak: {Enemies.PeakCount})");
        // if (Particles != null)
        //     sb.AppendLine($"Particles: {Particles.ActiveCount}/{Particles.TotalCount} (peak: {Particles.PeakCount})");
        // if (DamageNumbers != null)
        //     sb.AppendLine($"DamageNumbers: {DamageNumbers.ActiveCount}/{DamageNumbers.TotalCount} (peak: {DamageNumbers.PeakCount})");

        sb.AppendLine("(No pools configured yet)");

        return sb.ToString();
    }

    /// <summary>
    /// Shuts down the pool manager and releases all pools.
    /// Call when exiting the game.
    /// </summary>
    public static void Shutdown()
    {
        if (!IsInitialized)
        {
            return;
        }

        ClearAll();

        // Set pools to null when entity types are available:
        // Bullets = null;
        // XPOrbs = null;
        // Enemies = null;
        // Particles = null;
        // DamageNumbers = null;

        IsInitialized = false;

#if DEBUG
        System.Diagnostics.Debug.WriteLine("PoolManager shutdown");
#endif
    }
}
```

## Acceptance Criteria

- [ ] `PoolManager.cs` compiles without errors
- [ ] `PoolManager` is a static class
- [ ] `IsInitialized` property tracks initialization state
- [ ] `Initialize()` can only be called once (idempotent)
- [ ] `PreWarmAll()` auto-initializes if needed
- [ ] `ClearAll()` works safely even when pools are null
- [ ] `GetStats()` returns formatted statistics string
- [ ] `Shutdown()` cleans up state properly
- [ ] Debug logging is conditional on DEBUG builds
- [ ] Commented stubs exist for future pools (Bullets, XPOrbs, etc.)
- [ ] Project builds successfully: `dotnet build`

## Verification Command

```bash
cd /home/a/Work/beet-warriors/engine
dotnet build src/BeetWarriors
```

## Integration Notes

### When to Integrate with Game1.cs

After this phase is complete, consider adding to `Game1.cs`:

```csharp
protected override void Initialize()
{
    // ... existing code ...
    PoolManager.Initialize();
    PoolManager.PreWarmAll();
    base.Initialize();
}

protected override void OnExiting(object sender, EventArgs args)
{
    PoolManager.Shutdown();
    base.OnExiting(sender, args);
}
```

**Note**: This integration is optional for Phase 3 and can be done when actual pool types are added.

## Notes

- Pool properties are commented out stubs - they will be uncommented when entity types (Bullet, XPOrb, etc.) are created
- The static class pattern provides easy access from anywhere: `PoolManager.Bullets.Spawn()`
- StringBuilder is used for GetStats() to avoid string concatenation allocations
- Debug logging helps track pool lifecycle during development
