# Playbook: BitmapFont Integration (Phase 2.10)

**Date**: 2026-01-18
**Feature**: SpriteFont Text Rendering with FiraCode
**Dependencies**: ui-system HUD framework (complete), debug console (complete)

## Overview

Replace all placeholder rectangle-based text rendering with actual MonoGame SpriteFont rendering using FiraCode monospace font. This will enable proper text display in:
- HUD (level text, timer, kills)
- Damage numbers (floating combat numbers)
- Debug console (input, output, cursor)
- Level-up overlay (header, cards, buttons)
- Upgrade cards (name, description, badges)

FiraCode is chosen for its monospace nature (good for debug console) and excellent readability at small sizes.

## Current State Analysis

### Files Using Placeholder Text Rendering

| File | Text Elements | Current Implementation |
|------|--------------|------------------------|
| `TextElement.cs` | HUD text (level, timer, kills) | Draws colored rectangles proportional to text length |
| `DamageNumberManager.cs` | Floating damage numbers | Draws rectangles based on digit count |
| `DebugConsole.cs` | Console input/output | Draws rectangles for each character |
| `UpgradeCard.cs` | Card name, description, badges | Draws rectangles for text placeholders |
| `LevelUpOverlay.cs` | Header, buttons, hints | Draws rectangles for text areas |
| `HUDManager.cs` | Uses TextElement | Inherits TextElement behavior |

### Key Constants to Update

- `DebugConsole`: `CharWidth = 12`, `LineHeight = 24`
- `DamageNumberManager`: `CharWidth = 10`, `CharHeight = 16`
- `TextElement`: `CharacterWidth = 12`, `CharacterHeight = 20`
- `UpgradeCard`: Uses `12 * text.Length` for measurement

---

## Task 1: Create SpriteFont Definition Files

Create .spritefont XML definition files for different text sizes.

### File: `src/BeetWarriors/Content/Fonts/FiraCode_12.spritefont`

```xml
<?xml version="1.0" encoding="utf-8"?>
<!--
This file contains an XML description of a font, and will be read by the XNA
Framework Content Pipeline. Follow the comments to customize the appearance
of the font in your game, and to change the characters which are available to draw
with.
-->
<XnaContent xmlns:Graphics="Microsoft.Xna.Framework.Content.Pipeline.Graphics">
  <Asset Type="Graphics:FontDescription">
    <!--
    Modify this string to change the font that will be imported.
    FiraCode is a monospace font ideal for code/debug text.
    On Linux: May need full path or installation of fonts-firacode package.
    -->
    <FontName>Fira Code</FontName>

    <!-- Size of the font in points. 12pt for small UI text. -->
    <Size>12</Size>

    <!-- Spacing (in pixels) to add between characters. -->
    <Spacing>0</Spacing>

    <!-- Whether kerning information should be used. Monospace fonts typically don't use kerning. -->
    <UseKerning>false</UseKerning>

    <!-- Style of font: Regular, Bold, Italic, or combinations. -->
    <Style>Regular</Style>

    <!--
    If you uncomment this line, the default character will be substituted for characters
    that are not included in the font.
    -->
    <DefaultCharacter>*</DefaultCharacter>

    <!--
    CharacterRegions control what letters are available in the font. Every
    character from Start to End will be built and made available for drawing.
    -->
    <CharacterRegions>
      <CharacterRegion>
        <Start>&#32;</Start>
        <End>&#126;</End>
      </CharacterRegion>
    </CharacterRegions>
  </Asset>
</XnaContent>
```

### File: `src/BeetWarriors/Content/Fonts/FiraCode_16.spritefont`

Same as above but with `<Size>16</Size>` for normal text.

### File: `src/BeetWarriors/Content/Fonts/FiraCode_20.spritefont`

Same as above but with `<Size>20</Size>` for large text.

### File: `src/BeetWarriors/Content/Fonts/FiraCode_28.spritefont`

Same as above but with `<Size>28</Size>` for titles.

---

## Task 2: Update Content Pipeline

### File: `src/BeetWarriors/Content/Content.mgcb`

Add at end of file:

