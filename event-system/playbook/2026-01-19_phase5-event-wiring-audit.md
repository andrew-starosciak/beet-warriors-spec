# Playbook: Event Wiring Audit Fix

**Date**: 2026-01-19
**Phase**: 5
**Estimated Time**: 45-60 minutes

## Objective

Fix event system gaps discovered during audit: 1 critical bug, 18 events published but not subscribed, 3 events never published. These issues affect features marked complete in Phases 3-7.

## Context

Deep dive audit revealed:
- **1 Critical Bug:** AbilityManager uses wrong Subscribe signature
- **18 Events Published → No Subscribers:** Events fire but nothing handles them
- **3 Events Never Published:** Defined but never fired

## Files to Modify

| File | Purpose |
|------|---------|
| `src/BeetWarriors/Abilities/AbilityManager.cs` | Fix Subscribe generic type bug |
| `src/BeetWarriors/Scenes/GameplayScene.cs` | Publish RunStartedEvent, subscribe to boss/level events |
| `src/BeetWarriors/UI/DamageNumberManager.cs` | Subscribe to pickup, zone events |
| `src/BeetWarriors/Particles/ParticleManager.cs` | Subscribe to specialist enemy events |
| `src/BeetWarriors/Meta/MetaManager.cs` | Subscribe to meta/character events |

## Prerequisites

- Event system core complete (Phases 1-4)
- All events defined in GameEvents.cs
- Game compiles and runs

---

## Implementation Steps

### Step 1: Fix AbilityManager Bug (5.1)

**File**: `src/BeetWarriors/Abilities/AbilityManager.cs`

**Location**: Line 83

**Change**:
```csharp
// FROM (BUG - missing generic type):
EventBus.Subscribe(_abilityUnlockedHandler);

// TO (FIXED):
EventBus.Subscribe<AbilityUnlockedEvent>(_abilityUnlockedHandler);
```

**Also fix Unsubscribe** at line ~93:
```csharp
// FROM:
EventBus.Unsubscribe(_abilityUnlockedHandler);

// TO:
EventBus.Unsubscribe<AbilityUnlockedEvent>(_abilityUnlockedHandler);
```

**Verification**: Build should succeed. Evolving a weapon should now unlock its ability.

---

### Step 2: Publish RunStartedEvent (5.2)

**File**: `src/BeetWarriors/Scenes/GameplayScene.cs`

**Location**: In `LoadContent()` or initialization, after character is set up

**Add**:
```csharp
// After character/player initialization
EventBus.Publish(new RunStartedEvent
{
    CharacterId = _characterManager.SelectedCharacter?.Id ?? "default"
});
```

**Add using if needed**:
```csharp
using BeetWarriors.Events;
```

---

### Step 3: Wire Pickup Collection Events (5.3)

**File**: `src/BeetWarriors/UI/DamageNumberManager.cs`

**Add subscriptions in constructor or Initialize**:
```csharp
EventBus.Subscribe<HealthCollectedEvent>(OnHealthCollected);
EventBus.Subscribe<MagnetCollectedEvent>(OnMagnetCollected);
EventBus.Subscribe<ChestCollectedEvent>(OnChestCollected);
```

**Add handler methods**:
```csharp
private void OnHealthCollected(HealthCollectedEvent e)
{
    // Green heal number
    SpawnNumber(e.Position, e.Amount, DamageNumberType.Heal);
}

private void OnMagnetCollected(MagnetCollectedEvent e)
{
    // Special "MAGNET!" text
    SpawnText(e.Position, "MAGNET!", Color.Yellow);
}

private void OnChestCollected(ChestCollectedEvent e)
{
    if (e.EvolutionTriggered)
    {
        SpawnText(e.Position, "EVOLVED!", Color.Gold);
    }
    else if (e.BonusXP > 0)
    {
        SpawnNumber(e.Position, e.BonusXP, DamageNumberType.XP);
    }
}
```

**Add unsubscriptions in Dispose/cleanup**.

---

### Step 4: Wire Progression Events (5.4)

**File**: `src/BeetWarriors/Scenes/GameplayScene.cs` (or dedicated UI manager)

**Add subscriptions**:
```csharp
EventBus.Subscribe<PlayerLevelUpEvent>(OnPlayerLevelUp);
EventBus.Subscribe<WeaponLeveledUpEvent>(OnWeaponLeveledUp);
```

**In MetaManager.cs, add**:
```csharp
EventBus.Subscribe<UpgradeSelectedEvent>(OnUpgradeSelected);
```

**Add handlers**:
```csharp
// GameplayScene
private void OnPlayerLevelUp(PlayerLevelUpEvent e)
{
    // Show level notification (could trigger banner or particle)
    _notificationManager?.ShowLevelUp(e.NewLevel);
}

private void OnWeaponLeveledUp(WeaponLeveledUpEvent e)
{
    // Show weapon level popup
    _notificationManager?.ShowWeaponLevel(e.WeaponType, e.NewLevel);
}

// MetaManager
private void OnUpgradeSelected(UpgradeSelectedEvent e)
{
    // Track for statistics
    _runStats.UpgradesSelected++;
}
```

---

### Step 5: Wire Ability Events (5.5)

**File**: `src/BeetWarriors/UI/AbilityBarUI.cs` (or wherever ability UI is rendered)

**Add subscriptions**:
```csharp
EventBus.Subscribe<AbilityActivatedEvent>(OnAbilityActivated);
EventBus.Subscribe<AbilityExpiredEvent>(OnAbilityExpired);
```

