# Playbook: Native Resolution Rendering (Phase 7.4-7.13)

**Date:** 2026-01-18
**Phase:** 7 - Native Resolution Rendering
**Scope:** Camera2D, BaseScene, All Scenes, Player Entity

## Overview

This playbook covers tasks 7.4-7.13 of the native resolution rendering migration. These tasks update:
- Camera2D to use reference resolution (1920x1080)
- BaseScene to remove render target and add transform helper
- All 7 scenes to use scaled coordinates and transform matrix
- Player entity to have scaled movement speed and hitbox

**Prerequisites:** Tasks 7.1-7.3 (ViewportConstants, ViewportManager, RenderSystem) must be completed first.

---

## Task 7.4: Update Camera2D for Reference Resolution

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Camera/Camera2D.cs`

**Current State:**
- Uses `ViewportConstants.VirtualWidth/VirtualHeight` (640x360)
- World bounds: 2000x1124

**Changes Required:**

### 7.4.1 Update parameterless constructor

**Location:** Line 75

**Old Code:**
```csharp
public Camera2D() : this(ViewportConstants.VirtualWidth, ViewportConstants.VirtualHeight)
{
}
```

**New Code:**
```csharp
public Camera2D() : this(ViewportConstants.ReferenceWidth, ViewportConstants.ReferenceHeight)
{
}
```

### 7.4.2 Update default world bounds

**Location:** Line 88 (in constructor)

**Old Code:**
```csharp
// Default world bounds (large playfield)
WorldBounds = new Rectangle(0, 0, 2000, 1124);
```

**New Code:**
```csharp
// Default world bounds (large playfield, scaled 3x for reference resolution)
WorldBounds = new Rectangle(0, 0, 6000, 3372);
```

### 7.4.3 Update MaxShakeOffset

**Location:** Line 57

**Old Code:**
```csharp
public float MaxShakeOffset { get; set; } = 8f;
```

**New Code:**
```csharp
public float MaxShakeOffset { get; set; } = 24f;  // 8 * 3 for reference scale
```

**Verification:**
- Build passes
- Camera follows player correctly at new resolution

---

## Task 7.5: Update BaseScene for Native Rendering

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/BaseScene.cs`

**Current State:**
- Has `SceneRenderTarget` field
- `BeginSceneDraw()` sets render target
- `EndSceneDraw()` draws render target to screen

**Changes Required:**

### 7.5.1 Remove SceneRenderTarget field

**Location:** Lines 36-40

**Old Code:**
```csharp
/// <summary>
/// Render target for rendering at virtual resolution (640x360).
/// Menu scenes should draw to this target, then scale to screen.
/// </summary>
protected RenderTarget2D SceneRenderTarget { get; private set; }
```

**New Code:**
```csharp
// SceneRenderTarget removed - now rendering directly to backbuffer at native resolution
```

(Delete the field entirely)

### 7.5.2 Remove SceneRenderTarget creation in LoadContent

**Location:** Lines 66-70

**Old Code:**
```csharp
// Create render target at virtual resolution for consistent scaling
SceneRenderTarget = new RenderTarget2D(
    GraphicsDevice,
    ViewportConstants.VirtualWidth,
    ViewportConstants.VirtualHeight);
```

**New Code:**
(Delete these lines entirely)

### 7.5.3 Remove SceneRenderTarget disposal in UnloadContent

**Location:** Line 90

**Old Code:**
```csharp
// Dispose scene render target
SceneRenderTarget?.Dispose();
```

**New Code:**
(Delete this line)

### 7.5.4 Add GetReferenceToScreenTransform helper method

**Location:** After line 119 (after LoadSharedContent method)

**Add New Code:**
```csharp
/// <summary>
/// Gets the transform matrix for converting reference coordinates (1920x1080)
/// to screen coordinates with proper letterboxing.
/// </summary>
protected Matrix GetReferenceToScreenTransform()
{
    var viewport = ((Game1)Game).Viewport;
    return Matrix.CreateScale(viewport.ReferenceToScreenScale) *
           Matrix.CreateTranslation(viewport.ScreenPlayArea.X, viewport.ScreenPlayArea.Y, 0);
}
```

### 7.5.5 Update BeginSceneDraw

**Location:** Lines 121-128

**Old Code:**
```csharp
/// <summary>
/// Begins drawing to the scene render target at virtual resolution (640x360).
/// Call this at the start of Draw() for menu scenes.
/// </summary>
protected void BeginSceneDraw()
{
    GraphicsDevice.SetRenderTarget(SceneRenderTarget);
}
```

**New Code:**
```csharp
/// <summary>
/// Begins drawing for native resolution rendering.
/// Clears the backbuffer with letterbox color.
/// </summary>
protected void BeginSceneDraw()
{
    GraphicsDevice.SetRenderTarget(null);
    GraphicsDevice.Clear(Color.Black);  // Letterbox bars will be black
}
```

### 7.5.6 Update EndSceneDraw

**Location:** Lines 130-142

**Old Code:**
```csharp
/// <summary>
/// Ends drawing to the scene render target and scales it to the screen.
/// Call this at the end of Draw() for menu scenes.
/// </summary>
protected void EndSceneDraw()
{
    var viewport = ((Game1)Game).Viewport;
    GraphicsDevice.SetRenderTarget(null);
    GraphicsDevice.Clear(Color.Black);
    SpriteBatch.Begin(samplerState: SamplerState.PointClamp);
    SpriteBatch.Draw(SceneRenderTarget, viewport.ViewportBounds, Color.White);
    SpriteBatch.End();
}
```

**New Code:**
```csharp
/// <summary>
/// Ends drawing for native resolution rendering.
/// No-op since we're already drawing to the backbuffer.
/// </summary>
protected void EndSceneDraw()
{
    // No-op - already rendering to backbuffer
}
```

### 7.5.7 Add using directive for Matrix

**Location:** Top of file

**Add:**
```csharp
using Microsoft.Xna.Framework;  // (Already present, but ensure Matrix is accessible)
```

**Verification:**
- Build passes
- BaseScene compiles without errors

---

## Task 7.6: Update BootScene for Reference Coordinates

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/BootScene.cs`

**Current State:**
- Center at 320, 180 (virtual resolution)
- Logo size 200x100

**Changes Required:**

### 7.6.1 Update Draw method

**Location:** Lines 42-68

**Old Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    GraphicsDevice.Clear(Color.Black);

    SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

    // Calculate center position for logo/text placeholder (virtual resolution: 640x360)
    const int centerX = 320;
    const int centerY = 180;

    // Draw placeholder logo (white rectangle)
    var logoWidth = 200;
    var logoHeight = 100;
    var logoRect = new Rectangle(
        centerX - logoWidth / 2,
        centerY - logoHeight / 2,
        logoWidth,
        logoHeight
    );
    SpriteBatch.Draw(_pixel, logoRect, Color.White);

    SpriteBatch.End();

    EndSceneDraw();
}
```

