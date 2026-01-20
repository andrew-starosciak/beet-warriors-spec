# Particle System - Claude Context

## MonoGame.Extended Dependency

```xml
<PackageReference Include="MonoGame.Extended.Particles" Version="4.0.0" />
```

## Implementation Notes

- Use ParticleEffect/ParticleEmitter from MonoGame.Extended
- Single texture atlas for all particle sprites
- Subscribe to events for automatic triggering
- Update before Draw, draw after entities

## Common Tasks

### Creating Effect Preset

```csharp
new ParticleEmitter(texture, capacity, lifetime, Profile.Circle(radius))
{
    Parameters = { Speed, Quantity, Color },
    Modifiers = { AgeModifier with interpolators }
};
```

### Triggering Effect

```csharp
effect.Trigger(worldPosition);
```

## Integration Dependencies

- Event System: Trigger on game events
- Rendering System: Draw order
- Camera System: World coordinates
