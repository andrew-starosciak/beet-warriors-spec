# Arena System - Claude Context

## Quick Reference

The arena system provides themed play spaces for Beet Warriors. Key insight: this is a VS-style endless survivor, NOT a level-based game. "Levels" = "Arenas" (visual variety, same gameplay loop).

## Key Files

### Implementation
- `src/BeetWarriors/Arena/ArenaDefinition.cs` - Arena data structure
- `src/BeetWarriors/Arena/Hazards/HazardManager.cs` - Hazard spawning/update
- `src/BeetWarriors/Scenes/ArenaSelectScene.cs` - Selection UI
- `src/BeetWarriors/Rendering/RenderSystem.cs` - Add DrawBackground()

### Dependencies
- `src/BeetWarriors/Camera/Camera2D.cs` - SetWorldBounds() for per-arena bounds
- `src/BeetWarriors/Scenes/GameplayScene.cs` - Accept arena parameter
- `src/BeetWarriors/Stats/PlayerStats.cs` - StatModifiers for hazard effects

### Patterns to Follow
- `src/BeetWarriors/Weapons/WeaponDefinition.cs` - Static definitions pattern
- `src/BeetWarriors/Passives/PassiveDefinition.cs` - Unlock conditions pattern
- `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs` - Card-based UI pattern

## Implementation Notes

### Arena Definition Pattern
Follow WeaponDefinition/PassiveDefinition pattern:
```csharp
public static ArenaDefinition Garden => new()
{
    Id = "garden",
    Name = "The Garden",
    // ...
};

public static ArenaDefinition GetDefinition(string id) => id switch
{
    "garden" => Garden,
    "root_cellar" => RootCellar,
    "compost" => CompostHeap,
    _ => throw new ArgumentException($"Unknown arena: {id}")
};
```

### Hazard Stat Modifier Pattern
Use existing StatModifier system:
```csharp
void OnPlayerEnter(Player player)
{
    player.Stats.AddModifier(new StatModifier
    {
        Stat = StatType.MoveSpeed,
        Type = ModifierType.Multiplicative,
        Value = 0.8f,  // 20% slow
        Source = "Slow Puddle"
    });
}

void OnPlayerExit(Player player)
{
    player.Stats.RemoveModifier("Slow Puddle");
}
```

### Background Rendering
Insert before entity rendering in RenderSystem:
```csharp
public void DrawBackground(ArenaDefinition arena, Camera2D camera)
{
    // Use PointWrap sampler for efficient tiling
    _spriteBatch.Begin(
        SamplerState.PointWrap,
        transformMatrix: worldTransform);
    // Tile rendering...
}
```

## Testing

Use debug console to test:
```
# Spawn hazards manually (future command)
spawn hazard toxic 5
spawn hazard slow 10

# Test arena switching (future command)
arena root_cellar
arena compost
```

## Roadmap Position

Phase 9 (after Phase 7 Characters & Meta). Depends on:
- Meta-system unlock tracking (7.8)
- UI patterns from character select (7.11)