**New Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    // Clear with black background
    var transform = GetReferenceToScreenTransform();

    SpriteBatch.Begin(transformMatrix: transform, samplerState: SamplerState.PointClamp);

    // Clear the reference area with black
    var clearRect = new Rectangle(0, 0, ViewportConstants.ReferenceWidth, ViewportConstants.ReferenceHeight);
    SpriteBatch.Draw(_pixel, clearRect, Color.Black);

    // Calculate center position (reference resolution: 1920x1080)
    const int centerX = 960;   // 320 * 3
    const int centerY = 540;   // 180 * 3

    // Draw placeholder logo (white rectangle, scaled 3x)
    var logoWidth = 600;   // 200 * 3
    var logoHeight = 300;  // 100 * 3
    var logoRect = new Rectangle(
        centerX - logoWidth / 2,
        centerY - logoHeight / 2,
        logoWidth,
        logoHeight
    );
    SpriteBatch.Draw(_pixel, logoRect, Color.White);

    SpriteBatch.End();

    EndSceneDraw();
}
```

### 7.6.2 Add using directive for ViewportConstants

**Location:** Top of file

**Add:**
```csharp
using BeetWarriors.Viewport;
```

**Verification:**
- Build passes
- Boot scene shows centered white logo

---

## Task 7.7: Update MainMenuScene for Reference Coordinates

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/MainMenuScene.cs`

**Current State:**
- Center at 320
- Menu item height: 40, spacing: 10

**Changes Required:**

### 7.7.1 Update layout constants

**Location:** Lines 24-26

**Old Code:**
```csharp
// Menu layout
private const int MenuItemHeight = 40;
private const int MenuItemSpacing = 10;
```

**New Code:**
```csharp
// Menu layout (scaled 3x for reference resolution)
private const int MenuItemHeight = 120;   // 40 * 3
private const int MenuItemSpacing = 30;   // 10 * 3
```

### 7.7.2 Update Draw method

**Location:** Lines 99-118

**Old Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    GraphicsDevice.Clear(new Color(20, 20, 30)); // Dark background

    SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

    // Virtual resolution: 640x360, center is (320, 180)
    const int centerX = 320;
    var startY = 180 - ((MenuItemHeight + MenuItemSpacing) * 3) / 2;

    // Draw menu items as rectangles (placeholder for text)
    DrawMenuItem(centerX, startY, "Play", MenuOption.Play);
    DrawMenuItem(centerX, startY + MenuItemHeight + MenuItemSpacing, "Options", MenuOption.Options);
    DrawMenuItem(centerX, startY + (MenuItemHeight + MenuItemSpacing) * 2, "Quit", MenuOption.Quit);

    SpriteBatch.End();

    EndSceneDraw();
}
```

**New Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    var transform = GetReferenceToScreenTransform();
    SpriteBatch.Begin(transformMatrix: transform, samplerState: SamplerState.PointClamp);

    // Clear with dark background (reference resolution: 1920x1080)
    var clearRect = new Rectangle(0, 0, ViewportConstants.ReferenceWidth, ViewportConstants.ReferenceHeight);
    SpriteBatch.Draw(_pixel, clearRect, new Color(20, 20, 30));

    // Reference resolution: 1920x1080, center is (960, 540)
    const int centerX = 960;   // 320 * 3
    var startY = 540 - ((MenuItemHeight + MenuItemSpacing) * 3) / 2;

    // Draw menu items as rectangles (placeholder for text)
    DrawMenuItem(centerX, startY, "Play", MenuOption.Play);
    DrawMenuItem(centerX, startY + MenuItemHeight + MenuItemSpacing, "Options", MenuOption.Options);
    DrawMenuItem(centerX, startY + (MenuItemHeight + MenuItemSpacing) * 2, "Quit", MenuOption.Quit);

    SpriteBatch.End();

    EndSceneDraw();
}
```

### 7.7.3 Update DrawMenuItem method

**Location:** Lines 121-131

**Old Code:**
```csharp
private void DrawMenuItem(int centerX, int y, string label, MenuOption option)
{
    var isSelected = _selectedOption == option;
    var width = 150;
    var rect = new Rectangle(centerX - width / 2, y, width, MenuItemHeight);

    // Selected items are white, unselected are gray
    var color = isSelected ? Color.White : Color.Gray;

    SpriteBatch.Draw(_pixel, rect, color);
}
```

**New Code:**
```csharp
private void DrawMenuItem(int centerX, int y, string label, MenuOption option)
{
    var isSelected = _selectedOption == option;
    var width = 450;  // 150 * 3
    var rect = new Rectangle(centerX - width / 2, y, width, MenuItemHeight);

    // Selected items are white, unselected are gray
    var color = isSelected ? Color.White : Color.Gray;

    SpriteBatch.Draw(_pixel, rect, color);
}
```

### 7.7.4 Add using directive for ViewportConstants

**Location:** Top of file

**Add:**
```csharp
using BeetWarriors.Viewport;
```

**Verification:**
- Build passes
- Main menu shows properly centered and sized menu items

---

## Task 7.8: Update CharacterSelectScene for Reference Coordinates

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/CharacterSelectScene.cs`

**Current State:**
- Character box: 120x150, spacing: 20
- Uses 640x360 coordinates

**Changes Required:**

### 7.8.1 Update layout constants

**Location:** Lines 21-24

**Old Code:**
```csharp
// Layout constants
private const int CharacterBoxWidth = 120;
private const int CharacterBoxHeight = 150;
private const int CharacterSpacing = 20;
```

**New Code:**
```csharp
// Layout constants (scaled 3x for reference resolution)
private const int CharacterBoxWidth = 360;   // 120 * 3
private const int CharacterBoxHeight = 450;  // 150 * 3
private const int CharacterSpacing = 60;     // 20 * 3
```

### 7.8.2 Update Draw method

**Location:** Lines 81-110

**Old Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    GraphicsDevice.Clear(new Color(25, 25, 35));

    SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

    // Virtual resolution: 640x360
    var totalWidth = _characterNames.Length * CharacterBoxWidth + (_characterNames.Length - 1) * CharacterSpacing;
    var startX = (640 - totalWidth) / 2;
    var y = 180 - CharacterBoxHeight / 2;

    // Draw character boxes
    for (int i = 0; i < _characterNames.Length; i++)
    {
        var x = startX + i * (CharacterBoxWidth + CharacterSpacing);
        var isSelected = i == _selectedIndex;

        DrawCharacterBox(x, y, isSelected);
    }

    // Draw selection indicator (arrow or highlight)
    var selectedX = startX + _selectedIndex * (CharacterBoxWidth + CharacterSpacing);
    DrawSelectionIndicator(selectedX + CharacterBoxWidth / 2, y - 20);

    SpriteBatch.End();

    EndSceneDraw();
}
```

