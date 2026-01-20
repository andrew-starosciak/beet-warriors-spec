# Animation System - Claude Context

## MonoGame.Extended Dependency

```xml
<PackageReference Include="MonoGame.Extended.Animations" Version="4.0.0" />
```

## Implementation Notes

- Use SpriteSheetAnimationFactory for definitions
- AnimatedSprite handles playback
- Reset animation on entity spawn from pool

## Common Tasks

### Defining Animation

```csharp
factory.Add("walk", new SpriteSheetAnimationData(
    frameIndices, frameDuration, isLooping));
```

### Playing Animation

```csharp
sprite.SetAnimation("walk");
```

## Integration Dependencies

- Entity System: Entities have animations
- Pool System: Reset on spawn
- Rendering System: Draw order
