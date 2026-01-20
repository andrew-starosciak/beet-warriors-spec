# Weapon System - Prompts

## Implementation Prompts

### Initial Setup
```
Implement the Weapon base class with stats, cooldown timer, and level tracking.
Create WeaponManager to hold active weapons and update their cooldowns.
Implement basic auto-fire loop that fires weapons when ready.
```

### Weapon Stats and Leveling
```
Implement stat scaling based on weapon level (damage, area, projectiles, cooldown).
Create LevelUp method that increases weapon level and recalculates stats.
Define the level scaling table (levels 1-8 with multipliers).
```

### Base Weapons - Melee
```
Implement Beet Blade with arc-based melee attack.
Create hitbox that damages all enemies within the arc angle.
Add visual slash effect during attack.
```

### Base Weapons - Projectile
```
Implement Pea Shooter as the starter weapon firing in movement direction.
Implement Carrot Missiles with homing behavior toward nearest enemy.
Implement Corn Cob Launcher with piercing projectiles.
```

### Base Weapons - Area
```
Implement Tomato Splat that explodes at random nearby enemy position.
Implement Onion Tears creating lingering poison clouds with DOT damage.
```

### Base Weapons - Orbital/Spin
```
Implement Lettuce Shield with leaves orbiting around player.
Implement Radish Spin for 360-degree damage around player.
```

### Passive Items
```
Create PassiveItem base class with stat modifiers and level tracking.
Implement stat modifier application (additive and multiplicative).
Create all 8 passive items: Spinach, Boots, Glasses, Fertilizer, Magnet, Armor, Regeneration, Blessing.
```

### Upgrade System
```
Implement UpgradeSystem.GenerateOptions to create random upgrade choices.
Build upgrade pool from available weapons, passives, and level-ups.
Apply luck modifier to weighted random selection.
Enforce max 6 weapons and 6 passives limit in pool building.
```

### Evolution System
```
Create evolution table mapping weapons to required passives.
Implement CanEvolve check (weapon level 8 + passive level 5).
Implement Evolve method that creates and replaces with evolved weapon.
Add evolution trigger from treasure chests.
```

### Evolved Weapons
```
Implement Crimson Cleaver (evolved Beet Blade) with enhanced arc and damage.
Implement Gatling Pea (evolved Pea Shooter) with rapid-fire spread.
Implement remaining evolved weapons with significantly improved effects.
```
