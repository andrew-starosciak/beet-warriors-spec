# Consumable System - Technical Specification

## Overview

Consumables are single-use items that provide temporary effects when activated. Players can hold up to 3 consumables and activate them via hotkeys during gameplay.

## Core Components

### ConsumableDefinition

```csharp
public class ConsumableDefinition
{
    public string Id { get; set; }
    public string Name { get; set; }
    public string Description { get; set; }
    public string IconPath { get; set; }
    public ConsumableEffect Effect { get; set; }
    public float Duration { get; set; }      // 0 for instant effects
    public float Cooldown { get; set; }      // Global cooldown between uses
    public Rarity Rarity { get; set; }
}

public enum ConsumableEffect
{
    HealthRestore,      // Instant HP heal
    SpeedBoost,         // +50% move speed for duration
    DamageBoost,        // +25% damage for duration
    Invincibility,      // Immune to damage for duration
    XPMagnet,           // Pull all XP orbs instantly
    ScreenNuke,         // Kill all enemies on screen
    Revival,            // Auto-revive on death (passive until used)
}
```

### ConsumableManager

```csharp
public class ConsumableManager
{
    public const int MaxSlots = 3;

    // Inventory
    public ConsumableSlot[] Slots { get; } = new ConsumableSlot[MaxSlots];

    // State
    public float GlobalCooldown { get; private set; }
    public bool CanUseConsumable => GlobalCooldown <= 0;

    // Methods
    public bool TryAddConsumable(ConsumableDefinition def);
    public void UseConsumable(int slotIndex);
    public void Update(GameTime gameTime);
}

public class ConsumableSlot
{
    public ConsumableDefinition Definition { get; set; }
    public int Quantity { get; set; }
    public bool IsEmpty => Definition == null || Quantity <= 0;
}
```

## Default Consumables

| Name | Effect | Duration | Rarity | Drop Source |
|------|--------|----------|--------|-------------|
| Health Potion | +30% Max HP | Instant | Common | Enemies, Chests |
| Speed Tonic | +50% Speed | 5s | Uncommon | Enemies, Chests |
| Power Elixir | +25% Damage | 8s | Uncommon | Chests |
| Shield Bubble | Invincibility | 3s | Rare | Chests, Bosses |
| XP Vacuum | Collect all XP | Instant | Common | Chests |

## Input Bindings

| Action | Keyboard | Gamepad |
|--------|----------|---------|
| Use Slot 1 | 1 | D-pad Left |
| Use Slot 2 | 2 | D-pad Up |
| Use Slot 3 | 3 | D-pad Right |

## UI - Consumable Hotbar

Position: Bottom-center of screen, above ability bar
Layout: 3 horizontal slots with:
- Item icon (32x32)
- Quantity badge (bottom-right corner)
- Cooldown overlay (radial sweep when on cooldown)
- Hotkey label (top-left corner)

## Acquisition

Consumables drop from:
- Enemy kills (low chance)
- Treasure chests (guaranteed 1-2)
- Elite/Boss kills (higher chance)
- Floor pickups (rare spawns)

## Integration Points

- PickupManager: Handle consumable drops
- InputManager: Hotkey bindings
- HUDManager: Hotbar rendering
- DropTableManager: Add to loot tables
- PlayerStats: Apply buff effects

## Implementation Notes

- Stack limit per slot: 5
- Global cooldown: 0.5s between any consumable use
- Active buffs display as status icons above HP bar
- Consumables persist through the run (not permanent)
