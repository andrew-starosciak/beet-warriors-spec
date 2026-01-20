# Event System - Design Specification

## Overview

The event system provides decoupled communication between game systems using a publish/subscribe pattern. When an enemy dies, multiple systems need to react (XP spawner, kill counter, achievements, audio) without tight coupling.

## Requirements

### Functional Requirements

1. **Event Types**
   - EnemyKilled { enemy, position, killerWeapon }
   - PlayerDamaged { amount, source, newHP }
   - PlayerHealed { amount, newHP }
   - PlayerLevelUp { newLevel, choicesPresented }
   - UpgradeSelected { upgrade, newLevel }
   - WeaponEvolved { oldWeapon, newWeapon }
   - BossSpawned { bossType, position }
   - BossKilled { bossType, time }
   - RunStarted { character }
   - RunEnded { victory, time, kills, gold }
   - SettingsChanged { setting, value }
   - AchievementUnlocked { achievementId }

2. **Pub/Sub Pattern**
   - Subscribe: Register callback for event type
   - Unsubscribe: Remove callback
   - Publish: Fire event to all subscribers
   - Type-safe event handling

3. **Event Queue (Optional)**
   - Queue events for deferred processing
   - Process queue at specific point in frame
   - Prevents mid-frame state inconsistencies

### Non-Functional Requirements

- Zero allocation during normal operation
- O(1) publish to subscribers
- Support multiple subscribers per event
- Easy to add new event types

## Technical Design

### Event Base

```csharp
// Marker interface for all events
interface IGameEvent { }

// Specific event types
struct EnemyKilledEvent : IGameEvent
{
    public Enemy Enemy;
    public Vector2 Position;
    public Weapon KillerWeapon;
    public int XPValue;
}

struct PlayerDamagedEvent : IGameEvent
{
    public int Damage;
    public Entity Source;
    public int NewHP;
    public int MaxHP;
}

struct PlayerLevelUpEvent : IGameEvent
{
    public int NewLevel;
    public int TotalXP;
}

struct WeaponEvolvedEvent : IGameEvent
{
    public WeaponType OldWeapon;
    public WeaponType NewWeapon;
}

struct BossSpawnedEvent : IGameEvent
{
    public BossType BossType;
    public Vector2 Position;
}

struct RunEndedEvent : IGameEvent
{
    public bool Victory;
    public float Time;
    public int Kills;
    public int Gold;
}
```

### Event Bus

```csharp
static class EventBus
{
    private static Dictionary<Type, List<Delegate>> subscribers = new();

    // Subscribe to event type
    public static void Subscribe<T>(Action<T> handler) where T : struct, IGameEvent
    {
        var type = typeof(T);
        if (!subscribers.TryGetValue(type, out var list))
        {
            list = new List<Delegate>();
            subscribers[type] = list;
        }
        list.Add(handler);
    }

    // Unsubscribe from event type
    public static void Unsubscribe<T>(Action<T> handler) where T : struct, IGameEvent
    {
        var type = typeof(T);
        if (subscribers.TryGetValue(type, out var list))
        {
            list.Remove(handler);
        }
    }

    // Publish event to all subscribers
    public static void Publish<T>(T gameEvent) where T : struct, IGameEvent
    {
        var type = typeof(T);
        if (subscribers.TryGetValue(type, out var list))
        {
            foreach (var handler in list)
            {
                ((Action<T>)handler)(gameEvent);
            }
        }
    }

    // Clear all subscribers (on scene unload)
    public static void Clear()
    {
        subscribers.Clear();
    }
}
```

### Usage Example

```csharp
// Subscribing (in system initialization)
class XPSpawner
{
    public void Initialize()
    {
        EventBus.Subscribe<EnemyKilledEvent>(OnEnemyKilled);
    }

    private void OnEnemyKilled(EnemyKilledEvent e)
    {
        SpawnXPOrb(e.Position, e.XPValue);
    }

    public void Dispose()
    {
        EventBus.Unsubscribe<EnemyKilledEvent>(OnEnemyKilled);
    }
}

// Publishing (when enemy dies)
class Enemy
{
    public void Die(Weapon killedBy)
    {
        EventBus.Publish(new EnemyKilledEvent
        {
            Enemy = this,
            Position = this.Position,
            KillerWeapon = killedBy,
            XPValue = this.XPValue
        });
    }
}
```

