# Entity System - Prompts

## Implementation Prompts

### Initial Setup
```
Create Entity base class with position, velocity, sprite, and hitbox radius.
Implement EntityManager with lists for player, enemies, pickups, and effects.
Add basic Update loop that updates all active entities.
```

### Object Pooling
```
Implement EnemyPool with pre-allocated enemy instances.
Implement PickupPool with pre-allocated pickup instances.
Create Spawn/Despawn methods that reuse pooled objects.
Ensure no allocations occur during normal gameplay.
```

### Player Entity
```
Implement Player class with HP, stats, and weapon/passive slots.
Add ProcessInput for movement based on input state.
Implement TakeDamage with invincibility frame support.
Add XP tracking and LevelUp trigger when threshold reached.
Constrain player position to playfield bounds.
```

### Player Stats
```
Implement base stats: MaxHP, MoveSpeed, PickupRadius, Armor, Luck, Revivals.
Create stat modification system for passive item effects.
Apply armor damage reduction in TakeDamage.
Implement revival mechanic when HP reaches zero.
```

### Enemy Entity
```
Implement Enemy class with HP, contact damage, and move speed.
Create basic AI that moves toward player position.
Add TakeDamage with damage flash effect.
Implement Die with loot drop via drop tables.
```

### Enemy Types
```
Implement Swarmer: very low HP, fast speed, spawns in groups.
Implement Normal: balanced stats, standard behavior.
Implement Ranged: slower, has attack cooldown for shooting.
Implement Tank: high HP, slow, high contact damage.
Implement Elite: high HP, glowing visual, better drops.
```

### Boss Entity
```
Implement Boss class with high HP and phase system.
Create attack list with cooldowns and pattern execution.
Add minion spawning during fight.
Implement phase transitions based on HP percentage.
Handle boss defeat with significant reward drops.
```

### Pickup System
```
Implement Pickup class with type, value, and magnet state.
Add drift behavior after spawn.
Implement magnetization when player within pickup radius.
Create Collect method applying pickup effect to player.
```

### Pickup Types
```
Implement XP orbs (small: 1, medium: 5, large: 25).
Implement Health pickup restoring HP.
Implement Magnet pickup collecting all on-screen XP.
Implement Chest pickup granting bonus upgrade choice.
```

### Collision Detection
```
Implement circle-based collision between entities.
Check player vs enemies for contact damage.
Check player vs pickups for collection/magnetization.
Integrate with spatial partitioning for efficiency.
```

### Drop Tables
```
Create DropTable with weighted drop entries.
Implement Roll method with luck modifier affecting probabilities.
Define default drop tables for each enemy type.
Apply drop table on enemy death.
```

### XP and Leveling
```
Implement XP curve formula for level requirements.
Track current XP and check for level-up threshold.
Trigger level-up event for upgrade selection UI.
Reset XP progress after leveling.
```
