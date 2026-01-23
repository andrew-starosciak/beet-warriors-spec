# Consumable System - Implementation Context

## Agent: consumable-system

This spec covers the consumable item system providing single-use activated items during runs.

## Key Files (to create)

- `src/BeetWarriors/Consumables/ConsumableDefinition.cs` - Data model
- `src/BeetWarriors/Consumables/ConsumableManager.cs` - Inventory and usage
- `src/BeetWarriors/Consumables/ConsumableEffects.cs` - Effect implementations
- `src/BeetWarriors/UI/ConsumableHotbar.cs` - HUD component
- `src/BeetWarriors/Content/Data/consumables.json` - Definition data

## Existing Infrastructure

- `PickupManager` - Extend for consumable pickups
- `InputManager` - Add hotkey bindings
- `HUDManager` - Register hotbar component
- `PlayerStats` - Apply buff modifiers
- `DropTableManager` - Add consumables to loot

## Implementation Order

1. ConsumableDefinition data model
2. Default consumable definitions (JSON)
3. ConsumableManager with slots
4. Consumable pickup integration
5. Effect implementations (heal, buff, etc.)
6. UI hotbar component
7. Input binding for hotkeys 1/2/3
8. Active buff status display
9. Drop table integration

## Effect Implementation

Each effect type needs specific handling:

```csharp
// Instant effects
HealthRestore: player.Heal(player.MaxHP * 0.3f);
XPMagnet: pickupManager.MagnetizeAllXP();

// Duration effects - use modifier system
SpeedBoost: stats.AddTimedModifier(StatType.MoveSpeed, 0.5f, duration);
DamageBoost: stats.AddTimedModifier(StatType.Might, 0.25f, duration);
Invincibility: player.SetInvincible(duration);
```

## Design Notes

- Consumables are run-scoped (don't persist between runs)
- Can't use consumables during overlays (level-up, pause)
- Cooldown prevents spam, not per-consumable
- Consider adding "Auto-use" option for health potions at low HP
