# Phase 2.8 - Player Damage/Heal Number Positions

## Overview

Enable damage and heal numbers to appear at the player's position when they take damage or heal. This requires adding a `Position` field to both `PlayerDamagedEvent` and `PlayerHealedEvent`, then updating the event handlers in `DamageNumberManager`.

## Tasks

1. Add `Position` field to `PlayerDamagedEvent` in `GameEvents.cs`
2. Update player damage handling to include position when publishing event
3. Implement `OnPlayerDamaged` handler in `DamageNumberManager` to spawn red numbers
4. Add `Position` field to `PlayerHealedEvent` in `GameEvents.cs`
5. Update heal handling to include position when publishing event
6. Implement `OnPlayerHealed` handler in `DamageNumberManager` to spawn green numbers

## Implementation Details

### File: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Events/GameEvents.cs`

#### 1. Update `PlayerDamagedEvent` struct

Add Position field to the existing struct:

```csharp
/// <summary>
/// Published when the player takes damage.
/// Subscribers: UI (damage flash, damage numbers), audio (hit sound), achievements.
/// </summary>
public struct PlayerDamagedEvent : IGameEvent
{
    /// <summary>Amount of damage taken (after armor reduction).</summary>
    public int Damage { get; init; }

    /// <summary>Source of the damage (enemy, hazard, etc).</summary>
    public object? Source { get; init; }

    /// <summary>Player's HP after damage.</summary>
    public int NewHP { get; init; }

    /// <summary>Player's maximum HP.</summary>
    public int MaxHP { get; init; }

    /// <summary>World position where damage was taken (player position).</summary>
    public Vector2 Position { get; init; }
}
```

#### 2. Update `PlayerHealedEvent` struct

Add Position field to the existing struct:

```csharp
/// <summary>
/// Published when the player is healed.
/// Subscribers: UI (heal effect, heal numbers), audio (heal sound).
/// </summary>
public struct PlayerHealedEvent : IGameEvent
{
    /// <summary>Amount healed.</summary>
    public int Amount { get; init; }

    /// <summary>Player's HP after healing.</summary>
    public int NewHP { get; init; }

    /// <summary>Player's maximum HP.</summary>
    public int MaxHP { get; init; }

    /// <summary>World position where healing occurred (player position).</summary>
    public Vector2 Position { get; init; }
}
```

### File: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Entities/Player.cs`

#### 1. Update `TakeDamage` method to publish event with position

Add event publishing at the end of the damage handling logic:

```csharp
public void TakeDamage(float amount)
{
    if (IsInvincible || _isDying) return;

    CurrentHP -= amount;
    InvincibilityTimer = 1.0f; // 1 second of invincibility

    // Publish damage event with position for damage numbers
    EventBus.Publish(new PlayerDamagedEvent
    {
        Damage = (int)amount,
        Source = null,  // Will be enhanced when damage sources are tracked
        NewHP = (int)CurrentHP,
        MaxHP = (int)MaxHP,
        Position = Position
    });

    // Play hit animation if available
    if (Animation.IsInitialized && CurrentHP > 0)
    {
        Animation.Play(AnimationNames.Hit, force: true);
    }

    if (CurrentHP <= 0)
    {
        CurrentHP = 0;
        Die();
    }
}
```

#### 2. Update `Heal` method to publish event with position

```csharp
public void Heal(float amount)
{
    float previousHP = CurrentHP;
    CurrentHP = MathF.Min(CurrentHP + amount, MaxHP);

    float actualHeal = CurrentHP - previousHP;

    // Only publish event if actual healing occurred
    if (actualHeal > 0)
    {
        EventBus.Publish(new PlayerHealedEvent
        {
            Amount = (int)actualHeal,
            NewHP = (int)CurrentHP,
            MaxHP = (int)MaxHP,
            Position = Position
        });
    }
}
```

#### 3. Add using directive for Events namespace

At the top of Player.cs, add:

```csharp
using BeetWarriors.Events;
```

### File: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/UI/DamageNumberManager.cs`

#### 1. Update `OnPlayerDamaged` handler

Replace the existing TODO implementation:

```csharp
private void OnPlayerDamaged(PlayerDamagedEvent evt)
{
    // Spawn red damage number at player position
    Spawn(evt.Position, evt.Damage, DamageType.PlayerDamage);
}
```

#### 2. Update `OnPlayerHealed` handler

Replace the existing TODO implementation:

```csharp
private void OnPlayerHealed(PlayerHealedEvent evt)
{
    // Spawn green heal number at player position
    Spawn(evt.Position, evt.Amount, DamageType.Heal);
}
```

## Dependencies

- `EventBus` class for publishing/subscribing to events
- Player entity must have valid `Position` when damage/heal events fire
- DamageNumberManager must be subscribed to events before damage occurs

## Testing / Verification

1. Run the game and take damage from an enemy
2. Verify red floating numbers appear at the player's position showing damage amount
3. Use debug command to heal player (if available) or collect health pickup
4. Verify green floating numbers appear at the player's position showing heal amount
5. Verify numbers use proper colors (red for damage, light green for heal)
6. Verify float-up animation and fade work correctly
7. Test rapid damage/heal to ensure pooling handles multiple simultaneous numbers

## Notes

- The `Damage` and `Amount` values are cast to int for display purposes
- `Source` field in `PlayerDamagedEvent` is set to null for now - can be enhanced later when damage source tracking is implemented
- The heal event only publishes if actual healing occurred (prevents "+0" numbers when at full health)
- These events were already being subscribed to in `DamageNumberManager.SubscribeToEvents()`, but the handlers were empty placeholders
