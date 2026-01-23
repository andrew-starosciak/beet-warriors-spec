# Beet Warriors - Implementation Roadmap

## Dependency Graph

```
                         ┌─────────────┐
                         │    INPUT    │
                         └──────┬──────┘
                                │
                         ┌──────▼──────┐
                         │   ENTITY    │
                         │   SYSTEM    │
                         └──────┬──────┘
                                │
              ┌─────────────────┼─────────────────┐
              │                 │                 │
       ┌──────▼──────┐   ┌──────▼──────┐   ┌──────▼──────┐
       │  RENDERING  │   │    STATS    │   │   (future)  │
       └──────┬──────┘   │   SYSTEM    │   └─────────────┘
              │          └──────┬──────┘
              │                 │
       ┌──────▼──────┐          │
       │  UI SYSTEM  │◀─────────┤
       └──────┬──────┘          │
              │                 │
              └────────┬────────┘
                       │
                ┌──────▼──────┐
                │   BULLET    │
                │   SYSTEM    │
                └──────┬──────┘
                       │
                ┌──────▼──────┐
                │   WEAPON    │
                │   SYSTEM    │
                └──────┬──────┘
                       │
         ┌─────────────┼─────────────┐
         │             │             │
  ┌──────▼──────┐ ┌────▼────┐ ┌──────▼──────┐
  │   PICKUP    │ │ PASSIVE │ │ PROGRESSION │
  │   SYSTEM    │ │ SYSTEM  │ │   SYSTEM    │
  └──────┬──────┘ └────┬────┘ └──────┬──────┘
         │             │             │
         └─────────────┼─────────────┘
                       │
                ┌──────▼──────┐
                │    WAVE     │
                │   SYSTEM    │
                └──────┬──────┘
                       │
                ┌──────▼──────┐
                │  EVOLUTION  │
                │   SYSTEM    │
                └──────┬──────┘
                       │
         ┌─────────────┼─────────────┐
         │             │             │
  ┌──────▼──────┐ ┌────▼────┐ ┌──────▼──────┐
  │ CHARACTER   │ │  META   │ │   POLISH    │
  │   SYSTEM    │ │ SYSTEM  │ │ (Audio/VFX) │
  └─────────────┘ └─────────┘ └─────────────┘
```

### Phase Flow

```
Phase 0: Engine Foundation ◀── CRITICAL: Core infrastructure before ANY gameplay
       │
       ▼
Phase 1: Foundation
       │
       ▼
Phase 2: Core Stats & UI ◀── Critical: Stats blocks all combat/progression
       │
       ▼
Phase 3: Combat Core
       │
       ▼
Phase 4: Progression Loop
       │
       ▼
Phase 5: Wave & Enemies
       │
       ▼
Phase 6: Evolution System
       │
       ▼
Phase 6.5: Zone & Ability ◀── Mystic Seed powers (zones, active abilities)
       │
       ▼
Phase 7: Characters & Meta
       │
       ▼
Phase 8: Polish
       │
       ▼
Phase 9: Arena System ◀── Themed arenas, hazards, boss/elite healthbars, minimap
       │
       ▼
Phase 10: Mystic Seeds Menu System ◀── Harvest, Gardens, Farmhands, themed UI
       │
       ▼
Phase 9.75: Mystic Seed Powers ◀── Trail passives, Haki overlays, zone abilities
       │
       ▼
Phase 11: UI/UX Lifecycle ◀── Pause options, notifications, victory mode, run breakdown
       │
       ▼
Phase 12: Enemy Expansion (Optional) ◀── Elite prefixes, 5 new enemy types
       │
       ▼
Phase 13: QoL & Content (Optional) ◀── Curse, seeds, challenges, bestiary, achievements
       │
       ▼
Phase 14: Accessibility (Optional) ◀── Colorblind, high contrast, one-handed mode
       │
       ▼
Phase 9.25: Aimed Combat (Optional) ◀── Haki Strike precision targeting
```

### Parallel Tracks (run alongside main phases)
```
Track A: Prototype Assets ──────────────────▶ Boss sprites, character portraits
Track B: Data-Driven Content ✅ Complete
Track C: LDtk Tilemap ✅ Complete
Track D: Development Tooling ──────────────▶ Perf overlay, spawn viz, balance logging, replay
```

### Evolution System Dependencies

```
Max Level Weapon (Lv8) ───┐
                          ├──▶ Treasure Chest Pickup ──▶ EVOLVED WEAPON
Catalyst Passive (Lv1+) ──┘
```

---

## Implementation Phases

### Phase 0: Engine Foundation
**Goal:** Core infrastructure systems using MonoGame.Extended

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 0.1 | time-system | time | [x] Complete | None |
| 0.2 | pool-system | pool | [x] Complete | None |
| 0.3 | event-system | event | [x] Complete | None |
| 0.4 | scene-system | scene | [x] Complete | None |
| 0.5 | viewport-system | viewport | [x] Complete | None |
| 0.6 | camera-system | camera | [x] Complete | viewport-system |
| 0.7 | spatial-system | spatial | [x] Complete | None |
| 0.8 | settings-system | settings | [x] Complete | None |

**Milestone:** ✅ Empty game window with correct resolution, scene transitions working, settings persistence

---

### Phase 1: Foundation
**Goal:** Basic game loop with player movement

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 1.1 | input | input | [x] Complete | Phase 0 |
| 1.2 | entity-system (Player only) | entity-system | [x] Complete | input, camera-system |
| 1.3 | rendering (Basic sprites) | rendering | [x] Complete | entity-system, viewport-system |
| 1.4 | animation-system | animation | [x] Complete | rendering |
| 1.5 | particle-system | particle | [x] Complete | rendering |

**Milestone:** Player moves on screen with animations, particle effects working

---

### Phase 2: Core Stats & UI
**Goal:** Stat system foundation and HUD framework

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 2.1 | stats-system (Stat definitions) | stats-system | [x] Complete | Phase 1 |
| 2.2 | stats-system (Modifier stacking) | stats-system | [x] Complete | 2.1 |
| 2.3 | stats-system (Damage formulas) | stats-system | [x] Complete | 2.2 |
| 2.4 | ui-system (HUD framework) | ui-system | [x] Complete | rendering |
| 2.5 | ui-system (HP/XP bars) | ui-system | [x] Complete | stats-system, 2.4 |
| 2.6 | ui-system (Damage numbers) | ui-system | [x] Complete | stats-system, 2.4 |
| 2.7 | ui-system (Run timer display) | ui-system | [ ] Pending | 2.4 |
| 2.8 | stats-system (Shield/Armor stat) | stats-system | [ ] Pending | 2.3 |
| 2.9 | ui-system (Shield bar) | ui-system | [ ] Pending | 2.8, 2.5 |

**Milestone:** ✅ Player has visible HP bar, stats can be modified, damage numbers display

**2.7-2.9 Task Details:**
- **2.7 Run Timer Display**: MM:SS format in top-center HUD, color changes at boss times (10/20/30 min), pulses yellow at 9:30/19:30/29:30 warning
- **2.8 Shield/Armor Stat**: Secondary health pool absorbed before HP, new `Shield` stat type, damage formula: `Shield -= damage; if (damage > 0) HP -= remaining`
- **2.9 Shield Bar**: Blue bar rendered below HP bar, same width scaling, depletes before HP bar

---

### Phase 3: Combat Core
**Goal:** Player weapons, enemies, and stat-driven combat

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 3.1 | entity-system (Enemy base) | entity-system | [x] Complete | Phase 2 |
| 3.2 | entity-system (Enemy stats) | entity-system | [x] Complete | stats-system |
| 3.3 | spawn-bounds-system | spawn-bounds | [x] Complete | camera-system |
| 3.4 | bullet-system (Pool + behaviors) | bullet-system | [x] Complete | entity-system |
| 3.5 | bullet-system (Collision) | bullet-system | [x] Complete | stats-system, spawn-bounds-system |
| 3.6 | weapon-system (Weapon definitions) | weapon-system | [x] Complete | bullet-system |
| 3.7 | weapon-system (Stat scaling) | weapon-system | [x] Complete | stats-system |
| 3.8 | weapon-system (Auto-fire + slots) | weapon-system | [x] Complete | 3.6 |
| 3.9 | ui-system (Weapon slot display) | ui-system | [x] Complete | weapon-system |
| 3.10 | bullet-system (Bullet trails) | bullet-system | [x] Complete | particle-system |
| 3.11 | bullet-system (OnHit/OnExpire hooks) | bullet-system | [x] Complete | 3.5 |
| 3.12 | bullet-system (SnapBack behavior) | bullet-system | [x] Complete | 3.4 |

