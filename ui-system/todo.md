# UI System - Todo

## Completed (Phase 2.6 - Damage Numbers)

### Damage Numbers Implementation
- [x] Create DamageNumber class with position, text, color, scale, lifetime, velocity, alpha
- [x] Create DamageNumberManager with fixed-size array pooling (no allocations during gameplay)
- [x] Implement spawn with random offset to spread overlapping numbers
- [x] Add color coding: white (normal), yellow (crit), red (player damage), green (heal)
- [x] Add scale based on damage amount (1.0, 1.2, 1.5 for small/medium/large)
- [x] Add float-up animation with fade over 1 second
- [x] Add EnemyDamagedEvent to GameEvents.cs for damage number spawning
- [x] Subscribe DamageNumberManager to PlayerDamagedEvent and EnemyDamagedEvent
- [x] Integrate with RenderSystem for world-space damage number rendering
- [x] Integrate with GameplayScene update loop

## Completed (Phase 2.5)

### Phase 2.5a - HP/XP Bar Enhancements (Complete)
- [x] HP bar already connected to Player.CurrentHP/MaxHP via HUDManager.Update()
- [x] XP bar has smooth fill animation via UseSmoothFill=true
- [x] Add HP bar flash effect on damage (red flash, quick fade)
- [x] Add HP bar pulse effect on heal (green pulse, expand-contract)
- [x] Add HP bar color transition based on health percentage (green->yellow->red)
- [x] Add HP change detection for triggering visual effects in HUDManager
- [x] Add level-up flash effect on XP bar when level increases
- [x] Add UpdateAnimations(deltaTime) method for frame-rate independent effects

## Completed (Phase 3.9 - Weapon Slot Display)

### WeaponSlotDisplay Implementation
- [x] Create WeaponSlotDisplay class inheriting from UIElement
  - [x] Slot background (dark rectangle with border)
  - [x] Weapon icon (placeholder colored rectangle by weapon type)
  - [x] Level badge in bottom-right corner (1-8)
  - [x] Cooldown overlay (semi-transparent fill from bottom)
  - [x] Evolution glow effect for max-level weapons (pulsing gold border)
  - [x] Empty slot state (dimmed outline)
- [x] Add SetWeapon(WeaponInstance) method to update display
- [x] Add Update(float deltaTime) for cooldown and glow animations
- [x] Draw method using SpriteBatch and pixel texture

### HUDManager Integration
- [x] Add WeaponSlotDisplay array (6 slots) to HUDManager
- [x] Position slots horizontally (bottom-center of screen)
- [x] Add UpdateWeapons(WeaponManager, PlayerStats) method to sync state
- [x] Update Draw() to render weapon slots
- [x] Wire up in GameplayScene Update() to sync with player weapons

### Player Integration
- [x] Add PlayerStats and WeaponManager properties to Player class
- [x] Add FacingDirection tracking for weapon aiming
- [x] Update Player.Update() to call Weapons.Update()
- [x] Add starting weapon (PeaShooter) in EntityManager

## Completed (Phase 4.15 - Passive Slot Display)

### PassiveSlotDisplay Implementation
- [x] Create PassiveSlotDisplay class inheriting from UIElement
  - [x] Slot background (dark rectangle with border)
  - [x] Passive icon (placeholder colored rectangle by passive type)
  - [x] Level badge in bottom-right corner (1-5)
  - [x] Max level glow effect for evolution-ready passives (pulsing gold border)
  - [x] Empty slot state (dimmed outline)
- [x] Add SetPassive(PassiveInstance) method to update display
- [x] Add Update(float deltaTime) for glow animations
- [x] Draw method using SpriteBatch and pixel texture

### HUDManager Integration
- [x] Add PassiveSlotDisplay array (6 slots) to HUDManager
- [x] Position slots horizontally (top-left of screen, x=32, y=32)
- [x] Add UpdatePassives(PassiveManager) method to sync state
- [x] Update Draw() to render passive slots
- [x] Wire up in GameplayScene Update() to sync with player passives

### Player Integration
- [x] Add PassiveManager property to Player class
- [x] Clear passives on spawn for fresh run start