```
#begin Fonts/FiraCode_12.spritefont
/importer:FontDescriptionImporter
/processor:FontDescriptionProcessor
/processorParam:PremultiplyAlpha=True
/processorParam:TextureFormat=Compressed
/build:Fonts/FiraCode_12.spritefont

#begin Fonts/FiraCode_16.spritefont
/importer:FontDescriptionImporter
/processor:FontDescriptionProcessor
/processorParam:PremultiplyAlpha=True
/processorParam:TextureFormat=Compressed
/build:Fonts/FiraCode_16.spritefont

#begin Fonts/FiraCode_20.spritefont
/importer:FontDescriptionImporter
/processor:FontDescriptionProcessor
/processorParam:PremultiplyAlpha=True
/processorParam:TextureFormat=Compressed
/build:Fonts/FiraCode_20.spritefont

#begin Fonts/FiraCode_28.spritefont
/importer:FontDescriptionImporter
/processor:FontDescriptionProcessor
/processorParam:PremultiplyAlpha=True
/processorParam:TextureFormat=Compressed
/build:Fonts/FiraCode_28.spritefont
```

**Note**: Create the `src/BeetWarriors/Content/Fonts/` directory first.

---

## Task 3: Create FontManager Class

### File: `src/BeetWarriors/UI/FontManager.cs`

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Content;
using Microsoft.Xna.Framework.Graphics;

namespace BeetWarriors.UI;

/// <summary>
/// Font size categories for UI text rendering.
/// </summary>
public enum FontSize
{
    /// <summary>Small text (12pt) - damage numbers, tooltips.</summary>
    Small,
    /// <summary>Normal text (16pt) - UI labels, HUD text.</summary>
    Normal,
    /// <summary>Large text (20pt) - important labels, headers.</summary>
    Large,
    /// <summary>Title text (28pt) - screen headers like "LEVEL UP!".</summary>
    Title
}

/// <summary>
/// Centralized font management for the UI system.
/// Loads and provides access to SpriteFonts at different sizes.
/// </summary>
public static class FontManager
{
    private static SpriteFont? _smallFont;
    private static SpriteFont? _normalFont;
    private static SpriteFont? _largeFont;
    private static SpriteFont? _titleFont;

    private static bool _isInitialized;

    /// <summary>
    /// Gets whether the FontManager has been initialized.
    /// </summary>
    public static bool IsInitialized => _isInitialized;

    /// <summary>
    /// Gets the small font (12pt).
    /// </summary>
    public static SpriteFont SmallFont => _smallFont ?? throw new InvalidOperationException("FontManager not initialized");

    /// <summary>
    /// Gets the normal font (16pt).
    /// </summary>
    public static SpriteFont NormalFont => _normalFont ?? throw new InvalidOperationException("FontManager not initialized");

    /// <summary>
    /// Gets the large font (20pt).
    /// </summary>
    public static SpriteFont LargeFont => _largeFont ?? throw new InvalidOperationException("FontManager not initialized");

    /// <summary>
    /// Gets the title font (28pt).
    /// </summary>
    public static SpriteFont TitleFont => _titleFont ?? throw new InvalidOperationException("FontManager not initialized");

    /// <summary>
    /// Initialize the FontManager by loading all fonts.
    /// Call this from Game1.LoadContent().
    /// </summary>
    /// <param name="content">Content manager for loading fonts.</param>
    public static void Initialize(ContentManager content)
    {
        if (_isInitialized) return;

        _smallFont = content.Load<SpriteFont>("Fonts/FiraCode_12");
        _normalFont = content.Load<SpriteFont>("Fonts/FiraCode_16");
        _largeFont = content.Load<SpriteFont>("Fonts/FiraCode_20");
        _titleFont = content.Load<SpriteFont>("Fonts/FiraCode_28");

        _isInitialized = true;
    }

    /// <summary>
    /// Gets a font by size category.
    /// </summary>
    /// <param name="size">The font size category.</param>
    /// <returns>The corresponding SpriteFont.</returns>
    public static SpriteFont GetFont(FontSize size)
    {
        return size switch
        {
            FontSize.Small => SmallFont,
            FontSize.Normal => NormalFont,
            FontSize.Large => LargeFont,
            FontSize.Title => TitleFont,
            _ => NormalFont
        };
    }

