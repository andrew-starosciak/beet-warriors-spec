# Ability System - Todo

## Phase 6.5.4-6.5.7: Complete

All ability system functionality has been implemented.

## Completed

### Phase 6.5.4 - Ability Class
- [x] Create AbilityType enum (BuffSelf, DamageArea, Utility)
- [x] Create AbilityDefinition struct with cooldown, duration, type
- [x] Define 4 evolution abilities (RapidFire, CrimsonFury, PrecisionStrike, CycloneMastery)
- [x] Create AbilityInstance class for runtime state
- [x] Implement cooldown and active time tracking
- [x] Add TryActivate() and Update() methods

### Phase 6.5.5 - AbilityManager
- [x] Create AbilityManager with 3 ability slots (Q, E, R)
- [x] Track unlocked abilities via HashSet
- [x] Implement UnlockAbility() with auto-slot assignment
- [x] Implement TryActivateAbility() for slot activation
- [x] Subscribe to AbilityUnlockedEvent for auto-unlocking
- [x] Publish AbilityActivatedEvent and AbilityExpiredEvent

### Phase 6.5.6 - Input Binding (Q/E/R)
- [x] Add Q/E/R key detection in GameplayScene.Update()
- [x] Call AbilityManager.TryActivateAbility() on key press
- [x] Track previous keyboard state for edge detection

### Phase 6.5.7 - Ability Bar UI
- [x] Create AbilitySlotDisplay class (56x56 pixels)
- [x] Display key label (Q/E/R) in top-left corner
- [x] Show cooldown overlay and remaining seconds
- [x] Show active glow effect when buff is active
- [x] Add ready flash when cooldown completes
- [x] Integrate into HUDManager (right side, vertically stacked)
- [x] Add UpdateAbilities() method to HUDManager

## Future Enhancements

- [ ] Add ability VFX on activation
- [ ] Add ability sound effects
- [ ] Integrate ability buffs with stats system
- [ ] Add more abilities from future evolutions
