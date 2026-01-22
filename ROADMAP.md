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
Phase 6.5: Zone & Ability ◀── NEW: Mystic Seed powers (zones, active abilities)
       │
       ▼
Phase 7: Characters & Meta
       │
       ▼
Phase 8: Polish
       │
       ▼
Phase 9: Arena System ◀── Content expansion: themed arenas with hazards
       │
       ▼
Phase 9.25: Aimed Combat (Optional)
       │
       ▼
Phase 9.75: Mystic Seed Powers ◀── NEW: Activate dormant infrastructure (trails, Haki, zone abilities)
       │
       ▼
Phase 9.5: Meta Expansion ◀── Bounty, Mastery, Crew systems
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

**Milestone:** ✅ Player has visible HP bar, stats can be modified, damage numbers display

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
**Goal:** XP, leveling, upgrades, passive items, reroll/banish/skip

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

**Milestone:** ✅ Kill -> XP orbs -> level up -> choose weapon/passive with reroll/banish/skip -> stats visibly change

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

**Milestone:** ✅ Fire patch zones spawn from trail passives, abilities activate on Q/E/R keypress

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
**Goal:** Audio/visual polish, death mode, complete game loop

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
| 8.9 | ui-system (Menus polish) | ui-system | [x] Complete | All systems |

**Milestone:** ✅ Complete 30-minute run with full audio/visual polish and death mode endgame

---

### Phase 9: Arena System
**Goal:** Multiple themed arenas with spatial gameplay, flow patterns, and environmental hazards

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
| 9.1 | arena-system (ArenaDefinition struct) | arena-system | [ ] Pending | 9.0 |
| 9.2 | arena-system (3 starter arena defs) | arena-system | [ ] Pending | 9.1 |
| 9.3 | arena-system (Background tiling) | rendering | [ ] Pending | 9.1 |
| 9.4 | arena-system (Arena selection UI) | ui-system | [ ] Pending | 9.1, 7.11 |

#### Phase 9B: Spatial Gameplay Systems

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.5 | arena-system (Map dimensions config) | arena-system | [ ] Pending | 9.1 |
| 9.6 | arena-system (SectorManager - 9 sectors) | arena-system | [ ] Pending | 9.5 |
| 9.7 | arena-system (SpawnZoneManager - edge/corner) | arena-system | [ ] Pending | 9.6 |
| 9.8 | arena-system (Dynamic spawn weighting) | wave-system | [ ] Pending | 9.6, 9.7 |
| 9.9 | arena-system (FlowPatternManager) | wave-system | [ ] Pending | 9.7 |
| 9.10 | arena-system (River/Pincer/Spiral/Siege patterns) | wave-system | [ ] Pending | 9.9 |

#### Phase 9C: Environmental Hazards

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.11 | arena-system (HazardDefinition base) | arena-system | [ ] Pending | 9.1 |
| 9.12 | arena-system (HazardManager) | arena-system | [ ] Pending | 9.11 |
| 9.13 | arena-system (SlowPuddle hazard) | arena-system | [ ] Pending | 9.12 |
| 9.14 | arena-system (ToxicPool hazard) | arena-system | [ ] Pending | 9.12 |
| 9.15 | arena-system (RegenZone hazard) | arena-system | [ ] Pending | 9.12 |
| 9.16 | arena-system (Wall hazard) | arena-system | [ ] Pending | 9.12 |

#### Phase 9D: Integration & Polish

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.17 | arena-system (WaveManager integration) | wave-system | [ ] Pending | 9.8, 9.10 |
| 9.18 | arena-system (Arena spawn tables) | wave-system | [ ] Pending | 9.17 |
| 9.19 | arena-system (Arena unlocks) | meta-system | [ ] Pending | 9.1, 7.8 |
| 9.20 | arena-system (Visual polish) | rendering | [ ] Pending | 9.3 |
| 9.21 | arena-system (Zone coverage tuning) | system-designer | [ ] Pending | 9.17, 6.5 |

**Milestone:** 3 visually distinct arenas with sector-based spawning, flow patterns, dynamic weighting, and environmental hazards

**Key Systems:**
- **Game Modes**: Standard (normal pacing) and Infinite Survival (1.5x time, cycling bosses)
- **9-Sector Grid**: Strategic spawn weighting based on player position (NW/N/NE/W/CENTER/E/SW/S/SE)
- **Flow Patterns**: River (single-direction), Pincer (multi-directional), Spiral (rotating), Siege (all directions)
- **Dynamic Spawn Weighting**: Spawns opposite to player position, punishes camping
- **Zone Coverage Target**: 5-15% of visible screen for strategic depth

**Scene Flow:**
```
MainMenu → CharacterSelect → ArenaSelect → ModeSelect → GameplayScene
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

### Phase 9.5: Meta Expansion
**Goal:** Deep progression systems for veteran players (Bounty, Mastery, Crew)

| Order | Spec | Agent | Status | Dependencies |
|-------|------|-------|--------|--------------|
| 9.5.1 | meta-system (Bounty currency) | meta-system | [ ] Pending | 7.6 |
| 9.5.2 | meta-system (Bounty milestones) | meta-system | [ ] Pending | 9.5.1 |
| 9.5.3 | meta-system (Seed Mastery tracking) | meta-system | [ ] Pending | 9.5.1 |
| 9.5.4 | meta-system (Mastery bonuses) | meta-system | [ ] Pending | 9.5.3 |
| 9.5.5 | meta-system (Crew member definitions) | meta-system | [ ] Pending | 9.5.2 |
| 9.5.6 | meta-system (Crew synergies) | meta-system | [ ] Pending | 9.5.5 |
| 9.5.7 | meta-system (Garden/Sea progression) | meta-system | [ ] Pending | 9.5.2 |
| 9.5.8 | ui-system (Bounty display) | ui-system | [ ] Pending | 9.5.1 |
| 9.5.9 | ui-system (Crew selection) | ui-system | [ ] Pending | 9.5.5 |
| 9.5.10 | ui-system (Mastery viewer) | ui-system | [ ] Pending | 9.5.3 |

**Milestone:** Veterans start runs with higher power based on lifetime Bounty, Seed Mastery, and Crew bonuses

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
**Active Task:** 9.1 - ArenaDefinition struct
**Assigned Agent:** arena-system
**Progress:** Phase 9.0 complete (6/6), ready for Phase 9A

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
- [x] Phase 2: Core Stats & UI (6/6)
- [x] Phase 3: Combat Core (12/12) ✅
- [x] Phase 4: Progression Loop (17/17) ✅
- [x] Phase 5: Wave & Enemies (29/29) ✅
- [x] Phase 6: Evolution System (8/8) ✅
- [x] Phase 6.5: Zone & Ability Systems (7/7) ✅
- [x] Phase 7: Characters & Meta (13/13) ✅
- [x] Phase 8: Polish (11/11) ✅
- [ ] Phase 9: Arena System (6/27) **NEXT** - Phase 9.0 Game Mode Foundation complete
- [ ] Phase 9.25: Aimed Combat (0/4) *Optional*
- [ ] Phase 9.75: Mystic Seed Powers (0/21) - Trail passives, Haki overlays, zone abilities
- [ ] Phase 9.5: Meta Expansion (0/10)

**Total:** 122/174 tasks complete (70%) + 4 optional

### Parallel Tracks
- [ ] Track A: Prototype Assets - Sunnyside World (6/8) - A.1, A.2, A.3, A.4, A.5, A.6 complete
- [x] Track B: Data-Driven Content System (16/16) - Complete
- [x] Track C: LDtk Tilemap Integration (6/6) - Complete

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
