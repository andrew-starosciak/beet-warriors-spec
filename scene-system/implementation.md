# Scene System - Implementation Progress

## Overview

Tracks implementation progress for the scene system specification. The scene system manages game state transitions using MonoGame.Extended's ScreenManager.

## Status: Complete

**Progress:** 35/35 work items complete

## Playbook Status

| Phase | Task | Status | Date |
|-------|------|--------|------|
| 1 | 1.1 ScreenManager Integration | [x] Complete | 2026-01-18 |
| 1 | 1.2 BaseScene Class | [x] Complete | 2026-01-18 |
| 1 | 1.3 BootScene | [x] Complete | 2026-01-18 |
| 1 | 1.4 MainMenuScene | [x] Complete | 2026-01-18 |
| 2 | 2.1 CharacterSelectScene | [x] Complete | 2026-01-18 |
| 2 | 2.2 GameplayScene | [x] Complete | 2026-01-18 |
| 2 | 2.3 Game1 Refactor | [x] Complete | 2026-01-18 |
| 3 | 3.1 PauseOverlay | [x] Complete | 2026-01-18 |
| 3 | 3.2 LevelUpOverlay | [x] Complete | 2026-01-18 |
| 4 | 4.1 GameOverScene | [x] Complete | 2026-01-18 |
| 4 | 4.2 OptionsScene | [x] Complete | 2026-01-18 |
| 5 | 5.1 Fade Transitions | [x] Complete | 2026-01-18 |
| 5 | 5.2 Content Management | [x] Complete | 2026-01-18 |
| 6 | 6.1-6.8 Render target pipeline | [x] Superseded | 2026-01-18 |
| 7 | 7.1 ViewportConstants reference resolution | [x] Complete | 2026-01-18 |
| 7 | 7.2 ViewportManager native rendering | [x] Complete | 2026-01-18 |
| 7 | 7.3 RenderSystem direct backbuffer | [x] Complete | 2026-01-18 |
| 7 | 7.4 Camera2D reference resolution | [x] Complete | 2026-01-18 |
| 7 | 7.5 BaseScene native rendering | [x] Complete | 2026-01-18 |
| 7 | 7.6 BootScene reference coordinates | [x] Complete | 2026-01-18 |
| 7 | 7.7 MainMenuScene reference coordinates | [x] Complete | 2026-01-18 |
| 7 | 7.8 CharacterSelectScene reference coordinates | [x] Complete | 2026-01-18 |
| 7 | 7.9 OptionsScene reference coordinates | [x] Complete | 2026-01-18 |
| 7 | 7.10 GameOverScene reference coordinates | [x] Complete | 2026-01-18 |
| 7 | 7.11 PauseOverlay reference coordinates | [x] Complete | 2026-01-18 |
| 7 | 7.12 LevelUpOverlay reference coordinates | [x] Complete | 2026-01-18 |
| 7 | 7.13 Player entity reference scale | [x] Complete | 2026-01-18 |
| 7 | 7.14 Verification and testing | [x] Complete | 2026-01-18 |

## Completed Work

### Phase 1: Foundation (2026-01-18)
- ScreenManager integration in Game1
- BaseScene class with per-scene ContentManager and SharedContent access
- BootScene with splash timer and fade transition to menu
- MainMenuScene with Play/Options/Quit navigation

### Phase 2: Gameplay Scenes (2026-01-18)
- CharacterSelectScene with horizontal character selection
- GameplayScene with InputSystem, EntityManager, RenderSystem integration
- Game1 refactored to only manage ScreenManager

### Phase 3: Overlays (2026-01-18)
- PauseOverlay with Resume/Options/Quit to Menu
- LevelUpOverlay with 3-card upgrade selection UI

### Phase 4: End & Settings (2026-01-18)
- GameOverScene with run statistics display and Retry/Menu options
- OptionsScene with Video/Audio/Controls categories and value editing

### Phase 5: Transitions & Polish (2026-01-18)
- SceneTransitions helper class with Standard, Quick, LevelUpConfirm, BootSplash, Death transitions
- BaseScene enhanced with LoadSceneContent/LoadSharedContent helpers and disposal guards

### Phase 6: Render Target Pipeline Fix (2026-01-18) - SUPERSEDED
- Added SceneRenderTarget to BaseScene for 640x360 virtual resolution rendering
- This approach was replaced by Phase 7 (native resolution rendering)

### Phase 7: Native Resolution Rendering (2026-01-18)

Switched from render target scaling (640x360 → screen) to native resolution rendering like Vampire Survivors and Brotato. All scenes now render directly to the backbuffer using a reference coordinate system (1920x1080) with transform matrix scaling.

**Architecture Change:**
- OLD: Game Logic (640x360) → RenderTarget2D (640x360) → Scale to screen
- NEW: Game Logic (reference coords 1920x1080) → Scale transform → Screen (native)

**ViewportConstants:**
- Added ReferenceWidth (1920) and ReferenceHeight (1080)
- Added LegacyVirtualWidth/Height for migration reference
- Added LegacyToReferenceScale (3.0f)

**ViewportManager:**
- Added ReferenceToScreenScale property
- Added ScreenPlayArea property (letterboxed rectangle)
- Added ReferenceToScreen() and ScreenToReference() methods
- Removed BoxingViewportAdapter dependency

**RenderSystem:**
- Removed render target - draws directly to backbuffer
- BeginFrame() clears backbuffer
- DrawEntities() applies camera + scale + translation transform
- DrawUI() applies scale + translation transform (no camera)

**Camera2D:**
- Uses ReferenceWidth/Height (1920x1080)
- World bounds scaled 3x to 6000x3372
- MaxShakeOffset scaled 3x to 24

