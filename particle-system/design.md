# Particle System - Design Specification

## Overview

The particle system handles visual effects (death explosions, hit sparks, weapon trails). Uses MonoGame.Extended's ParticleEngine for efficient GPU-batched particle rendering.

## MonoGame.Extended Integration

```csharp
// NuGet package
<PackageReference Include="MonoGame.Extended.Particles" Version="4.0.0" />
```

Key classes:
- `ParticleEffect` - Container for emitters
- `ParticleEmitter` - Spawns particles with behaviors
- `Profile` - Emission shape (point, circle, ring, line)
- `Modifier` - Affects particles over time (color, scale, velocity)

## Requirements

### Functional Requirements

1. **Emitter Types**
   - Burst: Instant spawn (death explosion, chest open)
   - Stream: Continuous (fire trail, poison cloud)
   - Radial: Circular outward (shockwave)
   - Directional: One direction (blood splatter)

2. **Particle Properties**
   - Lifetime, Velocity, Acceleration
   - Color (start → end gradient)
   - Size (start → end scale)
   - Rotation, RotationSpeed
   - Sprite/Animation frame

3. **Effect Presets**
   - EnemyDeath: Orange/red burst
   - EliteDeath: Purple burst with sparks
   - BossDeath: Large explosion + screen shake
   - WeaponEvolution: Golden sparkles
   - XPCollect: Green sparkle trail
   - PlayerHit: Red flash particles

### Non-Functional Requirements

- Single texture atlas for all particles
- GPU batching for performance
- Support 5000+ simultaneous particles

## Technical Design

### Using MonoGame.Extended Particles

```csharp
using MonoGame.Extended.Particles;
using MonoGame.Extended.Particles.Modifiers;
using MonoGame.Extended.Particles.Profiles;

class ParticleManager
{
    private ParticleEffect effect;
    private Texture2D particleTexture;
    private SpriteBatch spriteBatch;

    public void Initialize(ContentManager content)
    {
        particleTexture = content.Load<Texture2D>("particles");

        effect = new ParticleEffect(autoTrigger: false)
        {
            new ParticleEmitter(new TextureRegion2D(particleTexture), 500, TimeSpan.FromSeconds(2),
                Profile.Circle(32, Profile.CircleRadiation.Out))
            {
                Parameters = new ParticleReleaseParameters
                {
                    Speed = new Range<float>(50f, 150f),
                    Quantity = 20,
                    Rotation = new Range<float>(-MathF.PI, MathF.PI),
                    Scale = new Range<float>(0.5f, 1.5f),
                },
                Modifiers =
                {
                    new AgeModifier
                    {
                        Interpolators =
                        {
                            new ColorInterpolator
                            {
                                StartValue = Color.Yellow.ToHsl(),
                                EndValue = Color.Red.ToHsl()
                            },
                            new ScaleInterpolator
                            {
                                StartValue = new Vector2(1f),
                                EndValue = new Vector2(0f)
                            },
                            new OpacityInterpolator
                            {
                                StartValue = 1f,
                                EndValue = 0f
                            }
                        }
                    },
                    new LinearGravityModifier { Direction = Vector2.UnitY, Strength = 50f }
                }
            }
        };
    }

    public void SpawnBurst(Vector2 position)
    {
        effect.Trigger(position);
    }

    public void Update(GameTime gameTime)
    {
        effect.Update((float)gameTime.ElapsedGameTime.TotalSeconds);
    }

    public void Draw(SpriteBatch spriteBatch)
    {
        spriteBatch.Draw(effect);
    }
}
```

### Effect Presets

```csharp
static class ParticlePresets
{
    public static ParticleEmitter EnemyDeath(Texture2D texture)
    {
        return new ParticleEmitter(new TextureRegion2D(texture), 200, TimeSpan.FromSeconds(0.5f),
            Profile.Circle(16, Profile.CircleRadiation.Out))
        {
            Parameters = new ParticleReleaseParameters
            {
                Speed = new Range<float>(100f, 200f),
                Quantity = 15,
                Color = new HslColor(30, 1f, 0.5f), // Orange
            },
            Modifiers =
            {
                new AgeModifier { Interpolators = { FadeOut(), ShrinkToZero() } }
            }
        };
    }

    public static ParticleEmitter EliteDeath(Texture2D texture)
    {
        return new ParticleEmitter(new TextureRegion2D(texture), 300, TimeSpan.FromSeconds(1f),
            Profile.Circle(32, Profile.CircleRadiation.Out))
        {
            Parameters = new ParticleReleaseParameters
            {
                Speed = new Range<float>(150f, 300f),
                Quantity = 30,
                Color = new HslColor(280, 1f, 0.5f), // Purple
            }
        };
    }

    public static ParticleEmitter WeaponEvolution(Texture2D texture)
    {
        return new ParticleEmitter(new TextureRegion2D(texture), 500, TimeSpan.FromSeconds(2f),
            Profile.Circle(48, Profile.CircleRadiation.Out))
        {
            Parameters = new ParticleReleaseParameters
            {
                Speed = new Range<float>(50f, 150f),
                Quantity = 50,
                Color = new HslColor(45, 1f, 0.6f), // Gold
            }
        };
    }
}
```

### Integration with Events

```csharp
class ParticleSystem
{
    private Dictionary<string, ParticleEffect> effects;

    public void Initialize()
    {
        EventBus.Subscribe<EnemyKilledEvent>(OnEnemyKilled);
        EventBus.Subscribe<PlayerDamagedEvent>(OnPlayerDamaged);
        EventBus.Subscribe<WeaponEvolvedEvent>(OnWeaponEvolved);
    }

    private void OnEnemyKilled(EnemyKilledEvent e)
    {
        if (e.Enemy is Boss)
            effects["boss_death"].Trigger(e.Position);
        else if (e.Enemy.IsElite)
            effects["elite_death"].Trigger(e.Position);
        else
            effects["enemy_death"].Trigger(e.Position);
    }

    private void OnWeaponEvolved(WeaponEvolvedEvent e)
    {
        effects["weapon_evolution"].Trigger(playerPosition);
    }
}
```

## Integration Points

- **Event System**: Triggers particles on game events
- **Pool System**: Particles managed by engine's pooling
- **Rendering System**: Draws particles after entities
- **Camera System**: Particles in world space

## Acceptance Criteria

- [ ] MonoGame.Extended.Particles integrated
- [ ] Burst emitter for explosions
- [ ] Stream emitter for trails
- [ ] Color interpolation working
- [ ] Scale/fade interpolation working
- [ ] Enemy death particles spawn
- [ ] Elite death has distinct effect
- [ ] Weapon evolution has golden sparkles
- [ ] 5000+ particles at 60fps