**New Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    var transform = GetReferenceToScreenTransform();
    SpriteBatch.Begin(transformMatrix: transform, samplerState: SamplerState.PointClamp);

    // Clear with dark background (reference resolution: 1920x1080)
    var clearRect = new Rectangle(0, 0, ViewportConstants.ReferenceWidth, ViewportConstants.ReferenceHeight);
    SpriteBatch.Draw(_pixel, clearRect, new Color(25, 25, 35));

    // Reference resolution: 1920x1080
    var totalWidth = _characterNames.Length * CharacterBoxWidth + (_characterNames.Length - 1) * CharacterSpacing;
    var startX = (1920 - totalWidth) / 2;
    var y = 540 - CharacterBoxHeight / 2;  // 180 * 3 = 540

    // Draw character boxes
    for (int i = 0; i < _characterNames.Length; i++)
    {
        var x = startX + i * (CharacterBoxWidth + CharacterSpacing);
        var isSelected = i == _selectedIndex;

        DrawCharacterBox(x, y, isSelected);
    }

    // Draw selection indicator (arrow or highlight)
    var selectedX = startX + _selectedIndex * (CharacterBoxWidth + CharacterSpacing);
    DrawSelectionIndicator(selectedX + CharacterBoxWidth / 2, y - 60);  // 20 * 3 = 60

    SpriteBatch.End();

    EndSceneDraw();
}
```

### 7.8.3 Update DrawCharacterBox method

**Location:** Lines 112-129

**Old Code:**
```csharp
private void DrawCharacterBox(int x, int y, bool isSelected)
{
    var rect = new Rectangle(x, y, CharacterBoxWidth, CharacterBoxHeight);
    var color = isSelected ? Color.White : Color.Gray;
    var borderColor = isSelected ? Color.Yellow : Color.DarkGray;

    // Draw border
    var borderThickness = isSelected ? 4 : 2;
    SpriteBatch.Draw(_pixel, new Rectangle(x - borderThickness, y - borderThickness,
        CharacterBoxWidth + borderThickness * 2, CharacterBoxHeight + borderThickness * 2), borderColor);

    // Draw box fill
    SpriteBatch.Draw(_pixel, rect, new Color(40, 40, 50));

    // Draw placeholder character silhouette
    var silhouetteRect = new Rectangle(x + 20, y + 20, CharacterBoxWidth - 40, CharacterBoxHeight - 60);
    SpriteBatch.Draw(_pixel, silhouetteRect, color);
}
```

**New Code:**
```csharp
private void DrawCharacterBox(int x, int y, bool isSelected)
{
    var rect = new Rectangle(x, y, CharacterBoxWidth, CharacterBoxHeight);
    var color = isSelected ? Color.White : Color.Gray;
    var borderColor = isSelected ? Color.Yellow : Color.DarkGray;

    // Draw border (scaled 3x)
    var borderThickness = isSelected ? 12 : 6;  // 4*3=12, 2*3=6
    SpriteBatch.Draw(_pixel, new Rectangle(x - borderThickness, y - borderThickness,
        CharacterBoxWidth + borderThickness * 2, CharacterBoxHeight + borderThickness * 2), borderColor);

    // Draw box fill
    SpriteBatch.Draw(_pixel, rect, new Color(40, 40, 50));

    // Draw placeholder character silhouette (scaled 3x: 20*3=60, 40*3=120, 60*3=180)
    var silhouetteRect = new Rectangle(x + 60, y + 60, CharacterBoxWidth - 120, CharacterBoxHeight - 180);
    SpriteBatch.Draw(_pixel, silhouetteRect, color);
}
```

### 7.8.4 Update DrawSelectionIndicator method

**Location:** Lines 131-136

**Old Code:**
```csharp
private void DrawSelectionIndicator(int centerX, int y)
{
    // Simple triangle indicator (drawn as small rectangle for now)
    var indicatorRect = new Rectangle(centerX - 10, y, 20, 10);
    SpriteBatch.Draw(_pixel, indicatorRect, Color.Yellow);
}
```

**New Code:**
```csharp
private void DrawSelectionIndicator(int centerX, int y)
{
    // Simple triangle indicator (drawn as small rectangle for now, scaled 3x)
    var indicatorRect = new Rectangle(centerX - 30, y, 60, 30);  // 10*3=30, 20*3=60
    SpriteBatch.Draw(_pixel, indicatorRect, Color.Yellow);
}
```

### 7.8.5 Add using directive for ViewportConstants

**Location:** Top of file

**Add:**
```csharp
using BeetWarriors.Viewport;
```

**Verification:**
- Build passes
- Character select shows 3 properly sized character boxes

---

## Task 7.9: Update OptionsScene for Reference Coordinates

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/OptionsScene.cs`

**Current State:**
- Multiple layout constants at virtual resolution
- Center at 320

**Changes Required:**

### 7.9.1 Update layout constants

**Location:** Lines 51-55

**Old Code:**
```csharp
// Layout constants
private const int CategoryWidth = 120;
private const int CategoryHeight = 35;
private const int SettingRowHeight = 35;
private const int SettingRowSpacing = 5;
```

**New Code:**
```csharp
// Layout constants (scaled 3x for reference resolution)
private const int CategoryWidth = 360;     // 120 * 3
private const int CategoryHeight = 105;    // 35 * 3
private const int SettingRowHeight = 105;  // 35 * 3
private const int SettingRowSpacing = 15;  // 5 * 3
```

### 7.9.2 Update Draw method

**Location:** Lines 218-245

**Old Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    GraphicsDevice.Clear(new Color(25, 25, 35));

    SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

    // Virtual resolution: 640x360, center is 320
    const int centerX = 320;

    // Draw header
    var headerRect = new Rectangle(centerX - 80, 40, 160, 40);
    SpriteBatch.Draw(_pixel, headerRect, Color.White);

    // Draw category tabs
    DrawCategoryTabs(centerX, 100);

    // Draw settings for selected category
    DrawCategorySettings(centerX, 160);

    // Draw hint at bottom (360 - 50 = 310)
    DrawHint(centerX, 310);

    SpriteBatch.End();

    EndSceneDraw();
}
```

**New Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    var transform = GetReferenceToScreenTransform();
    SpriteBatch.Begin(transformMatrix: transform, samplerState: SamplerState.PointClamp);

    // Clear with dark background (reference resolution: 1920x1080)
    var clearRect = new Rectangle(0, 0, ViewportConstants.ReferenceWidth, ViewportConstants.ReferenceHeight);
    SpriteBatch.Draw(_pixel, clearRect, new Color(25, 25, 35));

    // Reference resolution: 1920x1080, center is 960
    const int centerX = 960;  // 320 * 3

    // Draw header (scaled 3x: 80*3=240, 40*3=120, 160*3=480)
    var headerRect = new Rectangle(centerX - 240, 120, 480, 120);  // 40*3=120
    SpriteBatch.Draw(_pixel, headerRect, Color.White);

    // Draw category tabs
    DrawCategoryTabs(centerX, 300);  // 100 * 3

    // Draw settings for selected category
    DrawCategorySettings(centerX, 480);  // 160 * 3

    // Draw hint at bottom (310 * 3 = 930)
    DrawHint(centerX, 930);

    SpriteBatch.End();

    EndSceneDraw();
}
```

### 7.9.3 Update DrawCategoryTabs method

**Location:** Lines 247-256