    /// <summary>
    /// Measures the size of a string in pixels.
    /// </summary>
    /// <param name="text">The text to measure.</param>
    /// <param name="size">The font size to use.</param>
    /// <returns>The size of the text in pixels.</returns>
    public static Vector2 MeasureString(string text, FontSize size = FontSize.Normal)
    {
        if (!_isInitialized || string.IsNullOrEmpty(text))
            return Vector2.Zero;

        return GetFont(size).MeasureString(text);
    }

    /// <summary>
    /// Measures the size of a string with a scale factor.
    /// </summary>
    /// <param name="text">The text to measure.</param>
    /// <param name="size">The font size to use.</param>
    /// <param name="scale">Scale factor to apply.</param>
    /// <returns>The scaled size of the text in pixels.</returns>
    public static Vector2 MeasureString(string text, FontSize size, float scale)
    {
        return MeasureString(text, size) * scale;
    }

    /// <summary>
    /// Draws text using the specified font size.
    /// </summary>
    /// <param name="spriteBatch">SpriteBatch (must be already begun).</param>
    /// <param name="text">The text to draw.</param>
    /// <param name="position">Position in pixels.</param>
    /// <param name="color">Text color.</param>
    /// <param name="size">Font size category.</param>
    public static void DrawString(SpriteBatch spriteBatch, string text, Vector2 position, Color color, FontSize size = FontSize.Normal)
    {
        if (!_isInitialized || string.IsNullOrEmpty(text)) return;

        spriteBatch.DrawString(GetFont(size), text, position, color);
    }

    /// <summary>
    /// Draws text with a scale factor.
    /// </summary>
    /// <param name="spriteBatch">SpriteBatch (must be already begun).</param>
    /// <param name="text">The text to draw.</param>
    /// <param name="position">Position in pixels.</param>
    /// <param name="color">Text color.</param>
    /// <param name="size">Font size category.</param>
    /// <param name="scale">Scale factor.</param>
    public static void DrawString(SpriteBatch spriteBatch, string text, Vector2 position, Color color, FontSize size, float scale)
    {
        if (!_isInitialized || string.IsNullOrEmpty(text)) return;

        spriteBatch.DrawString(GetFont(size), text, position, color, 0f, Vector2.Zero, scale, SpriteEffects.None, 0f);
    }

    /// <summary>
    /// Draws text centered at a position.
    /// </summary>
    /// <param name="spriteBatch">SpriteBatch (must be already begun).</param>
    /// <param name="text">The text to draw.</param>
    /// <param name="centerPosition">Center position in pixels.</param>
    /// <param name="color">Text color.</param>
    /// <param name="size">Font size category.</param>
    public static void DrawStringCentered(SpriteBatch spriteBatch, string text, Vector2 centerPosition, Color color, FontSize size = FontSize.Normal)
    {
        if (!_isInitialized || string.IsNullOrEmpty(text)) return;

        var textSize = MeasureString(text, size);
        var offset = textSize / 2f;
        spriteBatch.DrawString(GetFont(size), text, centerPosition - offset, color);
    }

    /// <summary>
    /// Draws text right-aligned at a position.
    /// </summary>
    /// <param name="spriteBatch">SpriteBatch (must be already begun).</param>
    /// <param name="text">The text to draw.</param>
    /// <param name="rightPosition">Right edge position in pixels.</param>
    /// <param name="color">Text color.</param>
    /// <param name="size">Font size category.</param>
    public static void DrawStringRight(SpriteBatch spriteBatch, string text, Vector2 rightPosition, Color color, FontSize size = FontSize.Normal)
    {
        if (!_isInitialized || string.IsNullOrEmpty(text)) return;

        var textSize = MeasureString(text, size);
        var position = new Vector2(rightPosition.X - textSize.X, rightPosition.Y);
        spriteBatch.DrawString(GetFont(size), text, position, color);
    }

