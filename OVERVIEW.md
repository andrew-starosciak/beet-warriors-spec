# Beet Warriors - Game Overview

## Game Concept

A top-down **bullet heaven** survival game (Vampire Survivors style) featuring vegetable and fruit warriors. Players battle endless waves of enemies, collect XP, level up, and choose upgrades to survive increasingly intense encounters. Runs last 15-30 minutes with meta-progression between sessions.

## Genre & Inspirations

- **Genre**: Bullet heaven / horde survival
- **Primary Inspiration**: Vampire Survivors, Halls of Torment, Brotato
- **Theme**: Vegetable and fruit warriors defending their garden

## Core Gameplay Loop

```
Kill Enemies → Collect XP Orbs → Level Up → Choose Upgrade → Repeat
                    ↓
              Survive Longer → Unlock Meta-Progression
```

### Player

- Controls a vegetable/fruit character
- Moves freely in 8 directions (single speed, no focus mode)
- Weapons fire automatically on cooldown
- Larger hitbox than bullet hell (less precision-focused)
- Health-based survival (HP bar, not lives)
- Collection radius for picking up XP and items

#### Core Stats

| Stat | Description |
|------|-------------|
| Max HP | Maximum health points |
| Move Speed | Movement velocity |
| Might | Damage multiplier |
| Armor | Flat damage reduction |
| Area | AoE size multiplier |
| Speed | Projectile speed multiplier |
| Duration | Effect duration multiplier |
| Cooldown | Attack speed (lower = faster) |
| Amount | Extra projectiles |
| Revival | Extra lives per run |
| Magnet | Pickup range radius |
| Luck | Affects rarity rolls and crit chance |
| Growth | XP multiplier |
| Greed | Gold/coin multiplier |

#### Character Differentiation

Each playable character has unique:
- **Starting Weapon** - Determines initial playstyle
- **Starting Stats** - 2-3 modified base stats (e.g., +20% might, -10% speed)
- **Passive Ability** - Unique mechanic (e.g., damage aura, HP regen, crit bonus)

### Runs

- Continuous survival mode (no discrete stages)
- Run duration: 15-30 minutes
- Difficulty scales with time elapsed
- Boss waves at fixed intervals (10, 20, 30 minutes)
- "Death mode" after 30 minutes (overwhelming spawns)

### Progression During Run

- XP orbs dropped by enemies fill experience bar
- Level up presents 3-4 random upgrade choices
- Upgrades: new weapons, weapon level-ups, passive items
- Weapons evolve when conditions are met (see Evolution System below)
- Treasure chests drop from bosses and elite enemies

#### Passive Item System

- **6 passive slots** (separate from 6 weapon slots)
- Passives provide stat boosts and special effects
- Each passive can be leveled up (typically 5 levels)
- Specific passives act as **evolution catalysts** for weapons
- Passives appear in level-up choices alongside weapons

#### Reroll & Banish System

| Mechanic | Per Run | Effect |
|----------|---------|--------|
| **Reroll** | 3 uses | Re-randomize current level-up choices |
| **Banish** | 5 uses | Remove an option permanently from the run's pool |

- Rerolls help find specific build pieces
- Banishes remove unwanted options to improve future rolls
- Both are precious resources that encourage strategic use

#### Evolution System

Evolutions require:
1. **Weapon at max level** (typically level 8)
2. **Matching passive item** (catalyst) at any level
3. **Treasure chest pickup** to trigger the evolution

| Weapon | + Catalyst Passive | = Evolved Form |
|--------|-------------------|----------------|
| Base Weapon A | Passive X | Evolved Weapon A+ |
| Base Weapon B | Passive Y | Evolved Weapon B+ |

Treasure chests only drop from:
- Boss kills (guaranteed)
- Elite enemy kills (chance-based)
- Rare map spawns

### Meta-Progression (Between Runs)

- Unlock new playable characters
- Unlock new starting weapons
- Permanent stat upgrades (purchased with currency)
- Achievement-based unlocks

## Visual Style

### Aesthetic

- Colorful, readable pixel art
- Clean visual distinction between enemies, pickups, and hazards
- Particle effects and lighting for juicy feedback
- 2D lighting/glow effects on projectiles and abilities

### Screen Layout

- Full-screen playfield (no side panel)
- HUD overlay showing:
  - Active weapon slots (up to 6)
  - XP bar and current level
  - HP bar
  - Run timer
  - Kill counter
- Floating damage numbers
- Level-up overlay with upgrade choices

## Technical Architecture

### Game Loop

The engine follows MonoGame's standard game loop:

1. **Initialize** - Set up game systems, load configuration
2. **LoadContent** - Load assets via Content Pipeline
3. **Update** - Process input, spawn enemies, update entities, check collisions, handle pickups
4. **Draw** - Render layers with lighting effects, draw UI overlay

### Core Systems

#### Weapon System

- 6-8 base weapons with distinct behaviors
- Auto-fire on cooldown (no manual shooting)
- Stats: damage, area, speed, cooldown, projectile count
- Weapon slots limited to 6 active weapons
- Each weapon levels up to max level 8

