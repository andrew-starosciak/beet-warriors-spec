# Animation System - Design Specification

## Overview

The animation system handles sprite animations for entities (walk, attack, death cycles). Uses MonoGame.Extended's animation support for efficient sprite sheet management.

## MonoGame.Extended Integration

```csharp
// NuGet package
<PackageReference Include="MonoGame.Extended.Animations" Version="4.0.0" />
```

Key classes:
- `SpriteSheet` - Defines frames from texture atlas
- `AnimatedSprite` - Plays animations from sprite sheet
- `SpriteSheetAnimationFactory` - Creates animation definitions

## Requirements

### Functional Requirements

1. **Animation Types**
   - Walk/Move: 4-8 frames, looping
   - Attack: 3-6 frames, play once
   - Death: 4-6 frames, play once
   - Idle: 2-4 frames, looping
   - Hit: 2 frames flash, play once

2. **Animation Properties**
   - Frame duration
   - Loop or play-once
   - OnComplete callback
   - Animation speed multiplier

3. **Directional Animations**
   - Up, Down, Left, Right variants
   - Or single animation with flip

### Non-Functional Requirements

- Sprite sheets in texture atlas
- Frame-based timing (not time-based)
- Support animation blending

## Technical Design

### Using MonoGame.Extended Animations

```csharp
using MonoGame.Extended.Animations;
using MonoGame.Extended.Graphics;

class AnimationManager
{
    public AnimatedSprite CreateEnemySprite(Texture2D spriteSheet)
    {
        var atlas = Texture2DAtlas.Create("enemy", spriteSheet, 32, 32);
        var factory = new SpriteSheetAnimationFactory(atlas);

        factory.Add("walk", new SpriteSheetAnimationData(
            new[] { 0, 1, 2, 3 }, // Frame indices
            frameDuration: 0.15f,
            isLooping: true));

        factory.Add("attack", new SpriteSheetAnimationData(
            new[] { 4, 5, 6, 7 },
            frameDuration: 0.1f,
            isLooping: false));

        factory.Add("death", new SpriteSheetAnimationData(
            new[] { 8, 9, 10, 11 },
            frameDuration: 0.12f,
            isLooping: false));

        return new AnimatedSprite(factory, "walk");
    }
}
```

### Animation Controller

```csharp
class AnimationController
{
    private AnimatedSprite sprite;
    private string currentAnimation;
    private Action onAnimationComplete;

    public void Play(string animationName, Action onComplete = null)
    {
        if (currentAnimation != animationName)
        {
            sprite.SetAnimation(animationName);
            currentAnimation = animationName;
            onAnimationComplete = onComplete;
        }
    }

    public void Update(float deltaTime)
    {
        sprite.Update(deltaTime);

        if (!sprite.IsLooping && sprite.IsComplete)
        {
            onAnimationComplete?.Invoke();
        }
    }

    public void Draw(SpriteBatch spriteBatch, Vector2 position, SpriteEffects flip)
    {
        spriteBatch.Draw(sprite, position, 0f, Vector2.One, flip);
    }
}
```

### Entity Integration

```csharp
class Enemy
{
    private AnimationController animation;

    public void Initialize(AnimatedSprite sprite)
    {
        animation = new AnimationController(sprite);
        animation.Play("walk");
    }

    public void Update(float deltaTime)
    {
        animation.Update(deltaTime);

        // State-based animation
        if (isAttacking)
            animation.Play("attack", OnAttackComplete);
        else if (velocity.Length() > 0)
            animation.Play("walk");
        else
            animation.Play("idle");
    }

    public void Die()
    {
        animation.Play("death", () => {
            EventBus.Publish(new EnemyKilledEvent { ... });
            PoolManager.Enemies.Despawn(this);
        });
    }
}
```

## Integration Points

- **Entity System**: Entities have AnimationController
- **Pool System**: Animations reset on spawn
- **Rendering System**: Draw animated sprites
- **Event System**: Animation complete triggers

## Acceptance Criteria

- [ ] MonoGame.Extended.Animations integrated
- [ ] Sprite sheet loading from atlas
- [ ] Walk animation loops correctly
- [ ] Attack animation plays once
- [ ] Death animation triggers despawn
- [ ] Animation speed scaling works
- [ ] Directional flip works