### Multiple Subscribers Example

```csharp
// EnemyKilled event subscribers:
// 1. XP Spawner - spawns XP orb
// 2. Kill Counter - increments counter
// 3. Achievement System - checks kill achievements
// 4. Audio System - plays death sound
// 5. Particle System - spawns death particles
// 6. Statistics - tracks kills for end screen

class KillCounter
{
    private int kills;

    public void Initialize()
    {
        EventBus.Subscribe<EnemyKilledEvent>(e => kills++);
    }
}

class AchievementSystem
{
    public void Initialize()
    {
        EventBus.Subscribe<EnemyKilledEvent>(OnEnemyKilled);
        EventBus.Subscribe<PlayerLevelUpEvent>(OnLevelUp);
        EventBus.Subscribe<WeaponEvolvedEvent>(OnWeaponEvolved);
    }

    private void OnEnemyKilled(EnemyKilledEvent e)
    {
        CheckAchievement("first_kill");
        if (e.Enemy is Boss)
            CheckAchievement("boss_slayer");
    }
}

class AudioSystem
{
    public void Initialize()
    {
        EventBus.Subscribe<EnemyKilledEvent>(e => PlaySound("enemy_death"));
        EventBus.Subscribe<PlayerDamagedEvent>(e => PlaySound("player_hit"));
        EventBus.Subscribe<PlayerLevelUpEvent>(e => PlaySound("level_up"));
        EventBus.Subscribe<WeaponEvolvedEvent>(e => PlaySound("evolution_fanfare"));
    }
}
```

### Event Queue (Optional)

For systems that need deferred processing:

```csharp
static class EventQueue
{
    private static Queue<IGameEvent> pendingEvents = new();

    public static void Enqueue<T>(T gameEvent) where T : struct, IGameEvent
    {
        pendingEvents.Enqueue(gameEvent);
    }

    public static void ProcessAll()
    {
        while (pendingEvents.Count > 0)
        {
            var e = pendingEvents.Dequeue();
            // Use reflection or type switch to publish
            PublishDynamic(e);
        }
    }

    private static void PublishDynamic(IGameEvent e)
    {
        var method = typeof(EventBus).GetMethod("Publish").MakeGenericMethod(e.GetType());
        method.Invoke(null, new object[] { e });
    }
}
```

### Priority Subscribers (Optional)

```csharp
static class EventBus
{
    private static Dictionary<Type, SortedList<int, List<Delegate>>> prioritySubscribers = new();

    public static void Subscribe<T>(Action<T> handler, int priority = 0) where T : struct, IGameEvent
    {
        var type = typeof(T);
        if (!prioritySubscribers.TryGetValue(type, out var sorted))
        {
            sorted = new SortedList<int, List<Delegate>>();
            prioritySubscribers[type] = sorted;
        }

        if (!sorted.TryGetValue(priority, out var list))
        {
            list = new List<Delegate>();
            sorted[priority] = list;
        }

        list.Add(handler);
    }

    public static void Publish<T>(T gameEvent) where T : struct, IGameEvent
    {
        var type = typeof(T);
        if (prioritySubscribers.TryGetValue(type, out var sorted))
        {
            foreach (var kvp in sorted)
            {
                foreach (var handler in kvp.Value)
                {
                    ((Action<T>)handler)(gameEvent);
                }
            }
        }
    }
}
```

## Integration Points

- **Entity System**: Publishes EnemyKilled, PlayerDamaged
- **Progression System**: Publishes PlayerLevelUp, UpgradeSelected
- **Weapon System**: Publishes WeaponEvolved
- **Wave System**: Publishes BossSpawned
- **Scene System**: Publishes RunStarted, RunEnded
- **UI System**: Subscribes to show overlays, damage numbers
- **Audio System**: Subscribes for sound triggers
- **Save System**: Subscribes to RunEnded for persistence
- **Achievement System**: Subscribes to track progress

## Acceptance Criteria

- [ ] IGameEvent marker interface
- [ ] Event structs for all event types
- [ ] EventBus.Subscribe<T> registers handler
- [ ] EventBus.Unsubscribe<T> removes handler
- [ ] EventBus.Publish<T> calls all handlers
- [ ] Multiple subscribers receive same event
- [ ] Type safety enforced
- [ ] EventBus.Clear for scene cleanup
- [ ] No allocations during Publish
- [ ] Event flow works end-to-end
