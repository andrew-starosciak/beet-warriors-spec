# Playbook: Input System Core Implementation

**Generated:** 2026-01-17
**Spec:** input
**Phase:** 1.1
**Estimated Files:** 4 new files + 1 modified

---

## Overview

Implement the complete input system for bullet heaven gameplay: keyboard and gamepad support with 8-way movement, press/release detection, and default bindings. No shoot button (weapons auto-fire).

---

## Pre-Implementation Checklist

- [ ] Verify MonoGame project builds (`dotnet build`)
- [ ] Confirm Microsoft.Xna.Framework.Input is available

---

## Tasks

### Task 1: Create Input Directory Structure

```bash
mkdir -p src/BeetWarriors/Input
```

### Task 2: Create GameAction Enum

**File:** `src/BeetWarriors/Input/GameAction.cs`

```csharp
namespace BeetWarriors.Input;

/// <summary>
/// All bindable game actions. Bullet heaven has no Shoot action (weapons auto-fire).
/// </summary>
public enum GameAction
{
    // Movement (combinable for 8-way)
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

### Task 3: Create ActionState Struct

**File:** `src/BeetWarriors/Input/ActionState.cs`

```csharp
namespace BeetWarriors.Input;

/// <summary>
/// Tracks the state of a single action across frames for press/release detection.
/// </summary>
public struct ActionState
{
    public bool IsDown;
    public bool WasDown;

    /// <summary>
    /// True only on the frame the action was first pressed.
    /// </summary>
    public readonly bool IsPressed => IsDown && !WasDown;

    /// <summary>
    /// True only on the frame the action was released.
    /// </summary>
    public readonly bool IsReleased => !IsDown && WasDown;

    /// <summary>
    /// Call at end of frame to store current state as previous.
    /// </summary>
    public void EndFrame()
    {
        WasDown = IsDown;
    }
}
```

### Task 4: Create InputBindings Class

**File:** `src/BeetWarriors/Input/InputBindings.cs`

```csharp
using Microsoft.Xna.Framework.Input;

namespace BeetWarriors.Input;

/// <summary>
/// Stores keyboard and gamepad bindings for all game actions.
/// </summary>
public class InputBindings
{
    // Keyboard bindings (primary and secondary)
    public Dictionary<GameAction, Keys[]> KeyboardBindings { get; } = new()
    {
        [GameAction.Up] = [Keys.Up, Keys.W],
        [GameAction.Down] = [Keys.Down, Keys.S],
        [GameAction.Left] = [Keys.Left, Keys.A],
        [GameAction.Right] = [Keys.Right, Keys.D],
        [GameAction.Pause] = [Keys.Escape, Keys.P],
        [GameAction.Confirm] = [Keys.Enter, Keys.Space],
        [GameAction.Cancel] = [Keys.Escape, Keys.Back],
    };

    // Gamepad bindings
    public Dictionary<GameAction, Buttons[]> GamepadBindings { get; } = new()
    {
        [GameAction.Up] = [Buttons.DPadUp, Buttons.LeftThumbstickUp],
        [GameAction.Down] = [Buttons.DPadDown, Buttons.LeftThumbstickDown],
        [GameAction.Left] = [Buttons.DPadLeft, Buttons.LeftThumbstickLeft],
        [GameAction.Right] = [Buttons.DPadRight, Buttons.LeftThumbstickRight],
        [GameAction.Pause] = [Buttons.Start],
        [GameAction.Confirm] = [Buttons.A],
        [GameAction.Cancel] = [Buttons.B],
    };

    public bool IsKeyBound(GameAction action, Keys key)
    {
        return KeyboardBindings.TryGetValue(action, out var keys) && keys.Contains(key);
    }

