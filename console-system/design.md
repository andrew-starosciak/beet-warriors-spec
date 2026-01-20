# Console System - Design Specification

## Overview

The console system provides a runtime command interface for debugging and testing. Allows spawning entities, modifying stats, and triggering events during development.

## Requirements

### Functional Requirements

1. **Console UI**
   - Toggle with ~ (tilde) key
   - Text input field
   - Command history (up/down arrows)
   - Output log

2. **Built-in Commands**
   - `spawn <enemy_type> [count]` - Spawn enemies
   - `kill` - Kill all enemies
   - `gold <amount>` - Add gold
   - `level <number>` - Set player level
   - `god` - Toggle invincibility
   - `speed <multiplier>` - Set time scale
   - `boss` - Spawn boss
   - `evolve <weapon>` - Force weapon evolution
   - `tp <x> <y>` - Teleport player
   - `stats` - Show player stats
   - `help` - List commands

3. **Command Registration**
   - Systems can register custom commands
   - Tab completion for commands

### Non-Functional Requirements

- DEBUG build only
- Pauses game when open
- Command history persists

## Technical Design

```csharp
#if DEBUG
static class DebugConsole
{
    private static bool visible;
    private static string inputText = "";
    private static List<string> history = new();
    private static List<string> output = new();
    private static Dictionary<string, Action<string[]>> commands = new();

    public static void Initialize()
    {
        RegisterCommand("spawn", args => SpawnCommand(args));
        RegisterCommand("kill", args => KillAllEnemies());
        RegisterCommand("gold", args => AddGold(int.Parse(args[0])));
        RegisterCommand("god", args => ToggleGodMode());
        RegisterCommand("speed", args => TimeManager.TimeScale = float.Parse(args[0]));
        RegisterCommand("help", args => ShowHelp());
    }

    public static void RegisterCommand(string name, Action<string[]> handler)
    {
        commands[name.ToLower()] = handler;
    }

    public static void ExecuteCommand(string input)
    {
        history.Add(input);
        output.Add($"> {input}");

        var parts = input.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length == 0) return;

        var cmd = parts[0].ToLower();
        var args = parts.Skip(1).ToArray();

        if (commands.TryGetValue(cmd, out var handler))
        {
            try { handler(args); }
            catch (Exception e) { output.Add($"Error: {e.Message}"); }
        }
        else
        {
            output.Add($"Unknown command: {cmd}");
        }
    }

    private static void SpawnCommand(string[] args)
    {
        var type = Enum.Parse<EnemyType>(args[0], ignoreCase: true);
        int count = args.Length > 1 ? int.Parse(args[1]) : 1;
        for (int i = 0; i < count; i++)
            EnemySpawner.SpawnAt(type, GetRandomSpawnPosition());
        output.Add($"Spawned {count} {type}");
    }
}
#endif
```

## Integration Points

- **Input System**: Key handling
- **Time System**: Pause when open
- **Entity System**: Spawn commands
- **Stats System**: Stat modification

## Acceptance Criteria

- [ ] Toggle with ~ key
- [ ] Text input works
- [ ] Commands execute
- [ ] History navigation
- [ ] Output log shows
- [ ] DEBUG build only
