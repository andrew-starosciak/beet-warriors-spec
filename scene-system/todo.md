# Scene System - Current Work Items

## Status: Complete

## Active Work Items

None - all work items complete.

## Completed Work Items

### Phase 7: Native Resolution Rendering (Completed 2026-01-18)

Switch from render target scaling (640x360 → screen) to native resolution rendering like Vampire Survivors and Brotato. Renders directly at user's screen resolution using a reference coordinate system (1920x1080) with transform matrix scaling.

**Architecture Change:**
```
OLD: Game Logic (640x360) → RenderTarget2D (640x360) → Scale to screen
NEW: Game Logic (reference coords) → Scale transform → Screen (native resolution)
```

- [x] **7.1 Update ViewportConstants for reference resolution**
- [x] **7.2 Update ViewportManager for native rendering**
- [x] **7.3 Update RenderSystem to draw directly to backbuffer**
- [x] **7.4 Update Camera2D for reference resolution**
- [x] **7.5 Update BaseScene for native rendering**
- [x] **7.6 Update BootScene for reference coordinates**
- [x] **7.7 Update MainMenuScene for reference coordinates**
- [x] **7.8 Update CharacterSelectScene for reference coordinates**
- [x] **7.9 Update OptionsScene for reference coordinates**
- [x] **7.10 Update GameOverScene for reference coordinates**
- [x] **7.11 Update PauseOverlay for reference coordinates**
- [x] **7.12 Update LevelUpOverlay for reference coordinates**
- [x] **7.13 Update Player entity for reference scale**
- [x] **7.14 Verify and test** - Build succeeds, all 77 tests pass

### Phase 6: Render Target Pipeline Fix (Superseded by Phase 7)

- [x] **6.1-6.8** Added render target helpers to BaseScene and updated all scenes
  - Note: This approach is being replaced by Phase 7 (native resolution rendering)

### Phase 1: Foundation

- [x] **1.1 Create ScreenManager Integration**
  - Add ScreenManager to Game1 as a GameComponent
  - MonoGame.Extended package already included (v5.3.1)
  - Wire up Initialize/LoadContent to use ScreenManager

- [x] **1.2 Create BaseScene Class**
  - Create `src/BeetWarriors/Scenes/BaseScene.cs`
  - Extend MonoGame.Extended Screen class
  - Add per-scene ContentManager support
  - Add SpriteBatch property
  - Implement lifecycle: Initialize, LoadContent, UnloadContent, Update, Draw

- [x] **1.3 Create BootScene**
  - Create `src/BeetWarriors/Scenes/BootScene.cs`
  - Display splash/logo for configurable duration (2 seconds default)
  - Fade transition to MainMenuScene after timer
  - Handle initial one-time asset loading

- [x] **1.4 Create MainMenuScene**
  - Create `src/BeetWarriors/Scenes/MainMenuScene.cs`
  - Menu options: Play, Options, Quit
  - Keyboard/gamepad navigation (up/down, enter to select)
  - Transitions: Play -> CharacterSelect, Options -> OptionsScene, Quit -> exit

### Phase 2: Gameplay Scenes

- [x] **2.1 Create CharacterSelectScene**
  - Create `src/BeetWarriors/Scenes/CharacterSelectScene.cs`
  - Character grid display (placeholder for now)
  - Selection handling with navigation
  - Confirm transitions to GameplayScene

- [x] **2.2 Create GameplayScene**
  - Create `src/BeetWarriors/Scenes/GameplayScene.cs`
  - Migrate existing Game1 logic (EntityManager, InputSystem, RenderSystem)
  - ESC triggers PauseOverlay push
  - Support overlay stacking

- [x] **2.3 Refactor Game1**
  - Remove direct entity/input/render management from Game1
  - Game1 only manages ScreenManager
  - Start with BootScene on LoadContent

### Phase 3: Overlays

- [x] **3.1 Create PauseOverlay**
  - Create `src/BeetWarriors/Scenes/Overlays/PauseOverlay.cs`
  - Semi-transparent darkening (70% black)
  - Resume, Options, Quit to Menu options
  - ESC or Resume returns to gameplay
  - Gameplay scene should NOT update while paused

- [x] **3.2 Create LevelUpOverlay**
  - Create `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs`
  - Display upgrade cards (placeholder UI)
  - Selection handling (left/right, enter to confirm)
  - White fade out on selection

### Phase 4: End & Settings Scenes

- [x] **4.1 Create GameOverScene**
  - Create `src/BeetWarriors/Scenes/GameOverScene.cs`
  - Display run statistics (placeholder)
  - Retry (new GameplayScene) and Menu options
  - Will trigger save system (future integration)

- [x] **4.2 Create OptionsScene**
  - Create `src/BeetWarriors/Scenes/OptionsScene.cs`
  - Settings categories: Video, Audio, Controls (placeholder)
  - Navigation and value adjustment
  - Back returns to previous scene
  - Will integrate with Settings System (future)

### Phase 5: Transitions & Polish

- [x] **5.1 Implement Fade Transitions**
  - Use MonoGame.Extended FadeTransition
  - Configure durations: scene changes (0.5s), overlays (0.2s)
  - Black for most transitions, white for level-up confirm

- [x] **5.2 Scene Content Management**
  - Ensure per-scene ContentManager properly loads/unloads
  - Shared assets through Game.Content
  - Scene-specific assets through Scene.Content

## Implementation Notes

**Current Codebase State:**
- MonoGame.Extended v5.3.1 already in project (includes Screens namespace)
- Game1.cs has InputSystem, EntityManager, RenderSystem running directly
- No Scenes directory exists yet
- Project structure: Input/, Entities/, Rendering/, Stats/

**MonoGame.Extended.Screens API:**
```csharp
using MonoGame.Extended.Screens;
using MonoGame.Extended.Screens.Transitions;

// ScreenManager is a DrawableGameComponent
// Screen is the base class with Initialize/LoadContent/UnloadContent/Update/Draw
// FadeTransition, ExpandTransition available for transitions
```

**Priority Order:**
1. Foundation (1.1-1.4) - Get basic scene infrastructure working
2. Gameplay (2.1-2.3) - Migrate existing game to scene system
3. Overlays (3.1-3.2) - Add pause/level-up functionality
4. End/Settings (4.1-4.2) - Complete scene graph
5. Polish (5.1-5.2) - Transitions and content management