**Milestone:** ✅ Player kills enemies with stat-driven auto-firing weapons, damage numbers show calculations

---

### Phase 4: Progression Loop
**Goal:** XP, leveling, upgrades, passive items, reroll/banish/skip, consumables

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 4.1 | pickup-system (XP orbs S/M/L) | pickup-system | [x] Complete | Phase 3 |
| 4.2 | pickup-system (Magnetism) | pickup-system | [x] Complete | stats-system |
| 4.3 | pickup-system (Health drops) | pickup-system | [x] Complete | stats-system |
| 4.4 | progression-system (XP curves) | progression-system | [x] Complete | pickup-system |
| 4.5 | progression-system (Level-up trigger) | progression-system | [x] Complete | 4.4 |
| 4.6 | ui-system (Level-up overlay) | ui-system | [x] Complete | progression-system |
| 4.7 | ui-system (Upgrade cards) | ui-system | [x] Complete | 4.6 |
| 4.8 | progression-system (3-4 choices) | progression-system | [x] Complete | 4.7 |
| 4.9 | progression-system (Reroll system) | progression-system | [x] Complete | 4.8 |
| 4.10 | progression-system (Banish system) | progression-system | [x] Complete | 4.8 |
| 4.11 | progression-system (Skip +20% XP) | progression-system | [x] Complete | 4.8 |
| 4.12 | passive-system (Passive definitions) | passive-system | [x] Complete | stats-system |
| 4.13 | passive-system (6 slots) | passive-system | [x] Complete | 4.12 |
| 4.14 | passive-system (Level 1-5 scaling) | passive-system | [x] Complete | 4.13 |
| 4.15 | ui-system (Passive slot display) | ui-system | [x] Complete | passive-system |
| 4.16 | weapon-system (Level 1-8 scaling) | weapon-system | [x] Complete | progression-system |
| 4.17 | passive-system (OnMove hook) | passive-system | [x] Complete | 4.14 |
| 4.18 | consumable-system (Consumable definitions) | consumable-system | [ ] Pending | pickup-system |
| 4.19 | consumable-system (3 consumable slots) | consumable-system | [ ] Pending | 4.18 |
| 4.20 | ui-system (Consumable hotbar) | ui-system | [ ] Pending | 4.19 |
| 4.21 | input (Consumable hotkeys 1/2/3) | input | [ ] Pending | 4.20 |

**Milestone:** ✅ Kill -> XP orbs -> level up -> choose weapon/passive with reroll/banish/skip -> stats visibly change

**4.18-4.21 Consumable System Details:**
- **4.18 Consumable Definitions**: Single-use items (Health Potion, Speed Boost, Damage Buff, Invincibility, XP Magnet)
- **4.19 Consumable Slots**: 3 slots for consumables, separate from weapon/passive slots
- **4.20 Consumable Hotbar**: Bottom-center UI showing 3 slots with icons, quantity, cooldown overlay
- **4.21 Consumable Hotkeys**: Keys 1/2/3 activate consumables, gamepad: D-pad left/up/right

---

### Phase 5: Wave & Enemies
**Goal:** Continuous spawning, enemy variety, elites, bosses

**Pre-requisite: Debug Console (enables testing of Phases 3-4 features)**

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 5.0a | console-system (Core + toggle) | console | [x] Complete | Phase 1 (input) |
| 5.0b | console-system (Spawn commands) | console | [x] Complete | 5.0a, entity-system |
| 5.0c | console-system (Give commands) | console | [x] Complete | 5.0a, weapon/passive-system |
| 5.0d | console-system (Stat commands) | console | [x] Complete | 5.0a, stats-system |
| 5.0e | console-system (Debug toggles) | console | [x] Complete | 5.0a |
| 5.0f-1 | System Integration (BulletManager) | integration | [x] Complete | bullet-system |
| 5.0f-2 | System Integration (BulletSpawnerAdapter) | integration | [x] Complete | 5.0f-1 |
| 5.0f-3 | System Integration (PickupManager) | integration | [x] Complete | pickup-system |
| 5.0f-4 | System Integration (SpawnBoundsManager) | integration | [x] Complete | spawn-bounds-system |
| 5.0f-5 | System Integration (Collision System) | integration | [x] Complete | 5.0f-1 |
| 5.0f-6 | System Integration (RenderSystem updates) | integration | [x] Complete | 5.0f-1, 5.0f-3 |
| 5.1 | wave-system (Spawn tables) | wave-system | [x] Complete | Phase 3 |
| 5.2 | wave-system (Edge spawning) | wave-system | [x] Complete | 5.1 |
| 5.3 | wave-system (Time-based scaling) | wave-system | [x] Complete | 5.2 |
| 5.4 | entity-system (Swarmer type) | entity-system | [x] Complete | 5.1 |
| 5.5 | entity-system (Ranged type) | entity-system | [x] Complete | bullet-system |
| 5.6 | entity-system (Tank type) | entity-system | [x] Complete | stats-system |
| 5.7 | entity-system (Charger type) | entity-system | [x] Complete | entity-system |
| 5.8 | wave-system (Elite spawns 7+ min) | wave-system | [x] Complete | 5.3 |
| 5.9 | entity-system (Elite behaviors) | entity-system | [x] Complete | 5.8 |
| 5.10 | entity-system (Boss definitions) | entity-system | [x] Complete | 5.9 |
| 5.11 | wave-system (Boss spawns 10/20/30) | wave-system | [x] Complete | 5.10 |
| 5.12 | pickup-system (Treasure chests) | pickup-system | [x] Complete | 5.11 |
| 5.13 | pickup-system (Drop tables) | pickup-system | [x] Complete | 5.12 |
| 5.14 | entity-system (Splitter type) | entity-system | [x] Complete | 5.4 |
| 5.15 | entity-system (Summoner type) | entity-system | [x] Complete | 5.4 |
| 5.16 | entity-system (Phaser type) | entity-system | [x] Complete | 5.4 |
| 5.17 | entity-system (Exploder type) | entity-system | [x] Complete | 5.4 |
| 5.18 | entity-system (Shield Bearer type) | entity-system | [x] Complete | 5.4 |
| 5.19 | ui-system (Wave/threat indicator) | ui-system | [ ] Pending | 5.3 |
| 5.20 | ui-system (Enemy counter) | ui-system | [ ] Pending | 5.1 |
| 5.21 | ui-system (Boss healthbar) | ui-system | [ ] Pending | 5.10 |
| 5.22 | entity-system (Elite modifiers) | entity-system | [ ] Pending | 5.9 |
| 5.23 | rendering (Corpse persistence) | rendering | [ ] Pending | 3.1 |

**Milestone:** 9 enemy types (4 base + 5 specialist), elites at 7 min, bosses at 10/20/30 min dropping treasure chests

**Phase 5.0f System Integration Acceptance Criteria:**
- [x] Weapon auto-fires bullets when enemies exist
- [x] Bullets travel across screen
- [x] Bullets hit enemies -> damage numbers appear
- [x] Enemies die when HP reaches 0
- [x] Enemy death spawns XP orbs
- [x] XP orbs magnetize toward player
- [x] Player-enemy collision deals damage
- [x] Player invincibility after taking damage

**5.19-5.23 Task Details:**
- **5.19 Wave/Threat Indicator**: Visual indicator showing current wave intensity (calm/building/intense/boss), color-coded threat level
- **5.20 Enemy Counter**: Active enemy count in HUD corner, updates in real-time
- **5.21 Boss Healthbar**: Large horizontal HP bar at top of screen when boss is active, shows boss name
- **5.22 Elite Modifiers**: Prefix system for elites - "Fast", "Armored", "Vampiric", "Explosive" applied randomly
- **5.23 Corpse Persistence**: Enemy corpses fade over 2-5 seconds, max 100 corpses on screen, oldest removed first

---

