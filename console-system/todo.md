# Console System - Current Work Items

## Status: Ready for Implementation

## Purpose
Enable runtime testing and validation of Phases 3-4 features without requiring full wave system implementation.

---

## Work Items

### 5.0a - Core Console Infrastructure

1. **Create DebugConsole static class**
   - Wrap entire implementation in `#if DEBUG`
   - Add `_visible` toggle flag
   - Add `_inputText` string for current command
   - Add `_history` list for command history
   - Add `_historyIndex` for navigation
   - Add `_output` list for log display
   - Add `_commands` dictionary mapping names to handlers

2. **Implement console toggle**
   - Check for tilde (~) key press in Update
   - Toggle visibility on press
   - Set `TimeManager.TimeScale = 0` when opening (pause)
   - Restore `TimeManager.TimeScale = 1` when closing (resume)

3. **Implement command parsing and execution**
   - `RegisterCommand(string name, Action<string[]> handler)` - register a command
   - `ExecuteCommand(string input)` - parse and execute
   - Split input by spaces, first token is command name
   - Remaining tokens are arguments
   - Try-catch around handler with error logging

4. **Implement console UI rendering**
   - Draw semi-transparent black background (top 40% of screen)
   - Draw output log (scrollable, most recent at bottom)
   - Draw input field at bottom with cursor
   - Draw command prompt indicator (">")
   - Use default font (will use SpriteFont loaded in GameplayScene)

5. **Implement text input handling**
   - Capture keyboard text input when console is open
   - Handle Enter key to submit command
   - Handle Backspace to delete characters
   - Handle Tab for autocomplete (future enhancement)

6. **Implement history navigation**
   - Up arrow: move to previous command in history
   - Down arrow: move to next command in history
   - Populate input field with selected history item

---

### 5.0b - Spawn Commands

7. **Implement `spawn enemy <type> [count] [x y]`**
   - Parse EnemyType from first argument (case insensitive)
   - Default count to 1 if not specified
   - If x,y provided, spawn at that position
   - If not provided, spawn near player (random offset 100-200px)
   - Integration: Call `EntityManager.SpawnEnemy(type, position)`

8. **Implement `spawn pickup <type> [count] [x y]`**
   - Parse PickupType from first argument
   - Types: xp_small, xp_medium, xp_large, health_small, health_large, health_full
   - Default count to 1
   - If x,y provided, spawn there; otherwise spawn at player position
   - Integration: Call `PickupManager.SpawnPickup(type, position)`

9. **Implement `spawn xp <amount>`**
   - Convenience command to spawn XP orbs totaling a specific value
   - Uses intelligent distribution (large/medium/small orbs)
   - Spawns at player position
   - Integration: Call `PickupManager.SpawnXPFromValue(position, amount)`

10. **Implement `kill` and `kill all`**
    - `kill` - Kill all enemies on screen
    - Iterate through `EntityManager.Enemies` and call `TakeDamage(999999)`
    - Log number of enemies killed

---

### 5.0c - Give Commands

11. **Implement `give weapon <type> [level]`**
    - Parse WeaponType from first argument (case insensitive)
    - Default level to 1 if not specified
    - If player doesn't have weapon, add it at specified level
    - If player has weapon, set to specified level
    - Integration: Call `WeaponManager.AddWeapon(type, level)` or level-up loop

12. **Implement `give passive <type> [level]`**
    - Parse PassiveType from first argument
    - Default level to 1 if not specified
    - If player doesn't have passive, add it at specified level
    - If player has passive, set to specified level
    - Integration: Call `PassiveManager.AddPassive(type, level)`
    - Call `PassiveManager.ApplyPassiveBonuses(playerStats)` to update stats

13. **Implement `give xp <amount>`**
    - Add XP directly to progression system
    - Will trigger level-up if threshold reached
    - Integration: Call `ProgressionManager.AddXP(amount)`

14. **Implement `give level [count]`**
    - Force level-up(s)
    - Default count to 1
    - Calculates XP needed and adds it
    - Integration: Calculate XP gap and call `ProgressionManager.AddXP(gap)`

15. **Implement `give reroll [count]` and `give banish [count]`**
    - Add reroll/banish charges
    - Default count to 1
    - Integration: Call `ProgressionManager.AddRerollCharges(count)` / `AddBanishCharges(count)`

---

### 5.0d - Stat Commands

16. **Implement `stats` - show all player stats**
    - List all StatType values with current final values
    - Format: `StatName: FinalValue (base: BaseValue)`
    - Include any active modifiers

17. **Implement `stat <type> <value>` - set base stat**
    - Parse StatType from first argument
    - Set base stat to specified value
    - Integration: Call `PlayerStats.SetBaseStat(type, value)`
    - Will auto-recalculate final value

