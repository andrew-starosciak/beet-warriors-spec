# Input System - Prompts

## Implementation Prompts

### Core Input
```
Create an InputSystem class that polls keyboard and gamepad each frame.
Store current and previous state for press/release detection.
Implement IsActionDown and IsActionPressed for all game actions.
```

### Movement
```
Implement GetMovementVector that returns normalized 8-way movement.
Apply focus speed modifier when Focus action is held.
Support both digital (d-pad/keys) and analog (stick) input.
```

### Key Binding
```
Create InputBindings class with default keyboard and gamepad mappings.
Implement rebinding UI that captures next input for selected action.
Save and load bindings from JSON configuration file.
```

### Gamepad Support
```
Add gamepad detection and hot-swap support.
Implement analog stick deadzone handling.
Map all actions to appropriate gamepad buttons.
```

### Input Buffering
```
Add input buffer for bomb action (accept input within N frames of press).
Track hold duration for potential charge mechanics.
Ensure buffered inputs don't trigger multiple times.
```