**Old Code:**
```csharp
private void DrawCategoryTabs(int centerX, int y)
{
    var spacing = 10;
    var totalWidth = CategoryWidth * 3 + spacing * 2;
    var startX = centerX - totalWidth / 2;

    DrawCategoryTab(startX, y, "Video", SettingsCategory.Video);
    DrawCategoryTab(startX + CategoryWidth + spacing, y, "Audio", SettingsCategory.Audio);
    DrawCategoryTab(startX + (CategoryWidth + spacing) * 2, y, "Controls", SettingsCategory.Controls);
}
```

**New Code:**
```csharp
private void DrawCategoryTabs(int centerX, int y)
{
    var spacing = 30;  // 10 * 3
    var totalWidth = CategoryWidth * 3 + spacing * 2;
    var startX = centerX - totalWidth / 2;

    DrawCategoryTab(startX, y, "Video", SettingsCategory.Video);
    DrawCategoryTab(startX + CategoryWidth + spacing, y, "Audio", SettingsCategory.Audio);
    DrawCategoryTab(startX + (CategoryWidth + spacing) * 2, y, "Controls", SettingsCategory.Controls);
}
```

### 7.9.4 Update DrawCategoryTab method

**Location:** Lines 258-277

**Old Code:**
```csharp
private void DrawCategoryTab(int x, int y, string label, SettingsCategory category)
{
    var isSelected = _selectedCategory == category;
    var rect = new Rectangle(x, y, CategoryWidth, CategoryHeight);

    // Tab background
    var bgColor = isSelected ? new Color(60, 60, 80) : new Color(40, 40, 50);
    SpriteBatch.Draw(_pixel, rect, bgColor);

    // Selection indicator
    if (isSelected)
    {
        var underline = new Rectangle(x, y + CategoryHeight - 3, CategoryWidth, 3);
        SpriteBatch.Draw(_pixel, underline, Color.Yellow);
    }

    // Label placeholder
    var labelRect = new Rectangle(x + 10, y + 8, CategoryWidth - 20, CategoryHeight - 16);
    SpriteBatch.Draw(_pixel, labelRect, isSelected ? Color.White : Color.Gray);
}
```

**New Code:**
```csharp
private void DrawCategoryTab(int x, int y, string label, SettingsCategory category)
{
    var isSelected = _selectedCategory == category;
    var rect = new Rectangle(x, y, CategoryWidth, CategoryHeight);

    // Tab background
    var bgColor = isSelected ? new Color(60, 60, 80) : new Color(40, 40, 50);
    SpriteBatch.Draw(_pixel, rect, bgColor);

    // Selection indicator (scaled 3x: 3*3=9)
    if (isSelected)
    {
        var underline = new Rectangle(x, y + CategoryHeight - 9, CategoryWidth, 9);
        SpriteBatch.Draw(_pixel, underline, Color.Yellow);
    }

    // Label placeholder (scaled 3x: 10*3=30, 8*3=24, 20*3=60, 16*3=48)
    var labelRect = new Rectangle(x + 30, y + 24, CategoryWidth - 60, CategoryHeight - 48);
    SpriteBatch.Draw(_pixel, labelRect, isSelected ? Color.White : Color.Gray);
}
```

### 7.9.5 Update DrawSettingRow method

**Location:** Lines 317-362

**Old Code:**
```csharp
private void DrawSettingRow(int centerX, int y, string label, string value, int index, float? sliderValue = null)
{
    var rowWidth = 350;
    var rowX = centerX - rowWidth / 2;
    var isSelected = _selectedSettingIndex == index;
    var isEditing = isSelected && _isEditingValue;

    // Row background
    var rowRect = new Rectangle(rowX, y, rowWidth, SettingRowHeight);
    var bgColor = isSelected ? new Color(50, 50, 70) : new Color(35, 35, 45);
    SpriteBatch.Draw(_pixel, rowRect, bgColor);

    // Selection indicator
    if (isSelected)
    {
        var indicator = new Rectangle(rowX - 5, y, 3, SettingRowHeight);
        SpriteBatch.Draw(_pixel, indicator, isEditing ? Color.Green : Color.Yellow);
    }

    // Label
    var labelRect = new Rectangle(rowX + 15, y + 8, 100, SettingRowHeight - 16);
    SpriteBatch.Draw(_pixel, labelRect, Color.Gray);

    // Value
    if (sliderValue.HasValue)
    {
        // Draw slider
        var sliderX = rowX + 150;
        var sliderWidth = 150;
        var sliderHeight = 12;
        var sliderY = y + (SettingRowHeight - sliderHeight) / 2;

        // Slider background
        SpriteBatch.Draw(_pixel, new Rectangle(sliderX, sliderY, sliderWidth, sliderHeight), new Color(30, 30, 35));

        // Slider fill
        var fillWidth = (int)(sliderWidth * sliderValue.Value);
        SpriteBatch.Draw(_pixel, new Rectangle(sliderX, sliderY, fillWidth, sliderHeight), isEditing ? Color.Green : Color.White);
    }
    else
    {
        // Text value
        var valueRect = new Rectangle(rowX + 200, y + 8, 130, SettingRowHeight - 16);
        SpriteBatch.Draw(_pixel, valueRect, isEditing ? Color.Green : Color.White);
    }
}
```

**New Code:**
```csharp
private void DrawSettingRow(int centerX, int y, string label, string value, int index, float? sliderValue = null)
{
    var rowWidth = 1050;  // 350 * 3
    var rowX = centerX - rowWidth / 2;
    var isSelected = _selectedSettingIndex == index;
    var isEditing = isSelected && _isEditingValue;

    // Row background
    var rowRect = new Rectangle(rowX, y, rowWidth, SettingRowHeight);
    var bgColor = isSelected ? new Color(50, 50, 70) : new Color(35, 35, 45);
    SpriteBatch.Draw(_pixel, rowRect, bgColor);

    // Selection indicator (scaled 3x: 5*3=15, 3*3=9)
    if (isSelected)
    {
        var indicator = new Rectangle(rowX - 15, y, 9, SettingRowHeight);
        SpriteBatch.Draw(_pixel, indicator, isEditing ? Color.Green : Color.Yellow);
    }

    // Label (scaled 3x: 15*3=45, 8*3=24, 100*3=300, 16*3=48)
    var labelRect = new Rectangle(rowX + 45, y + 24, 300, SettingRowHeight - 48);
    SpriteBatch.Draw(_pixel, labelRect, Color.Gray);

    // Value
    if (sliderValue.HasValue)
    {
        // Draw slider (scaled 3x: 150*3=450, 12*3=36)
        var sliderX = rowX + 450;  // 150 * 3
        var sliderWidth = 450;     // 150 * 3
        var sliderHeight = 36;     // 12 * 3
        var sliderY = y + (SettingRowHeight - sliderHeight) / 2;

        // Slider background
        SpriteBatch.Draw(_pixel, new Rectangle(sliderX, sliderY, sliderWidth, sliderHeight), new Color(30, 30, 35));

        // Slider fill
        var fillWidth = (int)(sliderWidth * sliderValue.Value);
        SpriteBatch.Draw(_pixel, new Rectangle(sliderX, sliderY, fillWidth, sliderHeight), isEditing ? Color.Green : Color.White);
    }
    else
    {
        // Text value (scaled 3x: 200*3=600, 130*3=390)
        var valueRect = new Rectangle(rowX + 600, y + 24, 390, SettingRowHeight - 48);
        SpriteBatch.Draw(_pixel, valueRect, isEditing ? Color.Green : Color.White);
    }
}
```

