# Playbook: Player Core Implementation

**Generated:** 2026-01-17
**Spec:** entity-system
**Phase:** 1.2
**Estimated Files:** 3 new files + 1 modified

---

## Overview

Implement minimal player entity for Phase 1: Entity base class, Player class with movement, and EntityManager. No enemies, pickups, or full stats system yet.

---

## Pre-Implementation Checklist

- [x] InputSystem is complete (Phase 1.1)
- [ ] Verify project builds

---

## Tasks

### Task 1: Create Entities Directory

```bash
mkdir -p src/BeetWarriors/Entities
```

### Task 2: Create Entity Base Class

**File:** `src/BeetWarriors/Entities/Entity.cs`

```csharp
using Microsoft.Xna.Framework;

namespace BeetWarriors.Entities;

/// <summary>
/// Base class for all game entities (player, enemies, pickups).
/// </summary>
public abstract class Entity
{
    public Vector2 Position { get; set; }
    public Vector2 Velocity { get; set; }
    public bool IsActive { get; set; } = true;
    public float HitboxRadius { get; set; } = 8f;

    /// <summary>
    /// Update entity state. Called each frame.
    /// </summary>
    public virtual void Update(float deltaTime)
    {
        Position += Velocity * deltaTime;
    }
}
```

### Task 3: Create Player Class

**File:** `src/BeetWarriors/Entities/Player.cs`

```csharp
using Microsoft.Xna.Framework;
using BeetWarriors.Input;

namespace BeetWarriors.Entities;

/// <summary>
/// The player entity. Handles movement, HP, and will hold weapon/passive slots.
/// </summary>
public class Player : Entity
{
    // Core stats (basic values for Phase 1, full stats system in Phase 2)
    public float MaxHP { get; set; } = 100f;
    public float CurrentHP { get; set; } = 100f;
    public float MoveSpeed { get; set; } = 150f; // pixels per second

    // Invincibility after taking damage
    public float InvincibilityTimer { get; private set; }
    public bool IsInvincible => InvincibilityTimer > 0;

    // Hitbox for bullet heaven is larger than bullet hell (~12-16 pixels)
    public Player()
    {
        HitboxRadius = 12f;
    }

    /// <summary>
    /// Process movement input and update velocity.
    /// </summary>
    public void ProcessInput(InputSystem input)
    {
        var movement = input.GetMovementVector();
        Velocity = movement * MoveSpeed;
    }

    /// <summary>
    /// Update player state including invincibility timer.
    /// </summary>
    public override void Update(float deltaTime)
    {
        base.Update(deltaTime);

        // Count down invincibility
        if (InvincibilityTimer > 0)
        {
            InvincibilityTimer -= deltaTime;
        }
    }

    /// <summary>
    /// Constrain player position to playfield bounds.
    /// </summary>
    public void ConstrainToBounds(Rectangle bounds)
    {
        float halfHitbox = HitboxRadius;

        Position = new Vector2(
            MathHelper.Clamp(Position.X, bounds.Left + halfHitbox, bounds.Right - halfHitbox),
            MathHelper.Clamp(Position.Y, bounds.Top + halfHitbox, bounds.Bottom - halfHitbox)
        );
    }

    /// <summary>
    /// Take damage, applying invincibility frames.
    /// </summary>
    public void TakeDamage(float amount)
    {
        if (IsInvincible) return;

        CurrentHP -= amount;
        InvincibilityTimer = 1.0f; // 1 second of invincibility

        if (CurrentHP <= 0)
        {
            CurrentHP = 0;
            Die();
        }
    }

    /// <summary>
    /// Heal the player.
    /// </summary>
    public void Heal(float amount)
    {
        CurrentHP = MathF.Min(CurrentHP + amount, MaxHP);
    }

    private void Die()
    {
        IsActive = false;
        // Death handling will be expanded in later phases
    }
}
```

### Task 4: Create EntityManager Class

**File:** `src/BeetWarriors/Entities/EntityManager.cs`

