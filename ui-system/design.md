# UI System - Design Specification

## Overview

The UI system handles all user interface elements: HUD overlay, level-up screen, damage numbers, menus, and feedback indicators. This is separate from the rendering system (which handles sprites and shaders) - the UI system focuses on information display and player interaction.

## Requirements

### Functional Requirements

1. **HUD Overlay (In-Game)**
   - Weapon slots (up to 6 active weapons with icons)
   - Passive slots (up to 6 passives with icons and levels)
   - XP bar with current level
   - HP bar (current/max)
   - Run timer (MM:SS format)
   - Kill counter
   - Boss health bar (during boss fights)

2. **Level-Up Overlay**
   - Pause gameplay while visible
   - Display 3-4 upgrade options as cards
   - Show weapon/passive name, icon, description
   - Show current level → next level for upgrades
   - Reroll button with remaining count
   - Banish indicator with remaining count
   - Skip option with XP bonus indicator
   - Navigation highlight on selected option

3. **Floating Damage Numbers**
   - Spawn at damage location
   - Float upward and fade out
   - Color-coded: white (normal), yellow (crit), red (player damage)
   - Scale based on damage amount
   - Stack or spread when many numbers at same location

4. **XP Pickup Indicators**
   - Small "+5", "+10" numbers when collecting XP
   - Green color, smaller than damage numbers
   - Brief duration, fast fade

5. **Death Screen**
   - Display run statistics
   - Time survived, level reached, kills
   - Weapons and passives used
   - Gold earned
   - Continue button to main menu

6. **Main Menu**
   - Play button (start run)
   - Character select
   - PowerUp shop (meta upgrades)
   - Achievements
   - Settings
   - Quit

7. **Pause Menu**
   - Resume
   - Settings
   - Quit to menu

8. **Notifications**
   - Evolution fanfare with weapon icon
   - Achievement unlocked popup
   - Character unlocked popup

### Non-Functional Requirements

- UI elements readable at all supported resolutions
- Smooth animations for transitions
- Consistent visual style
- Accessible text sizing

## Technical Design

### UI Layers

```csharp
enum UILayer
{
    HUD,            // Always visible during gameplay
    Overlay,        // Level-up, pause menu (above HUD)
    Modal,          // Confirmations, notifications
    Transition,     // Screen transitions, fades
}
```

### HUD Layout

```
+------------------------------------------+
| [W1][W2][W3][W4][W5][W6]  ⏱ 12:34  💀1234 |
| [P1][P2][P3][P4][P5][P6]                  |
|                                          |
|                                          |
|           (GAMEPLAY AREA)                |
|                                          |
|                                          |
| [████████████░░░░░░] Lv.15               |
| [HP██████░░░░░░░░░░░░░░]                  |
+------------------------------------------+
```

### HUD Manager

```csharp
class HUDManager
{
    // Weapon display
    WeaponSlot[] WeaponSlots = new WeaponSlot[6];

    // Passive display
    PassiveSlot[] PassiveSlots = new PassiveSlot[6];

    // Bars
    ProgressBar XPBar;
    ProgressBar HPBar;
    ProgressBar BossHPBar;

    // Counters
    TextElement LevelText;
    TextElement TimerText;
    TextElement KillCounter;

    void Update(Player player, GameState state)
    {
        // Update weapon slots
        for (int i = 0; i < 6; i++)
        {
            var weapon = player.Weapons.GetAtSlot(i);
            WeaponSlots[i].SetWeapon(weapon);  // null if empty
        }

        // Update passive slots
        for (int i = 0; i < 6; i++)
        {
            var passive = player.Passives.GetAtSlot(i);
            PassiveSlots[i].SetPassive(passive);
        }

        // Update bars
        XPBar.SetProgress(state.Progression.CurrentXP, state.Progression.XPToNextLevel);
        HPBar.SetProgress(player.CurrentHP, player.Stats.GetStat(StatType.MaxHP));

        // Update text
        LevelText.Text = $"Lv.{state.Progression.CurrentLevel}";
        TimerText.Text = FormatTime(state.ElapsedTime);
        KillCounter.Text = state.KillCount.ToString();

        // Boss HP
        if (state.ActiveBoss != null)
        {
            BossHPBar.Show();
            BossHPBar.SetProgress(state.ActiveBoss.CurrentHP, state.ActiveBoss.MaxHP);
        }
        else
        {
            BossHPBar.Hide();
        }
    }
}
```

### Weapon/Passive Slot