### 7.9.6 Update DrawHint method

**Location:** Lines 364-368

**Old Code:**
```csharp
private void DrawHint(int centerX, int y)
{
    var hintRect = new Rectangle(centerX - 150, y, 300, 25);
    SpriteBatch.Draw(_pixel, hintRect, Color.DarkGray);
}
```

**New Code:**
```csharp
private void DrawHint(int centerX, int y)
{
    // Scaled 3x: 150*3=450, 300*3=900, 25*3=75
    var hintRect = new Rectangle(centerX - 450, y, 900, 75);
    SpriteBatch.Draw(_pixel, hintRect, Color.DarkGray);
}
```

### 7.9.7 Add using directive for ViewportConstants

**Location:** Top of file

**Add:**
```csharp
using BeetWarriors.Viewport;
```

**Verification:**
- Build passes
- Options scene shows properly sized tabs and settings rows

---

## Task 7.10: Update GameOverScene for Reference Coordinates

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/GameOverScene.cs`

**Current State:**
- Center at 320
- Menu item: 160x40, spacing: 15

**Changes Required:**

### 7.10.1 Update layout constants

**Location:** Lines 28-31

**Old Code:**
```csharp
// Layout constants
private const int MenuItemWidth = 160;
private const int MenuItemHeight = 40;
private const int MenuItemSpacing = 15;
```

**New Code:**
```csharp
// Layout constants (scaled 3x for reference resolution)
private const int MenuItemWidth = 480;   // 160 * 3
private const int MenuItemHeight = 120;  // 40 * 3
private const int MenuItemSpacing = 45;  // 15 * 3
```

### 7.10.2 Update Draw method

**Location:** Lines 109-133

**Old Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    GraphicsDevice.Clear(new Color(25, 15, 20)); // Dark reddish

    SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

    // Virtual resolution: 640x360, center is 320
    const int centerX = 320;

    // Draw "GAME OVER" header
    var headerRect = new Rectangle(centerX - 100, 60, 200, 50);
    SpriteBatch.Draw(_pixel, headerRect, Color.DarkRed);

    // Draw stats panel
    DrawStatsPanel(centerX, 140);

    // Draw menu options at bottom (360 - 100 = 260)
    DrawMenuOptions(centerX, 260);

    SpriteBatch.End();

    EndSceneDraw();
}
```

**New Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    var transform = GetReferenceToScreenTransform();
    SpriteBatch.Begin(transformMatrix: transform, samplerState: SamplerState.PointClamp);

    // Clear with dark reddish background (reference resolution: 1920x1080)
    var clearRect = new Rectangle(0, 0, ViewportConstants.ReferenceWidth, ViewportConstants.ReferenceHeight);
    SpriteBatch.Draw(_pixel, clearRect, new Color(25, 15, 20));

    // Reference resolution: 1920x1080, center is 960
    const int centerX = 960;  // 320 * 3

    // Draw "GAME OVER" header (scaled 3x: 100*3=300, 60*3=180, 200*3=600, 50*3=150)
    var headerRect = new Rectangle(centerX - 300, 180, 600, 150);
    SpriteBatch.Draw(_pixel, headerRect, Color.DarkRed);

    // Draw stats panel (140 * 3 = 420)
    DrawStatsPanel(centerX, 420);

    // Draw menu options at bottom (260 * 3 = 780)
    DrawMenuOptions(centerX, 780);

    SpriteBatch.End();

    EndSceneDraw();
}
```

### 7.10.3 Update DrawStatsPanel method

**Location:** Lines 135-172

**Old Code:**
```csharp
private void DrawStatsPanel(int centerX, int startY)
{
    var panelWidth = 300;
    var panelHeight = 200;
    var panelRect = new Rectangle(centerX - panelWidth / 2, startY, panelWidth, panelHeight);

    // Panel background
    SpriteBatch.Draw(_pixel, panelRect, new Color(40, 30, 35));

    // Panel border
    DrawRectBorder(panelRect, Color.Gray, 2);

    // Stat rows (placeholder rectangles for text)
    var statRowHeight = 28;
    var statRowSpacing = 8;
    var leftMargin = panelRect.X + 20;
    var rightMargin = panelRect.Right - 80;
    var y = startY + 15;

    // Survival Time
    DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Time", FormatTime(_stats.SurvivalTime));
    y += statRowHeight + statRowSpacing;

    // ... (remaining stat rows)
}
```

**New Code:**
```csharp
private void DrawStatsPanel(int centerX, int startY)
{
    var panelWidth = 900;   // 300 * 3
    var panelHeight = 600;  // 200 * 3
    var panelRect = new Rectangle(centerX - panelWidth / 2, startY, panelWidth, panelHeight);

    // Panel background
    SpriteBatch.Draw(_pixel, panelRect, new Color(40, 30, 35));

    // Panel border (scaled 3x: 2*3=6)
    DrawRectBorder(panelRect, Color.Gray, 6);

    // Stat rows (scaled 3x: 28*3=84, 8*3=24, 20*3=60, 80*3=240, 15*3=45)
    var statRowHeight = 84;
    var statRowSpacing = 24;
    var leftMargin = panelRect.X + 60;
    var rightMargin = panelRect.Right - 240;
    var y = startY + 45;

    // Survival Time
    DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Time", FormatTime(_stats.SurvivalTime));
    y += statRowHeight + statRowSpacing;

    // Enemies Killed
    DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Kills", _stats.EnemiesKilled.ToString());
    y += statRowHeight + statRowSpacing;

    // Damage Done
    DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Damage", _stats.DamageDone.ToString("N0"));
    y += statRowHeight + statRowSpacing;

    // Level Reached
    DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Level", _stats.LevelReached.ToString());
    y += statRowHeight + statRowSpacing;

    // Coins Collected
    DrawStatRow(leftMargin, y, rightMargin, statRowHeight, "Coins", _stats.CoinsCollected.ToString());
}
```

### 7.10.4 Update DrawStatRow method

**Location:** Lines 174-183

**Old Code:**
```csharp
private void DrawStatRow(int leftX, int y, int rightX, int height, string label, string value)
{
    // Label placeholder (left side)
    var labelRect = new Rectangle(leftX, y, 80, height - 4);
    SpriteBatch.Draw(_pixel, labelRect, Color.Gray);

    // Value placeholder (right side)
    var valueRect = new Rectangle(rightX, y, 60, height - 4);
    SpriteBatch.Draw(_pixel, valueRect, Color.White);
}
```

**New Code:**
```csharp
private void DrawStatRow(int leftX, int y, int rightX, int height, string label, string value)
{
    // Label placeholder (left side, scaled 3x: 80*3=240, 4*3=12)
    var labelRect = new Rectangle(leftX, y, 240, height - 12);
    SpriteBatch.Draw(_pixel, labelRect, Color.Gray);

    // Value placeholder (right side, scaled 3x: 60*3=180)
    var valueRect = new Rectangle(rightX, y, 180, height - 12);
    SpriteBatch.Draw(_pixel, valueRect, Color.White);
}
```

### 7.10.5 Update DrawMenuOptions method

**Location:** Lines 185-199

**Old Code:**
```csharp
private void DrawMenuOptions(int centerX, int y)
{
    var spacing = 20;
    var totalWidth = MenuItemWidth * 2 + spacing;
    var startX = centerX - totalWidth / 2;

    // Retry button
    var retryRect = new Rectangle(startX, y, MenuItemWidth, MenuItemHeight);
    var retrySelected = _selectedOption == GameOverOption.Retry;
    DrawMenuButton(retryRect, "Retry", retrySelected, Color.Green);

    // Menu button
    var menuRect = new Rectangle(startX + MenuItemWidth + spacing, y, MenuItemWidth, MenuItemHeight);
    var menuSelected = _selectedOption == GameOverOption.MainMenu;
    DrawMenuButton(menuRect, "Main Menu", menuSelected, Color.Gray);
}
```

**New Code:**
```csharp
private void DrawMenuOptions(int centerX, int y)
{
    var spacing = 60;  // 20 * 3
    var totalWidth = MenuItemWidth * 2 + spacing;
    var startX = centerX - totalWidth / 2;

    // Retry button
    var retryRect = new Rectangle(startX, y, MenuItemWidth, MenuItemHeight);
    var retrySelected = _selectedOption == GameOverOption.Retry;
    DrawMenuButton(retryRect, "Retry", retrySelected, Color.Green);

    // Menu button
    var menuRect = new Rectangle(startX + MenuItemWidth + spacing, y, MenuItemWidth, MenuItemHeight);
    var menuSelected = _selectedOption == GameOverOption.MainMenu;
    DrawMenuButton(menuRect, "Main Menu", menuSelected, Color.Gray);
}
```

### 7.10.6 Update DrawMenuButton method

**Location:** Lines 202-218

**Old Code:**
```csharp
private void DrawMenuButton(Rectangle rect, string label, bool isSelected, Color accentColor)
{
    // Selection border
    if (isSelected)
    {
        var borderRect = new Rectangle(rect.X - 3, rect.Y - 3, rect.Width + 6, rect.Height + 6);
        SpriteBatch.Draw(_pixel, borderRect, Color.Yellow);
    }

    // Button background
    var bgColor = isSelected ? accentColor : new Color(50, 50, 55);
    SpriteBatch.Draw(_pixel, rect, bgColor);

    // Inner text placeholder
    var innerRect = new Rectangle(rect.X + 15, rect.Y + 10, rect.Width - 30, rect.Height - 20);
    SpriteBatch.Draw(_pixel, innerRect, isSelected ? Color.White : Color.DarkGray);
}
```

**New Code:**
```csharp
private void DrawMenuButton(Rectangle rect, string label, bool isSelected, Color accentColor)
{
    // Selection border (scaled 3x: 3*3=9, 6*3=18)
    if (isSelected)
    {
        var borderRect = new Rectangle(rect.X - 9, rect.Y - 9, rect.Width + 18, rect.Height + 18);
        SpriteBatch.Draw(_pixel, borderRect, Color.Yellow);
    }

    // Button background
    var bgColor = isSelected ? accentColor : new Color(50, 50, 55);
    SpriteBatch.Draw(_pixel, rect, bgColor);

    // Inner text placeholder (scaled 3x: 15*3=45, 10*3=30, 30*3=90, 20*3=60)
    var innerRect = new Rectangle(rect.X + 45, rect.Y + 30, rect.Width - 90, rect.Height - 60);
    SpriteBatch.Draw(_pixel, innerRect, isSelected ? Color.White : Color.DarkGray);
}
```

### 7.10.7 Update DrawRectBorder method

**Location:** Lines 220-226

(No changes needed - the thickness parameter is already passed in)

### 7.10.8 Add using directive for ViewportConstants

**Location:** Top of file

**Add:**
```csharp
using BeetWarriors.Viewport;
```

**Verification:**
- Build passes
- Game over scene shows properly sized stats panel and buttons

---

## Task 7.11: Update PauseOverlay for Reference Coordinates

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/Overlays/PauseOverlay.cs`