### Phase 6: Evolution System
**Goal:** Weapon evolutions via catalyst passives and treasure chests

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 6.1 | passive-system (Catalyst tags) | passive-system | [x] Complete | Phase 4 |
| 6.2 | weapon-system (Evolution recipes) | weapon-system | [x] Complete | 6.1 |
| 6.3 | weapon-system (Max level check) | weapon-system | [x] Complete | 4.16 |
| 6.4 | pickup-system (Evolution trigger) | pickup-system | [x] Complete | 6.2, 5.12 |
| 6.5 | weapon-system (Evolved weapons 8x) | weapon-system | [x] Complete | 6.4 |
| 6.6 | ui-system (Evolution announcement) | ui-system | [x] Complete | 6.5 |
| 6.7 | weapon-system (Evolution→Ability link) | weapon-system | [x] Complete | 6.4 |
| 6.8 | ui-system (Ability unlock in evolution UI) | ui-system | [x] Complete | 6.7 |

**Milestone:** Max weapon + catalyst passive -> open chest -> evolved weapon with fanfare + ability unlock

---

### Phase 6.5: Zone & Ability Systems
**Goal:** Persistent area effects and cooldown-based active abilities (Mystic Seed powers)

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 6.5.1 | zone-system (Zone class) | zone-system | [x] Complete | Phase 3 |
| 6.5.2 | zone-system (ZoneManager) | zone-system | [x] Complete | 6.5.1 |
| 6.5.3 | zone-system (Zone rendering) | rendering | [x] Complete | 6.5.2 |
| 6.5.4 | ability-system (Ability class) | ability-system | [x] Complete | Phase 4 |
| 6.5.5 | ability-system (AbilityManager) | ability-system | [x] Complete | 6.5.4 |
| 6.5.6 | ability-system (Input Q/E/R) | input | [x] Complete | 6.5.5 |
| 6.5.7 | ui-system (Ability bar) | ui-system | [x] Complete | 6.5.5 |
| 6.5.8 | ui-system (AOE range preview) | ui-system | [ ] Pending | 6.5.7 |
| 6.5.9 | ui-system (Ability cooldown bar) | ui-system | [ ] Pending | 6.5.7 |

**Milestone:** ✅ Fire patch zones spawn from trail passives, abilities activate on Q/E/R keypress

**6.5.8-6.5.9 Task Details:**
- **6.5.8 AOE Range Preview**: Semi-transparent circle showing ability range when hovering/holding ability key
- **6.5.9 Ability Cooldown Bar**: Radial cooldown overlay on ability icons, sweeping animation

---

### Phase 7: Characters & Meta
**Goal:** Character differentiation, between-run progression, persistence

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 7.1 | character-system (4 character defs) | character-system | [x] Complete | stats-system |
| 7.2 | character-system (Starting weapons) | character-system | [x] Complete | weapon-system |
| 7.3 | character-system (Stat modifiers) | character-system | [x] Complete | stats-system |
| 7.4 | character-system (Starting passive) | character-system | [x] Complete | 4.12 |
| 7.5 | character-system (Unlock conditions) | character-system | [x] Complete | meta-system |
| 7.6 | meta-system (Gold currency) | meta-system | [x] Complete | pickup-system |
| 7.7 | meta-system (11 PowerUps) | meta-system | [x] Complete | stats-system |
| 7.8 | meta-system (Unlock tracking) | meta-system | [x] Complete | 7.6 |
| 7.9 | meta-system (Run statistics) | meta-system | [x] Complete | progression-system |
| 7.10 | meta-system (Save/Load) | meta-system | [x] Complete | 7.8 |
| 7.11 | ui-system (Character select) | ui-system | [x] Complete | character-system |
| 7.12 | ui-system (PowerUp shop) | ui-system | [x] Complete | meta-system |
| 7.13 | ui-system (Death screen + stats) | ui-system | [x] Complete | 7.9 |

**Milestone:** ✅ 4 distinct characters, gold accumulates, PowerUps purchasable, progress persists

---

### Phase 8: Polish
**Goal:** Audio/visual polish, death mode, complete game loop, overlay system

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 8.1 | wave-system (Death mode 30+) | wave-system | [x] Complete | Phase 5 |
| 8.2 | lighting (Shadow casting) | lighting | [x] Complete | rendering |
| 8.3 | lighting (Light propagation) | lighting | [x] Complete | 8.2 |
| 8.4 | rendering (Bloom/vignette) | rendering | [x] Complete | Phase 7 |
| 8.5 | rendering (Screen shake/flash) | rendering | [x] Complete | combat events |
| 8.5a | rendering (VFXCoordinator) | rendering | [x] Complete | 8.4, 8.5, particle-system |
| 8.5b | rendering (Critical hit VFX) | rendering | [x] Complete | 8.5a |
| 8.6 | audio (Music streaming) | audio | [x] Complete | None |
| 8.7 | audio (SFX pooling) | audio | [x] Complete | combat events |
| 8.8 | audio (Dynamic intensity) | audio | [x] Complete | wave-system |
| 8.9a | ui-system (OverlayManager) | ui-system | [ ] Pending | 2.4 |
| 8.9b | ui-system (PauseOverlay) | ui-system | [ ] Pending | 8.9a |
| 8.9c | ui-system (ChestRewardOverlay) | ui-system | [ ] Pending | 8.9a, 5.12 |
| 8.9d | ui-system (DeathOverlay refactor) | ui-system | [ ] Pending | 8.9a, 7.13 |
| 8.9e | ui-system (LevelUpOverlay refactor) | ui-system | [ ] Pending | 8.9a, 4.6 |
| 8.9f | ui-system (SettingsOverlay) | ui-system | [ ] Pending | 8.9a, settings-system |

**Milestone:** ✅ Complete 30-minute run with full audio/visual polish and death mode endgame

**8.9 Overlay System Details:**
- **8.9a OverlayManager**: Centralized overlay stack management, handles input blocking, transition animations
- **8.9b PauseOverlay**: Resume, Settings, Quit buttons; darkened background; ESC toggle
- **8.9c ChestRewardOverlay**: Shows chest contents with item icons, rarity glow, accept button
- **8.9d DeathOverlay Refactor**: Migrate existing death screen to overlay system
- **8.9e LevelUpOverlay Refactor**: Migrate existing level-up UI to overlay system
- **8.9f SettingsOverlay**: Audio, video, gameplay settings accessible from pause menu

---

### Phase 9: Arena System
**Goal:** Multiple themed arenas with spatial gameplay, flow patterns, environmental hazards, and minimap

#### Phase 9.0: Game Mode Foundation

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.0.1 | arena-system (GameMode enum + GameModeConfig) | arena-system | [x] Complete | Phase 8 |
| 9.0.2 | arena-system (WaveManager mode support) | wave-system | [x] Complete | 9.0.1 |
| 9.0.3 | arena-system (GameplayScene mode params) | scene | [x] Complete | 9.0.1 |
| 9.0.4 | arena-system (ModeSelectScene) | ui-system | [x] Complete | 9.0.1 |
| 9.0.5 | arena-system (Scene flow update) | scene | [x] Complete | 9.0.4 |
| 9.0.6 | arena-system (RunEndStats GameMode) | meta-system | [x] Complete | 9.0.1 |

**Game Mode Design:**

| Aspect | Standard Mode | Infinite Mode |
|--------|---------------|---------------|
| Progression | Normal time scaling (1.0x) | 1.5x time progression |
| Bosses | Fixed at 10/20/30 min | Cycling every 10 min |
| Death Mode | Starts at 30 min | Starts at 30 min (reached faster) |
| Victory | None - Death Mode continues | None - survive as long as possible |

#### Phase 9A: Core Arena Infrastructure

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.1 | arena-system (ArenaDefinition struct) | arena-system | [x] Complete | 9.0 |
| 9.2 | arena-system (3 starter arena defs) | arena-system | [x] Complete | 9.1 |
| 9.3 | arena-system (Background tiling) | rendering | [x] Complete | 9.1 |
| 9.4 | arena-system (Arena selection UI) | ui-system | [x] Complete | 9.1, 7.11 |

#### Phase 9B: Spatial Gameplay Systems

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.5 | arena-system (Map dimensions config) | arena-system | [x] Complete | 9.1 |
| 9.6 | arena-system (SectorManager - 9 sectors) | arena-system | [x] Complete | 9.5 |
| 9.7 | arena-system (SpawnZoneManager - edge/corner) | arena-system | [x] Complete | 9.6 |
| 9.8 | arena-system (Dynamic spawn weighting) | wave-system | [x] Complete | 9.6, 9.7 |
| 9.9 | arena-system (FlowPatternManager) | wave-system | [x] Complete | 9.7 |
| 9.10 | arena-system (River/Pincer/Spiral/Siege patterns) | wave-system | [x] Complete | 9.9 |