#### Passive Item System

- 6 passive slots (separate from weapons)
- Provide stat multipliers and special effects
- Each passive levels up (typically 5 levels)
- Specific passives serve as evolution catalysts
- Evolution: max-level weapon + catalyst passive + treasure chest = evolved weapon

#### Wave/Spawn System

- Continuous enemy spawning from screen edges
- Spawn rate and enemy strength scale with time
- Enemy composition changes over run duration
- Boss waves at milestone times (10, 20, 30 minutes)
- "Death mode" after 30 minutes (overwhelming spawns, hard failure condition)

##### Enemy Types (8-10 for MVP)

| Type | Behavior | First Appearance |
|------|----------|------------------|
| Swarmer | Fast, low HP, melee | 0:00 |
| Walker | Standard speed, melee | 0:30 |
| Charger | Rushes in bursts | 2:00 |
| Ranged | Keeps distance, shoots | 3:00 |
| Tank | Slow, high HP | 5:00 |
| Splitter | Splits into 2 on death | 6:00 |
| **Elite** | Enhanced stats, aura effects | 7:00 |
| Summoner | Spawns minions | 10:00 |
| **Boss** | Unique mechanics, HP bar | 10:00, 20:00, 30:00 |

##### Elite Enemies

- Spawn after minute 7-8
- Have 3-5x normal HP and deal 2x damage
- Visual distinction (glow, larger size, color shift)
- Chance to drop treasure chests on death
- May have aura effects (damage, slow, buff nearby enemies)

#### Entity System

- Player with HP, stats, weapon slots, passive slots
- Many simple enemies (swarmers, normals, elites, bosses)
- XP orbs as primary pickup (pooled for efficiency)
- Pickup types: XP orbs, health, coins, treasure chests, floor food (heals), magnet (collects all XP)

#### Pickup & Treasure Chest System

| Pickup | Source | Effect |
|--------|--------|--------|
| XP Orb | All enemy deaths | Fills experience bar |
| Health | Chance from enemies | Restores HP |
| Coin | Chance from enemies | Meta-progression currency |
| Floor Food | Rare spawn | Small heal |
| Magnet | Rare spawn | Vacuums all XP on screen |
| **Treasure Chest** | Boss/Elite kills | Triggers evolution if conditions met, otherwise grants bonus item |

Treasure chests are the evolution trigger - when opened:
1. Check if any weapon is max level with matching catalyst
2. If yes: evolve that weapon
3. If no: grant a random high-tier item or stat boost

#### Bullet/Projectile System

- Object pooling for player projectiles
- Simple projectile behaviors (linear, spread, burst, orbital)
- Efficient collision with many enemies
- Short lifetimes, fast despawn

#### Rendering

- Sprite batching for hundreds of entities
- Layer-based rendering
- Lighting/glow effects via shaders
- Post-processing: bloom, vignette
- Pixel-perfect scaling

#### Audio

- Music playback with intensity layers
- Sound effects: weapon fire, enemy death, level-up, pickup
- Distinct audio for important events (boss spawn, evolution)

#### Input

- Keyboard and gamepad support
- Movement: arrow keys / d-pad / left stick
- No shooting input (weapons auto-fire)
- Pause: Escape / Start button
- Simplified controls compared to bullet hell

## Feature Specifications

Feature specs live in this `specs/` directory:

### TIER 1: Engine Foundation (Critical)
| Spec | Description |
|------|-------------|
| `time-system/` | Delta time, fixed timestep, time scale, pause |
| `pool-system/` | Generic object pooling for bullets, enemies, particles |
| `event-system/` | Pub/sub event bus for decoupled communication |
| `scene-system/` | Scene management, transitions (MonoGame.Extended) |
| `viewport-system/` | Virtual resolution, scaling, letterboxing (MonoGame.Extended) |
| `camera-system/` | Player follow, screen shake, coordinate conversion (MonoGame.Extended) |
| `spatial-system/` | Collision grid partitioning (MonoGame.Extended) |
| `settings-system/` | Video, audio, gameplay options |

### TIER 2: Runtime Systems
| Spec | Description |
|------|-------------|
| `input/` | Controls and bindings |
| `rendering/` | Sprites, layers, post-processing |
| `animation-system/` | Sprite animations (MonoGame.Extended) |
| `particle-system/` | VFX particles (MonoGame.Extended) |
| `spawn-bounds-system/` | Spawn/despawn distances, viewport culling |

### Core Gameplay Systems
| Spec | Description |
|------|-------------|
| `stats-system/` | Player stats, modifiers, damage calculations |
| `entity-system/` | Player, enemies, collision |
| `weapon-system/` | Weapons, upgrades, evolutions |
| `passive-system/` | Passive items, stat bonuses, evolution catalysts |
| `bullet-system/` | Projectile pooling and collision |
| `consumable-system/` | Single-use items, hotbar, activation hotkeys |

### Progression & Meta
| Spec | Description |
|------|-------------|
| `progression-system/` | XP, leveling, upgrade choices, reroll/banish |
| `pickup-system/` | XP orbs, health, magnets, treasure chests |
| `character-system/` | Playable characters, starting weapons, abilities |
| `meta-system/` | Permanent upgrades, currencies, achievements |