**Current State:**
- Menu item: 180x40, spacing: 15
- Uses ViewportConstants.VirtualWidth/Height

**Changes Required:**

### 7.11.1 Update layout constants

**Location:** Lines 28-31

**Old Code:**
```csharp
// Layout constants
private const int MenuItemWidth = 180;
private const int MenuItemHeight = 40;
private const int MenuItemSpacing = 15;
```

**New Code:**
```csharp
// Layout constants (scaled 3x for reference resolution)
private const int MenuItemWidth = 540;   // 180 * 3
private const int MenuItemHeight = 120;  // 40 * 3
private const int MenuItemSpacing = 45;  // 15 * 3
```

### 7.11.2 Update Draw method

**Location:** Lines 127-156

**Old Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

    // Virtual resolution: 640x360
    var viewportBounds = new Rectangle(0, 0, ViewportConstants.VirtualWidth, ViewportConstants.VirtualHeight);

    // Semi-transparent dark overlay (70% black)
    SpriteBatch.Draw(_pixel, viewportBounds, Color.Black * OverlayOpacity);

    // Calculate menu position (center is 320, 180)
    var totalMenuHeight = MenuItemHeight * 3 + MenuItemSpacing * 2;
    var startY = 180 - totalMenuHeight / 2;
    const int centerX = 320;

    // Draw "PAUSED" header
    var headerRect = new Rectangle(centerX - 60, startY - 60, 120, 30);
    SpriteBatch.Draw(_pixel, headerRect, Color.White);

    // Draw menu items
    DrawMenuItem(centerX, startY, "Resume", PauseOption.Resume);
    DrawMenuItem(centerX, startY + MenuItemHeight + MenuItemSpacing, "Options", PauseOption.Options);
    DrawMenuItem(centerX, startY + (MenuItemHeight + MenuItemSpacing) * 2, "Quit to Menu", PauseOption.QuitToMenu);

    SpriteBatch.End();

    EndSceneDraw();
}
```

**New Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    var transform = GetReferenceToScreenTransform();
    SpriteBatch.Begin(transformMatrix: transform, samplerState: SamplerState.PointClamp);

    // Reference resolution: 1920x1080
    var viewportBounds = new Rectangle(0, 0, ViewportConstants.ReferenceWidth, ViewportConstants.ReferenceHeight);

    // Semi-transparent dark overlay (70% black)
    SpriteBatch.Draw(_pixel, viewportBounds, Color.Black * OverlayOpacity);

    // Calculate menu position (center is 960, 540 in reference coords)
    var totalMenuHeight = MenuItemHeight * 3 + MenuItemSpacing * 2;
    var startY = 540 - totalMenuHeight / 2;  // 180 * 3 = 540
    const int centerX = 960;  // 320 * 3

    // Draw "PAUSED" header (scaled 3x: 60*3=180, 120*3=360, 30*3=90)
    var headerRect = new Rectangle(centerX - 180, startY - 180, 360, 90);
    SpriteBatch.Draw(_pixel, headerRect, Color.White);

    // Draw menu items
    DrawMenuItem(centerX, startY, "Resume", PauseOption.Resume);
    DrawMenuItem(centerX, startY + MenuItemHeight + MenuItemSpacing, "Options", PauseOption.Options);
    DrawMenuItem(centerX, startY + (MenuItemHeight + MenuItemSpacing) * 2, "Quit to Menu", PauseOption.QuitToMenu);

    SpriteBatch.End();

    EndSceneDraw();
}
```

