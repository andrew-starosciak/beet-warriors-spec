# Playbook: Damage Numbers (Phase 2.6)

**Date**: 2026-01-18
**Feature**: Floating Damage Numbers
**Dependencies**: stats-system (complete), ui-system HUD framework (complete), event-system (complete)

## Overview

Implement floating damage numbers that appear when entities take damage. Numbers float upward and fade out. Uses fixed-size array pooling for zero-allocation gameplay.

## Tasks

### Task 1: Add EnemyDamagedEvent to GameEvents.cs

Add a new event type for when enemies take damage (for spawning damage numbers).

**File**: `src/BeetWarriors/Events/GameEvents.cs`

```csharp
/// <summary>
/// Published when an enemy takes damage.
/// Subscribers: UI (damage numbers), audio (hit sound).
/// </summary>
public struct EnemyDamagedEvent : IGameEvent
{
    /// <summary>World position where damage was dealt.</summary>
    public Vector2 Position { get; init; }

    /// <summary>Amount of damage dealt.</summary>
    public int Damage { get; init; }

    /// <summary>Whether this was a critical hit.</summary>
    public bool IsCritical { get; init; }
}
```

### Task 2: Create DamageNumber Class

Create a struct for individual damage numbers with all display properties.

**File**: `src/BeetWarriors/UI/DamageNumber.cs`

```csharp
namespace BeetWarriors.UI;

/// <summary>
/// Represents a single floating damage number.
/// Uses struct for cache-friendly array storage.
/// </summary>
public struct DamageNumber
{
    public bool IsActive;
    public Vector2 Position;
    public Vector2 Velocity;
    public string Text;
    public Color Color;
    public float Scale;
    public float Lifetime;
    public float Alpha;
}

/// <summary>
/// Damage type for color coding.
/// </summary>
public enum DamageType
{
    Normal,    // White
    Critical,  // Yellow
    PlayerDamage, // Red
    Heal       // Green
}
```

### Task 3: Create DamageNumberManager

Create manager with fixed-size array pooling and event subscription.

**File**: `src/BeetWarriors/UI/DamageNumberManager.cs`

Features:
- Fixed-size array of 100 DamageNumber structs (no allocations)
- Spawn() method with random offset for overlapping numbers
- Update() for position/alpha animation
- Draw() for rendering all active numbers
- Color coding based on damage type
- Scale based on damage amount
- Subscribe to PlayerDamagedEvent and EnemyDamagedEvent

### Task 4: Integrate with RenderSystem

Add method to draw damage numbers in world space (before UI pass).

**File**: `src/BeetWarriors/Rendering/RenderSystem.cs`

- Add DrawDamageNumbers() method that accepts DamageNumberManager
- Call after particles, before UI
- Uses world-space transform (same as entities)

### Task 5: Integrate with GameplayScene

Wire up damage number manager to game loop.

**File**: `src/BeetWarriors/Scenes/GameplayScene.cs`

- Add DamageNumberManager field
- Initialize and subscribe to events in LoadContent()
- Update in Update() loop
- Pass to RenderSystem for drawing
- Cleanup in UnloadContent()

### Task 6: Build and Test

```bash
dotnet build
dotnet run --project src/BeetWarriors
```

Verify:
- No build errors
- Game runs without crashes
- (Damage numbers will show once enemy damage events are published)

## Acceptance Criteria

- [ ] DamageNumber struct with all required properties
- [ ] DamageNumberManager with fixed-size array pooling
- [ ] Color coding: white (normal), yellow (crit), red (player), green (heal)
- [ ] Scale based on damage amount
- [ ] Float-up animation with fade over 1 second
- [ ] Event subscription for PlayerDamagedEvent and EnemyDamagedEvent
- [ ] No allocations during gameplay (fixed-size array)
- [ ] Builds successfully
