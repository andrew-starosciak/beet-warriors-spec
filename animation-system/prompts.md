# Animation System - Prompts

### Setup
```
Add MonoGame.Extended.Animations NuGet package.
Create AnimationManager class.
Load sprite sheet textures.
```

### Animation Definitions
```
Create enemy walk animation (4 frames, looping).
Create enemy attack animation (4 frames, play once).
Create enemy death animation (4 frames, play once).
Create player animations similarly.
```

### Animation Controller
```
Create AnimationController wrapper class.
Implement Play(name, onComplete) method.
Handle looping vs play-once logic.
Call onComplete when animation finishes.
```

### Entity Integration
```
Add AnimationController to Enemy class.
Add AnimationController to Player class.
Update animation based on entity state.
Trigger death animation before despawn.
```