### 7.11.3 Update DrawMenuItem method

**Location:** Lines 158-178

**Old Code:**
```csharp
private void DrawMenuItem(int centerX, int y, string label, PauseOption option)
{
    var isSelected = _selectedOption == option;
    var rect = new Rectangle(centerX - MenuItemWidth / 2, y, MenuItemWidth, MenuItemHeight);

    // Border for selected item
    if (isSelected)
    {
        var borderRect = new Rectangle(rect.X - 3, rect.Y - 3, rect.Width + 6, rect.Height + 6);
        SpriteBatch.Draw(_pixel, borderRect, Color.Yellow);
    }

    // Item background
    var bgColor = isSelected ? new Color(60, 60, 80) : new Color(40, 40, 50);
    SpriteBatch.Draw(_pixel, rect, bgColor);

    // Item inner highlight (simulates text area)
    var innerRect = new Rectangle(rect.X + 10, rect.Y + 10, rect.Width - 20, rect.Height - 20);
    var innerColor = isSelected ? Color.White : Color.Gray;
    SpriteBatch.Draw(_pixel, innerRect, innerColor);
}
```

**New Code:**
```csharp
private void DrawMenuItem(int centerX, int y, string label, PauseOption option)
{
    var isSelected = _selectedOption == option;
    var rect = new Rectangle(centerX - MenuItemWidth / 2, y, MenuItemWidth, MenuItemHeight);

    // Border for selected item (scaled 3x: 3*3=9, 6*3=18)
    if (isSelected)
    {
        var borderRect = new Rectangle(rect.X - 9, rect.Y - 9, rect.Width + 18, rect.Height + 18);
        SpriteBatch.Draw(_pixel, borderRect, Color.Yellow);
    }

    // Item background
    var bgColor = isSelected ? new Color(60, 60, 80) : new Color(40, 40, 50);
    SpriteBatch.Draw(_pixel, rect, bgColor);

    // Item inner highlight (simulates text area, scaled 3x: 10*3=30, 20*3=60)
    var innerRect = new Rectangle(rect.X + 30, rect.Y + 30, rect.Width - 60, rect.Height - 60);
    var innerColor = isSelected ? Color.White : Color.Gray;
    SpriteBatch.Draw(_pixel, innerRect, innerColor);
}
```

### 7.11.4 Update ViewportConstants reference

**Location:** Top of file, ensure this using exists:

```csharp
using BeetWarriors.Viewport;
```

And update references from `ViewportConstants.VirtualWidth/Height` to `ViewportConstants.ReferenceWidth/Height`.

**Verification:**
- Build passes
- Pause overlay shows properly sized menu over gameplay

---

## Task 7.12: Update LevelUpOverlay for Reference Coordinates

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs`

**Current State:**
- Card: 140x200, spacing: 30
- Uses ViewportConstants.VirtualWidth/Height

**Changes Required:**

### 7.12.1 Update layout constants

**Location:** Lines 24-28

**Old Code:**
```csharp
// Layout constants
private const int CardCount = 3;
private const int CardWidth = 140;
private const int CardHeight = 200;
private const int CardSpacing = 30;
```

**New Code:**
```csharp
// Layout constants (scaled 3x for reference resolution)
private const int CardCount = 3;
private const int CardWidth = 420;   // 140 * 3
private const int CardHeight = 600;  // 200 * 3
private const int CardSpacing = 90;  // 30 * 3
```

### 7.12.2 Update Draw method

**Location:** Lines 97-133

**Old Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

    // Virtual resolution: 640x360
    var viewportBounds = new Rectangle(0, 0, ViewportConstants.VirtualWidth, ViewportConstants.VirtualHeight);

    // Dark overlay
    SpriteBatch.Draw(_pixel, viewportBounds, Color.Black * OverlayOpacity);

    // Draw "LEVEL UP!" header (center 320, quarter height 90)
    var headerRect = new Rectangle(320 - 80, 90, 160, 40);
    SpriteBatch.Draw(_pixel, headerRect, Color.Gold);

    // Calculate card positions (center is 320, 180)
    var totalWidth = CardCount * CardWidth + (CardCount - 1) * CardSpacing;
    var startX = (640 - totalWidth) / 2;
    var y = 180 - CardHeight / 2;

    // Draw upgrade cards
    for (int i = 0; i < CardCount; i++)
    {
        var x = startX + i * (CardWidth + CardSpacing);
        var isSelected = i == _selectedCardIndex;
        DrawUpgradeCard(x, y, _cards[i], isSelected);
    }

    // Draw selection hint at bottom (360 - 60 = 300)
    var hintRect = new Rectangle(320 - 100, 300, 200, 30);
    SpriteBatch.Draw(_pixel, hintRect, Color.DarkGray);

    SpriteBatch.End();

    EndSceneDraw();
}
```

**New Code:**
```csharp
public override void Draw(GameTime gameTime)
{
    BeginSceneDraw();

    var transform = GetReferenceToScreenTransform();
    SpriteBatch.Begin(transformMatrix: transform, samplerState: SamplerState.PointClamp);

    // Reference resolution: 1920x1080
    var viewportBounds = new Rectangle(0, 0, ViewportConstants.ReferenceWidth, ViewportConstants.ReferenceHeight);

    // Dark overlay
    SpriteBatch.Draw(_pixel, viewportBounds, Color.Black * OverlayOpacity);

    // Draw "LEVEL UP!" header (scaled 3x: 320*3=960, 80*3=240, 90*3=270, 160*3=480, 40*3=120)
    var headerRect = new Rectangle(960 - 240, 270, 480, 120);
    SpriteBatch.Draw(_pixel, headerRect, Color.Gold);

    // Calculate card positions (center is 960, 540 in reference coords)
    var totalWidth = CardCount * CardWidth + (CardCount - 1) * CardSpacing;
    var startX = (1920 - totalWidth) / 2;
    var y = 540 - CardHeight / 2;  // 180 * 3 = 540

    // Draw upgrade cards
    for (int i = 0; i < CardCount; i++)
    {
        var x = startX + i * (CardWidth + CardSpacing);
        var isSelected = i == _selectedCardIndex;
        DrawUpgradeCard(x, y, _cards[i], isSelected);
    }

    // Draw selection hint at bottom (scaled 3x: 300*3=900, 100*3=300, 200*3=600, 30*3=90)
    var hintRect = new Rectangle(960 - 300, 900, 600, 90);
    SpriteBatch.Draw(_pixel, hintRect, Color.DarkGray);

    SpriteBatch.End();

    EndSceneDraw();
}
```

