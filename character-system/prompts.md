# Character System - Prompts

## Implementation Prompts

### Initial Setup
```
Create CharacterDefinition class with id, name, stats, weapon, ability.
Create PassiveAbility base class with event hooks.
Create UnlockCondition base class with IsMet() and GetDescription().
```

### Character Manager
```
Implement CharacterManager with AllCharacters list.
Implement GetUnlockedCharacters() and GetLockedCharacters().
Implement SelectCharacter() for pre-run selection.
Implement CreatePlayer() that builds player from definition.
```

### Default Character
```
Create Beet Barry definition (default character).
Starting weapon: Pea Shooter.
No stat modifications (baseline).
Implement BeetBoost ability: +5% Might per weapon owned.
```

### Speed Character
```
Create Carrot Carl definition.
Starting weapon: Carrot Missiles.
+20% Move Speed, -10% Might.
Implement RootRunner ability: +50% XP while moving.
Unlock: Survive 10 minutes.
```

### Area Character
```
Create Tomato Tina definition.
Starting weapon: Tomato Splat.
+30% Area, -20% Move Speed.
Implement SplashZone ability: +15% damage on multi-hits.
Unlock: 5000 total kills.
```

### Duration Character
```
Create Onion Oscar definition.
Starting weapon: Onion Tears.
+50% Duration, -15% Cooldown.
Implement LayeredDefense ability: +2 Armor per passive.
Unlock: Evolve 3 weapons in one run.
```

### Unlock Conditions
```
Implement Always condition (default character).
Implement SurviveTime condition checking LongestSurvival.
Implement TotalKills condition checking meta total.
Implement EvolutionsInRun condition checking max evolutions.
```

### Character Selection UI
```
Create character selection screen showing all characters.
Display unlocked characters as selectable.
Display locked characters with unlock requirement text.
Show starting weapon, stat mods, and ability description.
Implement selection confirmation to start run.
```