#### Phase 9.2.5: Minimap System

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.2.5.1 | minimap-system (MinimapManager) | minimap-system | [ ] Pending | 9.6 |
| 9.2.5.2 | minimap-system (Minimap rendering) | rendering | [ ] Pending | 9.2.5.1 |
| 9.2.5.3 | minimap-system (Player icon) | minimap-system | [ ] Pending | 9.2.5.2 |
| 9.2.5.4 | minimap-system (Terrain overlay) | minimap-system | [ ] Pending | 9.2.5.2, 9.1 |
| 9.2.5.5 | minimap-system (Enemy density heatmap) | minimap-system | [ ] Pending | 9.2.5.2, 5.1 |
| 9.2.5.6 | minimap-system (Hazard markers) | minimap-system | [ ] Pending | 9.2.5.2, 9.12 |
| 9.2.5.7 | minimap-system (Boss marker) | minimap-system | [ ] Pending | 9.2.5.2, 5.10 |
| 9.2.5.8 | minimap-system (Compass/direction indicators) | minimap-system | [ ] Pending | 9.2.5.2 |

**Minimap System Details:**
- **9.2.5.1 MinimapManager**: Singleton managing minimap state, scale, position (corner HUD)
- **9.2.5.2 Minimap Rendering**: RenderTarget2D for minimap, scaled world view, configurable size
- **9.2.5.3 Player Icon**: Centered player arrow/dot, rotates with facing direction
- **9.2.5.4 Terrain Overlay**: Arena bounds, walls, hazard zone outlines
- **9.2.5.5 Enemy Density Heatmap**: Color gradient showing enemy concentration by sector
- **9.2.5.6 Hazard Markers**: Icons/colors for active hazards (toxic=green, fire=red, slow=blue)
- **9.2.5.7 Boss Marker**: Large pulsing icon when boss is active, shows direction if off-minimap
- **9.2.5.8 Compass Indicators**: Cardinal direction markers, edge-of-minimap arrows for off-screen threats

#### Phase 9C: Environmental Hazards

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.11 | arena-system (HazardDefinition base) | arena-system | [ ] Pending | 9.1 |
| 9.12 | arena-system (HazardManager) | arena-system | [ ] Pending | 9.11 |
| 9.13 | arena-system (SlowPuddle hazard) | arena-system | [ ] Pending | 9.12 |
| 9.14 | arena-system (ToxicPool hazard) | arena-system | [ ] Pending | 9.12 |
| 9.15 | arena-system (RegenZone hazard) | arena-system | [ ] Pending | 9.12 |
| 9.16 | arena-system (Wall hazard) | arena-system | [ ] Pending | 9.12 |
| 9.17 | arena-system (FireGeyser hazard) | arena-system | [ ] Pending | 9.12 |
| 9.18 | arena-system (Darkness hazard) | arena-system | [ ] Pending | 9.12, 8.2 |
| 9.19 | arena-system (HazardRenderer class) | rendering | [ ] Pending | 9.12 |
| 9.20 | arena-system (SlowPuddle visuals) | rendering | [ ] Pending | 9.13, 9.19 |
| 9.21 | arena-system (ToxicPool visuals + particles) | rendering | [ ] Pending | 9.14, 9.19 |
| 9.22 | arena-system (RegenZone visuals + sparkles) | rendering | [ ] Pending | 9.15, 9.19 |
| 9.23 | arena-system (Wall visuals + GI shadow) | rendering | [ ] Pending | 9.16, 9.19, 8.2 |
| 9.24 | arena-system (FireGeyser state machine visuals) | rendering | [ ] Pending | 9.17, 9.19 |
| 9.25 | arena-system (Darkness shader + GI integration) | rendering | [ ] Pending | 9.18, 9.19, 8.2 |

**Hazard Visual Design:**
- **SlowPuddle**: Irregular blue-brown oval, ripple animation (0.5Hz)
- **ToxicPool**: Lime green pool, bubble particles (2-4/sec), red flash on enter
- **RegenZone**: Soft green glow with golden sparkles, fading edges (no hard border)
- **Wall**: Solid opaque gray rectangle, casts GI shadow
- **FireGeyser**: 3-state visual (idle→warning→active), ember particles
- **Darkness**: Shader-based fog overlay, dims GI ambient lighting

#### Phase 9D: Integration & Polish

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.26 | arena-system (WaveManager integration) | wave-system | [ ] Pending | 9.8, 9.10 |
| 9.27 | arena-system (Arena spawn tables) | wave-system | [ ] Pending | 9.26 |
| 9.28 | arena-system (Arena unlocks) | meta-system | [ ] Pending | 9.1, 7.8 |
| 9.29 | arena-system (Visual polish) | rendering | [ ] Pending | 9.3, 9.19 |
| 9.30 | arena-system (Zone coverage tuning) | system-designer | [ ] Pending | 9.26, 6.5 |
| 9.31 | ui-system (Boss healthbar) | ui-system | [ ] Pending | 5.10 |
| 9.32 | ui-system (Elite healthbars) | ui-system | [ ] Pending | 9.31 |

**Milestone:** 3 visually distinct arenas with sector-based spawning, flow patterns, dynamic weighting, environmental hazards, and minimap

**9.31-9.32 Notes:**
- **Boss healthbar**: Complete TODO in `GameplayScene.cs:605-606` - show HP bar when boss spawns
- **Elite healthbars**: Billboard HP bars above elite enemies (optional based on elite count)

**Key Systems:**
- **Game Modes**: Standard (normal pacing) and Infinite Survival (1.5x time, cycling bosses)
- **9-Sector Grid**: Strategic spawn weighting based on player position (NW/N/NE/W/CENTER/E/SW/S/SE)
- **Flow Patterns**: River (single-direction), Pincer (multi-directional), Spiral (rotating), Siege (all directions)
- **Dynamic Spawn Weighting**: Spawns opposite to player position, punishes camping
- **Environmental Hazards**: 6 types with distinct visuals (SlowPuddle, ToxicPool, RegenZone, Wall, FireGeyser, Darkness)
- **Hazard Visual Language**: Irregular shapes for hazards vs circular zones, color-coded threat hierarchy
- **Zone Coverage Target**: 5-15% of visible screen for strategic depth
- **Boss/Elite Healthbars**: Visual HP feedback for high-HP targets (tasks 9.31-9.32)
- **Minimap**: Shows sector grid, player position, enemy density, hazards, boss marker (Phase 9.2.5)

**Scene Flow:**
```
MainMenu → CharacterSelect → ArenaSelect → ModeSelect → GameplayScene
```

---

### Phase 10: Mystic Seeds Menu System
**Goal:** Themed menu UI with Harvest progression, Gardens (difficulty), Farmhands (helpers), and expanded character roster

**Context:** Based on `specs/_research/beet-warriors-menu-system.html` design mockup. Supersedes Phase 9.5 (Meta Expansion).

#### Phase 10A: Core Data Models (6 tasks)

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10A.1 | menu-system (HarvestProgressionState) | meta-system | [ ] Pending | None |
| 10A.2 | menu-system (GardenDefinition) | meta-system | [ ] Pending | None |
| 10A.3 | menu-system (FarmhandDefinition) | meta-system | [ ] Pending | None |
| 10A.4 | menu-system (SeedMasteryData) | meta-system | [ ] Pending | None |
| 10A.5 | menu-system (InstinctDefinition) | meta-system | [ ] Pending | None |
| 10A.6 | menu-system (Extended CharacterDefinitions - 11 seeds) | character-system | [ ] Pending | 10A.4 |

#### Phase 10B: Meta System Extensions (4 tasks)

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10B.1 | menu-system (MetaManager Harvest methods) | meta-system | [ ] Pending | 10A.1 |
| 10B.2 | menu-system (Seed Mastery tracking) | meta-system | [ ] Pending | 10A.4 |
| 10B.3 | menu-system (Farmhand selection system) | meta-system | [ ] Pending | 10A.3 |
| 10B.4 | menu-system (Garden unlock system) | meta-system | [ ] Pending | 10A.2 |

#### Phase 10C: Living Greenhouse Hub (16 tasks)