```csharp
class WeaponSlot
{
    Rectangle Bounds;
    Texture2D Icon;
    int Level;
    bool IsEvolved;
    bool IsEmpty;

    void SetWeapon(Weapon weapon)
    {
        if (weapon == null)
        {
            IsEmpty = true;
            return;
        }

        IsEmpty = false;
        Icon = weapon.Icon;
        Level = weapon.Level;
        IsEvolved = weapon.IsEvolved;
    }

    void Draw(SpriteBatch spriteBatch)
    {
        if (IsEmpty)
        {
            // Draw empty slot outline
            DrawRect(Bounds, Color.Gray * 0.5f);
            return;
        }

        // Draw icon
        spriteBatch.Draw(Icon, Bounds, Color.White);

        // Draw level badge
        DrawText($"{Level}", Bounds.BottomRight, FontSize.Small);

        // Evolution glow
        if (IsEvolved)
        {
            DrawGlow(Bounds, Color.Gold);
        }
    }
}
```

### Level-Up Overlay

```csharp
class LevelUpOverlay
{
    bool IsVisible;
    List<UpgradeCard> Cards;
    int SelectedIndex;
    int RerollsRemaining;
    int BanishesRemaining;

    void Show(List<UpgradeOption> options, int rerolls, int banishes)
    {
        IsVisible = true;
        RerollsRemaining = rerolls;
        BanishesRemaining = banishes;

        Cards.Clear();
        for (int i = 0; i < options.Count; i++)
        {
            Cards.Add(new UpgradeCard(options[i], GetCardPosition(i)));
        }

        SelectedIndex = 0;
    }

    void HandleInput(InputState input)
    {
        // Navigation
        if (input.IsPressed(GameAction.Left))
            SelectedIndex = Math.Max(0, SelectedIndex - 1);
        if (input.IsPressed(GameAction.Right))
            SelectedIndex = Math.Min(Cards.Count - 1, SelectedIndex + 1);

        // Selection
        if (input.IsPressed(GameAction.Confirm))
            OnOptionSelected?.Invoke(SelectedIndex);

        // Reroll (R key or button)
        if (input.IsPressed(GameAction.Reroll) && RerollsRemaining > 0)
            OnReroll?.Invoke();

        // Banish (X key or button on selected)
        if (input.IsPressed(GameAction.Banish) && BanishesRemaining > 0)
            OnBanish?.Invoke(SelectedIndex);

        // Skip (S key or button)
        if (input.IsPressed(GameAction.Skip))
            OnSkip?.Invoke();
    }

    void Draw(SpriteBatch spriteBatch)
    {
        if (!IsVisible) return;

        // Dim background
        DrawRect(ScreenBounds, Color.Black * 0.7f);

        // Draw cards
        foreach (var card in Cards)
        {
            card.Draw(spriteBatch, card == Cards[SelectedIndex]);
        }

        // Draw reroll/banish/skip indicators
        DrawText($"Reroll: {RerollsRemaining} (R)", BottomLeft);
        DrawText($"Banish: {BanishesRemaining} (X)", BottomCenter);
        DrawText("Skip: +20% XP (S)", BottomRight);
    }
}
```

### Upgrade Card

```csharp
class UpgradeCard
{
    UpgradeOption Option;
    Rectangle Bounds;

    void Draw(SpriteBatch spriteBatch, bool isSelected)
    {
        // Card background
        Color bgColor = isSelected ? Color.Gold : Color.DarkGray;
        DrawRect(Bounds, bgColor);

        // Icon
        spriteBatch.Draw(Option.Icon, IconBounds, Color.White);

        // Type indicator color
        Color typeColor = Option.Type switch
        {
            UpgradeType.NewWeapon => Color.Red,
            UpgradeType.WeaponLevelUp => Color.Orange,
            UpgradeType.NewPassive => Color.Green,
            UpgradeType.PassiveLevelUp => Color.LightGreen,
        };
        DrawRect(TypeIndicatorBounds, typeColor);

        // Name
        DrawText(Option.Name, NameBounds, FontSize.Medium);

        // Level indicator for upgrades
        if (Option is WeaponLevelUp wlu)
            DrawText($"Lv.{wlu.Weapon.Level} → {wlu.Weapon.Level + 1}", LevelBounds);

        // Description
        DrawText(Option.Description, DescriptionBounds, FontSize.Small);

        // Selection highlight
        if (isSelected)
            DrawBorder(Bounds, Color.White, 3);
    }
}
```

### Floating Damage Numbers

