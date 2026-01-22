# Playbook: BUG-L1 - GI Black Screen on Game Start

**Date**: 2026-01-21
**Agent**: lighting
**Status**: Pending

## Problem

When starting any game mode with GI enabled, the screen is black on the first frame because:
1. `BeginFrame()` and light registration happen in `Update()`
2. `Draw()` can run BEFORE `Update()` on the first frame
3. Light buffer is empty/black when `RenderGIBuffers()` runs
4. Multiplicative blend: `Scene × EmptyLightBuffer = Black`

## Root Cause

**Frame timing in GameplayScene:**
```
Frame 0:
  Draw()                          ← Runs first!
    RenderGIBuffers()             ← No lights registered yet = black buffer
    CompositeGI()                 ← Black × Scene = Black screen

Frame 1:
  Update()                        ← Lights registered here (too late for Frame 0)
    BeginFrame()
    RegisterLight(player)
  Draw()
    RenderGIBuffers()             ← NOW has lights
```

## Solution

Move GI frame management from `Update()` to `Draw()`, BEFORE `RenderGIBuffers()`.

## Tasks

### 1. Remove GI code from Update() in GameplayScene.cs

**Location**: `src/BeetWarriors/Scenes/GameplayScene.cs` lines 383-402

**Remove this block:**
```csharp
// GI system frame management - MUST happen even when console is blocking
// Otherwise lights won't be registered and the scene will be dark
_giSystem?.BeginFrame();

// Register player light and shadow caster for GI system
if (_giSystem != null && _giSystem.IsEnabled)
{
    var player = _entities.Player;
    if (player?.AttachedLight != null)
    {
        _giSystem.RegisterLight(player.AttachedLight.Value);
    }

    // Also register player shadow caster for self-shadowing
    var shadowCaster = player?.GetShadowCaster();
    if (shadowCaster.HasValue)
    {
        _giSystem.RegisterShadowCaster(shadowCaster.Value);
    }
}
```

### 2. Add GI code to Draw() in GameplayScene.cs

**Location**: `src/BeetWarriors/Scenes/GameplayScene.cs` - at the START of Draw(), before `_renderer.BeginFrame()`

**Add this block:**
```csharp
public override void Draw(GameTime gameTime)
{
    // GI frame management - MUST happen at start of Draw, before RenderGIBuffers
    // This ensures lights are registered before rendering, even on the first frame
    _giSystem?.BeginFrame();
    if (_giSystem != null && _giSystem.IsEnabled)
    {
        var player = _entities.Player;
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

    _renderer.BeginFrame();
    // ... rest of Draw
}
```

### 3. Verify fix works

- [ ] Build project: `dotnet build`
- [ ] Start new game - screen should NOT be black on first frame
- [ ] Test with GI enabled at Medium quality (default)
- [ ] Test pause/unpause - GI should remain correct
- [ ] Test scene transitions (character select -> game)

## Acceptance Criteria

- [ ] GI renders correctly on the very first frame of gameplay
- [ ] Player light is visible immediately when game starts
- [ ] No black screen flicker at game start
- [ ] Pause/unpause does not cause GI issues
- [ ] Build succeeds with no new warnings

## Files Modified

| File | Action |
|------|--------|
| `src/BeetWarriors/Scenes/GameplayScene.cs` | Move GI code from Update() to Draw() |

## Notes

- The comment about "MUST happen even when console is blocking" is no longer relevant since Draw() always runs
- This fix ensures lights are registered BEFORE any rendering happens, regardless of Update() timing