**Context:** Replaces static menu navigation with an explorable 2D hub scene. Player walks around a greenhouse environment to interact with NPCs and features.

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10C.1 | greenhouse-scene (GreenhouseScene base) | scene | [ ] Pending | 10B.1 |
| 10C.2 | greenhouse-scene (Tilemap layout) | ldtk-system | [ ] Pending | 10C.1 |
| 10C.3 | greenhouse-scene (Hub player controller) | entity-system | [ ] Pending | 10C.1 |
| 10C.4 | greenhouse-scene (Interaction system) | greenhouse-scene | [ ] Pending | 10C.3 |
| 10C.5 | greenhouse-scene (NPC base class) | greenhouse-scene | [ ] Pending | 10C.4 |
| 10C.6 | greenhouse-scene (Seed Keeper NPC - character select) | greenhouse-scene | [ ] Pending | 10C.5, 10A.6 |
| 10C.7 | greenhouse-scene (Garden Gate NPC - difficulty select) | greenhouse-scene | [ ] Pending | 10C.5, 10B.4 |
| 10C.8 | greenhouse-scene (Farmhand Quarters NPC - helper select) | greenhouse-scene | [ ] Pending | 10C.5, 10B.3 |
| 10C.9 | greenhouse-scene (Seed Beds - mastery display) | greenhouse-scene | [ ] Pending | 10C.4, 10B.2 |
| 10C.10 | greenhouse-scene (Harvest Shrine - currency/shop) | greenhouse-scene | [ ] Pending | 10C.4, 10B.1 |
| 10C.11 | greenhouse-scene (Portal to gameplay) | greenhouse-scene | [ ] Pending | 10C.6, 10C.7, 10C.8 |
| 10C.12 | ui-system (NPC dialogue overlay) | ui-system | [ ] Pending | 10C.5 |
| 10C.13 | ui-system (Selection grid overlay) | ui-system | [ ] Pending | 10C.12 |
| 10C.14 | ui-system (Pre-run summary overlay) | ui-system | [ ] Pending | 10C.11 |
| 10C.15 | greenhouse-scene (Ambient particles) | particle | [ ] Pending | 10C.2 |
| 10C.16 | greenhouse-scene (Day/night lighting) | lighting | [ ] Pending | 10C.2, 8.2 |

**Living Greenhouse Design:**
- **Tilemap**: LDtk-based greenhouse interior with plant decorations, walkable paths
- **Player Controller**: Simplified movement (no combat), interact with E key
- **NPCs**: Static or pathed characters with interaction radius
- **Seed Keeper**: Character selection via grid overlay
- **Garden Gate**: Difficulty selection, shows unlock requirements
- **Farmhand Quarters**: 3-slot helper selection with synergy preview
- **Seed Beds**: Visual mastery progress for each character
- **Harvest Shrine**: Spend Harvest currency on permanent upgrades
- **Portal**: Starts run after confirming loadout (seed + garden + farmhands)

#### Phase 10D: Gameplay Integration (4 tasks)

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10D.1 | menu-system (WaveManager garden multipliers) | wave-system | [ ] Pending | 10A.2 |
| 10D.2 | menu-system (Farmhand bonuses application) | passive-system | [ ] Pending | 10A.3 |
| 10D.3 | menu-system (Harvest earning at run end) | meta-system | [ ] Pending | 10B.1 |
| 10D.4 | menu-system (Instinct effects application) | stats-system | [ ] Pending | 10A.5 |

#### Phase 10E: Save System Extension (2 tasks)

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10E.1 | menu-system (HarvestProgressionState persistence) | save | [ ] Pending | 10A.1 |
| 10E.2 | menu-system (Data migration for existing saves) | save | [ ] Pending | 10E.1 |

#### Phase 10F: Polish & Validation (4 tasks)

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 10F.1 | menu-system (Scene flow testing) | ui-system | [ ] Pending | 10C.14 |
| 10F.2 | menu-system (Progression balance testing) | system-designer | [ ] Pending | 10D.3 |
| 10F.3 | menu-system (Visual polish) | ui-system | [ ] Pending | 10F.1 |
| 10F.4 | menu-system (Debug commands) | console | [ ] Pending | 10B.1 |

**Milestone:** Complete themed menu system with Living Greenhouse hub, Harvest progression, 4 Gardens, 8 Farmhands, 11 playable seeds

**Theme System:**
- **Mystic Seeds** = Characters (plant-based powers)
- **Harvest** = Lifetime currency (tiers: Seedling → Sprout → Sapling → Mature → Ancient → Eternal)
- **Gardens** = Difficulty levels (Starter, Wild, Overgrown, Mythic)
- **Farmhands** = Helper bonuses (3 slots, synergies)
- **Primal Instincts** = Global passives (Pest Sense, Bark Skin, Alpha Bloom)
- **Growth Stages** = Per-character mastery (affects starting weapon level)
- **The Greenhouse** = Explorable 2D hub for between-run progression

**Scene Flow:**
```
MainMenu → GreenhouseScene (explorable hub) → GameplayScene
                    │
                    ├── Seed Keeper → Character Select Overlay
                    ├── Garden Gate → Difficulty Select Overlay
                    ├── Farmhand Quarters → Helper Select Overlay
                    ├── Seed Beds → Mastery Display
                    ├── Harvest Shrine → Shop Overlay
                    └── Portal → Pre-Run Summary → Start Run
```

---

### Phase 9.25: Aimed Combat (Optional)
**Goal:** Add precision targeting for priority enemies via Haki Strike mechanic

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.25.1 | combat (Haki Strike mechanic) | weapon-system | [ ] Optional | Phase 3 |
| 9.25.2 | input (Right-click/RT aiming) | input | [ ] Optional | 9.25.1 |
| 9.25.3 | combat (Target priority logic) | weapon-system | [ ] Optional | 9.25.1 |
| 9.25.4 | ui-system (Aim indicator) | ui-system | [ ] Optional | 9.25.2 |

**Concept:** Auto-fire weapons handle DPS; Haki Strike lets you snipe priority targets (Summoners, Ranged at screen edge).
- **Input:** Right-click (PC) / Right Trigger (controller)
- **Effect:** Single aimed shot in direction
- **Cooldown:** 1.5s
- **Damage:** 2× highest weapon
- **Enhancement:** Armament Haki adds pierce + bonus damage

**Milestone:** Optional aimed attack for priority targeting without complicating weapon system

---

### Phase 9.75: Mystic Seed Powers
**Goal:** Activate dormant infrastructure to implement fruit-themed powers (trails, Haki overlays, zone-interactive abilities)

**Context:** Based on unified architecture analysis (`specs/_research/unified-architecture.html`), ~85% of infrastructure already exists but is inactive. This phase activates and connects existing systems.

#### Phase 9.75A: Trail & Zone Integration

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.75.1 | passive-system (Activate trail passives) | passive-system | [ ] Pending | 4.17, 6.5 |
| 9.75.2 | passive-system (Fire trail passive def) | passive-system | [ ] Pending | 9.75.1 |
| 9.75.3 | passive-system (Ice trail passive def) | passive-system | [ ] Pending | 9.75.1 |
| 9.75.4 | bullet-system (OnHit zone spawning) | bullet-system | [ ] Pending | 3.11, 6.5 |
| 9.75.5 | bullet-system (OnExpire zone spawning) | bullet-system | [ ] Pending | 3.11, 6.5 |
| 9.75.6 | weapon-system (Zone-spawning weapon defs) | weapon-system | [ ] Pending | 9.75.4, 9.75.5 |

**Trail System Details:**
- Infrastructure exists: `TrailZoneType` enum, `OnPlayerMove` hook, `TrailSpawnEvent`
- Currently all passives have `TrailZoneType: None` - need to activate
- ZoneManager already subscribes to `TrailSpawnEvent` and spawns zones

#### Phase 9.75B: Haki Overlay System

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.75.7 | stats-system (Pierce stat type) | stats-system | [ ] Pending | 2.1 |
| 9.75.8 | passive-system (Haki Armament def) | passive-system | [ ] Pending | 9.75.7 |
| 9.75.9 | passive-system (Haki Observation def) | passive-system | [ ] Pending | 4.12 |
| 9.75.10 | bullet-system (Global pierce modifier) | bullet-system | [ ] Pending | 9.75.7 |
| 9.75.11 | ui-system (Observation warnings) | ui-system | [ ] Pending | 9.75.9 |
| 9.75.12 | ui-system (Spawn telegraphs) | ui-system | [ ] Pending | 9.75.11 |

**Haki Details:**
- **Armament Haki**: Global passive that adds +damage% and +pierce to ALL weapons/bullets
- **Observation Haki**: UI enhancement passive showing spawn warnings, enemy telegraphs, dodge windows
- Stats system already supports global modifiers via `PlayerStats.AddModifier()`