## Completed (Phase 4.6-4.7 - Level-up Overlay and Upgrade Cards)

### UpgradeCard Implementation
- [x] Create UpgradeCard class inheriting from UIElement
  - [x] Size: 280x400 pixels per card
  - [x] Background with colored border (gold = rare, white = common)
  - [x] Icon placeholder (64x64 colored rectangle based on type)
  - [x] Name text placeholder (centered)
  - [x] Description text placeholder (wrapped, smaller font)
  - [x] Level badge for upgrades (e.g., "Lv.2 -> Lv.3")
  - [x] NEW badge for new weapons/passives
  - [x] Selected state with pulse animation
- [x] Create UpgradeOption data class with all upgrade types
- [x] Create UpgradeType enum (NewWeapon, WeaponUpgrade, NewPassive, PassiveUpgrade)
- [x] Create UpgradeRarity enum (Common, Rare)
- [x] Add helper methods for creating upgrade options from weapons/passives

### LevelUpOverlay Enhancement
- [x] Subscribe to PlayerLevelUpEvent (via GamePauseRequestEvent)
- [x] Show when level-up occurs, hide on selection
- [x] 3 cards centered horizontally with spacing
- [x] Title "LEVEL UP!" with level number
- [x] Animated entrance (fade in, header slides down, cards slide up with stagger)
- [x] Keyboard navigation: Arrow keys/WASD to select, Enter/Space/Z to confirm
- [x] Gamepad navigation: D-pad/stick to select, A button to confirm
- [x] Publish UpgradeSelectedEvent when selection made

### Integration with ProgressionManager
- [x] Generate available choices from WeaponManager/PassiveManager
- [x] Prioritize: weapon upgrades > passive upgrades > new weapons > new passives
- [x] After selection, call appropriate Add/LevelUp method
- [x] Re-apply passive bonuses to PlayerStats after passive changes
- [x] Handle multiple pending level-ups (re-generate options and restart animation)
- [x] Resume game after final selection

## Completed (Phase 2.7 - XP Pickup Indicators)

- [x] Add DamageType.XP to DamageNumber.cs (cyan color for XP)
- [x] Subscribe DamageNumberManager to XPCollectedEvent
- [x] Display "+X" floating text at pickup position using existing float-up animation
- [x] Use smaller scale (0.8) for XP numbers to differentiate from damage

## Completed (Phase 2.8 - Player Damage/Heal Number Positions)

- [x] Add Position field to PlayerDamagedEvent in GameEvents.cs
- [x] Update Player damage handling to include position when publishing event
- [x] Implement OnPlayerDamaged handler in DamageNumberManager to spawn red numbers
- [x] Add Position field to PlayerHealedEvent in GameEvents.cs
- [x] Update heal handling to include position when publishing event
- [x] Implement OnPlayerHealed handler in DamageNumberManager to spawn green numbers

## Completed (Phase 2.9 - Death Screen Run Statistics)

- [x] Add RunStats constructor parameter to GameOverScene
- [x] Create RunEndStats class to hold actual run data (time, kills, level, damage dealt)
- [x] Modify GameplayScene to track damage dealt during run
- [x] Pass actual run stats when transitioning to GameOverScene on player death
- [x] Display real statistics instead of placeholder values

## Completed (Phase 2.10 - BitmapFont Integration)

Integrated MonoGame SpriteFont for proper text rendering using JetBrainsMono Nerd Font (FiraCode fallback). Replaced all placeholder rectangle-based text rendering with actual font rendering.

- [x] Created FiraCode_12/16/20/28.spritefont definition files (using JetBrainsMono)
- [x] Updated Content.mgcb to include font files
- [x] Created FontManager static class with DrawText/MeasureText helpers
- [x] Initialized FontManager in Game1.LoadContent()
- [x] Updated TextElement to use FontManager for actual text rendering
- [x] Updated DamageNumberManager to render actual numbers with shadows
- [x] Updated DebugConsole to use FontManager for readable text
- [x] Updated HUDManager TextElement initializations to use FontSize
- [x] Build succeeded with all font rendering in place

