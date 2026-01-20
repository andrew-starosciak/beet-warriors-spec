# Scene System - Claude Context

## Purpose

This document provides context for Claude when working on the scene system.

## Key Files

- `engine/src/BeetWarriors/Scenes/` - Scene implementations
- `specs/scene-system/design.md` - Design specification
- `specs/scene-system/implementation.md` - Progress tracking

## MonoGame.Extended Dependency

This system uses MonoGame.Extended's ScreenManager:

```xml
<PackageReference Include="MonoGame.Extended" Version="4.0.0" />
```

Key classes:
- `MonoGame.Extended.Screens.ScreenManager`
- `MonoGame.Extended.Screens.Screen`
- `MonoGame.Extended.Screens.Transitions.*`

## Implementation Notes

- Use Screen as base class for all scenes
- ScreenManager handles transitions automatically
- Each scene can have its own ContentManager for asset isolation
- Overlays (pause, level-up) push onto stack, pop to return

## Common Tasks

### Creating a New Scene

1. Create class extending BaseScene
2. Override Initialize(), LoadContent(), Update(), Draw()
3. Load with ScreenManager.LoadScreen(scene, transition)

### Adding Scene Transitions

1. Use built-in: FadeTransition, ExpandTransition
2. Or create custom: extend Transition class
3. Pass to LoadScreen() as second parameter

### Implementing Overlays

1. Store reference to underlying scene
2. Draw semi-transparent background
3. Pop by loading underlying scene back

## Integration Dependencies

- Time System: Pause freezes TimeScale
- Input System: Menu navigation
- Save System: Persist progress between scenes
- Audio System: Music changes on scene transition
