# Entity System - Design Specification

## Overview

The entity system manages all game objects including the player, enemies, bosses, and pickups. Designed for bullet heaven gameplay with many simple enemies rather than few complex ones.

## Requirements

### Functional Requirements

1. **Entity Types**
   - **Player**: Controllable character with HP, stats, weapon slots
   - **Enemy**: Simple enemies in large quantities (swarmers, normals, elites)
   - **Boss**: High-HP enemies at wave milestones
   - **Pickup**: Collectibles (XP orbs, health, magnets, chests)
   - **Effect**: Visual-only entities (explosions, particles)

2. **Player Entity**
   - Position constrained to playfield bounds
   - Standard hitbox (larger than bullet hell, ~12-16 pixels)
   - Health points (HP) instead of lives
   - Invincibility frames after taking damage
   - Collection radius for pickups (grows with upgrades)
   - Weapon slots for equipped weapons
   - Base stats that can be upgraded

3. **Player Stats**
   - Max HP
   - Move Speed
   - Pickup Radius (magnet range)
   - Armor (damage reduction)
   - Luck (affects upgrade quality, crit chance)
   - Revival (extra lives, rare upgrade)

4. **Enemy Types**
   - **Swarmers**: Very low HP (1-5), fast, spawn in groups
   - **Normals**: Low-medium HP (10-30), standard behavior
   - **Elites**: High HP (100+), special abilities, glow effect
   - **Bosses**: Very high HP (500+), spawn at wave milestones

5. **Enemy Behavior**
   - Primary: Move toward player
   - Secondary: Occasional ranged attacks (elites, bosses)
   - Simple AI with minimal state

6. **Pickup Types**
   - XP orbs (small: 1, medium: 5, large: 25)
   - Health (restores HP)
   - Magnet (collects all on-screen XP)
   - Treasure chest (bonus upgrade choice)
   - Weapon drop (new weapon, rare)

7. **Pickup Behavior**
   - Drift slightly after spawning
   - Magnetize to player within collection radius
   - Fly toward player when magnetized
   - Collected on contact with player

8. **Collision Groups**
   - Player hitbox vs enemy bodies (contact damage)
   - Player hitbox vs enemy projectiles
   - Player projectiles vs enemies
   - Player vs pickups

### Non-Functional Requirements

- Support 200+ active enemies simultaneously
- Efficient collision checking between groups
- Clean entity lifecycle (spawn, update, despawn)

## Technical Design

### Architecture

```
EntityManager
├── Player player
├── List<Enemy> enemies
├── EnemyPool enemyPool
├── List<Pickup> pickups
├── PickupPool pickupPool
├── List<Effect> effects
├── Boss currentBoss
├── SpawnEnemy(type, position) -> Enemy
├── SpawnPickup(type, position) -> Pickup
├── SpawnEffect(type, position) -> Effect
├── SpawnBoss(type, position) -> Boss
├── Update(deltaTime)
├── CheckCollisions()
└── ClearAll()

Entity (base)
├── Vector2 Position
├── Vector2 Velocity
├── bool IsActive
├── Sprite Sprite
├── float HitboxRadius
├── Update(deltaTime)
├── Draw(spriteBatch)
└── OnSpawn() / OnDespawn()
```

### Player

```csharp
class Player : Entity
{
    // Core
    float CurrentHP;
    float MaxHP;
    float InvincibilityTimer;

    // Stats
    float MoveSpeed;
    float PickupRadius;
    float Armor;
    float Luck;
    int Revivals;

    // Progression
    int Level;
    float CurrentXP;
    float XPToNextLevel;
    int KillCount;

    // Weapons
    Weapon[] WeaponSlots;       // Max 6 weapons
    PassiveItem[] PassiveSlots; // Max 6 passives

    // Methods
    void ProcessInput(InputState input);
    void TakeDamage(float amount);
    void Heal(float amount);
    void AddXP(float amount);
    void LevelUp();
    void EquipWeapon(Weapon weapon);
    void EquipPassive(PassiveItem passive);
}
```

### Enemy

```csharp
class Enemy : Entity
{
    EnemyType Type;
    float MaxHP;
    float CurrentHP;
    float ContactDamage;
    float MoveSpeed;
    int XPValue;

    // For ranged enemies
    float AttackCooldown;
    float AttackTimer;

    // Visual
    float DamageFlashTimer;
    bool IsElite;

    void TakeDamage(float amount);
    void Die();
    void DropLoot();
}

enum EnemyType
{
    Swarmer,
    Normal,
    Elite,
    Ranged,
    Tank,
}
```

### Enemy Stats by Type

| Type | HP | Speed | Damage | XP Value |
|------|-----|-------|--------|----------|
| Swarmer | 1-5 | Fast | 5 | 1 |
| Normal | 10-30 | Medium | 10 | 3 |
| Ranged | 15-25 | Slow | 8 | 5 |
| Tank | 50-100 | Slow | 20 | 10 |
| Elite | 100-300 | Medium | 25 | 25 |
| Boss | 500+ | Variable | 50 | 100 |

### Boss

```csharp
class Boss : Entity
{
    string Name;
    float MaxHP;
    float CurrentHP;
    float ContactDamage;

    // Phases (optional)
    int CurrentPhase;
    List<BossPhase> Phases;

    // Attacks
    List<BossAttack> Attacks;
    float AttackTimer;

    void TakeDamage(float amount);
    void Die();
    void PerformAttack();
    void SpawnMinions();
}
```