    public bool IsButtonBound(GameAction action, Buttons button)
    {
        return GamepadBindings.TryGetValue(action, out var buttons) && buttons.Contains(button);
    }
}
```

### Task 5: Create InputSystem Class

**File:** `src/BeetWarriors/Input/InputSystem.cs`

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Input;

namespace BeetWarriors.Input;

/// <summary>
/// Manages all input polling for keyboard and gamepad.
/// Provides action-based queries and movement vector.
/// </summary>
public class InputSystem
{
    private const float AnalogDeadzone = 0.2f;

    private KeyboardState _currentKeyboard;
    private KeyboardState _previousKeyboard;
    private GamePadState _currentGamepad;
    private GamePadState _previousGamepad;

    private readonly Dictionary<GameAction, ActionState> _actionStates = new();
    private readonly InputBindings _bindings = new();

    public InputSystem()
    {
        // Initialize action states for all actions
        foreach (GameAction action in Enum.GetValues<GameAction>())
        {
            _actionStates[action] = new ActionState();
        }
    }

    /// <summary>
    /// Call once per frame before game logic to update input state.
    /// </summary>
    public void Update()
    {
        // Store previous states
        _previousKeyboard = _currentKeyboard;
        _previousGamepad = _currentGamepad;

        // Poll current states
        _currentKeyboard = Keyboard.GetState();
        _currentGamepad = GamePad.GetState(PlayerIndex.One);

        // Update all action states
        foreach (GameAction action in Enum.GetValues<GameAction>())
        {
            var state = _actionStates[action];
            state.WasDown = state.IsDown;
            state.IsDown = IsActionDownRaw(action);
            _actionStates[action] = state;
        }
    }

    /// <summary>
    /// Returns true if action is currently held down.
    /// </summary>
    public bool IsActionDown(GameAction action)
    {
        return _actionStates[action].IsDown;
    }

    /// <summary>
    /// Returns true only on the frame the action was first pressed.
    /// </summary>
    public bool IsActionPressed(GameAction action)
    {
        return _actionStates[action].IsPressed;
    }

    /// <summary>
    /// Returns true only on the frame the action was released.
    /// </summary>
    public bool IsActionReleased(GameAction action)
    {
        return _actionStates[action].IsReleased;
    }

    /// <summary>
    /// Returns normalized 8-way movement vector.
    /// Combines digital (keyboard/d-pad) with analog (stick) input.
    /// </summary>
    public Vector2 GetMovementVector()
    {
        // Start with digital movement
        var move = Vector2.Zero;

        if (IsActionDown(GameAction.Up)) move.Y -= 1;
        if (IsActionDown(GameAction.Down)) move.Y += 1;
        if (IsActionDown(GameAction.Left)) move.X -= 1;
        if (IsActionDown(GameAction.Right)) move.X += 1;

        // If no digital input, try analog stick
        if (move == Vector2.Zero && _currentGamepad.IsConnected)
        {
            move = GetAnalogMovement();
        }

        // Normalize for consistent diagonal speed
        if (move.LengthSquared() > 1f)
        {
            move = Vector2.Normalize(move);
        }

        return move;
    }

    /// <summary>
    /// Returns true if a gamepad is connected.
    /// </summary>
    public bool IsGamepadConnected => _currentGamepad.IsConnected;

    private Vector2 GetAnalogMovement()
    {
        var stick = _currentGamepad.ThumbSticks.Left;

        // Y is inverted on gamepad (up is positive)
        stick.Y = -stick.Y;

        // Apply deadzone
        if (stick.Length() < AnalogDeadzone)
            return Vector2.Zero;

        // Scale magnitude past deadzone to 0-1 range
        var direction = Vector2.Normalize(stick);
        var magnitude = (stick.Length() - AnalogDeadzone) / (1f - AnalogDeadzone);

        return direction * magnitude;
    }

    private bool IsActionDownRaw(GameAction action)
    {
        // Check keyboard bindings
        if (_bindings.KeyboardBindings.TryGetValue(action, out var keys))
        {
            foreach (var key in keys)
            {
                if (_currentKeyboard.IsKeyDown(key))
                    return true;
            }
        }

        // Check gamepad bindings
        if (_currentGamepad.IsConnected && _bindings.GamepadBindings.TryGetValue(action, out var buttons))
        {
            foreach (var button in buttons)
            {
                if (_currentGamepad.IsButtonDown(button))
                    return true;
            }
        }

        return false;
    }
}
```

### Task 6: Integrate InputSystem into Game1

**File:** `src/BeetWarriors/Game1.cs` (modify existing)

Update Game1.cs to create and update the InputSystem:

```csharp
using Microsoft.Xna.Framework;
using Microsoft.Xna.Framework.Graphics;
using BeetWarriors.Input;

namespace BeetWarriors;

public class Game1 : Game
{
    private GraphicsDeviceManager _graphics;
    private SpriteBatch _spriteBatch;
    private InputSystem _input;

    public Game1()
    {
        _graphics = new GraphicsDeviceManager(this);
        Content.RootDirectory = "Content";
        IsMouseVisible = true;
    }

    protected override void Initialize()
    {
        _input = new InputSystem();
        base.Initialize();
    }

    protected override void LoadContent()
    {
        _spriteBatch = new SpriteBatch(GraphicsDevice);
    }

    protected override void Update(GameTime gameTime)
    {
        _input.Update();

        // Handle pause/exit
        if (_input.IsActionPressed(GameAction.Pause))
        {
            Exit();
        }

        // Debug: Log movement vector (remove after testing)
        var movement = _input.GetMovementVector();
        if (movement != Vector2.Zero)
        {
            System.Diagnostics.Debug.WriteLine($"Movement: {movement}");
        }

        base.Update(gameTime);
    }

    protected override void Draw(GameTime gameTime)
    {
        GraphicsDevice.Clear(Color.CornflowerBlue);
        base.Draw(gameTime);
    }
}
```

---

## Post-Implementation Checklist

- [ ] Project builds without errors (`dotnet build`)
- [ ] Game runs (`dotnet run --project src/BeetWarriors`)
- [ ] Arrow keys produce movement output in debug console
- [ ] WASD keys produce movement output
- [ ] Diagonal movement is normalized (magnitude = 1)
- [ ] Gamepad d-pad works (if controller connected)
- [ ] Analog stick works with deadzone (if controller connected)
- [ ] Escape/Pause exits the game
- [ ] No perceptible input latency

---

## Verification Commands

```bash
# Build
dotnet build

# Run
dotnet run --project src/BeetWarriors

# Test movement: press arrow keys or WASD, check debug output
# Test pause: press Escape, game should exit
```

---

## Rollback Instructions

If implementation fails:
1. Delete `src/BeetWarriors/Input/` directory
2. Restore original `Game1.cs` from git: `git checkout src/BeetWarriors/Game1.cs`

---

## Success Criteria

This playbook is complete when:
- All 4 input files exist and compile
- Game1 uses InputSystem for input handling
- 8-way movement produces correct normalized vectors
- Press detection works (action fires once on key down)
- Gamepad is supported with deadzone handling