```csharp
using Microsoft.Xna.Framework;

namespace BeetWarriors.Entities;

/// <summary>
/// Manages all game entities. For Phase 1, only holds the player.
/// Enemies, pickups, and effects will be added in later phases.
/// </summary>
public class EntityManager
{
    public Player Player { get; private set; }

    // Playfield bounds (384x216 native resolution)
    public Rectangle PlayfieldBounds { get; set; } = new(0, 0, 384, 216);

    public EntityManager()
    {
        Player = new Player
        {
            Position = new Vector2(PlayfieldBounds.Width / 2f, PlayfieldBounds.Height / 2f)
        };
    }

    /// <summary>
    /// Update all entities.
    /// </summary>
    public void Update(float deltaTime)
    {
        if (Player.IsActive)
        {
            Player.Update(deltaTime);
            Player.ConstrainToBounds(PlayfieldBounds);
        }
    }

    /// <summary>
    /// Reset the entity manager for a new run.
    /// </summary>
    public void Reset()
    {
        Player = new Player
        {
            Position = new Vector2(PlayfieldBounds.Width / 2f, PlayfieldBounds.Height / 2f)
        };
    }
}
```

### Task 5: Integrate into Game1

**File:** `src/BeetWarriors/Game1.cs` (modify existing)

Update Game1 to create EntityManager and process player input:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using BeetWarriors.Input;
using BeetWarriors.Entities;

namespace BeetWarriors;

public class Game1 : Game
{
    private GraphicsDeviceManager _graphics;
    private SpriteBatch _spriteBatch;
    private InputSystem _input;
    private EntityManager _entities;

    // Native resolution for pixel-perfect rendering
    private const int NativeWidth = 384;
    private const int NativeHeight = 216;

    public Game1()
    {
        _graphics = new GraphicsDeviceManager(this);
        Content.RootDirectory = "Content";
        IsMouseVisible = true;

        // Set window size (3x scale of native)
        _graphics.PreferredBackBufferWidth = NativeWidth * 3;
        _graphics.PreferredBackBufferHeight = NativeHeight * 3;
    }

    protected override void Initialize()
    {
        _input = new InputSystem();
        _entities = new EntityManager();

        base.Initialize();
    }

    protected override void LoadContent()
    {
        _spriteBatch = new SpriteBatch(GraphicsDevice);
    }

    protected override void Update(GameTime gameTime)
    {
        float deltaTime = (float)gameTime.ElapsedGameTime.TotalSeconds;

        _input.Update();

        // Handle pause/exit
        if (_input.IsActionPressed(GameAction.Pause))
        {
            Exit();
        }

        // Process player input
        _entities.Player.ProcessInput(_input);

        // Update all entities
        _entities.Update(deltaTime);

        // Debug: Log player position
        System.Diagnostics.Debug.WriteLine($"Player: {_entities.Player.Position}");

        base.Update(gameTime);
    }

    protected override void Draw(GameTime gameTime)
    {
        GraphicsDevice.Clear(Color.CornflowerBlue);

        // Rendering will be implemented in Phase 1.3
        // For now, no visual output

        base.Draw(gameTime);
    }
}
```

---

## Post-Implementation Checklist

- [ ] Project builds without errors
- [ ] Game runs without crashes
- [ ] Player position changes when pressing arrow keys
- [ ] Player is constrained to playfield bounds
- [ ] Debug output shows player position updating

---

## Verification Commands

```bash
# Build
dotnet build

# Run
dotnet run --project src/BeetWarriors

# Test: Press arrow keys or WASD
# Expected: Player position changes in debug output
# Expected: Position stays within 0-384 (X) and 0-216 (Y)
```

---

## Rollback Instructions

If implementation fails:
1. Delete `src/BeetWarriors/Entities/` directory
2. Restore Game1.cs: `git checkout src/BeetWarriors/Game1.cs`

---

## Success Criteria

This playbook is complete when:
- Entity base class exists
- Player class with movement and HP exists
- EntityManager holds player and updates it
- Game1 processes input and updates entities
- Player movement works and is constrained to bounds
