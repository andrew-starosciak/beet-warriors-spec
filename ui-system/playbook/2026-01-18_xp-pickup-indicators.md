# Phase 2.7 - XP Pickup Indicators

## Overview

Add floating "+X" text indicators when XP orbs are collected, using the existing DamageNumberManager infrastructure. XP indicators will use a cyan/green color and smaller scale to differentiate from damage numbers.

## Tasks

1. Add `DamageType.XP` to `DamageNumber.cs` with cyan color
2. Subscribe `DamageNumberManager` to `XPCollectedEvent`
3. Display "+X" floating text at pickup position with smaller scale (0.8)

## Implementation Details

### File: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/UI/DamageNumber.cs`

Add new damage type to the `DamageType` enum:

```csharp
public enum DamageType
{
    /// <summary>Normal damage - white color.</summary>
    Normal,

    /// <summary>Critical hit - yellow color.</summary>
    Critical,

    /// <summary>Player takes damage - red color.</summary>
    PlayerDamage,

    /// <summary>Healing - green color.</summary>
    Heal,

    /// <summary>XP pickup - cyan color.</summary>
    XP
}
```

### File: `/home/a/Work/beet-warriors/engine/src/BeetWarriors/UI/DamageNumberManager.cs`

#### 1. Update `SubscribeToEvents()` method

Add subscription to XPCollectedEvent:

```csharp
public void SubscribeToEvents()
{
    EventBus.Subscribe<EnemyDamagedEvent>(OnEnemyDamaged);
    EventBus.Subscribe<PlayerDamagedEvent>(OnPlayerDamaged);
    EventBus.Subscribe<PlayerHealedEvent>(OnPlayerHealed);
    EventBus.Subscribe<XPCollectedEvent>(OnXPCollected);  // ADD THIS
}
```

#### 2. Update `UnsubscribeFromEvents()` method

```csharp
public void UnsubscribeFromEvents()
{
    EventBus.Unsubscribe<EnemyDamagedEvent>(OnEnemyDamaged);
    EventBus.Unsubscribe<PlayerDamagedEvent>(OnPlayerDamaged);
    EventBus.Unsubscribe<PlayerHealedEvent>(OnPlayerHealed);
    EventBus.Unsubscribe<XPCollectedEvent>(OnXPCollected);  // ADD THIS
}
```

#### 3. Add event handler for XPCollectedEvent

```csharp
private void OnXPCollected(XPCollectedEvent evt)
{
    SpawnXP(evt.Position, evt.Amount);
}
```

#### 4. Add SpawnXP method with smaller scale

```csharp
/// <summary>
/// Spawn an XP pickup indicator at the specified world position.
/// Uses smaller scale (0.8) to differentiate from damage numbers.
/// </summary>
/// <param name="position">World position where XP was collected.</param>
/// <param name="amount">XP amount to display.</param>
public void SpawnXP(Vector2 position, int amount)
{
    if (!IsInitialized) return;

    // Find an inactive slot
    for (int i = 0; i < MaxNumbers; i++)
    {
        if (!_numbers[i].IsActive)
        {
            // Apply random offset to spread overlapping numbers
            float offsetX = ((float)_random.NextDouble() - 0.5f) * SpreadRange * 2;
            float offsetY = ((float)_random.NextDouble() - 0.5f) * SpreadRange;

            _numbers[i] = new DamageNumber
            {
                IsActive = true,
                Position = position + new Vector2(offsetX, offsetY),
                Velocity = new Vector2(0, -FloatSpeed),
                Value = amount,
                Color = Color.Cyan,  // XP uses cyan color
                Scale = 0.8f,        // Smaller scale for XP
                Lifetime = DefaultLifetime,
                MaxLifetime = DefaultLifetime,
                Alpha = 1f
            };
            return;
        }
    }

    // All slots full - oldest numbers will naturally expire
}
```

#### 5. Update `GetColor()` method to handle XP type

```csharp
private static Color GetColor(DamageType type) => type switch
{
    DamageType.Normal => Color.White,
    DamageType.Critical => Color.Yellow,
    DamageType.PlayerDamage => Color.Red,
    DamageType.Heal => Color.LightGreen,
    DamageType.XP => Color.Cyan,  // ADD THIS
    _ => Color.White
};
```

## Dependencies

- `XPCollectedEvent` already exists in `GameEvents.cs` with `Amount` and `Position` fields
- Event is already published by the pickup system when XP orbs are collected

## Testing / Verification

1. Run the game and collect XP orbs
2. Verify floating "+X" numbers appear at the collection position
3. Confirm cyan color is used for XP indicators
4. Verify XP numbers are smaller (0.8 scale) than damage numbers (1.0 scale)
5. Test with multiple XP pickups to ensure spread offset works
6. Verify no memory allocations occur during XP collection (check pooling works)

## Notes

- XP indicators use the same float-up animation as damage numbers (1 second lifetime, fade out)
- The `Value` field stores the XP amount which will display as "+X" when proper text rendering is added
- Currently displays as a colored rectangle placeholder (same as damage numbers)
