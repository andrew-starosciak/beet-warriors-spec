# Playbook: Weapon Slot Display (Phase 3.9)

**Date**: 2026-01-18
**Feature**: Weapon slot display in HUD
**Dependencies**: WeaponManager, WeaponInstance, UIElement

## Overview

Implement a weapon slot display showing the player's equipped weapons (up to 6) with:
- Weapon icon (colored placeholder rectangle based on weapon type)
- Level badge (1-8)
- Cooldown indicator (fill overlay)
- Evolution glow effect for max-level weapons

## Tasks

### Task 1: Create WeaponSlotDisplay Class

**File**: `src/BeetWarriors/UI/WeaponSlotDisplay.cs`

Create a new UI element that displays a single weapon slot:

```csharp
public class WeaponSlotDisplay : UIElement
{
    // Properties
    public bool IsEmpty { get; private set; } = true;
    public int Level { get; private set; } = 1;
    public bool IsMaxLevel { get; private set; } = false;
    public float CooldownPercent { get; private set; } = 0f; // 0 = ready, 1 = full cooldown
    public WeaponType? WeaponType { get; private set; }

    // Visual constants
    private const int SlotSize = 64;
    private const int BorderThickness = 2;
    private const int IconPadding = 4;
    private const int LevelBadgeSize = 16;

    // Colors
    private static readonly Color EmptySlotColor = new Color(40, 40, 40, 180);
    private static readonly Color BorderColor = new Color(100, 100, 100);
    private static readonly Color CooldownOverlayColor = new Color(0, 0, 0, 160);
    private static readonly Color MaxLevelGlowColor = new Color(255, 215, 0); // Gold

    // Animation state
    private float _glowPulseTimer;
    private const float GlowPulseDuration = 1.5f;

    // Methods
    public void SetWeapon(WeaponInstance? weapon)
    public void SetCooldown(float remaining, float total)
    public override void Update(float deltaTime)
    public override void Draw(SpriteBatch spriteBatch, Texture2D pixel)
}
```

**Weapon type colors** (placeholder icons):
- PeaShooter: Green (100, 200, 100)
- BeetBlade: Dark Red (150, 50, 80)
- CarrotMissiles: Orange (255, 150, 50)
- TomatoSplat: Red (220, 60, 60)
- LettuceShield: Light Green (150, 220, 150)
- OnionTears: Purple (180, 130, 200)
- RadishSpin: Pink (255, 150, 180)
- CornCobLauncher: Yellow (240, 220, 100)

**Draw order**:
1. Border rectangle
2. Background (empty slot color or weapon type color)
3. Cooldown overlay (if weapon on cooldown)
4. Level badge (bottom-right corner)
5. Evolution glow (if max level) - pulsing border

### Task 2: Add Level Badge Drawing

The level badge shows the weapon's current level (1-8) in the bottom-right corner of the slot.

- Small rectangle background (dark)
- Level number as text placeholder
- White text color

### Task 3: Add Cooldown Indicator

The cooldown indicator shows weapon readiness:
- Fill overlay from bottom to top
- 0% fill = ready to fire
- 100% fill = just fired, full cooldown
- Semi-transparent dark overlay

```csharp
// In Draw method
if (CooldownPercent > 0)
{
    int cooldownHeight = (int)(innerBounds.Height * CooldownPercent);
    var cooldownRect = new Rectangle(
        innerBounds.X,
        innerBounds.Y + innerBounds.Height - cooldownHeight,
        innerBounds.Width,
        cooldownHeight);
    spriteBatch.Draw(pixel, cooldownRect, CooldownOverlayColor);
}
```

### Task 4: Add Evolution Glow Effect

For max-level weapons, add a pulsing gold border:
- Use sine wave for smooth pulse
- Gold color with varying alpha
- Slightly larger border than normal

```csharp
if (IsMaxLevel)
{
    float glowAlpha = 0.5f + 0.5f * MathF.Sin(_glowPulseTimer * MathF.PI * 2f / GlowPulseDuration);
    Color glowColor = MaxLevelGlowColor * glowAlpha;
    // Draw glow border
}
```

### Task 5: Integrate into HUDManager

**File**: `src/BeetWarriors/UI/HUDManager.cs`

Add weapon slots to HUDManager:

```csharp
// Add fields
private WeaponSlotDisplay[] _weaponSlots = new WeaponSlotDisplay[6];

// In Initialize()
int slotSize = 64;
int slotSpacing = 8;
int totalWidth = (slotSize * 6) + (slotSpacing * 5); // 424 pixels
int startX = (ViewportConstants.ReferenceWidth - totalWidth) / 2; // Center horizontally
int y = ViewportConstants.ReferenceHeight - 120; // Above HP/XP bars

for (int i = 0; i < 6; i++)
{
    _weaponSlots[i] = new WeaponSlotDisplay
    {
        Position = new Vector2(startX + i * (slotSize + slotSpacing), y),
        Size = new Vector2(slotSize, slotSize)
    };
}

// Add UpdateWeapons method
public void UpdateWeapons(WeaponManager weaponManager)
{
    for (int i = 0; i < 6; i++)
    {
        var weapon = weaponManager.GetWeaponAtSlot(i);
        _weaponSlots[i].SetWeapon(weapon);

        if (weapon != null)
        {
            // Calculate cooldown percentage
            float cooldownPercent = 0f;
            if (weapon.CooldownRemaining > 0)
            {
                // Need total cooldown - get from weapon definition
                float totalCooldown = weapon.GetCooldown(/* need PlayerStats */);
                cooldownPercent = weapon.CooldownRemaining / totalCooldown;
            }
            _weaponSlots[i].SetCooldown(weapon.CooldownRemaining, totalCooldown);
        }
    }
}

// Update UpdateAnimations to include weapon slots
public void UpdateAnimations(float deltaTime)
{
    _hpBar.Update(deltaTime);
    _xpBar.Update(deltaTime);

    foreach (var slot in _weaponSlots)
    {
        slot.Update(deltaTime);
    }
}

// Update Draw to render weapon slots
public void Draw(SpriteBatch spriteBatch)
{
    // ... existing draws ...

    // Draw weapon slots
    foreach (var slot in _weaponSlots)
    {
        slot.Draw(spriteBatch, _pixel);
    }
}
```

### Task 6: Wire Up in GameplayScene

**File**: `src/BeetWarriors/Scenes/GameplayScene.cs`

Add weapon sync to Update loop:

```csharp
// In Update method, after updating HUD with player:
_hud.UpdateWeapons(_player.WeaponManager);
```

## Verification

1. Build with `dotnet build` - must have 0 errors
2. Run game and verify:
   - 6 weapon slots appear centered at bottom of screen
   - Empty slots show dimmed outline
   - Equipped weapons show colored icon
   - Level badge shows current level
   - Cooldown fills from bottom after firing
   - Max-level weapons have gold pulsing glow

## Files Changed

| File | Change |
|------|--------|
| `src/BeetWarriors/UI/WeaponSlotDisplay.cs` | NEW - Weapon slot UI element |
| `src/BeetWarriors/UI/HUDManager.cs` | Add weapon slots array and UpdateWeapons method |
| `src/BeetWarriors/Scenes/GameplayScene.cs` | Wire up weapon sync |