```csharp
class DamageNumberManager
{
    const int MaxNumbers = 100;
    DamageNumber[] Numbers = new DamageNumber[MaxNumbers];

    void Spawn(Vector2 position, int damage, DamageType type)
    {
        // Find inactive slot
        for (int i = 0; i < MaxNumbers; i++)
        {
            if (!Numbers[i].IsActive)
            {
                Numbers[i] = new DamageNumber
                {
                    Position = position + RandomOffset(),
                    Text = damage.ToString(),
                    Color = GetColor(type),
                    Scale = GetScale(damage),
                    Lifetime = 1.0f,
                    Velocity = new Vector2(0, -50),
                    IsActive = true,
                };
                return;
            }
        }
    }

    Color GetColor(DamageType type) => type switch
    {
        DamageType.Normal => Color.White,
        DamageType.Critical => Color.Yellow,
        DamageType.PlayerDamage => Color.Red,
        DamageType.Heal => Color.LightGreen,
    };

    float GetScale(int damage)
    {
        // Larger numbers for bigger hits
        if (damage >= 100) return 1.5f;
        if (damage >= 50) return 1.2f;
        return 1.0f;
    }

    void Update(float deltaTime)
    {
        for (int i = 0; i < MaxNumbers; i++)
        {
            if (!Numbers[i].IsActive) continue;

            Numbers[i].Position += Numbers[i].Velocity * deltaTime;
            Numbers[i].Lifetime -= deltaTime;
            Numbers[i].Alpha = Numbers[i].Lifetime;  // Fade out

            if (Numbers[i].Lifetime <= 0)
                Numbers[i].IsActive = false;
        }
    }
}
```

### Death Screen

```csharp
class DeathScreen
{
    RunStatistics Stats;

    void Show(RunStatistics stats)
    {
        Stats = stats;
        // Animate in
    }

    void Draw(SpriteBatch spriteBatch)
    {
        DrawRect(ScreenBounds, Color.Black * 0.9f);

        DrawText("RUN OVER", CenterTop, FontSize.Large);

        // Statistics
        DrawText($"Time: {FormatTime(Stats.Duration)}", StatLine(0));
        DrawText($"Level: {Stats.Level}", StatLine(1));
        DrawText($"Kills: {Stats.Kills}", StatLine(2));
        DrawText($"Gold: +{Stats.GoldEarned}", StatLine(3));

        // Weapons used
        DrawText("Weapons:", WeaponHeader);
        for (int i = 0; i < Stats.WeaponsUsed.Count; i++)
        {
            DrawWeaponIcon(Stats.WeaponsUsed[i], WeaponSlot(i));
        }

        // Continue button
        DrawButton("Continue", ContinueButton);
    }
}
```

### MonoGame.Extended Integration: BitmapFont

Use `MonoGame.Extended.BitmapFonts.BitmapFont` for pixel-perfect text rendering that matches the pixel art aesthetic:

```csharp
// Load bitmap font from BMFont file
var font = Content.Load<BitmapFont>("fonts/pixel_font");

// Draw text with SpriteBatch extension
spriteBatch.DrawString(font, "Lv.15", position, Color.White);
spriteBatch.DrawString(font, $"+{damage}", position, Color.Yellow);

// Measure text for layout
var size = font.MeasureString("GAME OVER");
```

**Font Setup (BMFont format):**
- Create pixel font in BMFont or similar tool (Hiero, ShoeBox)
- Export as .fnt (text format) + .png atlas
- Add both files to Content pipeline

**Text Sizes:**
| Element | Font Size | Use Case |
|---------|-----------|----------|
| HUD numbers | 8px | Timer, kill count, level |
| Damage numbers | 8-12px | Floating damage (scale with damage) |
| Card text | 10px | Upgrade card names/descriptions |
| Menu headers | 16px | "GAME OVER", "PAUSED" |

**Benefits:**
- Crisp pixel-perfect rendering at any scale
- No texture filtering blur (unlike SpriteFont)
- Supports kerning and spacing from BMFont data
- Consistent visual style with sprite art

**Usage Guidelines:**
- Load fonts at initialization alongside atlases
- Use same font family at different sizes for visual consistency
- Apply color tinting for damage types: white (normal), yellow (crit), red (player damage), green (heal/XP)

## Integration Points

- **Progression System**: XP bar, level display, level-up overlay
- **Entity System**: HP bar, weapon/passive slots
- **Wave System**: Boss HP bar, timer
- **Input System**: Menu navigation
- **Audio System**: UI sounds for selection, level-up
- **Meta System**: Death screen statistics

## Acceptance Criteria

- [ ] HUD displays all required elements (weapons, passives, bars, counters)
- [ ] Level-up overlay shows upgrade cards correctly
- [ ] Card navigation works with keyboard/gamepad
- [ ] Reroll/Banish/Skip buttons functional
- [ ] Damage numbers spawn and animate correctly
- [ ] Color coding for damage types works
- [ ] Death screen shows run statistics
- [ ] Main menu navigable
- [ ] Pause menu works
- [ ] Evolution/achievement notifications display
- [ ] UI scales appropriately at different resolutions