#### Phase 9.75C: Zone-Interactive Abilities

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.75.13 | ability-system (DamageArea ability type) | ability-system | [ ] Pending | 6.5 |
| 9.75.14 | ability-system (Zone query API) | ability-system | [ ] Pending | 9.75.13 |
| 9.75.15 | ability-system (Flame Emperor ability) | ability-system | [ ] Pending | 9.75.14 |
| 9.75.16 | ability-system (Ice Age ability) | ability-system | [ ] Pending | 9.75.14 |
| 9.75.17 | ability-system (Meltdown ability) | ability-system | [ ] Pending | 9.75.14 |
| 9.75.18 | ui-system (Zone detonation VFX) | ui-system | [ ] Pending | 9.75.15 |

**Zone-Interactive Ability Examples:**
- **Flame Emperor**: Detonate all active fire zones for burst damage
- **Ice Age**: Freeze all enemies currently in ice zones
- **Meltdown**: Consume player radiation stacks for massive AOE

#### Phase 9.75D: Bullet Modifiers

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.75.19 | bullet-system (Edge bounce behavior) | bullet-system | [ ] Pending | 3.4 |
| 9.75.20 | passive-system (Rubber Body passive) | passive-system | [ ] Pending | 9.75.19 |
| 9.75.21 | bullet-system (Global bullet modifiers) | bullet-system | [ ] Pending | 9.75.19 |

**Bullet Modifier Details:**
- **Rubber Body**: Passive that makes ALL bullets bounce off screen edges
- Requires new bullet behavior or flag checked in BulletManager update

**Milestone:** Trail passives spawn zones on movement, Haki overlays enhance all combat, abilities interact with zone state

**Architecture Note:** This phase is primarily DATA authoring (new definitions) not ENGINE work (~780 LOC total). Most infrastructure already exists in Phase 6.5.

---

### Phase 11: UI/UX Lifecycle
**Goal:** Complete the run lifecycle with proper feedback, victory conditions, and mid-run notifications

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 11.1 | ui-system (Pause menu full options) | ui-system | [ ] Pending | settings-system |
| 11.2 | ui-system (Mid-run unlock notifications) | ui-system | [ ] Pending | meta-system |
| 11.3 | ui-system (Run summary breakdown) | ui-system | [ ] Pending | 7.13 |
| 11.4 | wave-system (Victory condition - Boss Rush mode) | wave-system | [ ] Pending | 5.11 |
| 11.5 | ui-system (Victory screen) | ui-system | [ ] Pending | 11.4 |
| 11.6 | scene (Continue/retry quick flow) | scene | [ ] Pending | 7.13 |

**Milestone:** Full run lifecycle with pause settings, mid-run notifications, detailed breakdown, and optional victory mode

**Task Details:**
- **11.1**: Complete TODO in `PauseOverlay.cs:158-160` - Options button opens settings overlay
- **11.2**: Toast notifications when unlock conditions met during gameplay (not just at game over)
- **11.3**: Per-weapon DPS breakdown, XP sources (kills vs pickups), time in each arena sector
- **11.4**: Optional "Boss Rush" mode - kill 3 bosses to win (alternative to endless Death Mode)
- **11.5**: Victory screen with special fanfare, distinct from death screen
- **11.6**: Streamlined retry without returning to menu (quick restart hotkey)

---

### Phase 12: Enemy Expansion (Optional)
**Goal:** Additional enemy types for tactical variety and build diversity

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 12.1 | entity-system (Elite prefix modifiers) | entity-system | [ ] Optional | 5.9 |
| 12.2 | entity-system (Healer enemy) | entity-system | [ ] Optional | 5.4 |
| 12.3 | entity-system (Reflector enemy) | entity-system | [ ] Optional | bullet-system |
| 12.4 | entity-system (Mimic enemy) | entity-system | [ ] Optional | pickup-system |
| 12.5 | entity-system (Tethered pair enemy) | entity-system | [ ] Optional | 5.4 |
| 12.6 | entity-system (Terrain creator enemy) | entity-system | [ ] Optional | 9.12 |

**Milestone:** 6 additional enemy mechanics for late-game variety

**Enemy Concepts:**
- **Elite Prefixes**: "Fast", "Armored", "Vampiric", "Explosive" modifiers on any elite
- **Healer**: Forces target prioritization - heals nearby enemies over time
- **Reflector**: Bounces projectiles back; punishes spray weapons, rewards precision
- **Mimic**: Disguised as XP orb or chest, attacks when player approaches
- **Tethered Pair**: Two enemies buff each other while both alive; must kill together
- **Terrain Creator**: Spawns temporary walls/obstacles; synergizes with hazard system

---

### Phase 13: QoL & Content Hooks (Optional)
**Goal:** Quality of life features and content systems for replayability

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 13.1 | stats-system (Curse mechanic) | stats-system | [ ] Optional | Phase 5 |
| 13.2 | ability-system (Screen nuke ability) | ability-system | [ ] Optional | 6.5 |
| 13.3 | wave-system (Seeded runs) | wave-system | [ ] Optional | Phase 5 |
| 13.4 | meta-system (Daily/weekly challenges) | meta-system | [ ] Optional | Phase 7 |
| 13.5 | ui-system (Bestiary) | ui-system | [ ] Optional | entity-system |
| 13.6 | achievement-system (Achievement definitions) | achievement | [ ] Optional | meta-system |
| 13.7 | achievement-system (Achievement UI) | ui-system | [ ] Optional | 13.6 |

**Milestone:** Enhanced replayability with challenges, achievements, and reference content

**Feature Details:**
- **Curse**: Optional difficulty modifier (+10-50% enemy stats) for +gold/XP rewards
- **Screen Nuke**: "Rosary" equivalent - rare pickup or ability that clears all enemies
- **Seeded Runs**: Shareable seeds for competitive comparison and bug reproduction
- **Challenges**: Modified rules (no weapons, double speed, etc.) with unique rewards
- **Bestiary**: Enemy codex with stats, lore, kill counts, first encounter tracking
- **Achievements**: Milestone tracking (1000 kills, 30 min survival, etc.) with cosmetic rewards

---

### Phase 14: Accessibility (Optional)
**Goal:** Accessibility features for broader player base

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 14.1 | rendering (Colorblind modes) | rendering | [ ] Optional | Phase 1 |
| 14.2 | ui-system (High contrast mode) | ui-system | [ ] Optional | Phase 2 |
| 14.3 | input (One-handed mode) | input | [ ] Optional | Phase 1 |
| 14.4 | ui-system (Screen reader menu support) | ui-system | [ ] Optional | Phase 7 |
| 14.5 | settings-system (Accessibility settings panel) | settings | [ ] Optional | 14.1-14.4 |

**Milestone:** Game playable by players with visual or motor accessibility needs

**Feature Details:**
- **Colorblind Modes**: Deuteranopia, Protanopia, Tritanopia filters; enemy/pickup recoloring
- **High Contrast**: Bold outlines, reduced visual noise, clearer UI elements
- **One-Handed Mode**: Auto-move toward enemies or away from danger; simplified controls
- **Screen Reader**: Menu navigation announcements (not gameplay - too fast)
- **Settings Panel**: Centralized accessibility options in settings menu

---

---

## Parallel Track: Prototype Assets (Kenny.nl)

**Goal:** Replace placeholder graphics with Kenny.nl pixel art for rapid visual prototyping

**Status:** Ready to start (all infrastructure complete as of Phase 1)

**Rationale:** Visual prototyping accelerates iteration on game feel, enemy visibility, and UI clarity. Asset work runs parallel to gameplay implementation without blocking.

| Order | Task | Status | Can Start After |
|-------|------|--------|-----------------|
| A.1 | Player sprite atlas (96x64, idle/walk/hurt/death) | [x] Complete | Now |
| A.2 | Particle atlas (8-16px effects) | [x] Complete | Now |
| A.3 | Enemy sprite atlas (24-48px, 3+ types) | [x] Complete | Phase 3.1 |
| A.4 | Projectile sprites (8-24px) | [x] Complete | Phase 3.4 |
| A.5 | Pickup sprites (XP orbs, health, chest) | [x] Complete | Phase 4.1 |
| A.6 | UI icons (weapon/passive slots) | [x] Complete | Phase 3.9 |
| A.7 | Boss sprites (80-128px) | [ ] Pending | Phase 5.10 |
| A.8 | Character portraits | [ ] Pending | Phase 7.11 |

