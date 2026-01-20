# Pickup System - Design Specification

## Overview

The pickup system manages all collectible items: XP orbs, health pickups, magnet items, and treasure chests. It handles spawn logic, magnetism behavior, collection triggers, and drop tables. Pickups are the primary source of progression and survival resources.

## Requirements

### Functional Requirements

1. **XP Orbs**
   - Small (1-4 XP), Medium (5-14 XP), Large (15-25 XP) variants
   - Drop from enemies on death
   - Auto-collected within Magnet radius
   - Attracted to player when magnetized
   - Green color with intensity based on value

2. **Health Pickups**
   - Restore HP when collected
   - Small (5 HP), Medium (15 HP), Large (30 HP)
   - Red color, distinct from XP orbs
   - Rarer drop from enemies

3. **Magnet Pickup**
   - Instantly pulls ALL XP orbs on screen to player
   - One-time use, immediate effect
   - Purple/blue color
   - Rare drop from elites/bosses

4. **Treasure Chests**
   - Drop from bosses and elite enemies
   - Trigger weapon evolution when conditions met
   - May contain rare upgrade if no evolution available
   - Gold color, distinct visual

5. **Collection Behavior**
   - Pickups within Magnet stat radius fly toward player
   - Collection requires touching the pickup hitbox
   - Magnetized pickups accelerate toward player
   - Visual trail effect while magnetized

6. **Drop Tables**
   - Enemies have drop chances for each pickup type
   - Higher-tier enemies drop better pickups
   - Luck stat affects drop quality
   - Boss guaranteed treasure chest

### Non-Functional Requirements

- Support 500+ simultaneous pickups at 60fps
- Object pooling for all pickup types
- No GC allocations during gameplay
- Satisfying collection feedback

## Technical Design

### Pickup Types

```csharp
enum PickupType
{
    XPSmall,        // 1-4 XP
    XPMedium,       // 5-14 XP
    XPLarge,        // 15-25 XP
    HealthSmall,    // 5 HP
    HealthMedium,   // 15 HP
    HealthLarge,    // 30 HP
    Magnet,         // Collect all XP
    TreasureChest,  // Evolution trigger
}
```

### Pickup Data Structure

```csharp
struct Pickup
{
    Vector2 Position;
    Vector2 Velocity;
    PickupType Type;
    float Value;                // XP amount or heal amount
    float Lifetime;             // Time before despawn
    bool IsMagnetized;          // Currently flying to player
    bool IsActive;              // For pooling
}
```

### Pickup Pool

```csharp
class PickupPool
{
    const int MaxPickups = 1000;
    Pickup[] Pickups;
    int ActiveCount;

    int Spawn(PickupType type, Vector2 position, float value)
    {
        // Find inactive slot
        for (int i = 0; i < MaxPickups; i++)
        {
            if (!Pickups[i].IsActive)
            {
                Pickups[i] = new Pickup
                {
                    Position = position,
                    Velocity = RandomSpreadVelocity(),
                    Type = type,
                    Value = value,
                    Lifetime = 60f,  // 60 seconds before despawn
                    IsMagnetized = false,
                    IsActive = true,
                };
                ActiveCount++;
                return i;
            }
        }
        return -1;  // Pool full
    }

    void Despawn(int index)
    {
        Pickups[index].IsActive = false;
        ActiveCount--;
    }
}
```

### Collection Logic

```csharp
class PickupManager
{
    PickupPool pool;
    Player player;

    void Update(float deltaTime)
    {
        float magnetRadius = player.Stats.GetStat(StatType.Magnet);
        float magnetRadiusSq = magnetRadius * magnetRadius;

        for (int i = 0; i < pool.MaxPickups; i++)
        {
            ref var pickup = ref pool.Pickups[i];
            if (!pickup.IsActive) continue;

            // Check magnetization
            Vector2 toPlayer = player.Position - pickup.Position;
            float distSq = toPlayer.LengthSquared();

            if (distSq < magnetRadiusSq && !pickup.IsMagnetized)
            {
                pickup.IsMagnetized = true;
            }

            // Move magnetized pickups toward player
            if (pickup.IsMagnetized)
            {
                float speed = 400f + (1f - distSq / magnetRadiusSq) * 200f;
                pickup.Velocity = Vector2.Normalize(toPlayer) * speed;
            }
            else
            {
                // Friction slowdown for non-magnetized
                pickup.Velocity *= 0.95f;
            }

            pickup.Position += pickup.Velocity * deltaTime;

            // Collection check (close enough to player)
            if (distSq < 16 * 16)  // 16 pixel collection radius
            {
                CollectPickup(ref pickup, i);
            }

            // Lifetime despawn
            pickup.Lifetime -= deltaTime;
            if (pickup.Lifetime <= 0)
            {
                pool.Despawn(i);
            }
        }
    }

    void CollectPickup(ref Pickup pickup, int index)
    {
        switch (pickup.Type)
        {
            case PickupType.XPSmall:
            case PickupType.XPMedium:
            case PickupType.XPLarge:
                progressionSystem.AddXP((int)pickup.Value, player.Stats);
                audioSystem.PlayWithVariation("xp_pickup", 0.1f, 0.2f);
                break;

            case PickupType.HealthSmall:
            case PickupType.HealthMedium:
            case PickupType.HealthLarge:
                player.Heal((int)pickup.Value);
                audioSystem.Play("health_pickup");
                break;

            case PickupType.Magnet:
                CollectAllXP();
                audioSystem.Play("magnet_activate");
                break;

            case PickupType.TreasureChest:
                TryTriggerEvolution();
                audioSystem.Play("chest_open");
                break;
        }

        pool.Despawn(index);
    }

    void CollectAllXP()
    {
        // Magnet pickup effect - instantly attract all XP
        for (int i = 0; i < pool.MaxPickups; i++)
        {
            ref var pickup = ref pool.Pickups[i];
            if (!pickup.IsActive) continue;

            if (pickup.Type == PickupType.XPSmall ||
                pickup.Type == PickupType.XPMedium ||
                pickup.Type == PickupType.XPLarge)
            {
                pickup.IsMagnetized = true;
            }
        }
    }
}
```

