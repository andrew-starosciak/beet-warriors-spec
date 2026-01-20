# Input System - Design Specification

## Overview

The input system handles keyboard and gamepad input with configurable bindings. For bullet heaven gameplay, controls are simplified: movement only during gameplay, with menu navigation for upgrade selection.

## Requirements

### Functional Requirements

1. **Input Devices**
   - Keyboard support (primary)
   - Gamepad support (Xbox-style controllers)
   - Hot-swap between devices without restart

2. **Game Actions**
   - Movement: Up, Down, Left, Right (combinable for 8-way)
   - Pause: Open pause menu (press)
   - Confirm: Menu selection / upgrade choice (press)
   - Cancel: Menu back (press)

3. **Removed Actions** (compared to bullet hell)
   - No Shoot action (weapons auto-fire)
   - No Focus/slow movement mode
   - No Bomb action

4. **Input Modes**
   - Digital movement (8 directions + neutral)
   - Analog stick support with deadzone
   - Single movement speed (no focus modifier)

5. **Key Binding**
   - Default bindings for keyboard and gamepad
   - Rebindable controls in options menu
   - Persist bindings to configuration file
   - Prevent conflicting bindings

6. **Menu Navigation**
   - Arrow keys / d-pad for selection
   - Confirm to select upgrade
   - Cancel to close menus (where applicable)

### Non-Functional Requirements

- Input latency under 1 frame (16ms at 60fps)
- No dropped inputs during frame spikes
- Clean separation between raw input and game actions

## Technical Design

### Architecture

```
InputSystem
├── KeyboardState currentKeyboard
├── GamePadState currentGamepad
├── InputBindings bindings
├── ActionState[] actionStates
├── Update()
├── IsActionDown(action) -> bool
├── IsActionPressed(action) -> bool
├── GetMovementVector() -> Vector2
└── RebindAction(action, binding)

InputBindings
├── Dictionary<GameAction, KeyBinding> keyboardBindings
├── Dictionary<GameAction, ButtonBinding> gamepadBindings
├── LoadFromFile(path)
├── SaveToFile(path)
└── SetBinding(action, binding)

ActionState
├── bool isDown
├── bool wasDown
├── float holdDuration
└── IsPressed -> bool (isDown && !wasDown)
```

### Game Actions

```csharp
enum GameAction
{
    // Movement
    Up,
    Down,
    Left,
    Right,

    // System
    Pause,
    Confirm,
    Cancel,
}
```

## Default Bindings

### Keyboard
| Action | Primary | Secondary |
|--------|---------|-----------|
| Up | Arrow Up | W |
| Down | Arrow Down | S |
| Left | Arrow Left | A |
| Right | Arrow Right | D |
| Pause | Escape | P |
| Confirm | Enter | Space |
| Cancel | Escape | Backspace |

### Gamepad
| Action | Binding |
|--------|---------|
| Movement | Left Stick / D-Pad |
| Pause | Start |
| Confirm | A Button |
| Cancel | B Button |

## Movement Processing

```csharp
Vector2 GetMovementVector()
{
    var move = Vector2.Zero;

    if (IsActionDown(Up)) move.Y -= 1;
    if (IsActionDown(Down)) move.Y += 1;
    if (IsActionDown(Left)) move.X -= 1;
    if (IsActionDown(Right)) move.X += 1;

    // Normalize for consistent diagonal speed
    if (move != Vector2.Zero)
        move = Vector2.Normalize(move);

    return move;
}
```

### Analog Stick Handling

```csharp
const float DeadZone = 0.2f;

Vector2 GetAnalogMovement(GamePadState state)
{
    var stick = state.ThumbSticks.Left;

    // Y is inverted on gamepad
    stick.Y = -stick.Y;

    // Apply deadzone
    if (stick.Length() < DeadZone)
        return Vector2.Zero;

    // Normalize past deadzone
    var normalized = Vector2.Normalize(stick);
    var magnitude = (stick.Length() - DeadZone) / (1f - DeadZone);

    return normalized * magnitude;
}
```

### Menu Navigation State

```csharp
class MenuInputState
{
    int SelectedIndex;
    int OptionCount;

    void Update(InputSystem input)
    {
        if (input.IsActionPressed(Up))
            SelectedIndex = (SelectedIndex - 1 + OptionCount) % OptionCount;

        if (input.IsActionPressed(Down))
            SelectedIndex = (SelectedIndex + 1) % OptionCount;
    }
}
```

### Level-Up Selection

```csharp
class UpgradeSelectionInput
{
    int SelectedOption;
    int OptionCount;
    bool HasSelected;

    void Update(InputSystem input)
    {
        // Horizontal navigation for upgrade cards
        if (input.IsActionPressed(Left))
            SelectedOption = Math.Max(0, SelectedOption - 1);

        if (input.IsActionPressed(Right))
            SelectedOption = Math.Min(OptionCount - 1, SelectedOption + 1);

        // Confirm selection
        if (input.IsActionPressed(Confirm))
            HasSelected = true;
    }
}
```

## Integration Points

- **Entity System**: Player movement uses GetMovementVector()
- **Rendering**: Level-up overlay uses menu navigation
- **Audio**: UI sounds for menu navigation

## Acceptance Criteria

- [ ] Keyboard input detected with no perceptible latency
- [ ] Gamepad works with Xbox-compatible controllers
- [ ] 8-way digital movement works correctly
- [ ] Analog stick movement with proper deadzone
- [ ] Single movement speed (no focus mode)
- [ ] No shoot button required (weapons auto-fire)
- [ ] Pause menu toggles correctly
- [ ] Level-up menu navigable with arrows/d-pad
- [ ] Confirm selects upgrade
- [ ] Key rebinding persists across sessions
- [ ] Conflicting bindings are prevented or warned
