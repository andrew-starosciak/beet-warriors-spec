# Pickup System - Prompts

## Implementation Prompts

### Initial Setup
```
Create PickupType enum with XP variants, Health variants, Magnet, TreasureChest.
Create Pickup struct with Position, Velocity, Type, Value, Lifetime, IsMagnetized.
Create PickupPool with 1000 slots and Spawn/Despawn methods.
```

### Pickup Spawning
```
Implement Spawn() that finds inactive slot and initializes pickup.
Add random velocity spread for natural scatter on spawn.
Set default lifetime of 60 seconds.
Return pool index for tracking.
```

### Collection Logic
```
Implement Update loop checking all active pickups.
Calculate distance squared to player for efficiency.
Collection triggers when within 16 pixels of player.
Dispatch to type-specific collection handlers.
```

### Magnetization
```
Query Magnet stat from player Stats System.
Mark pickups as magnetized when within radius.
Magnetized pickups accelerate toward player position.
Non-magnetized pickups have velocity friction.
```

### XP Collection
```
Implement XP collection calling progressionSystem.AddXP().
Play xp_pickup sound with pitch variation.
Spawn visual feedback effect.
```

### Health Collection
```
Implement health collection calling player.Heal().
Play health_pickup sound.
Spawn healing visual effect.
```

### Magnet Pickup
```
Implement CollectAllXP() that magnetizes all XP pickups.
Play magnet_activate sound.
Spawn magnet visual effect (suction wave).
```

### Treasure Chest
```
Implement TryTriggerEvolution() checking all max-level weapons.
Use EvolutionCatalysts.CanEvolve() for each weapon.
On success, call weaponManager.Evolve() and play fanfare.
If no evolution, call GrantBonusReward().
```

### Drop Tables
```
Create DropTable class with pickup type to chance mapping.
Define tables for BasicEnemy, EliteEnemy, Boss.
Apply Luck modifier to drop chances.
Implement GetDrops() returning list of pickups to spawn.
```

### Enemy Death Integration
```
Hook into Entity System's enemy death event.
Get enemy type and elapsed game time.
Calculate XP value with time scaling.
Query drop table and spawn appropriate pickups.
```