18. **Implement `mod <stat> <type> <value> [source]`**
    - Add a stat modifier
    - stat: StatType
    - type: flat, additive, multiplicative
    - value: modifier value
    - source: optional identifier (default "console")
    - Integration: Call `PlayerStats.AddModifier(new StatModifier(...))`

19. **Implement `heal [amount]`**
    - If no amount, full heal
    - If amount specified, heal that much
    - Integration: Call `Player.Heal(amount)` or set `Player.CurrentHP = Player.MaxHP`

20. **Implement `damage <amount>`**
    - Deal damage to player (for testing)
    - Integration: Call `Player.TakeDamage(amount, DamageSource.Console)`

---

### 5.0e - Debug Toggles

21. **Implement `god` - toggle god mode**
    - When enabled, player takes no damage
    - Add `IsGodMode` flag to Player or use a modifier
    - Visual indicator (optional): player tint changes

22. **Implement `noclip` - toggle collision**
    - When enabled, player ignores enemy collision
    - Add `NoClip` flag to CollisionSystem or Player
    - Player can walk through enemies

23. **Implement `hitboxes` - toggle hitbox visualization**
    - When enabled, draw collision circles/rectangles
    - Player (green), Enemies (red), Pickups (cyan), Bullets (yellow)
    - Integration: Set flag that RenderSystem checks in Draw

24. **Implement `speed <multiplier>` - set game speed**
    - Set `TimeManager.TimeScale` to specified value
    - Useful values: 0.5 (half speed), 2.0 (double speed)
    - Clamp between 0.1 and 10.0

25. **Implement `time` - show/toggle run timer**
    - Display current run time
    - Optionally set run time for testing time-based events

26. **Implement `clear` - clear console output**
    - Empty the output log

27. **Implement `help [command]` - show help**
    - If no argument: list all commands with brief description
    - If command specified: show detailed usage for that command

---

## Integration Requirements

### Dependencies (all already implemented)
- `InputSystem` - for key detection (tilde toggle)
- `TimeManager` - for pause/resume (TimeScale)
- `EntityManager` - for spawn commands
- `PickupManager` - for pickup spawn commands
- `WeaponManager` - for give weapon commands
- `PassiveManager` - for give passive commands
- `ProgressionManager` - for XP/level commands
- `PlayerStats` - for stat commands
- `Player` - for god mode, heal, damage
- `RenderSystem` - for hitbox visualization flag

### GameplayScene Integration
Console should be initialized in GameplayScene:
```csharp
#if DEBUG
DebugConsole.Initialize(entityManager, pickupManager, weaponManager, passiveManager, progressionManager);
#endif
```

Console update should be called in GameplayScene.Update:
```csharp
#if DEBUG
DebugConsole.Update(gameTime);
if (DebugConsole.IsVisible) return; // Skip game updates when console open
#endif
```

Console draw should be called in GameplayScene.Draw (after UI):
```csharp
#if DEBUG
DebugConsole.Draw(spriteBatch);
#endif
```

---

## Command Summary Table

| Command | Arguments | Description | Priority |
|---------|-----------|-------------|----------|
| `spawn enemy` | `<type> [count] [x y]` | Spawn enemies | P1 |
| `spawn pickup` | `<type> [count] [x y]` | Spawn pickups | P1 |
| `spawn xp` | `<amount>` | Spawn XP orbs worth amount | P1 |
| `kill` | - | Kill all enemies | P1 |
| `give weapon` | `<type> [level]` | Give weapon at level | P1 |
| `give passive` | `<type> [level]` | Give passive at level | P1 |
| `give xp` | `<amount>` | Add XP directly | P1 |
| `give level` | `[count]` | Force level-up(s) | P1 |
| `give reroll` | `[count]` | Add reroll charges | P2 |
| `give banish` | `[count]` | Add banish charges | P2 |
| `stats` | - | Show all stats | P1 |
| `stat` | `<type> <value>` | Set base stat | P2 |
| `mod` | `<stat> <type> <value>` | Add modifier | P2 |
| `heal` | `[amount]` | Heal player | P1 |
| `damage` | `<amount>` | Damage player | P2 |
| `god` | - | Toggle invincibility | P1 |
| `noclip` | - | Toggle collision | P2 |
| `hitboxes` | - | Toggle hitbox display | P1 |
| `speed` | `<multiplier>` | Set game speed | P1 |
| `time` | - | Show run time | P3 |
| `clear` | - | Clear console | P1 |
| `help` | `[command]` | Show help | P1 |

**Priority Legend:**
- P1: Essential for Phase 3-4 testing (implement first)
- P2: Useful for detailed debugging (implement second)
- P3: Nice to have (implement if time permits)

---

## Completed Work Items

_None yet._
