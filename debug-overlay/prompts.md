# Debug Overlay - Prompts

### Core
```
Create DebugOverlay class wrapped in #if DEBUG.
Add visible toggle field.
Implement Toggle() method.
Load debug font in LoadContent.
```

### Metrics
```
Calculate FPS from ElapsedGameTime.
Track rolling average for stability.
Show Update vs Draw time split.
```

### Display
```
Draw text lines with DrawString.
Show pool statistics from PoolManager.
Show current scene from SceneManager.
Show time info from TimeManager.
```

### Integration
```
Call Update in Game1.Update.
Call Draw last in Game1.Draw.
Check for F1 key to toggle.
```