## Completed (Phase 6.8 - Ability Unlock in Evolution UI)

### Evolution UI Enhancement (2026-01-19)
- [x] Add _unlockedAbilityName field to EvolutionNotificationOverlay
- [x] Update constructor to accept optional unlockedAbilityName parameter
- [x] Add cyan color constants for ability UI elements
- [x] Add DrawAbilityUnlock() method with glowing panel
- [x] Display "ABILITY UNLOCKED!" header and ability name with pulsing glow
- [x] Add _pendingAbilityUnlockName field to GameplayScene
- [x] Subscribe to AbilityUnlockedEvent in GameplayScene
- [x] Add OnAbilityUnlocked() handler to cache ability name
- [x] Update OnWeaponEvolved() to pass ability name to overlay

## Completed (Phase 6.5.7 - Ability Bar UI)

### Ability Slot Display (2026-01-19)
- [x] Create AbilitySlotDisplay class (56x56 pixels)
- [x] Display key label (Q/E/R) in top-left corner
- [x] Show ability icon colored by ability type
- [x] Show cooldown overlay (fills bottom to top)
- [x] Show cooldown text with seconds remaining
- [x] Show active glow effect (pulsing cyan)
- [x] Add ready flash when cooldown completes
- [x] Integrate 3 slots into HUDManager (right side, vertically stacked)
- [x] Add UpdateAbilities(AbilityManager) method to HUDManager

## Backlog (Future Phases)

### Future Features
- [ ] Boss health bar (centered top, only when boss active)
- [ ] Notification popup system (evolution, achievement unlocks)

---

## Phase B.16.8: Damage Number Config Integration

**Depends On**: B.16.0 (data-system infrastructure) must be complete first
**Track B Task**: B.16.8

### Pending

- [ ] **B.16.8 Data-Driven Damage Number Settings** - Consume UI config from game_config.json
  - **Issue**: Damage number appearance settings are hardcoded in DamageNumberManager.cs
  - **Fix**: Read damage number settings from `ContentDataManager.GameConfig.DamageNumbers`
  - **Modify Files**:
    - `src/BeetWarriors/UI/DamageNumberManager.cs` - Read from GameConfig instead of hardcoded values
  - **Settings to consume**:
    - `maxCount` (currently 100) - Maximum damage numbers in pool
    - `lifetime` (currently 1.0f) - How long numbers display before fading
    - `floatSpeed` (currently 80f) - Upward velocity in pixels/sec
    - `spreadRange` (currently 20f) - Random horizontal offset range
    - `scaleThresholds.medium` (currently 50) - Damage value for medium scale
    - `scaleThresholds.large` (currently 100) - Damage value for large scale
    - `scaleValues.small` (currently 1.0f) - Scale for low damage
    - `scaleValues.medium` (currently 1.2f) - Scale for medium damage
    - `scaleValues.large` (currently 1.5f) - Scale for high damage
  - **Implementation**:
    ```csharp
    // In DamageNumberManager
    private void LoadConfig()
    {
        var config = ContentDataManager.GameConfig.DamageNumbers;
        _lifetime = config.Lifetime;
        _floatSpeed = config.FloatSpeed;
        _spreadRange = config.SpreadRange;
        _scaleThresholds = (config.ScaleThresholds.Medium, config.ScaleThresholds.Large);
        _scaleValues = (config.ScaleValues.Small, config.ScaleValues.Medium, config.ScaleValues.Large);
    }

    private float GetScale(float damage)
    {
        if (damage >= _scaleThresholds.Large) return _scaleValues.large;
        if (damage >= _scaleThresholds.Medium) return _scaleValues.medium;
        return _scaleValues.small;
    }
    ```
  - **Hot-Reload Support**:
    - Subscribe to `ContentDataManager.OnDataReloaded`
    - On "game_config" reload, call `LoadConfig()`
    - Pool size changes require scene restart (warn in console)
    - Other changes apply to newly spawned damage numbers
  - **Verification**: Changes to game_config.json damageNumbers section affect visual appearance