**BaseScene:**
- Removed SceneRenderTarget field
- Added GetReferenceToScreenTransform() helper
- BeginSceneDraw() clears backbuffer
- EndSceneDraw() is now no-op

**All Scenes Updated (coordinates scaled 3x):**
- BootScene: center 960x540, logo 600x300
- MainMenuScene: MenuItemHeight=120, MenuItemSpacing=30
- CharacterSelectScene: BoxWidth=360, BoxHeight=450, Spacing=60
- OptionsScene: CategoryWidth=360, CategoryHeight=105
- GameOverScene: MenuItemWidth=480, MenuItemHeight=120
- PauseOverlay: MenuItemWidth=540, MenuItemHeight=120
- LevelUpOverlay: CardWidth=420, CardHeight=600, CardSpacing=90

**Player Entity:**
- MoveSpeed: 150 → 450
- HitboxRadius: 12 → 36

## Remaining Work

_All work complete._

## Implementation Notes

### Current Codebase Analysis (2026-01-18)

**Dependencies:**
- MonoGame.Extended v5.3.1 is already included in the project
- This includes MonoGame.Extended.Screens namespace with ScreenManager, Screen, and transitions

**Current Game1.cs Structure:**
```csharp
// Current direct management that will move to GameplayScene:
private InputSystem _input;
private EntityManager _entities;
private RenderSystem _renderer;
```

**Directory Structure to Create:**
```
src/BeetWarriors/Scenes/
├── BaseScene.cs
├── BootScene.cs
├── MainMenuScene.cs
├── CharacterSelectScene.cs
├── GameplayScene.cs
├── GameOverScene.cs
├── OptionsScene.cs
└── Overlays/
    ├── PauseOverlay.cs
    └── LevelUpOverlay.cs
```

### Design Decisions

1. **BaseScene** extends MonoGame.Extended `Screen` class
2. Each scene gets its own `ContentManager` for isolated asset loading
3. Overlays reference the underlying scene to control pause behavior
4. Transitions use built-in `FadeTransition` class
5. Scene stack managed by ScreenManager (built-in)

### Integration Points

- **Time System**: GameplayScene will use TimeManager (future)
- **Input System**: All scenes query InputSystem for navigation
- **Save System**: GameOverScene triggers save (future)
- **Settings System**: OptionsScene modifies settings (future)
- **Audio System**: Scene transitions trigger music changes (future)

## Files Created/Modified

| File | Action | Date |
|------|--------|------|
| src/BeetWarriors/Scenes/BaseScene.cs | Created | 2026-01-18 |
| src/BeetWarriors/Scenes/BootScene.cs | Created | 2026-01-18 |
| src/BeetWarriors/Scenes/MainMenuScene.cs | Created | 2026-01-18 |
| src/BeetWarriors/Scenes/CharacterSelectScene.cs | Created | 2026-01-18 |
| src/BeetWarriors/Scenes/GameplayScene.cs | Created | 2026-01-18 |
| src/BeetWarriors/Scenes/GameOverScene.cs | Created | 2026-01-18 |
| src/BeetWarriors/Scenes/OptionsScene.cs | Created | 2026-01-18 |
| src/BeetWarriors/Scenes/SceneTransitions.cs | Created | 2026-01-18 |
| src/BeetWarriors/Scenes/Overlays/PauseOverlay.cs | Created | 2026-01-18 |
| src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs | Created | 2026-01-18 |
| src/BeetWarriors/Game1.cs | Modified | 2026-01-18 |
| src/BeetWarriors/Scenes/BaseScene.cs | Modified (Phase 6) | 2026-01-18 |
| src/BeetWarriors/Scenes/BootScene.cs | Modified (Phase 6) | 2026-01-18 |
| src/BeetWarriors/Scenes/MainMenuScene.cs | Modified (Phase 6) | 2026-01-18 |
| src/BeetWarriors/Scenes/CharacterSelectScene.cs | Modified (Phase 6) | 2026-01-18 |
| src/BeetWarriors/Scenes/OptionsScene.cs | Modified (Phase 6) | 2026-01-18 |
| src/BeetWarriors/Scenes/GameOverScene.cs | Modified (Phase 6) | 2026-01-18 |
| src/BeetWarriors/Scenes/Overlays/PauseOverlay.cs | Modified (Phase 6, 7) | 2026-01-18 |
| src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs | Modified (Phase 6, 7) | 2026-01-18 |
| src/BeetWarriors/Viewport/ViewportConstants.cs | Modified (Phase 7) | 2026-01-18 |
| src/BeetWarriors/Viewport/ViewportManager.cs | Modified (Phase 7) | 2026-01-18 |
| src/BeetWarriors/Rendering/RenderSystem.cs | Modified (Phase 7) | 2026-01-18 |
| src/BeetWarriors/Camera/Camera2D.cs | Modified (Phase 7) | 2026-01-18 |
| src/BeetWarriors/Entities/Player.cs | Modified (Phase 7) | 2026-01-18 |
| src/BeetWarriors/Entities/EntityManager.cs | Modified (Phase 7) | 2026-01-18 |

## Acceptance Criteria Checklist

From design.md:

- [x] MonoGame.Extended.Screens integrated
- [x] BootScene shows splash and transitions to menu
- [x] MainMenuScene navigates to all options
- [x] CharacterSelectScene chooses character for run
- [x] GameplayScene runs game systems
- [x] PauseOverlay pauses and resumes gameplay
- [x] LevelUpOverlay handles upgrade selection
- [x] GameOverScene shows stats and returns to menu
- [x] OptionsScene modifies settings
- [x] Fade transitions work between scenes
- [x] Scene content loads/unloads correctly
- [x] Native resolution rendering with 1920x1080 reference coordinates
- [x] All UI elements properly scaled (3x from legacy 640x360)
- [x] Transform matrix applied for reference-to-screen scaling
