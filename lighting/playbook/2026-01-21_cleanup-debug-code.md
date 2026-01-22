# Playbook: Clean Up Debug Code from GI Fix

## Metadata
- **Date**: 2026-01-21
- **Status**: Complete
- **Priority**: MEDIUM (Code Quality)
- **Task ID**: Phase1-Task7

## Objective

Remove temporary debug code that was added during GI system development. This includes hardcoded test lights and excessive logging that clutter the codebase and console output.

## Prerequisites

- GI system should be working correctly (all previous tasks complete)
- Test the game to ensure GI still works before removing debug code

## Files to Modify

1. `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/GameplayScene.cs`

## Current State Analysis

The debug code is located in GameplayScene.cs in the Draw() method, approximately lines 620-642:

```csharp
// DEBUG: Add hardcoded test light at PLAYER position to verify GI works
if (player != null)
{
    var testLight = new Light
    {
        Position = player.Position, // Follow player
        Color = new Color(255, 220, 180), // Warm white
        Radius = 500f, // Large radius to be very visible
        Intensity = 1.0f,
        Falloff = 1.2f,
        CastsShadows = false,
        FlickerAmount = 0f,
        FlickerSpeed = 0f,
        Id = -99
    };
    _giSystem.RegisterLight(testLight);

    // Log once per second to confirm light is being registered
    if (_elapsedTime < 0.1f || (int)(_elapsedTime * 10) % 100 == 0)
    {
        Console.WriteLine($"[GI DEBUG] Test light at ({player.Position.X:F0}, {player.Position.Y:F0}), GI LightCount={_giSystem.ActiveLightCount}");
    }
}
```

This code:
1. Creates a hardcoded test light at player position
2. Logs debug messages every ~0.1 seconds
3. Was added to verify GI works but is no longer needed

The legitimate player light code follows after (lines ~644-653):
```csharp
// Also register player's own light if available
if (player?.AttachedLight != null)
{
    _giSystem.RegisterLight(player.AttachedLight.Value);
}
var shadowCaster = player?.GetShadowCaster();
if (shadowCaster.HasValue)
{
    _giSystem.RegisterShadowCaster(shadowCaster.Value);
}
```

This code should be KEPT - it's the proper way to register player lighting.

## Implementation Steps

### Step 1: Backup Current State

Before making changes, ensure you understand what will be removed:

1. Open `/home/a/Work/beet-warriors/engine/src/BeetWarriors/Scenes/GameplayScene.cs`
2. Navigate to the `Draw()` method (~line 611)
3. Locate the debug code block (starts with `// DEBUG:`)

### Step 2: Remove Debug Test Light Code

Delete the following lines (approximately lines 620-642):

```csharp
// DELETE THIS ENTIRE BLOCK:

// DEBUG: Add hardcoded test light at PLAYER position to verify GI works
if (player != null)
{
    var testLight = new Light
    {
        Position = player.Position, // Follow player
        Color = new Color(255, 220, 180), // Warm white
        Radius = 500f, // Large radius to be very visible
        Intensity = 1.0f,
        Falloff = 1.2f,
        CastsShadows = false,
        FlickerAmount = 0f,
        FlickerSpeed = 0f,
        Id = -99
    };
    _giSystem.RegisterLight(testLight);

    // Log once per second to confirm light is being registered
    if (_elapsedTime < 0.1f || (int)(_elapsedTime * 10) % 100 == 0)
    {
        Console.WriteLine($"[GI DEBUG] Test light at ({player.Position.X:F0}, {player.Position.Y:F0}), GI LightCount={_giSystem.ActiveLightCount}");
    }
}
```

### Step 3: Keep Legitimate Player Light Code

Ensure this code remains intact:

```csharp
// Also register player's own light if available
if (player?.AttachedLight != null)
{
    _giSystem.RegisterLight(player.AttachedLight.Value);
}
var shadowCaster = player?.GetShadowCaster();
if (shadowCaster.HasValue)
{
    _giSystem.RegisterShadowCaster(shadowCaster.Value);
}
```

### Step 4: Verify Clean Block Structure

After removal, the Draw() method should look like:

```csharp
public override void Draw(GameTime gameTime)
{
    // GI frame management - MUST happen at start of Draw, before RenderGIBuffers
    // This ensures lights are registered before rendering, even on the first frame
    _giSystem?.BeginFrame();
    if (_giSystem != null && _giSystem.IsEnabled)
    {
        var player = _entities.Player;

        // Register player's light if available
        if (player?.AttachedLight != null)
        {
            _giSystem.RegisterLight(player.AttachedLight.Value);
        }
        var shadowCaster = player?.GetShadowCaster();
        if (shadowCaster.HasValue)
        {
            _giSystem.RegisterShadowCaster(shadowCaster.Value);
        }
    }

    // Render to native resolution using RenderSystem
    _renderer.BeginFrame();
    // ... rest of Draw method
```