### 7.12.3 Update DrawUpgradeCard method

**Location:** Lines 135-171

**Old Code:**
```csharp
private void DrawUpgradeCard(int x, int y, UpgradeCard card, bool isSelected)
{
    // Card scaling for selection
    var scale = isSelected ? 1.1f : 1.0f;
    var scaledWidth = (int)(CardWidth * scale);
    var scaledHeight = (int)(CardHeight * scale);
    var offsetX = (scaledWidth - CardWidth) / 2;
    var offsetY = (scaledHeight - CardHeight) / 2;

    var rect = new Rectangle(x - offsetX, y - offsetY, scaledWidth, scaledHeight);

    // Selection glow/border
    if (isSelected)
    {
        var glowRect = new Rectangle(rect.X - 4, rect.Y - 4, rect.Width + 8, rect.Height + 8);
        SpriteBatch.Draw(_pixel, glowRect, Color.Yellow);
    }

    // Card background
    SpriteBatch.Draw(_pixel, rect, new Color(30, 30, 40));

    // Card border
    var borderThickness = isSelected ? 3 : 2;
    DrawRectBorder(rect, card.AccentColor, borderThickness);

    // Card icon area (top portion)
    var iconRect = new Rectangle(rect.X + 20, rect.Y + 20, rect.Width - 40, (int)(rect.Height * 0.5f));
    SpriteBatch.Draw(_pixel, iconRect, card.AccentColor * 0.5f);

    // Card title area (middle)
    var titleRect = new Rectangle(rect.X + 10, rect.Y + (int)(rect.Height * 0.55f), rect.Width - 20, 30);
    SpriteBatch.Draw(_pixel, titleRect, Color.White);

    // Card description area (bottom)
    var descRect = new Rectangle(rect.X + 10, rect.Y + (int)(rect.Height * 0.75f), rect.Width - 20, 25);
    SpriteBatch.Draw(_pixel, descRect, Color.LightGray);
}
```

**New Code:**
```csharp
private void DrawUpgradeCard(int x, int y, UpgradeCard card, bool isSelected)
{
    // Card scaling for selection
    var scale = isSelected ? 1.1f : 1.0f;
    var scaledWidth = (int)(CardWidth * scale);
    var scaledHeight = (int)(CardHeight * scale);
    var offsetX = (scaledWidth - CardWidth) / 2;
    var offsetY = (scaledHeight - CardHeight) / 2;

    var rect = new Rectangle(x - offsetX, y - offsetY, scaledWidth, scaledHeight);

    // Selection glow/border (scaled 3x: 4*3=12, 8*3=24)
    if (isSelected)
    {
        var glowRect = new Rectangle(rect.X - 12, rect.Y - 12, rect.Width + 24, rect.Height + 24);
        SpriteBatch.Draw(_pixel, glowRect, Color.Yellow);
    }

    // Card background
    SpriteBatch.Draw(_pixel, rect, new Color(30, 30, 40));

    // Card border (scaled 3x: 3*3=9, 2*3=6)
    var borderThickness = isSelected ? 9 : 6;
    DrawRectBorder(rect, card.AccentColor, borderThickness);

    // Card icon area (top portion, scaled 3x: 20*3=60, 40*3=120)
    var iconRect = new Rectangle(rect.X + 60, rect.Y + 60, rect.Width - 120, (int)(rect.Height * 0.5f));
    SpriteBatch.Draw(_pixel, iconRect, card.AccentColor * 0.5f);

    // Card title area (middle, scaled 3x: 10*3=30, 20*3=60, 30*3=90)
    var titleRect = new Rectangle(rect.X + 30, rect.Y + (int)(rect.Height * 0.55f), rect.Width - 60, 90);
    SpriteBatch.Draw(_pixel, titleRect, Color.White);

    // Card description area (bottom, scaled 3x: 25*3=75)
    var descRect = new Rectangle(rect.X + 30, rect.Y + (int)(rect.Height * 0.75f), rect.Width - 60, 75);
    SpriteBatch.Draw(_pixel, descRect, Color.LightGray);
}
```

### 7.12.4 Update ViewportConstants reference

**Location:** Top of file, ensure this using exists:

```csharp
using BeetWarriors.Viewport;
```

And update references from `ViewportConstants.VirtualWidth/Height` to `ViewportConstants.ReferenceWidth/Height`.

**Verification:**
- Build passes
- Level up overlay shows properly sized upgrade cards

---

## Task 7.13: Update Player Entity for Reference Scale

**File:** `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Entities/Player.cs`

**Current State:**
- MoveSpeed: 150
- HitboxRadius: 12

**Changes Required:**

### 7.13.1 Update MoveSpeed

**Location:** Line 16

**Old Code:**
```csharp
public float MoveSpeed { get; set; } = 150f; // pixels per second
```

**New Code:**
```csharp
public float MoveSpeed { get; set; } = 450f; // pixels per second (150 * 3 for reference scale)
```

### 7.13.2 Update HitboxRadius

**Location:** Line 25 (in constructor)

**Old Code:**
```csharp
public Player()
{
    HitboxRadius = 12f;
}
```

**New Code:**
```csharp
public Player()
{
    HitboxRadius = 36f;  // 12 * 3 for reference scale
}
```

**Verification:**
- Build passes
- Player moves at same visual speed as before
- Player collision detection works correctly

---

## Verification Checklist

After completing all tasks:

- [ ] `dotnet build` passes with no errors
- [ ] `dotnet run --project src/BeetWarriors` launches successfully
- [ ] Boot scene: Logo is centered and properly sized
- [ ] Main menu: Menu items are centered and properly sized
- [ ] Character select: Character boxes are properly sized and spaced
- [ ] Options: Tabs and settings rows display correctly
- [ ] Game over: Stats panel and buttons display correctly
- [ ] Pause overlay: Menu appears centered over gameplay
- [ ] Level up overlay: Cards display at proper size
- [ ] Player movement feels identical to before (450 vs 150 at 3x scale)
- [ ] Test at 1280x720 window size
- [ ] Test at 1920x1080 window size
- [ ] Test at 2560x1440 window size
- [ ] Test F11 display mode cycling
- [ ] Verify letterboxing works on non-16:9 displays

---

## Rollback Plan

If issues are encountered:

1. All changes are in separate files - can be reverted individually
2. Key calculation: All coordinates multiply by 3 (LegacyToReferenceScale)
3. If visual issues occur, verify `GetReferenceToScreenTransform()` is being used in SpriteBatch.Begin()
4. If player feels too fast/slow, verify MoveSpeed is 450 and world bounds are 6000x3372

---

## Notes

- The 3x scale factor comes from: 1920/640 = 3 and 1080/360 = 3
- All pixel dimensions scale by 3
- Movement speeds scale by 3 (to maintain same visual speed)
- World bounds scale by 3 (to maintain same gameplay area)
- Transform matrix handles the actual screen scaling