    /// <summary>
    /// Draws text with a drop shadow for better readability.
    /// </summary>
    /// <param name="spriteBatch">SpriteBatch (must be already begun).</param>
    /// <param name="text">The text to draw.</param>
    /// <param name="position">Position in pixels.</param>
    /// <param name="color">Text color.</param>
    /// <param name="shadowColor">Shadow color (typically dark with alpha).</param>
    /// <param name="shadowOffset">Shadow offset in pixels.</param>
    /// <param name="size">Font size category.</param>
    public static void DrawStringWithShadow(SpriteBatch spriteBatch, string text, Vector2 position, Color color, Color shadowColor, Vector2 shadowOffset, FontSize size = FontSize.Normal)
    {
        if (!_isInitialized || string.IsNullOrEmpty(text)) return;

        var font = GetFont(size);
        spriteBatch.DrawString(font, text, position + shadowOffset, shadowColor);
        spriteBatch.DrawString(font, text, position, color);
    }

    /// <summary>
    /// Clean up resources. Called on game shutdown.
    /// </summary>
    public static void Dispose()
    {
        // SpriteFonts are managed by ContentManager, no explicit disposal needed
        _smallFont = null;
        _normalFont = null;
        _largeFont = null;
        _titleFont = null;
        _isInitialized = false;
    }
}
```

---

## Task 4: Initialize FontManager in Game1

### File: `src/BeetWarriors/Game1.cs`

Add to LoadContent() method, after Content.RootDirectory setup:

```csharp
// Initialize the font manager for UI text rendering
BeetWarriors.UI.FontManager.Initialize(Content);
```

---

## Task 5: Update TextElement to Use Font

### File: `src/BeetWarriors/UI/TextElement.cs`

Replace the existing file contents:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;

namespace BeetWarriors.UI;

/// <summary>
/// A text display UI element.
/// Uses FontManager for actual text rendering.
/// </summary>
public class TextElement : UIElement
{
    /// <summary>
    /// The text string to display.
    /// </summary>
    public string Text { get; set; } = "";

    /// <summary>
    /// Scale factor for the text.
    /// </summary>
    public float Scale { get; set; } = 1f;

    /// <summary>
    /// Font size category to use.
    /// </summary>
    public FontSize FontSize { get; set; } = FontSize.Normal;

    /// <summary>
    /// Horizontal alignment of the text within its bounds.
    /// </summary>
    public TextAlignment Alignment { get; set; } = TextAlignment.Left;

    /// <summary>
    /// Whether to draw a drop shadow for better readability.
    /// </summary>
    public bool UseShadow { get; set; } = false;

    /// <summary>
    /// Shadow color (when UseShadow is true).
    /// </summary>
    public Color ShadowColor { get; set; } = new Color(0, 0, 0, 128);

    /// <summary>
    /// Shadow offset in pixels (when UseShadow is true).
    /// </summary>
    public Vector2 ShadowOffset { get; set; } = new Vector2(2, 2);

    public TextElement()
    {
        Color = Color.White;
    }

    /// <summary>
    /// Gets the measured width of the current text in reference pixels.
    /// </summary>
    public int MeasuredWidth
    {
        get
        {
            if (!FontManager.IsInitialized || string.IsNullOrEmpty(Text))
                return 0;
            return (int)(FontManager.MeasureString(Text, FontSize).X * Scale);
        }
    }

    /// <summary>
    /// Gets the measured height of the text in reference pixels.
    /// </summary>
    public int MeasuredHeight
    {
        get
        {
            if (!FontManager.IsInitialized || string.IsNullOrEmpty(Text))
                return 0;
            return (int)(FontManager.MeasureString(Text, FontSize).Y * Scale);
        }
    }

    public override void Draw(SpriteBatch spriteBatch, Texture2D pixel)
    {
        if (!IsVisible || string.IsNullOrEmpty(Text)) return;

        // Fall back to placeholder if fonts not loaded
        if (!FontManager.IsInitialized)
        {
            DrawPlaceholder(spriteBatch, pixel);
            return;
        }

        // Calculate position based on alignment
        Vector2 drawPosition = Position;
        var textSize = FontManager.MeasureString(Text, FontSize) * Scale;

        switch (Alignment)
        {
            case TextAlignment.Center:
                drawPosition.X -= textSize.X / 2;
                break;
            case TextAlignment.Right:
                drawPosition.X -= textSize.X;
                break;
        }

        // Draw with optional shadow
        if (UseShadow)
        {
            FontManager.DrawString(spriteBatch, Text, drawPosition + ShadowOffset, ShadowColor, FontSize, Scale);
        }

        FontManager.DrawString(spriteBatch, Text, drawPosition, Color, FontSize, Scale);
    }

    /// <summary>
    /// Fallback placeholder rendering when fonts are not loaded.
    /// </summary>
    private void DrawPlaceholder(SpriteBatch spriteBatch, Texture2D pixel)
    {
        // Approximate placeholder size
        int charWidth = FontSize switch
        {
            FontSize.Small => 8,
            FontSize.Normal => 10,
            FontSize.Large => 13,
            FontSize.Title => 18,
            _ => 10
        };
        int charHeight = FontSize switch
        {
            FontSize.Small => 12,
            FontSize.Normal => 16,
            FontSize.Large => 20,
            FontSize.Title => 28,
            _ => 16
        };

        int textWidth = (int)(Text.Length * charWidth * Scale);
        int textHeight = (int)(charHeight * Scale);

        int x = (int)Position.X;
        int y = (int)Position.Y;

        switch (Alignment)
        {
            case TextAlignment.Center:
                x -= textWidth / 2;
                break;
            case TextAlignment.Right:
                x -= textWidth;
                break;
        }

        var textRect = new Rectangle(x, y, textWidth, textHeight);
        spriteBatch.Draw(pixel, textRect, Color);
    }
}

/// <summary>
/// Text alignment options.
/// </summary>
public enum TextAlignment
{
    Left,
    Center,
    Right
}
```