**Integration Points:**
- `src/BeetWarriors/Content/atlases/` - Asset files (JSON + PNG)
- `src/BeetWarriors/Animation/EntityAnimations.cs` - Animation definitions
- `src/BeetWarriors/Particles/ParticleManager.cs` - Particle effect definitions

**Technical Specs:**
- Format: MonoGame.Extended `Texture2DAtlas` (JSON metadata + PNG)
- Reference resolution: 1920x1080 with 3x integer scaling
- Sampling: PointClamp (pixel-perfect)

---

## Current Focus

**Active Phase:** Phase 9 - Arena System
**Active Task:** 9.11 - HazardDefinition base
**Assigned Agent:** arena-system
**Progress:** Phase 9.0 complete (6/6), Phase 9A complete (4/4), Phase 9B complete (6/6), ready for Phase 9.2.5 (8 minimap tasks) + Phase 9C (15 hazard tasks) + 9D (7 tasks)

**Phase 8 Complete (2026-01-21):**
- All 11 Polish tasks complete including lighting (8.2/8.3)
- GI system: 6 GPU shaders, composite blend fixed, enabled by default with Medium quality
- Audio: Music streaming, SFX pooling, dynamic intensity
- VFX: Bloom, vignette, screen shake, critical hit effects

**Phase 0 Complete:** All 8 engine foundation systems implemented (time, pool, event, scene, viewport, camera, spatial, settings)
**Phase 1 Complete:** All 5 foundation tasks complete (input, entity-system, rendering, animation-system, particle-system)
**Phase 2 Complete:** All 6 stats & UI tasks complete (stat definitions, modifier stacking, damage formulas, HUD framework, HP/XP bars, damage numbers)
**Phase 3 Complete:** All 12 combat core tasks complete (enemy base/stats, spawn bounds, bullet pool/collision/hooks/trails/snapback, weapon definitions/scaling/auto-fire, weapon slot UI)
**Phase 4 Complete:** All 17 progression loop tasks complete (pickups, XP/level-up, upgrade cards, reroll/banish/skip, passives, weapon scaling, OnMove hook)
**Phase 5 Complete:** All 29 tasks complete (console system, system integration, wave system, 9 enemy types including 5 specialists)
**Phase 6 Complete:** All 8 evolution system tasks complete (catalyst tags, evolution recipes/trigger/weapons, announcement UI, ability link)
**Phase 6.5 Complete:** All 7 zone & ability tasks complete (Zone class/manager/rendering, Ability class/manager, Q/E/R input, ability bar UI)
**Phase 7 Complete:** All 13 character & meta tasks complete (4 characters, gold/PowerUps, save/load, character select, shop, death screen)
**Phase 8 Complete:** All 11 polish tasks complete (death mode, lighting/GI, bloom/vignette, screen effects, VFX coordinator, audio streaming/pooling/intensity, menus)

---

## Key Orchestration Rules

### Critical Dependencies

1. **Stats-system blocks everything** - Never start Phase 3+ without completed stat formulas. All damage, scaling, and modifier stacking depends on this foundation.

2. **UI parallels core systems** - The UI agent works alongside each phase, not after. Every major system needs visual feedback to be testable.

3. **Passive-system is independent** - Do not let weapon-system agent own passives. Passives have their own slot system, leveling, and catalyst mechanics.

4. **Evolution is cross-cutting** - Requires weapon, passive, and pickup agents coordinating. The treasure chest trigger combines max-level weapons with catalyst passives.

5. **Meta-system comes late** - Do not gold-plate between-run features until the core run loop works. Gold, PowerUps, and persistence are Phase 7.

6. **Polish is genuinely last** - Resist adding audio/lighting until gameplay loop is complete. Premature polish wastes effort on systems that may change.

### Agent Coordination

- **Parallel work:** UI tasks can often run alongside their dependent system tasks
- **Sequential gates:** Each phase milestone must be achieved before the next phase begins
- **Cross-agent features:** Evolution (Phase 6) requires explicit handoffs between weapon, passive, and pickup agents

---

## Orchestration Notes

### How to Progress

1. Check current phase and active task
2. Invoke appropriate spec agent (e.g., "entity-system")
3. Agent creates task breakdown using its prompts.md
4. Hand off to TaskMaster for playbook generation
5. Execute playbook
6. Update status in this roadmap
7. Move to next task

### Agent Handoff Pattern

```
User: "Continue with roadmap"
  |
Check ROADMAP.md for current task
  |
Invoke spec agent for that task
  |
Spec agent gathers context from specs/<name>/
  |
Spec agent creates task list
  |
TaskMaster generates playbook
  |
Execute playbook
  |
Update ROADMAP.md status
```

---

## Progress Tracking

- [x] Phase 0: Engine Foundation (8/8)
- [x] Phase 1: Foundation (5/5)
- [x] Phase 2: Core Stats & UI (6/9) - 3 new tasks pending (2.7-2.9: timer, shield stat, shield bar)
- [x] Phase 3: Combat Core (12/12) ✅
- [x] Phase 4: Progression Loop (17/21) - 4 new tasks pending (4.18-4.21: consumables)
- [x] Phase 5: Wave & Enemies (29/34) - 5 new tasks pending (5.19-5.23: UI indicators, elite mods, corpses)
- [x] Phase 6: Evolution System (8/8) ✅
- [x] Phase 6.5: Zone & Ability Systems (7/9) - 2 new tasks pending (6.5.8-6.5.9: AOE preview, cooldown bar)
- [x] Phase 7: Characters & Meta (13/13) ✅
- [ ] Phase 8: Polish (11/17) - 6 new tasks (8.9a-8.9f: overlay system refactor)
- [ ] Phase 9: Arena System (16/46) **CURRENT** - Phase 9.0 + 9A + 9B complete, 9.2.5 (8 minimap), 9C (15 hazards), 9D (7 polish)
- [ ] Phase 10: Mystic Seeds Menu System (0/36) - Harvest, Gardens, Farmhands, Living Greenhouse hub (16 tasks)
- [ ] Phase 9.75: Mystic Seed Powers (0/21) - Trail passives, Haki overlays, zone abilities
- [ ] Phase 11: UI/UX Lifecycle (0/6) - Pause options, notifications, victory mode
- [ ] Phase 12: Enemy Expansion (0/6) *Optional* - Elite prefixes, 5 new enemy types
- [ ] Phase 13: QoL & Content Hooks (0/7) *Optional* - Curse, seeds, challenges, achievements
- [ ] Phase 14: Accessibility (0/5) *Optional* - Colorblind, high contrast, one-handed
- [ ] Phase 9.25: Aimed Combat (0/4) *Optional*

**Total:** 132/235 tasks complete (56%) + 22 optional

### Parallel Tracks
- [ ] Track A: Prototype Assets - Sunnyside World (6/8) - A.1-A.6 complete
- [x] Track B: Data-Driven Content System (16/16) - Complete
- [x] Track C: LDtk Tilemap Integration (6/6) - Complete
- [ ] Track D: Development Tooling (2/16) - FPS + hitbox toggles exist, 14 new tasks

---

## Parallel Track B: Data-Driven Content System

**Goal:** JSON-based content editing with hot-reload capability for rapid iteration

**Status:** Complete (16/16) - All tasks including dashboard finished

**Rationale:** Separating content data from code enables rapid iteration, designer-friendly editing, and potential web-based tooling without blocking gameplay development.

| Order | Task | Agent | Status | Can Start After |
|-------|------|-------|--------|-----------------|
| B.1 | JSON Schema Definitions | data-system | [x] Complete | Now |
| B.2 | C# Data Models | data-system | [x] Complete | B.1 |
| B.3 | ContentDataManager Singleton | data-system | [x] Complete | B.2 |
| B.4 | FileSystemWatcher Integration | data-system | [x] Complete | B.3 |
| B.5 | WeaponManager JSON Integration | weapon-system | [x] Complete | B.3 |
| B.6 | PassiveManager JSON Integration | passive-system | [x] Complete | B.3 |
| B.7 | EnemyDefinitions JSON Integration | entity-system | [x] Complete | B.3 |
| B.8 | Debug Console Reload Commands | data-system | [x] Complete | B.5, B.6, B.7 |
| B.9 | File Export API | data-system | [x] Complete | B.8 |
| B.10 | Dashboard Layout | dashboard | [x] Complete | B.1 |
| B.11 | Weapon Editor | dashboard | [x] Complete | B.10 |
| B.12 | Passive Editor | dashboard | [x] Complete | B.10 |
| B.13 | Enemy Editor | dashboard | [x] Complete | B.10 |
| B.14 | Validation & Export | dashboard | [x] Complete | B.11, B.12, B.13 |
| B.15 | Extended Schemas (Chars/PowerUps) | data-system | [x] Complete | B.8 |
| B.16 | Game Config (Tuning Parameters) | data-system | [x] Complete | B.8 |

