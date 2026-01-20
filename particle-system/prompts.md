# Particle System - Prompts

### Setup
```
Add MonoGame.Extended.Particles NuGet package.
Create ParticleManager class.
Load particle texture atlas.
Initialize ParticleEffect containers.
```

### Effect Presets
```
Create EnemyDeath preset: orange burst, 15 particles.
Create EliteDeath preset: purple burst, 30 particles.
Create BossDeath preset: large explosion, 50+ particles.
Create WeaponEvolution preset: golden sparkles.
Create XPCollect preset: green trail.
Create PlayerHit preset: red flash.
```

### Event Integration
```
Subscribe to EnemyKilledEvent.
Subscribe to PlayerDamagedEvent.
Subscribe to WeaponEvolvedEvent.
Trigger appropriate effect at event position.
```

### Update/Draw
```
Call effect.Update(deltaTime) each frame.
Call spriteBatch.Draw(effect) after entities.
Ensure camera transform applied.
```
