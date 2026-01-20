# Console System - Claude Context

## Implementation Notes

- Wrap in #if DEBUG
- Use Dictionary<string, Action<string[]>> for commands
- Pause TimeScale when console open
- Arrow keys for history navigation

## Integration Dependencies

- Input System: Key handling
- Time System: Pause
- Various systems: Command targets