**Integration Points:**
- `src/BeetWarriors/Data/` - ContentDataManager and models
- `src/BeetWarriors/Content/Data/` - JSON content files
- `src/BeetWarriors/Debug/DataCommands.cs` - Reload commands
- `dashboard/` - React content editor (symlinked to Content/Data)
- Modified: WeaponDefinition, PassiveDefinition, EnemyDefinitions

**Technical Notes:**
- Dashboard: React + Vite + TailwindCSS v4, run with `cd dashboard && npm run dev`
- FileSystemWatcher only active in DEBUG builds
- Static definitions remain as fallback when JSON not present

**B.16 Game Config Details:**
- `game_config.json` centralizes tuning parameters (player, camera, stats, waves, bullets, etc.)
- Consumers: Player.cs, Camera2D.cs, PlayerStats.cs, StatCalculations.cs, WaveManager.cs, BulletManager.cs, DamageNumberManager.cs
- Debug commands: `reload_config`, `config_status`
- Hot-reload supported in DEBUG builds
- Also includes GF.1 (sprite-hitbox alignment) and GF.3 (smooth movement physics)

---

## Parallel Track C: LDtk Tilemap Integration

**Goal:** Integrate LDtk (Level Designer Toolkit) with the engine to enable tileset-based map design using external tilesets like Sunnyside

**Status:** Complete (6/6)

**Rationale:** Visual level design accelerates content creation and enables richer environments. LDtk provides a professional-grade level editor that integrates well with MonoGame via LDtkMonogame library.

| Order | Task | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| C.1 | Add LDtkMonogame NuGet dependency | ldtk-system | [x] Complete | None |
| C.2 | Create LDtkMapData model | ldtk-system | [x] Complete | C.1 |
| C.3 | Create LDtkRenderer class | rendering | [x] Complete | C.2 |
| C.4 | Integrate with RenderSystem | rendering | [x] Complete | C.3 |
| C.5 | Content pipeline setup (LDtk + tileset) | ldtk-system | [x] Complete | C.1 |
| C.6 | GameplayScene LDtk loading | ldtk-system | [x] Complete | C.4, C.5 |

**Integration Points:**
- `src/BeetWarriors/BeetWarriors.csproj` - NuGet reference
- `src/BeetWarriors/Data/Models/LDtkMapData.cs` - Data model
- `src/BeetWarriors/Rendering/LDtkRenderer.cs` - Custom renderer
- `src/BeetWarriors/Rendering/RenderSystem.cs` - Integration
- `src/BeetWarriors/Content/Maps/` - LDtk files and tilesets
- `src/BeetWarriors/Scenes/GameplayScene.cs` - Map loading

**Technical Notes:**
- Uses LDtkMonogame library for parsing, custom renderer for drawing
- Integrates with existing Camera2D and RenderSystem architecture
- Tile layers render to RenderLayer.Background
- Supports future collision extraction and entity spawn points

---

## Parallel Track D: Development Tooling

**Goal:** Debug overlays and tooling for development, testing, and balance tuning

**Status:** Partial (2/16) - FPS and hitbox toggles exist

**Rationale:** Better tooling accelerates iteration on balance, helps identify performance issues, and aids bug reproduction. These run parallel to gameplay development.

| Order | Task | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| D.1 | debug-overlay (Performance profiler - entity/bullet/draw counts) | debug-overlay | [ ] Pending | Phase 1 |
| D.2 | debug-overlay (Memory usage display) | debug-overlay | [ ] Pending | D.1 |
| D.3 | debug-overlay (Spawn zone visualization) | debug-overlay | [ ] Pending | 9.7 |
| D.4 | debug-overlay (Flow pattern visualization) | debug-overlay | [ ] Pending | 9.9 |
| D.5 | debug-overlay (Sector weight display) | debug-overlay | [ ] Pending | 9.6 |
| D.6 | console-system (Balance logging commands) | console | [ ] Pending | Phase 5 |
| D.7 | debug-overlay (DPS meter) | debug-overlay | [ ] Pending | Phase 3 |
| D.8 | console-system (Balance export to CSV) | console | [ ] Pending | D.6 |
| D.9 | debug-system (Input replay recording) | debug-system | [ ] Pending | Phase 1 |
| D.10 | debug-system (Input replay playback) | debug-system | [ ] Pending | D.9 |
| D.11 | debug-system (Headless simulation mode) | debug-system | [ ] Pending | Phase 5 |
| D.12 | debug-system (Automated balance runs) | debug-system | [ ] Pending | D.11 |
| D.13 | debug-overlay (Entity inspector) | debug-overlay | [ ] Optional | Phase 3 |
| D.14 | debug-overlay (Stat modifier breakdown) | debug-overlay | [ ] Optional | Phase 2 |
| D.15 | debug-system (Screenshot capture) | debug-system | [ ] Optional | Phase 1 |
| D.16 | debug-system (GIF recording) | debug-system | [ ] Optional | D.15 |

**Already Implemented:**
- FPS counter toggle (`fps` command, `DebugFlags.ShowFPS`)
- Hitbox visualization (`hitboxes` command, `DebugFlags.ShowHitboxes`)
- World bounds display (`bounds` command, `DebugFlags.ShowWorldBounds`)
- God mode, noclip, speed commands

**Integration Points:**
- `src/BeetWarriors/Debug/DebugFlags.cs` - Toggle flags
- `src/BeetWarriors/Debug/ToggleCommands.cs` - Console commands
- `src/BeetWarriors/Rendering/RenderSystem.cs` - Overlay rendering

**D.1 Performance Profiler Details:**
- Entity count (player, enemies, bullets, pickups, zones)
- Active pool usage vs capacity
- Draw calls per frame
- Update time vs draw time breakdown
- Toggle via `perf` console command, render in top-left corner

**D.7 DPS Meter Details:**
- Rolling 5-second damage window
- Per-weapon breakdown
- Peak DPS tracking
- Toggle via `dps` console command

**D.9-D.12 Replay & Simulation Details:**
- **Recording**: Capture input + RNG seed for reproducible runs
- **Playback**: Replay inputs to reproduce bugs or compare balance changes
- **Headless**: Run game logic without rendering for fast simulation
- **Automated runs**: Batch test builds overnight, export statistics

---

## Amendment Summary

### Changes Made (2026-01-22)

**Phase 2 Additions (3 tasks):**
- 2.7: Run timer display (MM:SS format, boss time warnings)
- 2.8: Shield/Armor stat (secondary health pool)
- 2.9: Shield bar UI (blue bar below HP)

**Phase 4 Additions (4 tasks):**
- 4.18-4.21: Consumable system (definitions, slots, hotbar, hotkeys)

**Phase 5 Additions (5 tasks):**
- 5.19: Wave/threat indicator
- 5.20: Enemy counter
- 5.21: Boss healthbar (moved from 9.31)
- 5.22: Elite modifiers (prefix system)
- 5.23: Corpse persistence

**Phase 6.5 Additions (2 tasks):**
- 6.5.8: AOE range preview
- 6.5.9: Ability cooldown bar

**Phase 8.9 Expansion (6 tasks):**
- 8.9a-8.9f: OverlayManager system refactor (pause, chest, death, level-up, settings)

**Phase 9.2.5 NEW (8 tasks):**
- Complete minimap system between 9B and 9C
- MinimapManager, rendering, player icon, terrain, enemy density, hazards, boss, compass

**Phase 9D Reduction:**
- Removed 9.33 (minimap moved to 9.2.5)
- Boss healthbar moved to 5.21

**Phase 10C Redesign (16 tasks):**
- Living Greenhouse explorable hub replaces static menus
- Tilemap, player controller, NPCs, interaction zones, overlays

**Track D Expansion (14 new tasks):**
- D.7: DPS meter
- D.8: Balance export to CSV
- D.9-D.12: Replay recording/playback, headless simulation
- D.13-D.16: Optional inspector, stat breakdown, screenshot, GIF

**New Spec Directories Needed:**
- `specs/minimap-system/`
- `specs/greenhouse-scene/`
- `specs/consumable-system/`

**Total Task Count:**
- Previous: ~191 tasks
- Added: 44 tasks
- New Total: ~235 tasks (56% complete)
