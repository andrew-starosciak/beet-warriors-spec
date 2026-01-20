# Scene System - Prompts

## Implementation Prompts

### MonoGame.Extended Setup
```
Add MonoGame.Extended NuGet package to project.
Create ScreenManager instance in Game1.
Add ScreenManager to Components collection.
Verify MonoGame.Extended.Screens namespace available.
```

### Base Scene Class
```
Create BaseScene abstract class extending Screen.
Add protected ContentManager for per-scene assets.
Add protected SpriteBatch for rendering.
Override Initialize() to create ContentManager and SpriteBatch.
Override UnloadContent() to dispose ContentManager.
```

### Boot Scene
```
Create BootScene with splash logo display.
Add timer for splash duration (2 seconds).
Transition to MainMenuScene when timer completes.
Use FadeTransition with black color.
```

### Main Menu Scene
```
Create MainMenuScene with menu options.
Implement menu navigation with keyboard/gamepad.
Handle Play → CharacterSelectScene transition.
Handle Options → OptionsScene transition.
Handle Quit → Game.Exit().
```

### Character Select Scene
```
Create CharacterSelectScene with character grid.
Display character sprites and stat previews.
Store selected character for GameplayScene.
Transition to GameplayScene on confirm.
```

### Gameplay Scene
```
Create GameplayScene as main game container.
Initialize all gameplay systems (entity, weapon, wave, etc.).
Handle pause input → push PauseOverlay.
Handle level-up event → push LevelUpOverlay.
Update all systems in Update() method.
Draw all systems in Draw() method.
```

### Pause Overlay
```
Create PauseOverlay that displays over gameplay.
Store reference to GameplayScene.
Draw semi-transparent black background.
Show resume, options, quit to menu options.
Return to GameplayScene on resume.
```

### Level-Up Overlay
```
Create LevelUpOverlay for upgrade selection.
Accept list of UpgradeOption choices.
Display cards with upgrade info.
Handle selection and reroll/banish/skip.
Return to GameplayScene after selection.
```

### Game Over Scene
```
Create GameOverScene with run statistics.
Display kills, time survived, gold earned.
Show retry and return to menu options.
Trigger save system to persist progress.
```

### Options Scene
```
Create OptionsScene with settings categories.
Display video, audio, controls tabs.
Apply settings changes in real-time.
Save settings on exit.
```

### Scene Transitions
```
Implement fade transitions between major scenes.
Use shorter transitions for overlays (0.2s).
Use longer transitions for menu changes (0.5s).
Consider screen flash for dramatic moments.
```