### Pickup

```csharp
class Pickup : Entity
{
    PickupType Type;
    float Value;
    float MagnetRange;
    bool IsMagnetized;
    float Lifetime;

    void Collect(Player player);
    void Magnetize();
}

enum PickupType
{
    XP_Small,     // 1 XP
    XP_Medium,    // 5 XP
    XP_Large,     // 25 XP
    Health,       // Restore HP
    Magnet,       // Collect all XP
    Chest,        // Bonus upgrade
    Weapon,       // New weapon drop
}
```

### Collision Detection

```csharp
void CheckCollisions()
{
    // Player vs enemies (contact damage)
    foreach (var enemy in enemies)
    {
        if (!player.IsInvincible && CircleCollision(player.Hitbox, enemy.Hitbox))
        {
            player.TakeDamage(enemy.ContactDamage);
            enemy.TakeDamage(1); // Knockback/minor damage
        }
    }

    // Player vs enemy projectiles
    foreach (var projectile in enemyProjectiles)
    {
        if (!player.IsInvincible && CircleCollision(player.Hitbox, projectile.Hitbox))
        {
            player.TakeDamage(projectile.Damage);
            projectile.Despawn();
        }
    }

    // Player projectiles vs enemies (handled by projectile system)

    // Player vs pickups
    foreach (var pickup in pickups)
    {
        float distance = Vector2.Distance(player.Position, pickup.Position);

        // Magnetize within range
        if (distance < player.PickupRadius && !pickup.IsMagnetized)
        {
            pickup.Magnetize();
        }

        // Collect on contact
        if (distance < player.HitboxRadius + pickup.HitboxRadius)
        {
            pickup.Collect(player);
        }
    }
}
```

### XP and Leveling

```csharp
// XP curve: each level requires more XP
float GetXPForLevel(int level)
{
    return 5 + (level * 10) + (level * level * 2);
}

// Level 1:  17 XP
// Level 2:  33 XP
// Level 5:  85 XP
// Level 10: 225 XP
// Level 20: 825 XP
```

### Drop Tables

```csharp
class DropTable
{
    List<DropEntry> Entries;

    Pickup Roll(float luck)
    {
        // Luck increases chances of better drops
        // Return appropriate pickup type
    }
}

struct DropEntry
{
    PickupType Type;
    float Weight;        // Base probability
    float LuckModifier;  // How much luck affects this
}
```

### Default Drop Table (Enemies)

| Pickup | Swarmer | Normal | Elite | Boss |
|--------|---------|--------|-------|------|
| XP Small | 100% | 50% | - | - |
| XP Medium | - | 50% | 80% | - |
| XP Large | - | - | 20% | 100% |
| Health | - | 1% | 5% | 25% |
| Chest | - | - | 2% | 50% |

### MonoGame.Extended Integration: Texture2DRegion for Sprites

Use `MonoGame.Extended.Graphics.Texture2DRegion` for entity sprite references:

```csharp
// Entity base class uses Texture2DRegion instead of Texture2D
class Entity
{
    public Vector2 Position;
    public Vector2 Velocity;
    public bool IsActive;
    public Texture2DRegion Sprite;  // From atlas, zero-allocation
    public float HitboxRadius;

    public virtual void Draw(SpriteBatch spriteBatch)
    {
        if (Sprite != null)
        {
            spriteBatch.Draw(Sprite, Position, Color.White);
        }
    }
}

// Enemy definition with atlas region
class EnemyDefinition
{
    public EnemyType Type;
    public Texture2DRegion IdleSprite;
    public Texture2DRegion WalkSprite;  // For AnimatedSprite if needed
    public float MaxHP;
    public float MoveSpeed;
    public float ContactDamage;
}

// Load enemy sprites from atlas at initialization
void LoadEnemyDefinitions(Texture2DAtlas enemyAtlas)
{
    Definitions[EnemyType.Swarmer] = new EnemyDefinition
    {
        Type = EnemyType.Swarmer,
        IdleSprite = enemyAtlas.GetRegion("swarmer_idle"),
        MaxHP = 5,
        MoveSpeed = 120f,
        ContactDamage = 5
    };
}
```

**Benefits:**
- Zero-allocation sprite references (regions are value types)
- Consistent with rendering system's atlas approach
- Easy integration with `AnimatedSprite` for animated entities
- Batch-friendly (all sprites from same atlas in one draw call)

**Usage Guidelines:**
- Store `Texture2DRegion` in entity definitions, not instances
- For animated entities, use `AnimatedSprite` (see animation-system)
- Pool entity instances; sprite references are shared

## Integration Points

- **Weapon System**: Player's weapons determine damage output
- **Wave System**: Spawns enemies via EntityManager
- **Projectile System**: Handles weapon projectiles and collisions
- **Rendering**: Entities provide sprite and position for drawing

## Acceptance Criteria

- [ ] Player moves with correct speed
- [ ] Player takes contact damage from enemies
- [ ] Player has invincibility frames after damage
- [ ] Player collects XP and levels up
- [ ] Level-up triggers upgrade selection
- [ ] 200+ enemies update at 60fps
- [ ] Enemies move toward player
- [ ] Enemies drop pickups on death
- [ ] Elites have visual distinction and better drops
- [ ] Bosses spawn at wave milestones
- [ ] Pickups magnetize within collection radius
- [ ] Collision detection works for all groups
- [ ] HP and XP values scale appropriately with time