### Wave & Spawning
| Spec | Description |
|------|-------------|
| `wave-system/` | Enemy spawning and difficulty scaling |

### Arena & Navigation
| Spec | Description |
|------|-------------|
| `arena-system/` | Themed arenas, sectors, hazards, spawn zones |
| `minimap-system/` | HUD minimap, enemy density, hazard markers |

### Hub & Menus
| Spec | Description |
|------|-------------|
| `menu-system/` | Harvest progression, Gardens, Farmhands |
| `greenhouse-scene/` | Explorable 2D hub for meta-progression |

### Persistence
| Spec | Description |
|------|-------------|
| `save-system/` | Unlocks, gold, PowerUps, run history |
| `achievement-system/` | In-game achievements, unlock tracking |

### Presentation
| Spec | Description |
|------|-------------|
| `ui-system/` | HUD, menus, level-up overlay, damage numbers |
| `lighting/` | Shadows, GI, volumetrics |
| `audio/` | Music and sound effects |

### Debug (Development Only)
| Spec | Description |
|------|-------------|
| `debug-overlay/` | FPS, entity counts, pool usage display |
| `console-system/` | Runtime command console for testing |

## Development Agents

Claude agents coordinate implementation across specs:

### Meta Agents
| Agent | Role |
|-------|------|
| `orchestrator` | Master coordinator - reads roadmap, invokes spec agents, tracks progress |
| `system-designer` | Game mechanics architect - designs economic loops, balance, cross-system integration |
| `taskmaster` | Playbook generator - creates atomic task lists from spec work |

### Core System Agents
| Agent | Role |
|-------|------|
| `stats-system` | Stats specialist - modifiers, damage calculations, stat caps |
| `entity-system` | Entity specialist - player, enemies, collision |
| `weapon-system` | Weapon specialist - damage, upgrades, evolutions |
| `passive-system` | Passive specialist - stat bonuses, evolution catalysts |
| `bullet-system` | Projectile specialist - object pooling, behaviors, collision |

### Progression Agents
| Agent | Role |
|-------|------|
| `progression-system` | Progression specialist - XP, leveling, reroll/banish |
| `pickup-system` | Pickup specialist - XP orbs, drops, treasure chests |
| `character-system` | Character specialist - definitions, abilities, unlocks |
| `meta-system` | Meta specialist - permanent upgrades, achievements |

### Engine Foundation Agents
| Agent | Role |
|-------|------|
| `time` | Time specialist - delta time, fixed timestep, pause |
| `pool` | Pool specialist - object pooling, pre-warming |
| `event` | Event specialist - pub/sub, event bus |
| `scene` | Scene specialist - transitions, overlays |
| `viewport` | Viewport specialist - resolution scaling, letterboxing |
| `camera` | Camera specialist - player follow, shake, coordinate conversion |
| `spatial` | Spatial specialist - grid partitioning, collision queries |
| `settings` | Settings specialist - video, audio, gameplay options |

### Runtime System Agents
| Agent | Role |
|-------|------|
| `input` | Input specialist - keyboard, gamepad, bindings |
| `rendering` | Rendering specialist - sprites, layers, post-processing |
| `animation` | Animation specialist - sprite sheets, state machines |
| `particle` | Particle specialist - VFX emitters, effects |
| `spawn-bounds` | Spawn bounds specialist - spawn/despawn distances, culling |

### Wave & Presentation Agents
| Agent | Role |
|-------|------|
| `wave-system` | Wave/spawn specialist - spawn rates, difficulty scaling |
| `ui-system` | UI specialist - HUD, menus, overlays, damage numbers |
| `lighting` | Lighting/GI specialist - shadows, volumetrics |
| `audio` | Audio specialist - music, sound effects |

### Persistence Agents
| Agent | Role |
|-------|------|
| `save` | Save specialist - data persistence, migration |
| `achievement` | Achievement specialist - unlock tracking, rewards |

The **system-designer** advises the orchestrator on:
- Economic loops (XP curves, damage scaling, drop rates)
- Cross-system balance (enemy HP vs weapon damage)
- Implementation order based on mechanics coupling
- When specs need coordinated updates

## Technology Stack

- **Language**: C# (.NET 9.0)
- **Framework**: MonoGame 3.8.x (DesktopGL)
- **Extended**: MonoGame.Extended 5.3.1 (Camera, Viewport, Screens, Particles, Animations, Texture2DAtlas, BitmapFont)
- **Build**: dotnet CLI + MGCB (MonoGame Content Builder)

## Design Principles

1. **Satisfying Power Fantasy** - Player should feel powerful mowing down hordes
2. **Meaningful Choices** - Upgrade decisions matter and enable different builds
3. **Visual Clarity** - Easy to read the battlefield despite many entities
4. **Spec-Driven** - Features are specified before implementation
5. **Performance** - Solid 60fps with hundreds of enemies and projectiles
6. **Replayability** - Meta-progression and build variety encourage multiple runs