**Add handlers**:
```csharp
private void OnAbilityActivated(AbilityActivatedEvent e)
{
    // Start cooldown animation for slot
    if (e.SlotIndex >= 0 && e.SlotIndex < _abilitySlots.Length)
    {
        _abilitySlots[e.SlotIndex].StartCooldown(e.Duration);
    }
}

private void OnAbilityExpired(AbilityExpiredEvent e)
{
    // Find slot by ability ID and reset visual
    var slot = _abilitySlots.FirstOrDefault(s => s.AbilityId == e.AbilityId);
    slot?.ResetCooldownVisual();
}
```

---

### Step 6: Wire Zone Effect Event (5.6)

**File**: `src/BeetWarriors/UI/DamageNumberManager.cs`

**Add subscription**:
```csharp
EventBus.Subscribe<ZoneEffectAppliedEvent>(OnZoneEffectApplied);
```

**Add handler**:
```csharp
private void OnZoneEffectApplied(ZoneEffectAppliedEvent e)
{
    if (e.EffectAmount > 0)
    {
        // Damage number (could color-code by zone type)
        var type = e.ZoneType == ZoneType.Heal ? DamageNumberType.Heal : DamageNumberType.Zone;
        SpawnNumber(e.Position, (int)e.EffectAmount, type);
    }
}
```

---

### Step 7: Wire Boss Spawn Event (5.7)

**File**: `src/BeetWarriors/Scenes/GameplayScene.cs`

**Add subscription**:
```csharp
EventBus.Subscribe<BossSpawnedEvent>(OnBossSpawned);
```

**Add handler**:
```csharp
private void OnBossSpawned(BossSpawnedEvent e)
{
    // Show boss health bar
    _bossHealthBar?.Show(e.BossType);

    // Trigger boss music (when audio system is ready)
    // _audioManager?.PlayBossMusic();
}
```

---

### Step 8: Wire Specialist Enemy Events (5.8)

**File**: `src/BeetWarriors/Particles/ParticleManager.cs`

**Add subscriptions**:
```csharp
EventBus.Subscribe<SummonerSpawnEvent>(OnSummonerSpawn);
EventBus.Subscribe<PhaserTeleportEvent>(OnPhaserTeleport);
EventBus.Subscribe<SplitterDeathEvent>(OnSplitterDeath);
EventBus.Subscribe<ExploderDeathEvent>(OnExploderDeath);
```

**Add handlers**:
```csharp
private void OnSummonerSpawn(SummonerSpawnEvent e)
{
    TriggerEffect("summoner_spawn", e.SummonerPosition);
}

private void OnPhaserTeleport(PhaserTeleportEvent e)
{
    TriggerEffect("teleport_out", e.OldPosition);
    TriggerEffect("teleport_in", e.NewPosition);
}

private void OnSplitterDeath(SplitterDeathEvent e)
{
    TriggerEffect("splitter_death", e.Position);
}

private void OnExploderDeath(ExploderDeathEvent e)
{
    TriggerEffect("explosion", e.Position, e.Radius);
}
```

---

### Step 9: Wire Meta/Character Events (5.9)

**File**: `src/BeetWarriors/Meta/MetaManager.cs`

**Add subscriptions** (some may already exist, verify first):
```csharp
EventBus.Subscribe<RunEndedEvent>(OnRunEnded);
EventBus.Subscribe<CharacterSelectedEvent>(OnCharacterSelected);
EventBus.Subscribe<CharacterUnlockedEvent>(OnCharacterUnlocked);
EventBus.Subscribe<PowerUpPurchasedEvent>(OnPowerUpPurchased);
```

**Add handlers**:
```csharp
private void OnRunEnded(RunEndedEvent e)
{
    // Finalize statistics
    _stats.TotalRuns++;
    if (e.Victory) _stats.Victories++;
    _stats.TotalKills += e.Kills;
    _stats.TotalGold += e.Gold;
    Save();
}

private void OnCharacterSelected(CharacterSelectedEvent e)
{
    // Track character usage
    _characterUsageStats[e.Character]++;
}

private void OnCharacterUnlocked(CharacterUnlockedEvent e)
{
    // Ensure unlock is saved
    _unlocks.UnlockedCharacters.Add(e.CharacterId);
    Save();
}

private void OnPowerUpPurchased(PowerUpPurchasedEvent e)
{
    // Save is already called in MetaProgressionState, but verify
    Save();
}
```

---

## Acceptance Criteria

- [ ] AbilityManager.Subscribe uses correct generic type
- [ ] RunStartedEvent is published when gameplay begins
- [ ] HealthCollectedEvent shows heal number
- [ ] MagnetCollectedEvent shows "MAGNET" text
- [ ] ChestCollectedEvent shows evolution or XP
- [ ] PlayerLevelUpEvent triggers notification
- [ ] WeaponLeveledUpEvent shows popup
- [ ] AbilityActivatedEvent starts cooldown display
- [ ] AbilityExpiredEvent resets cooldown display
- [ ] ZoneEffectAppliedEvent shows damage numbers
- [ ] BossSpawnedEvent shows boss health bar
- [ ] Specialist enemy events trigger VFX
- [ ] Meta events save statistics properly
- [ ] Project compiles without errors
- [ ] All existing tests pass

---

## Verification Commands

```bash
# Build project
dotnet build

# Run tests
dotnet test

# Run game and test manually
dotnet run --project src/BeetWarriors

# Quick test sequence (in debug console):
# spawn boss_beet           # Test BossSpawnedEvent
# give weapon whip 8        # Max level weapon
# give passive spinach      # Catalyst
# spawn chest               # Test evolution + ability unlock
# damage player 10          # Test PlayerDamagedEvent (already working)
```

---

## Completion

After completing this playbook:

1. **Update `specs/event-system/todo.md`**: Move Phase 5 items to "Completed Work Items"
2. **Update `specs/event-system/implementation.md`**: Add Phase 5 completion record
3. Mark event system as fully integrated across all game systems