### Step 5: Consider Adding Proper Player Torch Light

If the player should have a visible light, add it through the character system instead. This is out of scope for this task but noted for future work.

**Future Enhancement (not required for this task):**
- Add `Light` property to Player class
- Configure light in character definition
- Register light automatically in entity update

### Step 6: Check for Other Debug Code

Search for other debug code that may need cleanup:

1. Search for `[GI DEBUG]` in the codebase
2. Search for `Console.WriteLine` in GISystem.cs
3. Search for `// DEBUG:` comments related to lighting

Remove any other temporary debug code found, but be careful not to remove legitimate logging or diagnostic code.

### Step 7: Build and Test

1. Build the project: `dotnet build`
2. Run the game: `dotnet run --project src/BeetWarriors`
3. Verify:
   - No debug messages appear in console every 0.1 seconds
   - GI still works (lights illuminate the scene)
   - Player's actual attached light (if any) still works
   - No visual regression from removing test light

## Verification

### Test 1: No Debug Logging
1. Run the game
2. Open a terminal and observe console output
3. Verify NO messages like `[GI DEBUG] Test light at...` appear
4. Only startup/initialization messages should appear

### Test 2: GI Still Works
1. Run the game, start gameplay
2. Enable GI via console: `gi on` or `gi medium`
3. Verify lights in the scene still illuminate properly
4. Add a test light via console: `light 500 500 300 255 200 150`
5. Verify the light appears and illuminates the area

### Test 3: Player Light (if applicable)
1. Check if player has an attached light
2. If so, verify it still works after debug code removal
3. The proper light registration code should handle this

### Test 4: No Compilation Errors
1. `dotnet build` should succeed
2. No warnings about unused variables from removed code

### Test 5: Clean Console
1. Run game for 30+ seconds
2. Console should not be flooded with debug messages
3. Only legitimate game events should be logged

## Completion Criteria

- [x] Debug test light creation code removed (lines ~621-635)
- [x] Debug logging code removed (lines ~637-641)
- [x] Legitimate player light registration kept (lines ~645-653)
- [x] No `[GI DEBUG]` messages appear in console during gameplay
- [x] GI system still works correctly without debug light
- [x] Player's actual attached light (if any) still registers
- [x] Project compiles without errors or warnings (pre-existing warnings remain but are unrelated)
- [x] No visual regression (proper lights still work)

## Code Diff

**Before:**
```csharp
if (_giSystem != null && _giSystem.IsEnabled)
{
    var player = _entities.Player;

    // DEBUG: Add hardcoded test light at PLAYER position to verify GI works
    if (player != null)
    {
        var testLight = new Light
        {
            Position = player.Position,
            Color = new Color(255, 220, 180),
            Radius = 500f,
            Intensity = 1.0f,
            Falloff = 1.2f,
            CastsShadows = false,
            FlickerAmount = 0f,
            FlickerSpeed = 0f,
            Id = -99
        };
        _giSystem.RegisterLight(testLight);

        if (_elapsedTime < 0.1f || (int)(_elapsedTime * 10) % 100 == 0)
        {
            Console.WriteLine($"[GI DEBUG] Test light at ({player.Position.X:F0}, {player.Position.Y:F0}), GI LightCount={_giSystem.ActiveLightCount}");
        }
    }

    // Also register player's own light if available
    if (player?.AttachedLight != null)
    {
        _giSystem.RegisterLight(player.AttachedLight.Value);
    }
    // ...
}
```

**After:**
```csharp
if (_giSystem != null && _giSystem.IsEnabled)
{
    var player = _entities.Player;

    // Register player's light if available
    if (player?.AttachedLight != null)
    {
        _giSystem.RegisterLight(player.AttachedLight.Value);
    }
    var shadowCaster = player?.GetShadowCaster();
    if (shadowCaster.HasValue)
    {
        _giSystem.RegisterShadowCaster(shadowCaster.Value);
    }
}
```

## Notes

### Why This Matters
- Debug code clutters the codebase
- Console spam makes it hard to see important messages
- Hardcoded test lights can mask real issues
- Clean code is easier to maintain

### Future Player Lighting
If the player should have a visible light source (torch, lantern, etc.), implement it properly:
1. Add light configuration to character definition
2. Create/destroy light based on game state
3. Register through the entity system, not hardcoded in Draw()
