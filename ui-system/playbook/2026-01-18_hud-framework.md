# HUD Framework Playbook

**Date**: 2026-01-18
**Phase**: 2.4 - UI System (HUD Framework)
**Goal**: Implement foundational HUD framework for displaying HP, XP, level, and timer

## Prerequisites
- RenderSystem with DrawUI() method (complete)
- ViewportManager for reference resolution scaling (complete)
- Player entity with CurrentHP, MaxHP properties (complete)

## Task 1: Create UI Directory and UILayer Enum

**File**: `src/BeetWarriors/UI/UILayer.cs`

Create the UILayer enum defining draw order for UI elements:
- HUD (always visible during gameplay)
- Overlay (level-up, pause menu)
- Modal (confirmations, notifications)
- Transition (screen fades)

**Verification**: File compiles without errors

---

## Task 2: Create UIElement Base Class

**File**: `src/BeetWarriors/UI/UIElement.cs`

Create abstract base class with:
- Position (Vector2, reference coordinates)
- Size (Vector2)
- IsVisible flag
- Color property
- Abstract Draw(SpriteBatch, Texture2D pixel) method
- Virtual Update(float deltaTime) method

**Verification**: File compiles without errors

---

## Task 3: Create ProgressBar UI Element

**File**: `src/BeetWarriors/UI/ProgressBar.cs`

Create progress bar with:
- FillColor (Color for the filled portion)
- BackgroundColor (Color for empty portion)
- BorderColor (Color for border)
- Current/Max values
- SetProgress(float current, float max) method
- Draw method rendering background + filled portion + border

**Layout**:
- Border: 2px (scaled for reference resolution)
- Background fills full area
- Fill rectangle scales based on current/max ratio

**Verification**: File compiles without errors

---

## Task 4: Create TextElement UI Element (Placeholder)

**File**: `src/BeetWarriors/UI/TextElement.cs`

Create text display element with:
- Text string property
- Scale property
- DrawAsPlaceholder method (draws rectangle representing text area)

Note: Full text rendering requires BitmapFont integration (future task).
For now, use placeholder rectangles that will be replaced with actual text.

**Verification**: File compiles without errors

---

## Task 5: Create HUDManager

**File**: `src/BeetWarriors/UI/HUDManager.cs`

Create HUD container with:
- HP bar (ProgressBar, bottom-left)
- XP bar (ProgressBar, bottom-left above HP)
- Level display (TextElement, next to XP bar)
- Timer display (TextElement, top-right)
- Kill counter (TextElement, top-right below timer)

Methods:
- Initialize() - sets up all HUD elements with positions
- Update(Player player, float elapsedTime, int killCount) - updates values
- Draw(SpriteBatch, Texture2D pixel) - draws all visible elements

**Layout (1920x1080 reference)**:
```
+------------------------------------------+
|                              Timer  Kills |
|                                          |
|                                          |
|           (GAMEPLAY AREA)                |
|                                          |
| [XP████████████░░░░░░] Lv.1              |
| [HP██████░░░░░░░░░░░░░░]                  |
+------------------------------------------+
```

- HP Bar: x=32, y=1016, width=400, height=32
- XP Bar: x=32, y=976, width=400, height=24
- Level: x=448, y=976
- Timer: x=1800, y=32
- Kills: x=1800, y=72

**Verification**: File compiles without errors

---

## Task 6: Integrate HUD with GameplayScene

**Modify**: `src/BeetWarriors/Scenes/GameplayScene.cs`

Changes:
1. Add HUDManager field
2. Initialize HUDManager in Initialize()
3. Update HUD in Update() with player stats and game state
4. Add elapsed time and kill count tracking

**Modify**: `src/BeetWarriors/Rendering/RenderSystem.cs`

Changes:
1. Add DrawUI(HUDManager hud) method that accepts HUDManager
2. HUDManager draws its elements in reference coordinates

**Verification**:
- Build succeeds
- Game runs and shows placeholder HUD elements

---

## Task 7: Test and Verify

1. Run `dotnet build` to verify compilation
2. Run game and verify HUD elements appear
3. Verify HP/XP bars update (placeholder values for now)
4. Verify timer increments during gameplay

---

## Completion Criteria

- [ ] UILayer enum created
- [ ] UIElement base class created
- [ ] ProgressBar element created and working
- [ ] TextElement placeholder created
- [ ] HUDManager created with HP/XP bars, level, timer, kills
- [ ] HUD integrated with GameplayScene
- [ ] Build succeeds without errors
- [ ] HUD visible during gameplay
