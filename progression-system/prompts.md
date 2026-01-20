# Progression System - Prompts

## Implementation Prompts

### Initial Setup
```
Create ProgressionState class with CurrentLevel, CurrentXP, XPToNextLevel.
Add RerollsRemaining, BanishesRemaining, BanishedItems tracking.
Initialize with default values (3 rerolls, 5 banishes).
```

### XP Curve
```
Implement GetXPRequired(level) with piecewise linear formula:
- Levels 1-2: 5 XP
- Levels 3-20: 10 + (level-2) * 10
- Levels 21-40: 190 + (level-20) * 13
- Levels 41+: 450 + (level-40) * 16
Add milestone spikes at levels 20 (+600) and 40 (+2400).
```

### XP Collection
```
Implement AddXP(amount, stats) method.
Apply Growth multiplier from Stats System.
While loop to handle multiple level-ups from large XP.
Call TriggerLevelUp() each time level increases.
```

### Upgrade Pool Building
```
Implement BuildUpgradePool() method.
Include weapon level-ups with weight 2.0.
Include new weapons with weight 1.0 (if slots available).
Include passive level-ups with weight 2.0.
Include new passives with weight 1.0 (if slots available).
Filter out items in BanishedItems set.
```

### Option Generation
```
Implement GenerateOptions() with 3-4 options.
Check Luck stat for 4th option (10% per Luck point).
Use weighted random selection without replacement.
Return list of UpgradeOption objects.
```

### Upgrade Option Classes
```
Create UpgradeOption base class with Id, Name, Description, Icon, Type, Weight.
Implement NewWeapon, WeaponLevelUp, NewPassive, PassiveLevelUp subclasses.
Each subclass implements Apply() method to execute the upgrade.
```

### Reroll Mechanic
```
Implement Reroll() in LevelUpController.
Check RerollsRemaining > 0.
Decrement count and regenerate options.
Preserve BanishedItems across rerolls.
Trigger reroll feedback (sound, animation).
```

### Banish Mechanic
```
Implement Banish(optionIndex) method.
Check BanishesRemaining > 0.
Add option's Id to BanishedItems set.
Remove option from current display.
Decrement count.
Trigger banish feedback.
```

### Skip Mechanic
```
Implement Skip() method.
Calculate 20% of XPToNextLevel.
Add bonus XP to CurrentXP.
Close level-up overlay.
```

### Level-Up Controller
```
Implement ShowLevelUp() to pause game and generate options.
Implement SelectOption(index) to apply upgrade and close.
Implement CloseLevelUp() to resume game.
Track IsLevelingUp state for game pause.
```

### Integration
```
Connect to Pickup System for XP orb collection events.
Query Stats System for Growth and Luck values.
Interface with Weapon and Passive managers for pool data.
Send events to UI System for overlay display.
Send events to Audio System for level-up jingle.
```
