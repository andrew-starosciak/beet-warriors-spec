# UI System - Prompts

## Implementation Prompts

### Initial Setup
```
Create UILayer enum (HUD, Overlay, Modal, Transition).
Create base UIElement class with Bounds, IsVisible, Draw().
Create UIManager that updates and draws all elements.
```

### HUD Manager
```
Create HUDManager with weapon slots, passive slots, bars.
Implement Update() pulling data from Player and GameState.
Layout slots in top-left, bars in bottom-left.
Add timer and kill counter in top-right.
```

### Weapon/Passive Slots
```
Create WeaponSlot class displaying icon and level.
Create PassiveSlot class displaying icon and level.
Show empty slot outline when no item.
Show evolved glow effect for evolved weapons.
```

### Progress Bars
```
Create ProgressBar class with fill percentage.
Implement XP bar (green fill).
Implement HP bar (red fill).
Implement Boss HP bar (large, only when boss active).
```

### Level-Up Overlay
```
Create LevelUpOverlay managing upgrade cards.
Implement Show() with options, rerolls, banishes.
Implement HandleInput() for navigation and selection.
Draw dimmed background and cards.
Show reroll/banish/skip indicators.
```

### Upgrade Card
```
Create UpgradeCard displaying option details.
Color-code by upgrade type (weapon/passive, new/upgrade).
Show icon, name, description.
Show level change for upgrades.
Highlight when selected.
```

### Damage Numbers
```
Create DamageNumberManager with pooling.
Implement Spawn() with position, damage, type.
Color by type (white normal, yellow crit, red player).
Scale by damage amount.
Animate upward with fade over 1 second.
```

### Death Screen
```
Create DeathScreen displaying RunStatistics.
Show time, level, kills, gold earned.
Show weapons and passives used.
Add Continue button to return to menu.
```

### Main Menu
```
Create MainMenu with Play, Characters, Shop, Achievements, Settings, Quit.
Implement button navigation.
Connect to appropriate screens.
```

### Notifications
```
Create notification popup system.
Implement evolution notification with weapon icon.
Implement achievement unlock notification.
Queue multiple notifications, show one at a time.
```
