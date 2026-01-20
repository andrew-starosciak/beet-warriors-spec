# Input System - Claude Context

## Purpose

This spec defines the input system for Beet Warriors, handling keyboard and gamepad input with configurable bindings and action abstraction.

## Key Files

- `engine/src/BeetWarriors/Input/` - Input system implementation (to be created)
- `engine/src/BeetWarriors/Content/` - Default bindings configuration

## Dependencies

- MonoGame input APIs (Keyboard, GamePad, KeyboardState, GamePadState)

## Implementation Notes

- Poll input state each frame in Update()
- Store previous frame state for press detection
- Use MonoGame's GamePad.GetState() with PlayerIndex.One
- Consider input recording/playback for replays (future feature)

## Related Specs

- `entity-system/` - Player entity consumes movement/action input
- `rendering/` - UI needs confirm/cancel for menu navigation
