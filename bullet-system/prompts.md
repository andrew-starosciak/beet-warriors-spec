# Bullet System - Prompts

## Implementation Prompts

### Initial Setup
```
Implement the core bullet pool system with pre-allocated bullet storage.
Create the Bullet struct with position, velocity, and basic properties.
Implement Spawn and Despawn methods that reuse pooled bullets.
```

### Bullet Types
```
Add support for aimed bullets that target the player's position at spawn time.
Implement curved bullet paths using quadratic bezier curves.
Add homing bullets that gradually turn toward the player.
```

### Pattern System
```
Create a JSON-based pattern definition format.
Implement a pattern loader that parses pattern files.
Build a BulletSpawner that executes patterns over time.
```

### Collision
```
Implement circle-based collision detection between player and bullets.
Add spatial partitioning to optimize collision checks.
Implement grazing detection for near-miss scoring.
```