---

## Task 6: Update DamageNumberManager for Font Rendering

### File: `src/BeetWarriors/UI/DamageNumberManager.cs`

Update the Draw method to use FontManager:

```csharp
// Add at top of file:
using BeetWarriors.UI;

// Replace the Draw method:
/// <summary>
/// Draw all active damage numbers.
/// Call this with world-space transform applied.
/// </summary>
/// <param name="spriteBatch">SpriteBatch (must be already begun with world transform).</param>
public void Draw(SpriteBatch spriteBatch)
{
    if (!IsInitialized) return;

    for (int i = 0; i < MaxNumbers; i++)
    {
        if (!_numbers[i].IsActive) continue;

        ref var num = ref _numbers[i];

        string text = num.Value.ToString();

        // Apply alpha to color
        var color = num.Color * num.Alpha;

        // Calculate position (centered on the number's position)
        Vector2 textSize;
        if (FontManager.IsInitialized)
        {
            textSize = FontManager.MeasureString(text, FontSize.Normal) * num.Scale;
        }
        else
        {
            // Fallback measurement
            textSize = new Vector2(text.Length * CharWidth * num.Scale, CharHeight * num.Scale);
        }

        Vector2 drawPosition = num.Position - textSize / 2f;

        if (FontManager.IsInitialized)
        {
            // Draw with shadow for better visibility
            FontManager.DrawString(spriteBatch, text, drawPosition + new Vector2(1, 1), Color.Black * (num.Alpha * 0.5f), FontSize.Normal, num.Scale);
            FontManager.DrawString(spriteBatch, text, drawPosition, color, FontSize.Normal, num.Scale);
        }
        else
        {
            // Fallback to placeholder rectangle
            int x = (int)drawPosition.X;
            int y = (int)drawPosition.Y;
            var textRect = new Rectangle(x, y, (int)textSize.X, (int)textSize.Y);
            spriteBatch.Draw(_pixel, textRect, color);
        }
    }
}
```

---

## Task 7: Update DebugConsole for Font Rendering

### File: `src/BeetWarriors/Debug/DebugConsole.cs`

Update the drawing methods to use FontManager. Replace `DrawText` method and update `Draw`:

```csharp
// Add using at top (inside #if DEBUG):
using BeetWarriors.UI;

// Replace the DrawText method:
/// <summary>
/// Draw text using the font system.
/// </summary>
private static void DrawText(SpriteBatch spriteBatch, string text, int x, int y, Color color)
{
    if (string.IsNullOrEmpty(text))
        return;

    if (FontManager.IsInitialized)
    {
        FontManager.DrawString(spriteBatch, text, new Vector2(x, y), color, FontSize.Normal);
    }
    else
    {
        // Fallback: Draw rectangles for each character
        int charX = x;
        foreach (char c in text)
        {
            if (c != ' ')
            {
                var charRect = new Rectangle(charX, y + 4, CharWidth - 2, LineHeight - 8);
                spriteBatch.Draw(_pixel, charRect, color);
            }
            charX += CharWidth;
        }
    }
}

// Update cursor positioning in Draw method - replace cursor drawing section:
// Draw blinking cursor
if (_cursorVisible)
{
    int cursorX;
    if (FontManager.IsInitialized)
    {
        // Measure actual text width for accurate cursor position
        var textSize = FontManager.MeasureString(inputDisplay, FontSize.Normal);
        cursorX = Padding + (int)textSize.X;
    }
    else
    {
        cursorX = Padding + inputDisplay.Length * CharWidth;
    }
    var cursorRect = new Rectangle(cursorX, inputY, 2, LineHeight);
    spriteBatch.Draw(_pixel, cursorRect, Color.LightGreen);
}
```

---

## Task 8: Update UpgradeCard for Font Rendering

### File: `src/BeetWarriors/UI/UpgradeCard.cs`

Update the `DrawContent` method to use FontManager. Replace text rendering sections:

```csharp
// Add import at top:
using BeetWarriors.UI;

// Update MeasureText method:
private int MeasureText(string text, float scale = 1f)
{
    if (FontManager.IsInitialized)
    {
        return (int)(FontManager.MeasureString(text, FontSize.Normal).X * scale);
    }
    // Fallback: approximate 12 pixels per character
    return (int)(text.Length * 12 * scale);
}

// In DrawContent, replace name text drawing:
// Name (use Large font for card name)
int nameY = badgeY + 40;
if (FontManager.IsInitialized)
{
    var nameSize = FontManager.MeasureString(_option.Name, FontSize.Large);
    var namePos = new Vector2(bounds.X + (bounds.Width - nameSize.X) / 2, nameY);
    FontManager.DrawStringWithShadow(SpriteBatch, _option.Name, namePos, Color.White, Color.Black * 0.5f, new Vector2(1, 1), FontSize.Large);
}
else
{
    // Fallback placeholder
    int nameWidth = MeasureText(_option.Name);
    int nameX = bounds.X + (bounds.Width - nameWidth) / 2;
    var nameRect = new Rectangle(nameX, nameY, nameWidth, 28);
    spriteBatch.Draw(pixel, nameRect, Color.White);
}

// In DrawContent, replace description text drawing:
// Description (use Small font, may need word wrap)
int descY = nameY + 44;
if (FontManager.IsInitialized)
{
    // Simple centered description (word wrap can be added later)
    var descSize = FontManager.MeasureString(_option.Description, FontSize.Small);
    float scale = Math.Min(1f, (float)(contentWidth - 16) / descSize.X); // Scale down if needed
    var descPos = new Vector2(bounds.X + (bounds.Width - descSize.X * scale) / 2, descY);
    FontManager.DrawString(SpriteBatch, _option.Description, descPos, Color.LightGray, FontSize.Small, scale);
}
else
{
    // Fallback placeholder
    int descWidth = contentWidth - 16;
    int descHeight = 60;
    int descX = bounds.X + (bounds.Width - descWidth) / 2;
    var descRect = new Rectangle(descX, descY, descWidth, descHeight);
    spriteBatch.Draw(pixel, descRect, Color.LightGray * 0.8f);
}

// Similar updates for badge text rendering in DrawBadge and DrawLevelBadge methods
```

---

