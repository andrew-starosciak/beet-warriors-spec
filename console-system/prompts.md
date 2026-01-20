# Console System - Prompts

### Core
```
Create DebugConsole static class in #if DEBUG.
Add visible toggle, input text, history, output fields.
Add commands dictionary.
```

### Commands
```
Implement RegisterCommand(name, handler).
Implement ExecuteCommand(input) parsing and executing.
Register built-in commands (spawn, kill, gold, god, speed).
Add help command listing all commands.
```

### UI
```
Draw semi-transparent background.
Draw output log (scrollable).
Draw input field at bottom.
Handle text input and Enter key.
Handle up/down for history.
```

### Integration
```
Check for ~ key to toggle.
Pause TimeScale when visible.
Resume on close.
```
