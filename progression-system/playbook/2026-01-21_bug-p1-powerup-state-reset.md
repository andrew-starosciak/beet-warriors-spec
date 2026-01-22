# Playbook: BUG-P1 - Power Up State Reset (Items Disappear)

**Date**: 2026-01-21
**Agent**: progression-system
**Status**: Pending

## Problem

When player selects an upgrade after leveling up, all collected weapons and passives disappear. The game state resets to only having the starter weapon (PeaShooter).

## Root Cause

**LevelUpOverlay.cs lines 756-763:**
```csharp
_gameplayScene.Resume();
ScreenManager.LoadScreen(
    _gameplayScene,                    // ← REINITIALIZES THE SCENE
    SceneTransitions.LevelUpConfirm(GraphicsDevice)
);
```

`ScreenManager.LoadScreen()` reinitializes GameplayScene, which:
1. Creates new `EntityManager` (line 147)
2. EntityManager creates fresh `Player` with only starter weapon (lines 72-78)
3. All collected weapons/passives from the run are LOST

**Secondary Issue**: `ApplyUpgrade()` uses fragile reflection to access Player when `_gameplayScene.Player` is directly available.

## Solution

1. Remove `LoadScreen()` calls - scene is already in memory, just call `Resume()`
2. Replace reflection-based Player access with direct property access

## Tasks

### 1. Fix ConfirmCardSelection() - Remove LoadScreen

**Location**: `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs` lines 753-763

**Change from:**
```csharp
else
{
    // Resume gameplay with white fade (indicates selection confirmed)
    _gameplayScene.Resume();
#pragma warning disable CS0618 // LoadScreen is obsolete but transition support requires it
    ScreenManager.LoadScreen(
        _gameplayScene,
        SceneTransitions.LevelUpConfirm(GraphicsDevice)
    );
#pragma warning restore CS0618
}
```

**Change to:**
```csharp
else
{
    // Resume gameplay - DON'T reload the scene (would lose all items!)
    _gameplayScene.Resume();
}
```

### 2. Fix UseSkip() - Remove LoadScreen

**Location**: `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs` lines 714-722

**Change from:**
```csharp
private void UseSkip()
{
    _gameplayScene?.Progression?.UseSkip();

    // Resume gameplay
    _gameplayScene?.Resume();
#pragma warning disable CS0618 // LoadScreen is obsolete but transition support requires it
    ScreenManager.LoadScreen(
        _gameplayScene,
        SceneTransitions.LevelUpConfirm(GraphicsDevice)
    );
#pragma warning restore CS0618
}
```

**Change to:**
```csharp
private void UseSkip()
{
    _gameplayScene?.Progression?.UseSkip();

    // Resume gameplay - DON'T reload the scene (would lose all items!)
    _gameplayScene?.Resume();
}
```

### 3. Fix ApplyUpgrade() - Replace reflection with direct access

**Location**: `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs` lines 766+

GameplayScene has `public Player? Player` property (line 106). Use it directly.

**Change from:**
```csharp
private void ApplyUpgrade(UpgradeOption option)
{
    try
    {
        // Get managers from gameplay scene via reflection
        var entitiesField = _gameplayScene.GetType().GetField("_entities",
            System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance);
        if (entitiesField == null) return;

        var entities = entitiesField.GetValue(_gameplayScene);
        var playerProp = entities?.GetType().GetProperty("Player");
        var playerObj = playerProp?.GetValue(entities);

        var weaponManager = playerObj?.GetType().GetProperty("Weapons")?.GetValue(playerObj) as WeaponManager;
        // ... etc
```

**Change to:**
```csharp
private void ApplyUpgrade(UpgradeOption option)
{
    var player = _gameplayScene.Player;
    if (player == null) return;

    var weaponManager = player.Weapons;
    var passiveManager = player.Passives;
    var playerStats = player.Stats;

    switch (option.Type)
    {
        case UpgradeType.NewWeapon:
            weaponManager?.AddWeapon(option.WeaponType!.Value);
            break;
        case UpgradeType.WeaponUpgrade:
            weaponManager?.UpgradeWeapon(option.WeaponType!.Value);
            break;
        case UpgradeType.NewPassive:
            passiveManager?.AddPassive(option.PassiveType!.Value);
            break;
        case UpgradeType.PassiveUpgrade:
            passiveManager?.UpgradePassive(option.PassiveType!.Value);
            break;
    }
}
```

### 4. Verify fix works

- [ ] Build project: `dotnet build`
- [ ] Start game and collect 2-3 weapons/passives
- [ ] Level up and select an upgrade
- [ ] Verify ALL previous weapons/passives are still there
- [ ] Test Skip option - verify items retained
- [ ] Test Reroll option - verify items retained
- [ ] Test multiple rapid level-ups

## Acceptance Criteria

- [ ] Selecting an upgrade does NOT reset game state
- [ ] All collected weapons remain after level up
- [ ] All collected passives remain after level up
- [ ] Skip option works without losing items
- [ ] Reroll option works without losing items
- [ ] Multiple consecutive level-ups work correctly
- [ ] Build succeeds with no new warnings
- [ ] No reflection-related exceptions

## Files Modified

| File | Action |
|------|--------|
| `src/BeetWarriors/Scenes/Overlays/LevelUpOverlay.cs` | Remove LoadScreen calls, refactor ApplyUpgrade |

## Notes

- The `ScreenManager.LoadScreen()` pattern is used elsewhere (PauseOverlay, EvolutionNotificationOverlay) - review if those also have issues
- The reflection approach was unnecessarily complex since GameplayScene exposes Player publicly
- Removing LoadScreen means losing the fade transition effect, but game state is more important