### Drop Tables

```csharp
static class DropTables
{
    // Base drop chances by enemy type
    static readonly DropTable BasicEnemy = new()
    {
        { PickupType.XPSmall, 0.80f },
        { PickupType.XPMedium, 0.15f },
        { PickupType.HealthSmall, 0.05f },
    };

    static readonly DropTable EliteEnemy = new()
    {
        { PickupType.XPMedium, 0.40f },
        { PickupType.XPLarge, 0.30f },
        { PickupType.HealthMedium, 0.10f },
        { PickupType.Magnet, 0.05f },
        { PickupType.TreasureChest, 0.15f },
    };

    static readonly DropTable Boss = new()
    {
        { PickupType.XPLarge, 1.00f },       // Always
        { PickupType.TreasureChest, 1.00f }, // Always
        { PickupType.HealthLarge, 0.50f },
    };

    static List<(PickupType, float)> GetDrops(EnemyType enemy, float luck)
    {
        var table = GetTableForEnemy(enemy);
        var drops = new List<(PickupType, float)>();

        foreach (var (type, baseChance) in table)
        {
            float chance = baseChance * (1 + luck * 0.1f);
            if (Random.NextFloat() < chance)
            {
                float value = GetPickupValue(type);
                drops.Add((type, value));
            }
        }

        return drops;
    }
}
```

### XP Value Calculation

```csharp
float GetXPValue(EnemyType enemy, float elapsedTime)
{
    // Base XP by enemy type
    float baseXP = enemy switch
    {
        EnemyType.Swarmer => 1,
        EnemyType.Walker => 2,
        EnemyType.Charger => 3,
        EnemyType.Ranged => 3,
        EnemyType.Tank => 5,
        EnemyType.Splitter => 4,
        EnemyType.Elite => 15,
        EnemyType.Summoner => 10,
        EnemyType.Boss => 50,
        _ => 1,
    };

    // Scale with game time (enemies worth more later)
    float timeScale = 1 + elapsedTime / 600f;  // +100% at 10 minutes
    return baseXP * timeScale;
}
```

### Treasure Chest Evolution

```csharp
void TryTriggerEvolution()
{
    // Check all weapons for evolution eligibility
    foreach (var weapon in weaponManager.GetAllWeapons())
    {
        if (weapon.Level >= weapon.MaxLevel)
        {
            if (EvolutionCatalysts.CanEvolve(weapon.Id, weapon.Level, passiveManager))
            {
                // Trigger evolution!
                var evolvedWeapon = weaponManager.Evolve(weapon.Id);
                OnEvolutionTriggered?.Invoke(evolvedWeapon);
                return;  // Only one evolution per chest
            }
        }
    }

    // No evolution available - grant bonus reward instead
    // e.g., rare passive, large XP, or gold
    GrantBonusReward();
}
```

## Integration Points

- **Entity System**: Enemy death triggers drop spawning
- **Progression System**: XP collection calls AddXP()
- **Stats System**: Magnet stat determines collection radius
- **Weapon System**: Evolution checks via treasure chests
- **Passive System**: Evolution catalyst checks
- **Audio System**: Collection sounds with variation
- **Rendering System**: Pickup sprites and glow effects

## Acceptance Criteria

- [ ] XP orbs spawn from enemy deaths with correct values
- [ ] Object pooling handles 500+ pickups at 60fps
- [ ] Pickups within Magnet radius fly toward player
- [ ] XP orbs collected and added to progression
- [ ] Health pickups restore player HP
- [ ] Magnet pickup attracts all XP on screen
- [ ] Treasure chests trigger evolution when conditions met
- [ ] Drop tables vary by enemy type
- [ ] Luck stat affects drop quality
- [ ] Pickups despawn after lifetime expires
- [ ] Visual/audio feedback on collection
- [ ] No GC allocations during pickup operations
