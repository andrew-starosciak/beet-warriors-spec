# Save System - Claude Context

## Implementation Notes

- Use System.Text.Json for serialization
- Save to LocalApplicationData folder
- Subscribe to RunEndedEvent for auto-save
- Handle corrupted saves gracefully

## Common Tasks

### Saving

```csharp
SaveManager.Save();
```

### Loading

```csharp
SaveManager.Load(); // Called at startup
var gold = SaveManager.Data.Progression.Gold;
```

## Integration Dependencies

- Event System: Auto-save triggers
- Settings System: Persists settings
- Meta System: Gold/PowerUp storage