## Task 9: Update LevelUpOverlay for Font Rendering

### File: `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs`

Update header and button text rendering:

```csharp
// Add using at top:
using BeetWarriors.UI;

// In DrawHeader, replace "LEVEL UP!" text placeholder:
// "LEVEL UP!" text
if (FontManager.IsInitialized)
{
    FontManager.DrawStringCentered(SpriteBatch, "LEVEL UP!", new Vector2(centerX, headerRect.Y + 40), Color.Gold * alpha, FontSize.Title);
    FontManager.DrawStringCentered(SpriteBatch, $"Level {_playerLevel}", new Vector2(centerX, headerRect.Y + 75), Color.White * alpha, FontSize.Large);
}
else
{
    // Fallback placeholders
    int textWidth = 200;
    int textHeight = 40;
    var textRect = new Rectangle(centerX - textWidth / 2, headerRect.Y + 20, textWidth, textHeight);
    SpriteBatch.Draw(_pixel, textRect, Color.Gold * alpha);

    string levelText = $"Level {_playerLevel}";
    int levelWidth = levelText.Length * 16;
    var levelRect = new Rectangle(centerX - levelWidth / 2, headerRect.Y + 65, levelWidth, 24);
    SpriteBatch.Draw(_pixel, levelRect, Color.White * alpha);
}

// Update DrawRerollButton and DrawSkipButton methods similarly
// Replace text placeholder rectangles with FontManager.DrawStringCentered calls
```

---

## Task 10: Build and Test

### Build Commands

```bash
# Navigate to engine directory
cd /home/a/Work/beet-warriors/engine

# Create Fonts directory
mkdir -p src/BeetWarriors/Content/Fonts

# Build (will also build content pipeline)
dotnet build

# Run game
dotnet run --project src/BeetWarriors
```

### Verification Checklist

1. **Build succeeds** without errors
2. **HUD text** displays correctly:
   - Level text (e.g., "Lv.1")
   - Timer (e.g., "00:00")
   - Kill counter (e.g., "Kills: 0")
3. **Damage numbers** show actual digits when enemies take damage
4. **Debug console** (press ~) displays:
   - Readable input text
   - Readable output log
   - Cursor in correct position
5. **Level-up overlay** (level up to see):
   - "LEVEL UP!" header text
   - Card names and descriptions
   - Button labels (Reroll, Skip)
6. **Text scales** correctly at different window sizes

---

## Font Installation Notes

### Linux (Arch/Manjaro)
```bash
# Install FiraCode font
sudo pacman -S ttf-fira-code
```

### Linux (Debian/Ubuntu)
```bash
sudo apt install fonts-firacode
```

### Alternative: Use Liberation Mono
If FiraCode is not available, update the .spritefont files to use:
```xml
<FontName>Liberation Mono</FontName>
```

Or use the system's default monospace font:
```xml
<FontName>Monospace</FontName>
```

---

## Acceptance Criteria

- [ ] FiraCode SpriteFont files added to Content pipeline (4 sizes)
- [ ] FontManager class provides centralized font access
- [ ] TextElement uses real font rendering with fallback
- [ ] DamageNumberManager displays actual number digits
- [ ] DebugConsole is fully readable with proper cursor placement
- [ ] UpgradeCard displays name, description, and badge text
- [ ] LevelUpOverlay displays header and button text
- [ ] HUDManager text (via TextElement) renders correctly
- [ ] Text has drop shadows for readability
- [ ] Fallback to rectangles works when fonts unavailable
- [ ] No build errors
- [ ] Game runs without crashes

---

## Troubleshooting

### Font not found during build
1. Verify FiraCode is installed system-wide
2. Try using full path in .spritefont: `/usr/share/fonts/TTF/FiraCode-Regular.ttf`
3. Fall back to "Liberation Mono" or "Monospace" if FiraCode unavailable

### Text appears blurry
- Ensure `SamplerState.PointClamp` is used in SpriteBatch.Begin()
- Verify integer scaling in ViewportManager

### Text too small/large
- Adjust FontSize enum usage in each component
- Consider screen resolution and reference coordinate scaling
